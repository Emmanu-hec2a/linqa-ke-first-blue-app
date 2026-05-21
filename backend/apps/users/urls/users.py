from django.urls import path
from apps.users import views

app_name = 'users'
urlpatterns = [
    path('me/', views.profile, name='profile'),
    path('me/fcm-token/', views.update_fcm_token, name='fcm-token'),
    path('me/contacts/', views.contacts, name='contacts'),
    path('me/reports/', views.report_fraud, name='report-fraud'),
    path('search/', views.search_users, name='search'),
    path('<uuid:user_id>/block/', views.block_user, name='block-user'),
]
