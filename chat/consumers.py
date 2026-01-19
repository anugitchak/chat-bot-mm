import json
import base64
from asgiref.sync import sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from account.models import User
from .templatetags.chatextras import initials
from .models import Room, Message
from django.utils.timesince import timesince
from django.core.files.base import ContentFile

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.room_group_name = f"chat_{self.room_name}"
        
        await self.get_room()
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

        if self.scope["user"].is_staff:
            await self.channel_layer.group_send(
                self.room_group_name,
                {'type': 'users_update'}
            )

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        msg_type = data.get('type')
        message = data.get('message', '')
        name = data.get('name', '')
        agent = data.get('agent', '')

        if msg_type == 'message':
            new_msg = await self.create_message(name, message, agent, 'text')
            await self.channel_layer.group_send(self.room_group_name, {
                'type': 'chat_message',
                'message': message,
                'name': name,
                'agent': agent,
                'initials': initials(name),
                'created_at': timesince(new_msg.created_at)
            })
        elif msg_type == 'file_message':
            new_msg = await self.create_file_message(name, message, agent, data.get('file'), data.get('file_name'), data.get('file_type'))
            await self.channel_layer.group_send(self.room_group_name, {
                'type': 'file_message',
                'message': message,
                'name': name,
                'agent': agent,
                'file_url': new_msg.file.url,
                'file_type': data.get('file_type'),
                'file_name': data.get('file_name'),
                'initials': initials(name),
                'created_at': timesince(new_msg.created_at)
            })
        elif msg_type == 'update':
            await self.channel_layer.group_send(self.room_group_name, {
                'type': 'writing_active',
                'name': name,
                'agent': agent,
                'initials': initials(name),
            })

    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event))

    async def file_message(self, event):
        await self.send(text_data=json.dumps(event))

    async def writing_active(self, event):
        await self.send(text_data=json.dumps(event))

    async def users_update(self, event):
        await self.send(text_data=json.dumps({'type': 'users_update'}))

    @sync_to_async
    def get_room(self):
        self.room = Room.objects.get(uuid=self.room_name)

    @sync_to_async
    def create_message(self, sent_by, message, agent, msg_type):
        msg = Message.objects.create(
            room=self.room, 
            body=message, 
            sent_by=sent_by, 
            message_type=msg_type
        )
        if agent:
            msg.created_by = User.objects.get(pk=agent)
            msg.save()
        return msg

    @sync_to_async
    def create_file_message(self, sent_by, message, agent, file_data, file_name, file_type):
        if ',' in file_data:
            file_data = file_data.split(',')[1]
        file_content = ContentFile(base64.b64decode(file_data), name=file_name)
        
        msg = Message.objects.create(
            room=self.room, 
            body=message, 
            sent_by=sent_by, 
            message_type=file_type, 
            file=file_content
        )
        if agent:
            msg.created_by = User.objects.get(pk=agent)
            msg.save()
        return msg