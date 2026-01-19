# Chat Admin API Documentation

## Base URL
```
http://127.0.0.1:8000
```

## Authentication
All API endpoints require authentication. Include the user session or token in requests.

---

## Account Endpoints

### Login
**POST** `/account/api/login/`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "dummy-token",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "name": "Admin User",
    "is_staff": true
  }
}
```

---

## Room Endpoints

### List All Rooms
**GET** `/chat/api/rooms/`

**Response:**
```json
[
  {
    "uuid": "room-uuid-123",
    "client": "John Doe",
    "status": "waiting",
    "created_at": "2026-01-19T10:30:00",
    "url": "https://example.com",
    "agent": {
      "id": 1,
      "name": "Agent Smith",
      "email": "agent@example.com"
    }
  }
]
```

### Get Room Details
**GET** `/chat/api/rooms/<uuid>/`

**Response:**
```json
{
  "uuid": "room-uuid-123",
  "client": "John Doe",
  "status": "active",
  "created_at": "2026-01-19T10:30:00",
  "url": "https://example.com",
  "agent": {
    "id": 1,
    "name": "Agent Smith",
    "email": "agent@example.com"
  },
  "messages": [
    {
      "body": "Hello, I need help",
      "sent_by": "John Doe",
      "created_at": "2026-01-19T10:31:00",
      "message_type": "text"
    }
  ]
}
```

### Join/Activate Room
**POST** `/chat/api/rooms/<uuid>/join/`

Changes room status from `waiting` to `active` and assigns agent.

**Response:**
```json
{
  "success": true,
  "room": {
    "uuid": "room-uuid-123",
    "status": "active",
    "agent": {
      "id": 1,
      "name": "Agent Smith"
    }
  }
}
```

### Close Room
**POST** `/chat/api/rooms/<uuid>/close/`

Changes room status to `closed`.

**Response:**
```json
{
  "success": true,
  "room": {
    "uuid": "room-uuid-123",
    "status": "closed"
  }
}
```

### Delete Room
**DELETE** `/chat/api/rooms/<uuid>/delete/`

**Response:**
```json
{
  "success": true
}
```

### Send Message (REST Fallback)
**POST** `/chat/api/rooms/<uuid>/send-message/`

Note: For real-time messaging, use WebSocket connection.

**Request Body:**
```json
{
  "message": "Hello, how can I help you?",
  "sent_by": "Agent Smith"
}
```

**Response:**
```json
{
  "success": true,
  "message": {
    "id": 1,
    "body": "Hello, how can I help you?",
    "sent_by": "Agent Smith",
    "created_at": "2026-01-19T10:35:00"
  }
}
```

### Create Room (Customer-facing)
**POST** `/chat/api/create-room/<uuid>/`

**Form Data:**
- `name`: Customer name
- `url`: Current page URL

**Response:**
```json
{
  "message": "room created"
}
```

---

## User Endpoints

### List All Agents
**GET** `/chat/api/users/`

**Response:**
```json
[
  {
    "id": 1,
    "email": "agent@example.com",
    "name": "Agent Smith",
    "role": "agent"
  }
]
```

### Get User Details
**GET** `/chat/api/users/<uuid>/`

**Response:**
```json
{
  "id": 1,
  "name": "Agent Smith",
  "email": "agent@example.com",
  "role": "agent",
  "is_staff": true
}
```

### Create New Agent
**POST** `/chat/api/users/create/`

**Request Body:**
```json
{
  "name": "New Agent",
  "email": "newagent@example.com",
  "password": "securepassword",
  "role": "agent"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 2,
    "name": "New Agent",
    "email": "newagent@example.com",
    "role": "agent"
  }
}
```

### Update User
**PUT** `/chat/api/users/<uuid>/update/`

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "updated@example.com",
  "role": "manager",
  "password": "newpassword"
}
```

All fields are optional. Only include fields you want to update.

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "name": "Updated Name",
    "email": "updated@example.com",
    "role": "manager"
  }
}
```

---

## WebSocket Connection

### Chat Room WebSocket
**URL:** `ws://127.0.0.1:8000/ws/<room_uuid>/`

**Send Message:**
```json
{
  "type": "message",
  "message": "Hello!",
  "name": "Agent Smith",
  "agent": "1"
}
```

**Send File:**
```json
{
  "type": "file_message",
  "message": "Image attached",
  "name": "Agent Smith",
  "agent": "1",
  "file": "base64-encoded-data",
  "file_name": "image.png",
  "file_type": "image"
}
```

**Typing Indicator:**
```json
{
  "type": "update",
  "name": "Agent Smith",
  "agent": "1"
}
```

**Receive Message:**
```json
{
  "type": "chat_message",
  "message": "Hello!",
  "name": "John Doe",
  "agent": "",
  "initials": "JD",
  "created_at": "5 minutes"
}
```

---

## Room Status Values

- `waiting` - Customer waiting for agent
- `active` - Chat in progress
- `closed` - Conversation ended

---

## Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Missing required fields"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Only staff members can access the admin portal"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Room not found"
}
```

**405 Method Not Allowed:**
```json
{
  "error": "Method not allowed"
}
```

---

## Quick Start Examples

### JavaScript (Fetch)
```javascript
// Login
const response = await fetch('http://127.0.0.1:8000/account/api/login/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@example.com',
    password: 'password'
  })
});
const data = await response.json();

// Get rooms
const rooms = await fetch('http://127.0.0.1:8000/chat/api/rooms/', {
  credentials: 'include'  // Include cookies for auth
});
```

### React (Axios)
```javascript
import axios from 'axios';

// Login
const { data } = await axios.post('/account/api/login/', {
  email: 'admin@example.com',
  password: 'password'
});
localStorage.setItem('token', data.token);

// Create agent
await axios.post('/chat/api/users/create/', {
  name: 'New Agent',
  email: 'agent@example.com',
  password: 'password',
  role: 'agent'
}, {
  headers: { Authorization: `Bearer ${token}` }
});
```

---

## Testing with cURL

```bash
# Login
curl -X POST http://127.0.0.1:8000/account/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}' \
  -c cookies.txt

# Get rooms (with cookies)
curl http://127.0.0.1:8000/chat/api/rooms/ \
  -b cookies.txt

# Create agent
curl -X POST http://127.0.0.1:8000/chat/api/users/create/ \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"name":"Test Agent","email":"test@example.com","password":"pass123","role":"agent"}'

# Delete room
curl -X DELETE http://127.0.0.1:8000/chat/api/rooms/room-uuid-123/delete/ \
  -b cookies.txt
```
