"""
Development settings for Mazungumzo
"""

from .base import *

DEBUG = True

ALLOWED_HOSTS = [
    'localhost',
    '127.0.0.1',
    '172.31.192.173',   # LAN IP — Django server
    '172.31.192.234',   # LAN IP — client device
    '*.ngrok-free.app', # ngrok tunnels
    '10.201.16.96',
    '*'
]

CORS_ALLOWED_ORIGINS = [
    'http://localhost:8000',
    'http://localhost:8081',
    'http://127.0.0.1:8000',
    'http://127.0.0.1:8081',
    'http://172.31.192.173:8000',
    'http://172.31.192.173:8081',  # Expo frontend
    'http://10.201.16.96:8081',
    'http://10.201.16.96:8000',
    'http://192.168.137.1:8000',
    'http://192.168.137.1:8081'
]

CSRF_TRUSTED_ORIGINS = [
    'http://localhost:8000',
    'http://127.0.0.1:8000',
    'http://172.31.192.173:8000',
    'http://172.31.192.173:8081',
    'http://10.201.16.96:8000',
    'http://10.201.16.96:8081',
    'http://192.168.137.1:8000',
    'http://192.168.137.1:8081'
]

if importlib.util.find_spec('debug_toolbar'):
    INSTALLED_APPS += ['debug_toolbar']
    MIDDLEWARE += ['debug_toolbar.middleware.DebugToolbarMiddleware']

INTERNAL_IPS = ['127.0.0.1', '172.31.192.173', '10.201.16.96']

# Use local file storage in development
if not env_bool('USE_R2_STORAGE', default=False):
    DEFAULT_FILE_STORAGE = 'django.core.files.storage.FileSystemStorage'

LOGGING['root']['level'] = 'DEBUG'