"""
Middleware for WebSocket JWT authentication
"""

from channels.middleware import BaseMiddleware
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, AuthenticationFailed

User = get_user_model()


class JWTAuthMiddleware(BaseMiddleware):
    """
    Middleware for WebSocket JWT authentication.
    Expects token in query string: ?token=<access_token>
    """

    async def __call__(self, scope, receive, send):
        try:
            # Get token from query string
            query_string = scope.get('query_string', b'').decode()
            token = None

            if 'token=' in query_string:
                token = query_string.split('token=')[1].split('&')[0]

            if token:
                # Validate token and get user
                user = await self._get_user_from_token(token)
                if user:
                    scope['user'] = user
                else:
                    scope['user'] = None
            else:
                scope['user'] = None

        except Exception as e:
            print(f'JWT Auth middleware error: {e}')
            scope['user'] = None

        await super().__call__(scope, receive, send)

    @database_sync_to_async
    def _get_user_from_token(self, token):
        """Validate JWT token and return user"""
        try:
            auth = JWTAuthentication()
            validated_token = auth.get_validated_token(token)
            user = auth.get_user(validated_token)
            return user
        except (InvalidToken, AuthenticationFailed):
            return None
