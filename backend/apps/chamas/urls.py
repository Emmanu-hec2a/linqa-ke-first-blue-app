from django.urls import path
from . import views

app_name = 'chamas'

urlpatterns = [
    path('summary/', views.hub_summary, name='summary'),
    path('list/', views.list_chamas, name='list'),
    path('create/', views.create_chama, name='create'),
    path('contributions/recent/', views.recent_contributions, name='recent-contributions'),
    path('payouts/', views.list_payouts, name='payouts'),
    path('invites/', views.list_invites, name='invites'),
    path('goals/', views.contribution_goals, name='goals'),
    path('ledger/', views.group_ledger, name='ledger'),
    path('<uuid:chama_id>/', views.chama_detail, name='detail'),
    path('<uuid:chama_id>/contributions/', views.chama_contributions, name='contributions'),
    path('<uuid:chama_id>/members/add/', views.add_member, name='add-member'),
]
