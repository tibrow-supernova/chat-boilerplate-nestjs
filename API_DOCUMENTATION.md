# WebSocket Chatbot API Documentation

## Overview
This document provides detailed information about the WebSocket-based chatbot application built with NestJS, MongoDB, and Swagger.

## Application Structure
- **Backend**: NestJS with WebSockets, MongoDB, and Swagger API
- **Frontend**: Built-in client interface at root URL
- **Database**: MongoDB for message persistence

## Running the Application
```bash
npm install
npm run start:dev
```
- Application: `http://localhost:3000`
- Swagger API: `http://localhost:3000/api`
- Client Interface: `http://localhost:3000`

## REST API Endpoints

### Send a Message
```
POST http://localhost:3000/chat/messages
Headers:
- Content-Type: application/json

Body (JSON):
{
  "userId": "user123",
  "username": "john_doe", 
  "text": "Hello, this is a test message!",
  "roomId": "general"
}
```

### Get All Messages
```
GET http://localhost:3000/chat/messages
```

### Get Messages for a Specific Room
```
GET http://localhost:3000/chat/rooms/{roomId}/messages
Example: GET http://localhost:3000/chat/rooms/general/messages
```

### Get Messages for a Specific User
```
GET http://localhost:3000/chat/users/{userId}/messages
Example: GET http://localhost:3000/chat/users/user123/messages
```

### Get Online Users
```
GET http://localhost:3000/chat/online-users
```

### Delete a Specific Message
```
DELETE http://localhost:3000/chat/messages/{messageId}
```

### Delete All Messages in a Room
```
DELETE http://localhost:3000/chat/rooms/{roomId}/messages
```

## WebSocket Events

### Client to Server Events

#### Join Room
```
Event: joinRoom
Payload: "room_name" (string)
Example: socket.emit('joinRoom', 'general')
```

#### Send Message
```
Event: message
Payload: {
  "userId": "user123",
  "username": "john_doe", 
  "text": "Hello from WebSocket!",
  "roomId": "general"
}
Example: socket.emit('message', messageData)
```

#### Leave Room
```
Event: leaveRoom
Payload: "room_name" (string)
Example: socket.emit('leaveRoom', 'general')
```

#### Typing Indicator
```
Event: typing
Payload: {
  "room": "general",
  "username": "john_doe",
  "isTyping": true
}
Example: socket.emit('typing', typingData)
```

### Server to Client Events

#### Message Received
```
Event: message
Payload: {
  "_id": "message_id",
  "userId": "user123",
  "username": "john_doe",
  "text": "Hello from WebSocket!",
  "roomId": "general",
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

#### Room History
```
Event: roomHistory
Payload: [array of message objects]
```

#### Joined Room Confirmation
```
Event: joinedRoom
Payload: "room_name" (string)
```

#### Left Room Confirmation
```
Event: leftRoom
Payload: "room_name" (string)
```

#### User Typing Indicator
```
Event: userTyping
Payload: {
  "username": "john_doe",
  "isTyping": true
}
```

#### Online Users List
```
Event: onlineUsers
Payload: [
  {
    "id": "user123",
    "username": "john_doe"
  }
]
```

## WebSocket Testing

### Node.js Client Example
```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:3000', {
  transports: ['websocket', 'polling'],
  withCredentials: true
});

socket.on('connect', () => {
  console.log('Connected to WebSocket server');
  
  // Join a room after connecting
  socket.emit('joinRoom', 'general');
});

socket.on('joinedRoom', (room) => {
  console.log(`Joined room: ${room}`);
  
  // Send a test message after joining the room
  socket.emit('message', {
    userId: 'test_user',
    username: 'Test User',
    text: 'Hello from WebSocket client!',
    roomId: 'general'
  });
});

socket.on('message', (message) => {
  console.log('Received message:', message);
});

socket.on('roomHistory', (messages) => {
  console.log('Room history received:', messages);
});

socket.on('onlineUsers', (users) => {
  console.log('Online users:', users);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

### WebSocket Flow
1. Connect to `ws://localhost:3000`
2. Join a room: `socket.emit('joinRoom', 'room_name')`
3. Send a message: `socket.emit('message', messageData)`
4. Listen for responses: `socket.on('message', callback)`

## Testing Tools

### For REST API
- Postman collection available with all endpoints
- Swagger UI at `http://localhost:3000/api`

### For WebSocket
- Socket.IO client library
- wscat command line tool
- Browser developer console
- Insomnia WebSocket client

## Data Models

### Message Schema
```typescript
interface Message {
  userId: string;      // Required
  username: string;    // Required
  text: string;        // Required
  roomId: string;      // Default: 'default'
  createdAt: Date;     // Auto-generated
  updatedAt: Date;     // Auto-generated
}
```

### User Schema
```typescript
interface User {
  userId: string;      // Required, Unique
  username: string;    // Required
  socketId?: string;   // Optional
  isOnline: boolean;   // Default: true
  createdAt: Date;     // Auto-generated
  updatedAt: Date;     // Auto-generated
}
```

## Environment Variables
```env
# Database
MONGODB_URI=mongodb://localhost:27017/chatbot

# Application
PORT=3000
```