"""
WebSocket routing for Channels
"""

from django.urls import path
from core.consumers import MazungumzoConsumer

websocket_urlpatterns = [
    path('ws/connect/', MazungumzoConsumer.as_asgi()),
]
