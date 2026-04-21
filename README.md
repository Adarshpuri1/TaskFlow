# TaskFlow — Full Stack Task Management System

![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=flat-square)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green?style=flat-square)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

A production-ready full-stack Task Management application built as a Backend Developer Internship assignment. Features JWT authentication, role-based access control, REST API with versioning, and a polished React frontend.

---

## 📁 Project Structure

```
taskflow/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, me, updatePassword
│   │   ├── taskController.js      # CRUD + stats for tasks
│   │   └── userController.js      # Admin user management
│   ├── middleware/
│   │   ├── auth.js                # JWT protect + role authorize
│   │   ├── errorHandler.js        # Global error handler
│   │   └── validate.js            # express-validator bridge
│   ├── models/
│   │   ├── User.js                # Mongoose User schema
│   │   └── Task.js                # Mongoose Task schema
│   ├── routes/
│   │   ├── authRoutes.js          # /api/v1/auth/*
│   │   ├── taskRoutes.js          # /api/v1/tasks/*
│   │   └── userRoutes.js          # /api/v1/users/*
│   ├── swagger/
│   │   └── swagger.js             # Swagger/OpenAPI 3.0 spec
│   ├── utils/
│   │   ├── asyncHandler.js        # Async error wrapper
│   │   ├── ErrorResponse.js       # Custom error class
│   │   └── sendResponse.js        # Standardised JSON response
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js                  # Entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskCard.js        # Task card with edit/delete
│   │   │   ├── TaskCard.module.css
│   │   │   ├── TaskModal.js       # Create/edit task modal
│   │   │   ├── TaskModal.module.css
│   │   │   ├── Toast.js           # Success/error notifications
│   │   │   └── Toast.module.css
│   │   ├── context/
│   │   │   └── AuthContext.js     # JWT auth state + helpers
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Auth.module.css    # Shared auth page styles
│   │   │   └── Dashboard.js      # Main task dashboard
│   │   ├── services/
│   │   │   └── api.js             # Axios instance + all API calls
│   │   ├── App.js                 # Routes + auth guards
│   │   ├── index.js
│   │   └── index.css              # Global CSS variables
│   ├── .env.example
│   └── package.json
│
├── postman_collection.json        # Ready-to-import Postman collection
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or [Atlas](https://cloud.mongodb.com))
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/taskflow.git
cd taskflow

# Backend
cd backend
npm install
cp .env.example .env   # Edit with your values

# Frontend (new terminal)
cd ../frontend
npm install
cp .env.example .env
```

### 2. Configure Environment

**`backend/.env`**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**`frontend/.env`**
```env
REACT_APP_API_URL=http://localhost:5000/api/v1
```

### 3. Run

```bash
# Backend (from /backend)
npm run dev

# Frontend (from /frontend)
npm start
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Swagger Docs:** http://localhost:5000/api-docs
- **Health Check:** http://localhost:5000/health

---

## 🔐 Authentication & Authorization

JWT tokens are issued on login/register and must be sent in every protected request:

```
Authorization: Bearer <token>
```

### Roles
| Role  | Permissions |
|-------|-------------|
| `user`  | CRUD on own tasks only |
| `admin` | CRUD on ALL tasks, view all users, manage roles, view stats |

> **Note:** To create an admin, register normally then update the `role` field in MongoDB directly, or use another admin account via `PUT /api/v1/users/:id/role`.

---

## 📡 API Reference

### Base URL: `http://localhost:5000/api/v1`

All responses follow this structure:
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

---

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ✗ | Register new user |
| POST | `/auth/login` | ✗ | Login, returns JWT |
| GET  | `/auth/me` | ✓ | Get current user |
| PUT  | `/auth/updatepassword` | ✓ | Change password |

**Register:**
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login:**
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

---

### Task Endpoints

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET    | `/tasks` | ✓ | any | Get tasks (paginated, filterable) |
| GET    | `/tasks/:id` | ✓ | any | Get single task |
| POST   | `/tasks` | ✓ | any | Create task |
| PUT    | `/tasks/:id` | ✓ | owner/admin | Update task |
| DELETE | `/tasks/:id` | ✓ | owner/admin | Delete task |
| GET    | `/tasks/stats` | ✓ | admin | Aggregate stats |

**Query Parameters for GET /tasks:**
| Param | Type | Example | Description |
|-------|------|---------|-------------|
| `status` | string | `todo` | Filter by status |
| `priority` | string | `high` | Filter by priority |
| `search` | string | `bug` | Search title |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Items per page |
| `sort` | string | `-createdAt` | Sort field (- = desc) |

**Create Task:**
```http
POST /api/v1/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Fix login bug",
  "description": "Email validation broken on mobile",
  "status": "todo",
  "priority": "high",
  "dueDate": "2024-12-31T00:00:00.000Z",
  "tags": ["bug", "frontend"]
}
```

---

### User Endpoints (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/users` | Get all users |
| GET    | `/users/:id` | Get single user |
| PUT    | `/users/:id/role` | Update user role |
| DELETE | `/users/:id` | Deactivate user |

---

## 🗃️ MongoDB Schemas

### User Schema
```js
{
  name:      String (2-50 chars, required)
  email:     String (unique, required)
  password:  String (hashed, min 6 chars, select: false)
  role:      Enum ['user', 'admin'] (default: 'user')
  isActive:  Boolean (default: true)
  lastLogin: Date
  timestamps: true
}
```

### Task Schema
```js
{
  title:       String (3-100 chars, required)
  description: String (max 500 chars)
  status:      Enum ['todo', 'in-progress', 'completed'] (default: 'todo')
  priority:    Enum ['low', 'medium', 'high'] (default: 'medium')
  dueDate:     Date
  tags:        [String]
  user:        ObjectId ref 'User' (required)
  timestamps:  true
}
```

---

## ⚡ Scalability Architecture

### Current Architecture
```
Client → Nginx → Node.js (Express) → MongoDB
```

### Production-Ready Scaling Path

#### 1. Microservices Decomposition
Split the monolith into independent services:
- **Auth Service** — handles login, JWT issuance, token refresh
- **Task Service** — CRUD operations, business logic
- **Notification Service** — email/push alerts for due dates
- **User Service** — profile management, role administration

Each service owns its own database and communicates via **REST** or a **message queue** (RabbitMQ / Kafka).

#### 2. Caching Layer
Add **Redis** to reduce MongoDB reads:
```
GET /tasks → Redis cache → MongoDB (on miss)
```
- Cache user sessions and frequently-queried task lists
- TTL-based invalidation (e.g., 5 min for task lists)
- Rate-limit counters stored in Redis

#### 3. Load Balancing
Run **N instances** of each service behind **Nginx** or **AWS ALB**:
```
Internet → Load Balancer → [App Instance 1]
                         → [App Instance 2]
                         → [App Instance N]
```
- Stateless design (JWT, not sessions) makes horizontal scaling trivial
- PM2 Cluster mode for single-server multi-core usage

#### 4. Database Scaling
- **Replica Sets** for read scaling and high availability
- **Sharding** by `userId` for task data at very high scale
- **Atlas** managed service for auto-scaling and backups

#### 5. Infrastructure
```
GitHub Actions CI/CD
    → Docker build
    → Push to ECR / Docker Hub
    → Deploy to ECS / Kubernetes
```

---

## 🧪 Postman Collection

Import `postman_collection.json` into Postman. The login request automatically saves the JWT token as a collection variable — all subsequent requests use it automatically.

---

## 🛡️ Security Features

- **Helmet.js** — HTTP security headers
- **CORS** — Restricted to frontend origin
- **Rate Limiting** — 100 req / 15 min per IP
- **bcrypt** — Password hashing (12 salt rounds)
- **JWT** — Short-lived tokens (7d default)
- **Input Validation** — express-validator on all endpoints
- **Mongoose Sanitization** — Schema-level type enforcement

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Docs | Swagger / OpenAPI 3.0 |
| Frontend | React 18 + React Router 6 |
| HTTP Client | Axios |
| Styling | CSS Modules |

---

## 📜 License

MIT © 2024 TaskFlow
#   T a s k F l o w  
 