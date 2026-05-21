"""
Firebase FCM notification service
"""

import firebase_admin
from firebase_admin import credentials, messaging
import logging

logger = logging.getLogger(__name__)


class FCMService:
    """Firebase Cloud Messaging service"""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if not self._initialized:
            try:
                import os
                from django.conf import settings

                creds_path = settings.FIREBASE_CREDENTIALS_FILE
                if creds_path and os.path.exists(creds_path):
                    creds = credentials.Certificate(creds_path)
                    firebase_admin.initialize_app(creds)
                    self._initialized = True
                    logger.info('Firebase Admin SDK initialized')
            except Exception as e:
                logger.error(f'Firebase init error: {e}')
                self._initialized = False

    def send_notification(
        self, fcm_token: str, title: str, body: str, data: dict = None
    ) -> bool:
        """Send FCM notification"""
        if not self._initialized:
            logger.warning('Firebase not initialized')
            return False

        try:
            message = messaging.Message(
                notification=messaging.Notification(title=title, body=body),
                data=data or {},
                token=fcm_token,
            )
            response = messaging.send(message)
            logger.info(f'FCM sent: {response}')
            return True
        except Exception as e:
            logger.error(f'FCM send error: {e}')
            return False

    def send_multicast(self, tokens: list, title: str, body: str, data: dict = None) -> int:
        """Send to multiple tokens"""
        if not self._initialized:
            return 0

        try:
            message = messaging.MulticastMessage(
                notification=messaging.Notification(title=title, body=body),
                data=data or {},
                tokens=tokens,
            )
            response = messaging.send_multicast(message)
            logger.info(f'FCM multicast: {response.success} sent')
            return response.success
        except Exception as e:
            logger.error(f'FCM multicast error: {e}')
            return 0


fcm_service = FCMService()
