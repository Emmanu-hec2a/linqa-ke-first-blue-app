"""
Celery tasks for background jobs
"""

from celery import shared_task
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def send_fcm_notification(self, user_id, title, body, data=None):
    """
    Send FCM push notification asynchronously
    """
    try:
        # TODO: Implement FCM send via firebase-admin
        logger.info(f'Sending FCM to user {user_id}: {title}')
    except Exception as exc:
        logger.error(f'FCM send error: {exc}')
        raise self.retry(exc=exc, countdown=60)


@shared_task
def cleanup_expired_otps():
    """
    Periodically cleanup expired OTP records
    """
    from apps.users.models import OTP
    from django.utils import timezone

    OTP.objects.filter(expires_at__lt=timezone.now()).delete()
    logger.info('Cleaned up expired OTPs')


@shared_task
def cleanup_expired_stories():
    """
    Periodically cleanup expired stories (24h old)
    """
    from apps.stories.models import Story
    from django.utils import timezone

    Story.objects.filter(expires_at__lt=timezone.now()).delete()
    logger.info('Cleaned up expired stories')
