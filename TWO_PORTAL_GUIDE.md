# Two-Portal Chat System

## Overview
This Django application provides **two distinct, interconnected portals** for real-time customer support:

### 🏠 **Home Portal** (Customer-Facing)
- **URL**: `/` or `/core/index/`
- **Purpose**: Public-facing portal for customers to initiate support conversations
- **Features**:
  - Clean, welcoming interface with chat widget
  - Click-to-chat functionality in bottom-right corner
  - Real-time messaging with support agents
  - File sharing (images, PDFs, videos)
  - No login required for customers

### 👨‍💼 **Admin Portal** (Staff-Only)
- **URL**: `/chat/chat-admin/`
- **Purpose**: Staff dashboard to manage and respond to customer chats
- **Access**: Requires staff authentication
- **Features**:
  - Real-time dashboard showing all chat rooms
  - Status indicators (Waiting, Active, Closed)
  - User management (add/edit agents)
  - Live chat interface with customers
  - File attachment support
  - Room analytics and statistics

---

## Portal Interconnection

### How They Work Together:

1. **Customer Journey** (Home Portal → Admin Portal):
   ```
   Customer visits home page → Clicks chat widget → 
   Enters name → Creates room → Sends message → 
   Room appears in Admin Portal (Waiting status)
   ```

2. **Agent Journey** (Admin Portal → Customer):
   ```
   Agent logs in → Views dashboard → 
   Sees waiting room → Joins room → 
   Room becomes Active → Chat with customer
   ```

3. **Real-Time Communication**:
   - Both portals use WebSocket connections (`/ws/<room_uuid>/`)
   - Messages sent from either portal appear instantly in both
   - Status updates reflect in real-time

---

## User Roles & Access

### Staff Users (Admins/Agents)
- **Login redirects to**: Admin Portal (`/chat/chat-admin/`)
- **Can access**: Both portals
- **Features**:
  - Manage all chat rooms
  - Add/edit other agents
  - View customer information
  - Access analytics

### Regular Users (Customers)
- **No login required** for basic chat
- **Can access**: Home Portal only
- **Features**:
  - Start chat conversations
  - Send messages and files
  - Real-time communication with agents

---

## Quick Start Guide

### 1. Create First Admin User
```bash
cd E:\django-two-chat\chat-bot-mm
venv\Scripts\activate
python manage.py createsuperuser
```

### 2. Start the Server
```bash
python manage.py runserver
```

### 3. Access Portals

#### For Customers (No Login):
1. Visit: http://127.0.0.1:8000/
2. Click chat bubble (bottom-right)
3. Enter name and start chatting

#### For Staff:
1. Visit: http://127.0.0.1:8000/
2. Login with staff credentials
3. Automatically redirected to Admin Portal
4. View and manage all active chats

---

## Navigation Between Portals

### From Home Portal → Admin Portal:
- Staff users: Click "Admin Portal" in navigation (only visible when logged in as staff)

### From Admin Portal → Home Portal:
- Click "Home Portal" in top navigation
- Click site logo to return home

---

## Key Features of Interconnection

✅ **Shared Room System**: Both portals access the same room database  
✅ **Real-Time Sync**: WebSocket connections keep both sides in sync  
✅ **Role-Based Access**: Automatic routing based on user type  
✅ **Status Management**: Rooms transition through Waiting → Active → Closed  
✅ **File Sharing**: Attachments work seamlessly across both portals  
✅ **Agent Assignment**: Track which agent handles each conversation

---

## API Endpoints

### Room Creation (Client-Side)
```
POST /chat/api/create-room/<room_uuid>/
Body: { name: "Customer Name", url: "Current Page URL" }
```

### WebSocket Connection
```
ws://127.0.0.1:8000/ws/<room_uuid>/
```

---

## Technology Stack

- **Backend**: Django 6.0.1 with Channels 4.3.2
- **WebSockets**: Daphne ASGI server
- **Frontend**: Vanilla JavaScript with Tailwind CSS
- **Real-Time**: Django Channels for WebSocket support
- **Database**: SQLite (production: use PostgreSQL)

---

## File Structure

```
chat-bot-mm/
├── account/          # User authentication & management
├── chat/             # Admin Portal & WebSocket logic
│   ├── templates/
│   │   └── chat/
│   │       ├── base_admin.html   # Admin portal base
│   │       ├── admin.html        # Admin dashboard
│   │       └── room.html         # Chat room view
├── core/             # Home Portal (customer-facing)
│   └── templates/
│       └── core/
│           ├── base.html         # Home portal base
│           └── index.html        # Home page
└── static/
    └── js/
        ├── main.js               # Customer chat logic
        └── main_admin.js         # Admin chat logic
```

---

## Customization Tips

### Change Admin Portal Colors:
Edit `chat/templates/chat/base_admin.html` - look for `bg-blue-700` classes

### Change Home Portal Colors:
Edit `core/templates/core/base.html` - look for `bg-rose-600` classes

### Add More Stats to Dashboard:
Edit `chat/templates/chat/admin.html` - add more cards in the stats section

---

## Troubleshooting

### Chat not connecting?
- Check if WebSocket server is running
- Verify room UUID in URL matches database

### Admin portal not accessible?
- Ensure user has `is_staff=True`
- Check login credentials

### Messages not syncing?
- Check browser console for WebSocket errors
- Verify both users are in the same room UUID

---

## Support & Documentation

For issues or questions:
1. Check the Django logs in the terminal
2. Verify user permissions in Admin Portal
3. Check WebSocket connections in browser DevTools

---

**Last Updated**: January 19, 2026  
**Version**: 2.0 (Two-Portal System)
