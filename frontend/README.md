# React Frontend for Chat System

## Complete Two-Portal System

### Portal Structure

**Home Portal (Customer-Facing)**
- URL: `http://localhost:3000/`
- Features: Hero section, chat widget, no login required
- Design: Rose/pink theme, modern gradient backgrounds

**Admin Portal (Staff-Only)**  
- URL: `http://localhost:3000/admin`
- Login: `http://localhost:3000/login`
- Features: Dashboard, room management, user management
- Design: Blue theme, professional interface

## Setup Instructions

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm start
```

The React app will run on `http://localhost:3000`

### 3. Build for Production
```bash
npm run build
```

## Features

- ✅ Clean, modern UI with no oversized icons
- ✅ Real-time dashboard with room statistics
- ✅ Room list with Join/Delete buttons clearly visible
- ✅ WebSocket integration for live chat
- ✅ User management interface
- ✅ Responsive design
- ✅ Authentication system

## Integration with Django

The React app uses:
- **Proxy**: Configured to proxy API requests to Django backend (http://127.0.0.1:8000)
- **REST API**: Communicates with Django via `/chat/api/` endpoints
- **WebSocket**: Connects to Django Channels for real-time messaging

## Design Changes

### Simplified Icons:
- ❌ Removed all large SVG icons
- ✅ Clean text-based interface
- ✅ Small, subtle badges for status

### Button Visibility:
- ✅ "Join" button - clearly visible for waiting rooms
- ✅ "View" button - for active/closed rooms
- ✅ "Delete" button - red button, always visible

### Layout:
- List view instead of card grid
- Compact, information-dense design
- Better use of horizontal space
- Status badges integrated inline

## Required Django API Endpoints

Make sure these endpoints exist in your Django backend:

```python
GET  /chat/api/rooms/          # List all rooms
GET  /chat/api/rooms/<uuid>/   # Get single room
DELETE /chat/api/rooms/<uuid>/ # Delete room
GET  /chat/api/users/          # List users
POST /account/api/login/       # Login
```

## Next Steps

1. Install dependencies: `npm install`
2. Update Django to add REST API endpoints
3. Enable CORS in Django settings
4. Start React dev server: `npm start`
5. Test the new UI!
