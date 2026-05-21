"""
Small operational endpoints.
"""

from django.http import JsonResponse


def health(request):
    """Railway/load-balancer health check endpoint."""
    return JsonResponse({'status': 'ok'})
