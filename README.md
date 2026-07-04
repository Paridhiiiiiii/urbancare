# 🏢 UrbanCare — AI-Powered Society Maintenance Tracker

[![Node.js](https://img.shields.io/badge/Node.js-18+-68A063?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.x-010101?style=flat-square&logo=socket.io)](https://socket.io)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](LICENSE)

> A production-grade society maintenance platform with AI categorization, real-time WebSocket updates, recurring complaint intelligence, PWA support, and a beautiful glassmorphism UI.

**[🚀 Live Demo](https://urbancare-mocha.vercel.app) · [📋 API Docs](#api-documentation) · [🛠 Setup Guide](#setup-guide) · [📐 System Design](#system-design)**

---

## ✨ What Makes UrbanCare Different

| Feature | Generic Apps | UrbanCare |
|---|---|---|
| Complaint Categorization | Manual dropdown | 🤖 Gemini AI auto-suggests |
| Status Updates | Page refresh | ⚡ Real-time via WebSockets |
| Repeat Issues | No detection | 🔁 Recurring intelligence engine |
| Notifications | None | 📧 Email + 📱 PWA push |
| Admin Oversight | Basic list | 🔒 Full audit log + CSV export |
| Analytics | None | 📊 Live charts + overdue detection |

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express.js | REST API server |
| MongoDB + Mongoose | Database with indexed schemas |
| Socket.io | Real-time bidirectional events |
| JWT (Access + Refresh) | Stateless authentication |
| Multer + Cloudinary | Photo upload with auto-compression |
| Resend API | Transactional emails |
| Google Gemini AI | Complaint categorization + priority |
| node-cron | Overdue + recurring detection |
| web-push | PWA push notifications |
| helmet + cors + rate-limiter | Security middleware |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | Fast SPA |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations |
| Socket.io-client | Real-time listener |
| Recharts | Dashboard analytics |
| React Hot Toast | Notifications |

---

## 🗂 Project Structure

```
urbancare/
├── server/
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   ├── cloudinary.js            # Photo upload setup
│   │   ├── email.js                 # Resend email templates
│   │   └── gemini.js                # Gemini AI client
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── complaint.controller.js
│   │   ├── notice.controller.js
│   │   ├── audit.controller.js
│   │   └── config.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js       # JWT + role guard
│   │   └── audit.middleware.js      # Auto action logging
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Complaint.model.js
│   │   ├── Notice.model.js
│   │   ├── AuditLog.model.js
│   │   └── Config.model.js
│   ├── routes/
│   ├── jobs/
│   │   └── overdue-recurring.job.js # Cron every 6 hours
│   ├── sockets/
│   │   └── index.js                 # Socket.io rooms
│   ├── .env.example
│   └── index.js
│
└── client/
    └── src/
        ├── api/axios.js
        ├── components/
        │   ├── layout/Navbar.jsx
        │   ├── ui/Badges.jsx
        │   ├── StatusTimeline.jsx
        │   └── AIChip.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── SocketContext.jsx
        └── pages/
            ├── Landing.jsx
            ├── Login.jsx / Register.jsx
            ├── ResidentDashboard.jsx
            ├── MyComplaints.jsx
            ├── RaiseComplaint.jsx
            ├── Notices.jsx
            ├── AdminDashboard.jsx
            ├── AdminComplaints.jsx
            ├── AdminNotices.jsx
            ├── AdminResidents.jsx
            └── AdminAudit.jsx
```

---

## ⚡ Setup Guide

### Prerequisites
- Node.js v18+
- npm v9+
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Paridhiiiiiii/urbancare.git
cd urbancare
```

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Fill in your .env values (see Environment Variables below)
npm run dev
```

Server runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd ../client
npm install
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

### 4. Verify Setup

```bash
curl http://localhost:5000/health
# Expected: {"status":"ok","service":"UrbanCare API","version":"1.0.0"}
```

---

## 🔐 Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB Atlas
# Get from: mongodb.com/atlas → Connect → Drivers
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/urbancare?retryWrites=true&w=majority

# JWT
# Generate: node -e "require('crypto').randomBytes(64).toString('hex')"
JWT_ACCESS_SECRET=your_64_char_hex_here
JWT_REFRESH_SECRET=your_different_64_char_hex_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Cloudinary
# Get from: cloudinary.com → Dashboard
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Resend (Email)
# Get from: resend.com → API Keys
RESEND_API_KEY=re_your_key_here
FROM_EMAIL=onboarding@resend.dev

# Google Gemini AI
# Get from: aistudio.google.com → Get API Key
GEMINI_API_KEY=your_gemini_key

# Web Push (PWA)
# Generate: node -e "const wp=require('web-push');const k=wp.generateVAPIDKeys();console.log(k)"
VAPID_PUBLIC_KEY=your_vapid_public
VAPID_PRIVATE_KEY=your_vapid_private
VAPID_EMAIL=mailto:your@email.com

# CORS
CLIENT_URL=http://localhost:5173
```

---

## 📡 API Documentation

**Base URL:** `http://localhost:5000/api`

🔒 = Requires `Authorization: Bearer <token>` header

---

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register resident |
| POST | `/auth/login` | Public | Login, returns tokens |
| POST | `/auth/refresh` | Public | Refresh access token |
| POST | `/auth/logout` | 🔒 | Invalidate refresh token |
| GET | `/auth/me` | 🔒 | Get current user |
| GET | `/auth/residents` | 🔒 Admin | Get all residents |

**Register Request:**
```json
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "password": "securepass123",
  "flatNumber": "A-204",
  "phone": "+91 98765 43210"
}
```

**Login Response:**
```json
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "eyJhbGci...",
  "user": { "_id": "...", "name": "Priya Sharma", "role": "resident" }
}
```

---

### Complaints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/complaints/ai-suggest` | 🔒 | Get AI suggestion |
| POST | `/complaints` | 🔒 Resident | Raise complaint (multipart) |
| GET | `/complaints` | 🔒 | Get complaints (filtered) |
| GET | `/complaints/:id` | 🔒 | Get single with history |
| PATCH | `/complaints/:id/status` | 🔒 Admin | Update status |
| PATCH | `/complaints/:id/priority` | 🔒 Admin | Set priority |
| PATCH | `/complaints/bulk` | 🔒 Admin | Bulk update |
| GET | `/complaints/dashboard` | 🔒 Admin | Analytics data |
| GET | `/complaints/recurring` | 🔒 Admin | Recurring complaints |
| GET | `/complaints/export/csv` | 🔒 Admin | Download CSV |

**AI Suggest Request:**
```json
{ "description": "Water pipe leaking in bathroom" }
```

**AI Suggest Response:**
```json
{
  "suggestion": {
    "category": "Plumbing",
    "priority": "High",
    "reason": "Water leakage causes structural damage"
  }
}
```

**Status Update Request:**
```json
{
  "status": "In Progress",
  "note": "Plumber dispatched, arriving by 5PM"
}
```

**Status Flow:** `Open` → `In Progress` → `Resolved`

**Complaint Query Params:**
```
?status=Open&category=Plumbing&priority=High&isOverdue=true&page=1&limit=20
```

---

### Notices

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/notices` | 🔒 Admin | Post notice |
| GET | `/notices` | 🔒 | Get all notices |
| PATCH | `/notices/:id/pin` | 🔒 Admin | Toggle pin |
| DELETE | `/notices/:id` | 🔒 Admin | Delete notice |

**Post Notice Request:**
```json
{
  "title": "Water Outage - 5th July",
  "body": "Supply disrupted 10AM-2PM for maintenance.",
  "category": "Maintenance",
  "isImportant": true
}
```

> `isImportant: true` auto-pins + emails all residents

---

### Audit Log

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/audit` | 🔒 Admin | Get paginated logs |
| GET | `/audit/export` | 🔒 Admin | Download CSV |

**Query Params:** `?action=status_update&page=1&limit=30`

**Action Types:** `status_update` · `priority_change` · `notice_post` · `notice_delete` · `notice_pin` · `bulk_update` · `config_update`

---

### Config

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/config` | 🔒 | Get thresholds |
| PATCH | `/config/overdue-days` | 🔒 Admin | Set overdue days |
| PATCH | `/config/recurring-threshold` | 🔒 Admin | Set recurring limit |

---

## 🗃 Database Schema

### User
```js
{
  name:             String (required),
  email:            String (unique),
  password:         String (bcrypt, hidden),
  role:             "resident" | "admin",
  flatNumber:       String,
  phone:            String,
  pushSubscription: Object,
  refreshToken:     String (hidden),
  createdAt, updatedAt
}
```

### Complaint
```js
{
  residentId:          ObjectId → User,
  residentName:        String,
  residentEmail:       String,
  flatNumber:          String,
  category:            "Plumbing"|"Electrical"|"Cleaning"|"Security"|"Other",
  description:         String,
  photos:              [String],        // Cloudinary URLs
  priority:            "Low"|"Medium"|"High",
  status:              "Open"|"In Progress"|"Resolved",

  // Append-only history
  statusHistory: [{
    status, note, updatedBy, updatedById, timestamp
  }],

  // AI fields
  aiSuggestedCategory: String,
  aiSuggestedPriority: String,
  aiReason:            String,

  // Intelligence
  isOverdue:           Boolean,
  overdueAt:           Date,
  isRecurringFlagged:  Boolean,
  createdAt, updatedAt
}

// Indexes: residentId, status, isOverdue, { flatNumber + category + createdAt }
```

### Notice
```js
{
  title:        String,
  body:         String,
  postedBy:     ObjectId → User,
  postedByName: String,
  isImportant:  Boolean,
  isPinned:     Boolean,
  category:     "General"|"Maintenance"|"Event"|"Emergency"|"Billing",
  createdAt
}
```

### AuditLog
```js
{
  actorId:       ObjectId → User,
  actorName:     String,
  actorRole:     String,
  action:        String,
  targetId:      String,
  targetType:    "complaint"|"notice"|"config",
  targetLabel:   String,
  previousValue: Mixed,
  newValue:      Mixed,
  ipAddress:     String,
  createdAt
}
```

---

## ⚡ Real-Time Events (Socket.io)

### Client → Server
```js
socket.emit('join', { userId: 'abc', role: 'resident' })
```

### Server → Client

| Event | Payload | Receivers |
|---|---|---|
| `complaint:new` | `{ complaintId, residentName, category }` | Admin |
| `complaint:status_updated` | `{ complaintId, newStatus, note }` | Resident |
| `complaint:overdue_flagged` | `{ count }` | Admin |
| `complaint:recurring_alert` | `{ flatNumber, category, count }` | Admin |
| `notice:new` | `{ title, isImportant }` | Everyone |
| `notice:deleted` | `{ noticeId }` | Everyone |

---

## 🚀 Deployment

### Backend → Render

```
Root Directory: server
Build Command:  npm install
Start Command:  npm start
```

Add all `.env` variables in Render dashboard.

### Frontend → Vercel

```
Root Directory:   client
Build Command:    npm run build
Output Directory: dist
```

Add environment variables:
```
VITE_API_URL    = https://your-app.onrender.com/api
VITE_SOCKET_URL = https://your-app.onrender.com
```

---

## 📐 System Design

### Complaint Lifecycle
```
[Open] → [In Progress] → [Resolved]
  ↑              ↑
  └─ Auto OVERDUE flag (cron, configurable days)
```

Status history uses **append-only array** — never overwrite. Gives complete immutable audit trail.

### Why Socket.io over Polling?
1000 residents polling every 5s = 12,000 req/min. Socket.io uses one persistent connection per client, emits only on change. ~99% server load reduction with true real-time UX.

### Photo Handling
Browser → Multer (memory) → Cloudinary CDN. No disk writes = stateless server = Render compatible. Auto-compression applied via Cloudinary transformations.

### Overdue Detection: Cron vs TTL Index
MongoDB TTL deletes documents — we need to flag them. Scheduled cron with `updateMany` is correct. Runs every 6 hours — acceptable SLA for maintenance platform.

### AI Design Decision
Both AI suggestion AND final choice stored. Enables future accuracy measurement without retraining. That's product thinking, not just feature addition.

---

## 👩‍💻 Author

**Paridhi** — B.Tech CSE (Cybersecurity), PSIT Kanpur

[![GitHub](https://img.shields.io/badge/GitHub-Paridhiiiiiii-181717?style=flat-square&logo=github)](https://github.com/Paridhiiiiiii)

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">

**Built with ❤️ for smarter society management**

⭐ Star this repo if you found it helpful!

</div>
