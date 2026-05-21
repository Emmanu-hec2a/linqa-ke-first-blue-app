from django.urls import path
from apps.stories import views

app_name = 'stories'
urlpatterns = [
    path('', views.stories, name='stories'),
    path('<uuid:story_id>/', views.story_detail, name='story-detail'),
    path('<uuid:story_id>/views/', views.story_views, name='story-views'),
]
