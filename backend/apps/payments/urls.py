from django.urls import path
from . import views

app_name = 'payments'

urlpatterns = [
    path('wallet/', views.wallet_details, name='wallet'),
    path('escrow/release/<uuid:hold_id>/', views.release_escrow, name='release-escrow'),
]
