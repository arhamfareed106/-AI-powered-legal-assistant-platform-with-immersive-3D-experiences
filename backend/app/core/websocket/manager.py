from app.config import settings
from typing import List, Dict
import asyncio


class ConnectionManager:
    """WebSocket connection manager"""
    
    def __init__(self):
        # Store active connections: user_id -> WebSocket
        self.active_connections: Dict[str, any] = {}
        # Store conversation rooms: conversation_id -> set of user_ids
        self.conversation_rooms: Dict[str, set] = {}
    
    async def connect(self, websocket: any, user_id: str):
        """Accept and store new connection"""
        await websocket.accept()
        self.active_connections[user_id] = websocket
        print(f"User {user_id} connected")
    
    def disconnect(self, user_id: str):
        """Remove connection"""
        if user_id in self.active_connections:
            del self.active_connections[user_id]
            print(f"User {user_id} disconnected")
        
        # Remove from all conversation rooms
        for room in self.conversation_rooms.values():
            room.discard(user_id)
    
    async def send_personal_message(self, message: dict, websocket_id: str):
        """Send message to specific user"""
        if websocket_id in self.active_connections:
            try:
                await self.active_connections[websocket_id].send_json(message)
            except Exception as e:
                print(f"Error sending message to {websocket_id}: {e}")
                self.disconnect(websocket_id)
    
    async def broadcast_to_conversation(self, message: dict, conversation_id: str):
        """Send message to all users in a conversation"""
        if conversation_id in self.conversation_rooms:
            for user_id in self.conversation_rooms[conversation_id]:
                await self.send_personal_message(message, user_id)
    
    def join_conversation(self, user_id: str, conversation_id: str):
        """Add user to conversation room"""
        if conversation_id not in self.conversation_rooms:
            self.conversation_rooms[conversation_id] = set()
        self.conversation_rooms[conversation_id].add(user_id)
    
    def leave_conversation(self, user_id: str, conversation_id: str):
        """Remove user from conversation room"""
        if conversation_id in self.conversation_rooms:
            self.conversation_rooms[conversation_id].discard(user_id)
    
    async def broadcast(self, message: dict):
        """Send message to all connected users"""
        for user_id in list(self.active_connections.keys()):
            await self.send_personal_message(message, user_id)


# Singleton instance
manager = ConnectionManager()
