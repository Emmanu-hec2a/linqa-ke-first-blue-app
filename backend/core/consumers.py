"""
WebSocket Consumer for real-time chat, typing, presence, and WebRTC signaling
"""

import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.utils import timezone
from apps.chats.models import Conversation, ConversationMember, Message, MessageStatus

logger = logging.getLogger(__name__)
User = get_user_model()


class MazungumzoConsumer(AsyncWebsocketConsumer):
    """
    Main WebSocket consumer handling:
    - Chat messages
    - Typing indicators
    - Presence updates
    - WebRTC signaling (calls)
    """

    async def connect(self):
        """
        Accept WebSocket connection if JWT token is valid.
        Token should be passed via query string: ?token=<access_token>
        """
        try:
            self.user = self.scope.get('user')
            if not self.user or not self.user.is_authenticated:
                await self.close()
                return

            self.user_id = str(self.user.id)
            # Add user to personal group: f"user_{user_id}"
            await self.channel_layer.group_add(
                f'user_{self.user_id}',
                self.channel_name
            )
            self.conversation_group_names = await self._get_conversation_groups()
            for group_name in self.conversation_group_names:
                await self.channel_layer.group_add(group_name, self.channel_name)
            await self._set_user_online()

            await self.accept()
            logger.info(f'User {self.user_id} connected via WebSocket')
        except Exception as e:
            logger.error(f'WebSocket connect error: {e}')
            await self.close()

    async def disconnect(self, close_code):
        """
        Clean up on disconnect:
        - Remove from personal group
        - Remove from all conversation groups
        - Mark as offline
        """
        try:
            if hasattr(self, 'user_id'):
                # Remove from personal group
                await self.channel_layer.group_discard(
                    f'user_{self.user_id}',
                    self.channel_name
                )
                for group_name in getattr(self, 'conversation_group_names', []):
                    await self.channel_layer.group_discard(group_name, self.channel_name)

                # Update user offline status
                await self._set_user_offline()
                logger.info(f'User {self.user_id} disconnected')
        except Exception as e:
            logger.error(f'WebSocket disconnect error: {e}')

    async def receive(self, text_data):
        """
        Handle incoming WebSocket messages
        """
        try:
            data = json.loads(text_data)
            message_type = data.get('type')
            payload = data.get('payload', {})

            # Route based on message type
            if message_type == 'send_message':
                await self._handle_send_message(payload)
            elif message_type == 'typing_start':
                await self._handle_typing_start(payload)
            elif message_type == 'typing_stop':
                await self._handle_typing_stop(payload)
            elif message_type == 'mark_read':
                await self._handle_mark_read(payload)
            elif message_type == 'ping':
                await self._handle_ping(payload)
            # WebRTC signaling
            elif message_type == 'call_offer':
                await self._handle_call_offer(payload)
            elif message_type == 'call_answer':
                await self._handle_call_answer(payload)
            elif message_type == 'ice_candidate':
                await self._handle_ice_candidate(payload)
            elif message_type == 'call_end':
                await self._handle_call_end(payload)
            elif message_type == 'call_decline':
                await self._handle_call_decline(payload)
        except json.JSONDecodeError:
            logger.warning('Invalid JSON received')
            await self.send_json({'error': 'Invalid JSON'})
        except Exception as e:
            logger.error(f'Error in receive: {e}')
            await self.send_json({'error': str(e)})

    async def send_json(self, content):
        """Send JSON message to client"""
        await self.send(text_data=json.dumps(content))

    # ========== Message Handlers ==========

    async def _handle_send_message(self, payload):
        """Save message and broadcast to conversation group"""
        conversation_id = payload.get('conversation_id')
        text = payload.get('text', '')

        message = await self._create_message(conversation_id, text)
        if message is None:
            await self.send_json({'error': 'Conversation not found'})
            return

        # Broadcast to conversation group
        await self.channel_layer.group_send(
            f'conversation_{conversation_id}',
            {
                'type': 'new_message',
                'message': {
                    'id': message['id'],
                    'sender_id': self.user_id,
                    'text': message['text'],
                    'timestamp': message['created_at'],
                }
            }
        )

    async def _handle_typing_start(self, payload):
        """Broadcast typing indicator"""
        conversation_id = payload.get('conversation_id')
        await self.channel_layer.group_send(
            f'conversation_{conversation_id}',
            {
                'type': 'typing_indicator',
                'conversation_id': conversation_id,
                'user_id': self.user_id,
                'is_typing': True,
            }
        )

    async def _handle_typing_stop(self, payload):
        """Stop typing indicator"""
        conversation_id = payload.get('conversation_id')
        await self.channel_layer.group_send(
            f'conversation_{conversation_id}',
            {
                'type': 'typing_indicator',
                'conversation_id': conversation_id,
                'user_id': self.user_id,
                'is_typing': False,
            }
        )

    async def _handle_mark_read(self, payload):
        """Mark messages as read"""
        message_id = payload.get('message_id')
        await self._mark_message_read(message_id)
        await self.send_json({
            'type': 'message_read',
            'message_id': message_id,
            'read_by': self.user_id,
            'timestamp': timezone.now().isoformat(),
        })

    async def _handle_ping(self, payload):
        """Keep-alive ping"""
        await self._set_user_online()
        await self.send_json({'type': 'pong'})

    # ========== WebRTC Signaling Handlers ==========

    async def _handle_call_offer(self, payload):
        """Route call_offer to receiver"""
        receiver_id = payload.get('receiver_id')
        await self.channel_layer.group_send(
            f'user_{receiver_id}',
            {
                'type': 'call_offer',
                'caller_id': self.user_id,
                'offer': payload.get('offer'),
            }
        )

    async def _handle_call_answer(self, payload):
        """Route call_answer to caller"""
        caller_id = payload.get('caller_id')
        await self.channel_layer.group_send(
            f'user_{caller_id}',
            {
                'type': 'call_answer',
                'receiver_id': self.user_id,
                'answer': payload.get('answer'),
            }
        )

    async def _handle_ice_candidate(self, payload):
        """Route ICE candidate to peer"""
        peer_id = payload.get('peer_id')
        await self.channel_layer.group_send(
            f'user_{peer_id}',
            {
                'type': 'ice_candidate',
                'from_id': self.user_id,
                'candidate': payload.get('candidate'),
            }
        )

    async def _handle_call_end(self, payload):
        """Notify peer that call ended"""
        peer_id = payload.get('peer_id')
        await self.channel_layer.group_send(
            f'user_{peer_id}',
            {'type': 'call_ended', 'from_id': self.user_id}
        )

    async def _handle_call_decline(self, payload):
        """Notify caller that call was declined"""
        caller_id = payload.get('caller_id')
        await self.channel_layer.group_send(
            f'user_{caller_id}',
            {'type': 'call_declined', 'from_id': self.user_id}
        )

    # ========== Group Event Handlers (receive from group_send) ==========

    async def new_message(self, event):
        """Send new message to WebSocket client"""
        await self.send_json({
            'type': 'new_message',
            'message': event['message']
        })

    async def typing_indicator(self, event):
        """Send typing indicator to WebSocket client"""
        await self.send_json({
            'type': 'typing_indicator',
            'conversation_id': event['conversation_id'],
            'user_id': event['user_id'],
            'is_typing': event['is_typing'],
        })

    async def message_read(self, event):
        """Send read receipt to WebSocket client"""
        await self.send_json({
            'type': 'message_read',
            'message_id': event['message_id'],
            'read_by': event['read_by'],
            'timestamp': event['timestamp'],
        })

    async def call_offer(self, event):
        """Forward call_offer to client"""
        await self.send_json({
            'type': 'call_offer',
            'caller_id': event['caller_id'],
            'offer': event['offer'],
        })

    async def call_answer(self, event):
        """Forward call_answer to client"""
        await self.send_json({
            'type': 'call_answer',
            'receiver_id': event['receiver_id'],
            'answer': event['answer'],
        })

    async def ice_candidate(self, event):
        """Forward ICE candidate to client"""
        await self.send_json({
            'type': 'ice_candidate',
            'from_id': event['from_id'],
            'candidate': event['candidate'],
        })

    async def call_ended(self, event):
        """Notify client that call ended"""
        await self.send_json({
            'type': 'call_ended',
            'from_id': event['from_id'],
        })

    async def call_declined(self, event):
        """Notify caller that call was declined"""
        await self.send_json({
            'type': 'call_declined',
            'from_id': event['from_id'],
        })

    # ========== Database Sync Methods ==========

    @database_sync_to_async
    def _set_user_online(self):
        """Mark user as online"""
        try:
            user = self._get_user()
            if user:
                user.is_online = True
                user.last_seen = None
                user.save(update_fields=['is_online', 'last_seen', 'updated_at'])
        except Exception as e:
            logger.error(f'Error setting user online: {e}')

    @database_sync_to_async
    def _set_user_offline(self):
        """Mark user as offline"""
        try:
            user = self._get_user()
            if user:
                user.is_online = False
                user.last_seen = timezone.now()
                user.save(update_fields=['is_online', 'last_seen', 'updated_at'])
        except Exception as e:
            logger.error(f'Error setting user offline: {e}')

    def _get_user(self):
        """Get user from database"""
        try:
            return User.objects.get(id=self.user_id)
        except User.DoesNotExist:
            return None

    @database_sync_to_async
    def _get_conversation_groups(self):
        conversation_ids = ConversationMember.objects.filter(
            user_id=self.user_id
        ).values_list('conversation_id', flat=True)
        return [f'conversation_{conversation_id}' for conversation_id in conversation_ids]

    @database_sync_to_async
    def _create_message(self, conversation_id, text):
        if not conversation_id:
            return None
        if not ConversationMember.objects.filter(
            conversation_id=conversation_id,
            user_id=self.user_id,
        ).exists():
            return None

        message = Message.objects.create(
            conversation_id=conversation_id,
            sender_id=self.user_id,
            type=Message.TEXT,
            text=text,
        )
        recipient_ids = ConversationMember.objects.filter(
            conversation_id=conversation_id
        ).exclude(user_id=self.user_id).values_list('user_id', flat=True)
        MessageStatus.objects.bulk_create(
            [
                MessageStatus(message=message, user_id=user_id, status=MessageStatus.DELIVERED)
                for user_id in recipient_ids
            ],
            ignore_conflicts=True,
        )
        return {
            'id': str(message.id),
            'text': message.text,
            'created_at': message.created_at.isoformat(),
        }

    @database_sync_to_async
    def _mark_message_read(self, message_id):
        try:
            message = Message.objects.get(id=message_id)
        except Message.DoesNotExist:
            return
        MessageStatus.objects.update_or_create(
            message=message,
            user_id=self.user_id,
            defaults={'status': MessageStatus.READ},
        )
        ConversationMember.objects.filter(
            conversation=message.conversation,
            user_id=self.user_id,
        ).update(last_read_at=timezone.now())
