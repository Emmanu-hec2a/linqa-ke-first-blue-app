from celery import shared_task
from apps.notifications.services import send_push_notification

@shared_task
def async_send_push_notification(user_id, title, body, data=None):
    """Async task to send push notification via FCM"""
    send_push_notification(user_id, title, body, data)
