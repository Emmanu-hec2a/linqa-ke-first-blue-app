from django.urls import path
from . import views

app_name = 'neighborhood'

urlpatterns = [
    path('dashboard/', views.dashboard, name='dashboard'),
    path('estates/', views.list_estates, name='list-estates'),
    path('join/<uuid:estate_id>/', views.join_estate, name='join-estate'),
    path('notices/', views.create_notice, name='create-notice'),
    path('polls/<uuid:poll_id>/vote/', views.vote_poll, name='vote-poll'),
    path('gatepass/', views.generate_gate_pass, name='generate-gate-pass'),
    path('sos/', views.trigger_sos, name='trigger-sos'),
]
