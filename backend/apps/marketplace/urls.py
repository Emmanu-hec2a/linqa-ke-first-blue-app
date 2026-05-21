from django.urls import path
from . import views

app_name = 'marketplace'

urlpatterns = [
    path('categories/', views.list_categories, name='list-categories'),
    path('listings/', views.listings, name='listings'),
    path('listings/me/', views.my_listings, name='my-listings'),
    path('business/', views.business_profile, name='business-profile'),
    path('seller/<uuid:user_id>/stats/', views.seller_stats, name='seller-stats'),
    path('seller/me/stats/', views.seller_stats, name='my-stats'),
]
