from django.urls import path
from apps.users.views import firebase_login, request_otp, verify_otp, token_refresh, logout

app_name = 'auth'

urlpatterns = [
    path('firebase/', firebase_login, name='firebase-login'),
    path('request-otp/', request_otp, name='request-otp'),
    path('verify-otp/', verify_otp, name='verify-otp'),
    path('token/refresh/', token_refresh, name='token-refresh'),
    path('logout/', logout, name='logout'),
]