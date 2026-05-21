from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Avg, Count
from .models import Category, Listing, SellerRating, BusinessProfile
from .serializers import CategorySerializer, ListingSerializer, SellerRatingSerializer, BusinessProfileSerializer
import uuid

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_categories(request):
    """List all marketplace categories."""
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response({'data': serializer.data})

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def listings(request):
    """List all listings or create a new one."""
    if request.method == 'GET':
        from core.pagination import FeedCursorPagination
        category_slug = request.query_params.get('category')
        query = request.query_params.get('q')
        
        queryset = (
            Listing.objects.filter(status='active')
            .select_related('business', 'seller', 'category')
            .only(
                'id', 'title', 'price', 'location', 'status', 
                'is_safepay_supported', 'image', 'created_at',
                'seller__id', 'seller__name', 'seller__avatar',
                'business__id', 'business__business_name', 'business__is_verified',
                'category__id', 'category__name', 'category__slug'
            )
            .order_by('-created_at')
        )
        
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)
        if query:
            queryset = queryset.filter(title__icontains=query)
            
        paginator = FeedCursorPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = ListingSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    elif request.method == 'POST':
        # CHECK: Only verified businesses can add products
        try:
            business = request.user.business_profile
            if not business.is_verified:
                return Response(
                    {'error': 'Only verified businesses can list products. Please complete your verification.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        except BusinessProfile.DoesNotExist:
            return Response(
                {'error': 'You must register as a business to list products.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Create a mutable copy of data
        data = request.data.copy()
        
        # Handle category lookup if slug/string is passed instead of UUID
        category_val = data.get('category')
        if category_val:
            try:
                uuid.UUID(str(category_val))
            except (ValueError, TypeError):
                category = Category.objects.filter(slug=category_val).first()
                if category:
                    data['category'] = category.id

        serializer = ListingSerializer(data=data)
        if serializer.is_valid():
            serializer.save(seller=request.user, business=business)
            return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST', 'GET'])
@permission_classes([permissions.IsAuthenticated])
def business_profile(request):
    """Register or get business profile."""
    if request.method == 'GET':
        try:
            business = request.user.business_profile
            return Response({'data': BusinessProfileSerializer(business).data})
        except BusinessProfile.DoesNotExist:
            return Response({'data': None})

    elif request.method == 'POST':
        if hasattr(request.user, 'business_profile'):
            return Response({'error': 'Business already registered'}, status=status.HTTP_400_BAD_REQUEST)
            
        serializer = BusinessProfileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def seller_stats(request, user_id=None):
    """Get trust score and sales stats for a seller."""
    target_user_id = user_id or request.user.id
    
    ratings = SellerRating.objects.filter(seller_id=target_user_id)
    stats = ratings.aggregate(
        avg_rating=Avg('rating'),
        total_ratings=Count('id')
    )
    
    sales_count = Listing.objects.filter(seller_id=target_user_id, status='sold').count()
    
    # Check if they have a verified business profile
    is_verified = False
    try:
        biz = BusinessProfile.objects.get(user_id=target_user_id)
        is_verified = biz.is_verified
    except BusinessProfile.DoesNotExist:
        pass

    return Response({
        'data': {
            'trust_score': round(stats['avg_rating'] or 0.0, 1),
            'total_ratings': stats['total_ratings'],
            'sales_count': sales_count,
            'is_verified': is_verified
        }
    })

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_listings(request):
    """Get current user's listings."""
    queryset = Listing.objects.filter(seller=request.user)
    serializer = ListingSerializer(queryset, many=True)
    return Response({'data': serializer.data})
