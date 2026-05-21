from django.urls import path
from apps.chats import views

app_name = 'chats'
urlpatterns = [
    path('', views.conversations, name='conversations'),
    path('<uuid:conversation_id>/', views.conversation_detail, name='conversation-detail'),
    path('<uuid:conversation_id>/messages/', views.messages, name='messages'),
    path('<uuid:conversation_id>/read/', views.mark_read, name='mark-read'),
    path(
        '<uuid:conversation_id>/messages/<uuid:message_id>/react/',
        views.reaction,
        name='reaction',
    ),
]
