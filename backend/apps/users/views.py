"""
Auth API views
"""

import os
from decouple import config
import firebase_admin
from firebase_admin import auth as firebase_auth, credentials

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.db.models import Q
from django.conf import settings

from apps.users.models import OTP, Contact, BlockedUser, SafetyReport
from apps.users.serializers import (
    ContactAddSerializer,
    ContactSerializer,
    FCMTokenSerializer,
    ProfileUpdateSerializer,
    RequestOTPSerializer,
    UserSerializer,
    VerifyOTPSerializer,
    SafetyReportSerializer,
)
from core.utils import generate_otp, get_otp_expiry

User = get_user_model()


# ─── Firebase Admin SDK initialisation (once) ────────────────────────────────

def _get_firebase_app():
    """Return the default Firebase app, initialising it on first call."""
    try:
        return firebase_admin.get_app()
    except ValueError:
        # Get path from settings (which reads from .env)
        cred_file = getattr(settings, 'FIREBASE_CREDENTIALS_FILE', None)
        project_id = config('FIREBASE_PROJECT_ID', default=None)
        
        print(f"[DEBUG] Initializing Firebase. Project: {project_id}, Cred File: {cred_file}")
        
        options = {'projectId': project_id} if project_id else {}
        
        # 1. Try explicit service account file
        if cred_file:
            # Normalize path for Windows/Unix compatibility
            normalized_path = os.path.abspath(cred_file)
            if os.path.exists(normalized_path):
                try:
                    print(f"[DEBUG] Found credentials file at {normalized_path}. Loading...")
                    cred = credentials.Certificate(normalized_path)
                    return firebase_admin.initialize_app(cred, options)
                except Exception as e:
                    print(f"[ERROR] Failed to load FIREBASE_CREDENTIALS_FILE: {e}")
            else:
                print(f"[WARNING] FIREBASE_CREDENTIALS_FILE path does not exist: {normalized_path}")

        # 2. Try Application Default Credentials (ADC)
        try:
            print("[DEBUG] Attempting to load Application Default Credentials...")
            cred = credentials.ApplicationDefault()
            return firebase_admin.initialize_app(cred, options)
        except Exception as adc_err:
            print(f"[DEBUG] ADC failed: {adc_err}")
            
            # 3. Fallback to Anonymous/Empty credentials for local dev if ONLY project_id is provided
            if project_id:
                print(f"[WARNING] Initializing Firebase with Project ID '{project_id}' but NO credentials.")
                return firebase_admin.initialize_app(options=options)
            
        # 4. Final attempt: bare initialization
        print("[DEBUG] Bare Firebase initialization.")
        return firebase_admin.initialize_app()


# ─── Firebase login ───────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def firebase_login(request):
    """
    Exchange a Firebase ID token for Django JWT tokens.

    Body: { "id_token": "<firebase-id-token>" }
    Returns: { access, refresh, user }
    """
    id_token = request.data.get('id_token', '').strip()
    if not id_token:
        return Response(
            {'error': 'id_token is required'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Verify token with Firebase
    try:
        _get_firebase_app()
        # Add 60 seconds of clock skew tolerance to handle "Token used too early" errors
        decoded = firebase_auth.verify_id_token(id_token, clock_skew_seconds=60)
    except Exception as exc:
        print(f"[ERROR] Firebase token verification failed: {exc}")
        return Response(
            {'error': f'Firebase token invalid: {exc}'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    phone = decoded.get('phone_number')
    firebase_uid = decoded.get('uid')

    if not phone:
        return Response(
            {'error': 'Firebase token has no phone_number claim'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Get or create the Django user
    user, created = User.objects.get_or_create(
        phone=phone,
        defaults={
            'name': phone,
            'firebase_uid': firebase_uid,
        },
    )

    # Keep firebase_uid in sync if it changed
    if not created and user.firebase_uid != firebase_uid:
        user.firebase_uid = firebase_uid
        user.save(update_fields=['firebase_uid', 'updated_at'])

    # Issue Django JWTs
    refresh = RefreshToken.for_user(user)

    return Response(
        {
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': str(user.id),
                'phone': user.phone,
                'name': user.name,
                'avatar': user.avatar.url if getattr(user, 'avatar', None) and user.avatar else None,
                'status_text': getattr(user, 'status_text', ''),
                'is_new': created,
            },
        },
        status=status.HTTP_200_OK,
    )


# ─── OTP request ─────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def request_otp(request):
    """
    Request OTP for phone number.
    Rate limit: 3 requests per phone per 10 minutes.
    """
    serializer = RequestOTPSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    phone = serializer.validated_data['phone']

    recent_otps = OTP.objects.filter(
        phone=phone,
        created_at__gte=timezone.now() - timezone.timedelta(minutes=10),
    )
    if recent_otps.count() >= 3:
        return Response(
            {'error': 'Too many OTP requests. Try again in 10 minutes.'},
            status=status.HTTP_429_TOO_MANY_REQUESTS,
        )

    code = generate_otp()
    OTP.objects.create(phone=phone, code=code, expires_at=get_otp_expiry())

    from apps.users.tasks import send_otp_sms
    send_otp_sms.delay(phone, code)

    return Response(
        {'message': 'OTP sent to phone number', 'phone': phone},
        status=status.HTTP_200_OK,
    )


# ─── OTP verify ──────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp(request):
    """Verify OTP and return JWT tokens."""
    serializer = VerifyOTPSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    phone = serializer.validated_data['phone']
    code = serializer.validated_data['code']

    otp = OTP.objects.filter(
        phone=phone,
        code=code,
        is_used=False,
        expires_at__gte=timezone.now(),
    ).first()

    if not otp:
        return Response(
            {'error': 'Invalid or expired OTP'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if otp.attempts >= 3:
        otp.delete()
        return Response(
            {'error': 'Too many attempts. Request a new OTP.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    otp.attempts += 1
    otp.is_used = True
    otp.save()

    user, created = User.objects.get_or_create(phone=phone, defaults={'name': phone})
    refresh = RefreshToken.for_user(user)

    return Response(
        {
            'message': 'Login successful',
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': str(user.id),
                'phone': user.phone,
                'name': user.name,
                'is_new': created,
            },
        },
        status=status.HTTP_200_OK,
    )


# ─── Token refresh ───────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def token_refresh(request):
    """Refresh access token."""
    from rest_framework_simplejwt.views import TokenRefreshView
    # Pass the raw Django HttpRequest, not the DRF-wrapped request
    return TokenRefreshView.as_view()(request._request)


# ─── Logout ──────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """Logout — blacklist the refresh token."""
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)


# ─── Profile ─────────────────────────────────────────────────────────────────

@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile(request):
    """Read or update the authenticated user's profile."""
    from django.core.cache import cache
    cache_key = f"user_profile:{request.user.id}"

    if request.method == 'GET':
        cached_data = cache.get(cache_key)
        if cached_data:
            return Response({'data': cached_data})
        
        data = UserSerializer(request.user).data
        cache.set(cache_key, data, 300)
        return Response({'data': data})

    serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    
    # Invalidate cache
    cache.delete(cache_key)

    return Response({'data': UserSerializer(request.user).data})


# ─── FCM token ───────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_fcm_token(request):
    """Store the current device FCM token for push notifications."""
    serializer = FCMTokenSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    request.user.fcm_token = serializer.validated_data['fcm_token']
    request.user.save(update_fields=['fcm_token', 'updated_at'])
    return Response({'message': 'FCM token updated'})


# ─── Contacts ────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def contacts(request):
    """List contacts or add a contact by phone number."""
    if request.method == 'GET':
        queryset = Contact.objects.filter(owner=request.user).select_related('contact_user')
        return Response({'data': ContactSerializer(queryset, many=True).data})

    serializer = ContactAddSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    phone = serializer.validated_data['phone']

    try:
        contact_user = User.objects.get(phone=phone, is_active=True)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    if contact_user == request.user:
        return Response(
            {'error': 'You cannot add yourself as a contact'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    contact, _ = Contact.objects.get_or_create(
        owner=request.user,
        contact_user=contact_user,
    )
    return Response({'data': ContactSerializer(contact).data}, status=status.HTTP_201_CREATED)


# ─── User search ─────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_users(request):
    """Search active users by name or phone."""
    query = request.query_params.get('q', '').strip()
    if len(query) < 2:
        return Response({'data': []})

    blocked_ids = BlockedUser.objects.filter(
        blocker=request.user
    ).values_list('blocked_id', flat=True)

    queryset = (
        User.objects.filter(is_active=True)
        .filter(Q(name__icontains=query) | Q(phone__icontains=query))
        .exclude(id=request.user.id)
        .exclude(id__in=blocked_ids)
        .order_by('name')[:20]
    )
    return Response({'data': UserSerializer(queryset, many=True).data})


# ─── Block / unblock ─────────────────────────────────────────────────────────

@api_view(['POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def block_user(request, user_id):
    """Block or unblock another user."""
    try:
        target = User.objects.get(id=user_id, is_active=True)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    if target == request.user:
        return Response(
            {'error': 'You cannot block yourself'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if request.method == 'POST':
        try:
            BlockedUser.objects.get_or_create(blocker=request.user, blocked=target)
        except IntegrityError:
            pass
        Contact.objects.filter(owner=request.user, contact_user=target).delete()
        return Response({'message': 'User blocked'})

    BlockedUser.objects.filter(blocker=request.user, blocked=target).delete()
    return Response({'message': 'User unblocked'})


# ─── Safety reports ───────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def report_fraud(request):
    """Create a safety/fraud report."""
    serializer = SafetyReportSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(reporter=request.user)
    return Response({'message': 'Report submitted successfully'}, status=status.HTTP_201_CREATED)
