"""
Custom exception handler for DRF
"""

from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """
    Custom exception handler that returns consistent error format
    """
    response = exception_handler(exc, context)

    if response is not None:
        # Wrap error response
        response.data = {
            'error': response.data if isinstance(response.data, (dict, list)) else str(response.data),
            'status_code': response.status_code,
        }

    return response
