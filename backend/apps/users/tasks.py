from celery import shared_task
import time

@shared_task
def send_otp_sms(phone, code):
    """
    Send OTP via Africa's Talking SMS API (Simulated/Placeholder)
    """
    # Simulate network delay
    time.sleep(1)
    print(f'[SMS TASK] Sent OTP {code} to {phone}')
