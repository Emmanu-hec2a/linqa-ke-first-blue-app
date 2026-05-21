from rest_framework.pagination import CursorPagination

class MessageCursorPagination(CursorPagination):
    page_size = 30
    ordering = '-created_at'
    cursor_query_param = 'cursor'

class FeedCursorPagination(CursorPagination):
    page_size = 20
    ordering = '-created_at'
    cursor_query_param = 'cursor'
