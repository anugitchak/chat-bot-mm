# 🚀 Two-Portal Chat System - Quick Reference

## Portal Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    DJANGO CHAT APPLICATION                       │
└─────────────────────────────────────────────────────────────────┘
                               │
                ┌──────────────┴──────────────┐
                │                              │
        ┌───────▼────────┐           ┌────────▼───────┐
        │  HOME PORTAL   │           │  ADMIN PORTAL  │
        │   (Public)     │◄─────────►│   (Staff)      │
        └────────────────┘           └────────────────┘
                │                              │
                │     WebSocket Layer          │
                └──────────────┬───────────────┘
                               │
                        ┌──────▼──────┐
                        │   Database  │
                        │   (Rooms)   │
                        └─────────────┘
```

## 🏠 HOME PORTAL (Customer-Facing)

**Access:** http://127.0.0.1:8000/  
**Authentication:** Not required  
**Base Template:** `core/templates/core/base.html`

### Features:
- ✅ Welcome page with chat widget
- ✅ Click-to-chat in bottom-right corner
- ✅ Real-time messaging
- ✅ File uploads (images, PDFs, videos)
- ✅ No login needed

### Key Files:
```
core/
├── views.py              → index() function
├── urls.py               → /core/index/
└── templates/
    └── core/
        ├── base.html     → Navigation & layout
        ├── index.html    → Welcome page
        └── about.html    → About page

chat/templates/chat/partials/
└── chat_bubble.html      → Floating chat widget

static/js/
└── main.js               → Customer chat logic
```

---

## 👨‍💼 ADMIN PORTAL (Staff-Only)

**Access:** http://127.0.0.1:8000/chat/chat-admin/  
**Authentication:** Required (is_staff=True)  
**Base Template:** `chat/templates/chat/base_admin.html`

### Features:
- ✅ Real-time dashboard
- ✅ Room management (view all chats)
- ✅ User management (add/edit agents)
- ✅ Live chat interface
- ✅ Status tracking (Waiting/Active/Closed)
- ✅ Analytics cards

### Key Files:
```
chat/
├── views.py                  → admin() function
├── urls.py                   → /chat/chat-admin/
└── templates/
    └── chat/
        ├── base_admin.html   → Admin navigation & layout
        ├── admin.html        → Dashboard with stats
        ├── room.html         → Individual chat room
        └── partials/
            └── room_list.html → Room cards

static/js/
└── main_admin.js             → Admin chat logic
```

---

## 🔄 How They Connect

### User Flow:

```
CUSTOMER                          AGENT
   │                                │
   ├─► Visits homepage              │
   │                                │
   ├─► Clicks chat widget           │
   │                                │
   ├─► Enters name                  │
   │                                │
   ├─► Room created ────────────────┼─► Appears in dashboard
   │   (Status: WAITING)            │
   │                                │
   │                                ├─► Joins room
   │                                │
   │   Room becomes ACTIVE ◄────────┤
   │                                │
   ├─► Sends message ───────────────┼─► Receives message
   │                                │
   │   Receives reply ◄─────────────┼─► Sends reply
   │                                │
```

### Technical Connection:

```
┌──────────────────┐         ┌──────────────────┐
│  Home Portal     │         │  Admin Portal    │
│  (main.js)       │         │  (main_admin.js) │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │  WebSocket Connection      │
         │  ws://localhost:8000/ws/   │
         │  <room_uuid>/              │
         │                            │
         └─────────────┬──────────────┘
                       │
              ┌────────▼────────┐
              │  Django Channels│
              │  Consumer       │
              │  (consumers.py) │
              └────────┬────────┘
                       │
              ┌────────▼────────┐
              │   Room Model    │
              │  Message Model  │
              └─────────────────┘
```

---

## 🔐 Authentication & Routing

### Login Behavior (`account/views.py`):

```python
def login_view(request):
    # After successful login:
    if user.is_staff:
        redirect('chat:admin')      # → Admin Portal
    else:
        redirect('core:index')      # → Home Portal
```

### Access Control:

| Portal | View Decorator | Required Permission |
|--------|---------------|---------------------|
| Home   | None | Public access |
| Admin  | `@staff_member_required` | is_staff=True |

---

## 📊 Database Models

### Room Model:
```python
class Room(models.Model):
    uuid = CharField          # Unique room ID
    client = CharField        # Customer name
    agent = ForeignKey(User)  # Assigned agent
    status = CharField        # waiting/active/closed
    url = CharField           # Page URL
    created_at = DateTimeField
```

### Message Model:
```python
class Message(models.Model):
    room = ForeignKey(Room)   # Link to room
    body = TextField          # Message text
    sent_by = CharField       # Sender name
    created_by = ForeignKey(User)  # User object
    file = FileField          # Attachments
    message_type = CharField  # message/image/pdf/video
```

---

## 🎨 Styling & Branding

### Color Schemes:

**Home Portal:**
- Primary: Rose (#DC2626)
- Navigation: `bg-rose-600`
- Buttons: `bg-rose-600 hover:bg-rose-700`

**Admin Portal:**
- Primary: Blue (#2563EB)
- Navigation: `bg-gradient-to-r from-blue-700 to-blue-900`
- Buttons: `bg-blue-600 hover:bg-blue-700`

### Responsive Design:
- Tailwind CSS utility classes
- Mobile-responsive grid layouts
- Adaptive navigation

---

## 🚦 Status System

| Status | Color | Meaning | Portal Display |
|--------|-------|---------|---------------|
| WAITING | Yellow | Customer waiting | "Join" button |
| ACTIVE | Green | Chat in progress | "View" button |
| CLOSED | Gray | Conversation ended | "View" button |

---

## 📁 URL Structure

```
/                          → Home Portal (login page if not authenticated)
/core/index/               → Home Portal (main page)
/core/about/               → About page

/chat/chat-admin/          → Admin Dashboard
/chat/chat-admin/<uuid>/   → Chat Room View
/chat/chat-admin/add-user/ → Add Agent
/chat/chat-admin/users/<uuid>/edit/ → Edit User

/chat/api/create-room/<uuid>/ → API: Create room
/ws/<uuid>/                → WebSocket connection

/account/login/            → Login page
/account/logout/           → Logout
/account/signup/           → Add user (staff only)
```

---

## ⚡ Quick Commands

### Create Admin User:
```bash
python manage.py createsuperuser
```

### Start Server:
```bash
python manage.py runserver
```

### Collect Static Files:
```bash
python manage.py collectstatic
```

### Run Migrations:
```bash
python manage.py migrate
```

---

## 🔧 Customization Points

### Change Portal Colors:
1. Home: Edit `core/templates/core/base.html`
2. Admin: Edit `chat/templates/chat/base_admin.html`

### Modify Dashboard Stats:
Edit `chat/templates/chat/admin.html` (4-card grid)

### Customize Chat Widget:
Edit `chat/templates/chat/partials/chat_bubble.html`

### Add Features:
- Home Portal: Extend `core/views.py`
- Admin Portal: Extend `chat/views.py`

---

## 📞 Support

**Check Logs:** Terminal output shows request/WebSocket activity  
**Debug Mode:** Set `DEBUG=True` in `settings.py`  
**WebSocket Issues:** Check browser console for connection errors

---

**System Version:** 2.0 (Dual Portal)  
**Last Updated:** January 19, 2026
