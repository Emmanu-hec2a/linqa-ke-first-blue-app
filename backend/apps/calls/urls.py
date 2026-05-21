from django.urls import path
from apps.calls import views

app_name = 'calls'
urlpatterns = [
    path('', views.calls, name='calls'),
    path('<uuid:call_id>/', views.call_detail, name='call-detail'),
]
