# FUTURE_FS_02 — Client Lead Management System (Mini CRM)

A full-stack, production-ready **Client Lead Management System (Mini CRM)** built with React, Node.js, Express, and MongoDB, designed with a **Minimal Luxury** editorial aesthetic.

Built for the **Future Interns — Full Stack Web Development Internship (Task 2)**.

---

## Project Overview

Businesses and independent studios frequently receive client inquiries through website contact forms, LinkedIn, referrals, and social channels. Without a structured system, inquiries get buried in email threads and follow-ups are missed.

**LEADORA (`FUTURE_FS_02`)** solves this by providing:
- A **Public Website Contact Form** (`/contact`) that validates visitor inquiries and persists them directly to MongoDB as `NEW` leads.
- A **Protected Admin CRM Dashboard** (`/dashboard`) with real-time pipeline statistics, status distribution, recent leads, and upcoming follow-ups.
- Full **Lead Lifecycle Management** (Create, Read, Update, Delete, Search, Filter, Sort, Pagination, Notes History, and Follow-up Scheduling).

---

## Problem Statement

Manual tracking of client inquiries in spreadsheets or email inboxes leads to delayed responses, lost context, and missed follow-ups. This application centralizes lead capture, internal notes, status progression (`NEW` → `CONTACTED` → `CONVERTED`), and follow-up reminders in a secure, responsive web application.

---

## Key Features

- **Minimal Luxury UI/UX**: Warm Ivory (`#F8F7F3`), White (`#FFFFFF`), Deep Charcoal (`#202020`), Soft Beige (`#D8CCB8`), thin `1px` borders, editorial serif headings, and responsive desktop/tablet/mobile layouts.
- **Secure Admin Authentication**:
  - Bcrypt password hashing (`bcryptjs`)
  - JWT-based stateless authentication (`jsonwebtoken`)
  - Protected backend routes & React `ProtectedRoute` guard
  - Show/hide password toggle, profile & password management in Settings
- **Real-Time CRM Dashboard**:
  - Total Leads, New Leads, Contacted Leads, Converted Leads, and Conversion Rate calculated from live MongoDB records
  - Pipeline status distribution bars, Recent Leads table, Upcoming Follow-ups, and Quick Actions
- **Complete Lead Management (CRUD)**:
  - Search by name or email, filter by status (`NEW`, `CONTACTED`, `CONVERTED`) and source (`Website Contact Form`, `LinkedIn`, `Referral`, `Social Media`, `Other`), sort by date, and paginate
  - Dedicated Lead Details page with preserved Note history and Follow-up schedule
  - Overdue follow-up highlighting and completion toggling
  - Native accessible confirmation dialog before deleting a lead
- **Public Contact Form**:
  - Validated inquiry submission (`POST /api/contact`) that automatically sets status `NEW` and source `Website Contact Form`

---

## Screenshots

> Add screenshots of your running application here before final submission:
> - `docs/screenshots/dashboard.png` — CRM Dashboard
> - `docs/screenshots/leads.png` — Leads Management Table
> - `docs/screenshots/lead-details.png` — Lead Details, Notes & Follow-ups
> - `docs/screenshots/contact-form.png` — Public Website Contact Form

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router v7, Vite, Lucide React, HTML5, CSS3 (Custom Design System) |
| **Backend** | Node.js, Express.js, Helmet, CORS |
| **Database** | MongoDB, Mongoose |
| **Authentication & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Environment Variables (`dotenv`) |
| **Testing** | Node.js Test Runner (`node:test`), Supertest, `mongodb-memory-server` |

---

## Project Structure

```text
FUTURE_FS_02-/
├── backend/
│   ├── config/
│   │   ├── db.js                 # MongoDB / Mongoose connection handler
│   │   └── env.js                # Environment variable loader & validator
│   ├── controllers/
│   │   ├── authController.js     # Login, logout, profile, password update
│   │   ├── contactController.js  # Public contact form lead creation
│   │   ├── dashboardController.js# Live stats & recent leads
│   │   ├── followUpController.js # Follow-up CRUD & completion
│   │   ├── leadController.js     # Lead CRUD, search, filter, pagination
│   │   └── noteController.js     # Lead notes history
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT Bearer verification
│   │   ├── errorMiddleware.js    # Centralized error & 404 handlers
│   │   └── validateMiddleware.js # ObjectId, email & date validators
│   ├── models/
│   │   ├── Admin.js
│   │   ├── FollowUp.js
│   │   ├── Lead.js
│   │   └── Note.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── followUpRoutes.js
│   │   └── leadRoutes.js
│   ├── scripts/
│   │   └── seedAdmin.js          # Secure CLI script to create initial admin
│   ├── tests/
│   │   └── api.test.js           # Automated API integration test suite
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/           # Sidebar, Topbar, ConfirmDialog, LeadForm, etc.
│   │   ├── context/              # AuthContext, ToastContext
│   │   ├── hooks/                # useAuth, useToast, useDocumentTitle
│   │   ├── layouts/              # AdminLayout
│   │   ├── pages/                # 10 application pages
│   │   ├── services/             # Fetch API client & domain services
│   │   ├── styles/               # Minimal Luxury CSS tokens & stylesheets
│   │   ├── utils/                # Date & formatting helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json               # SPA routing rewrite for Vercel
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/swathi-mani-13/FUTURE_FS_02.git
cd FUTURE_FS_02
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your MongoDB Atlas URI, a strong `JWT_SECRET`, and your initial admin credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/future_fs_02_crm?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=Swathi M
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourStrongPassword123!
```

#### Create the Initial Admin Account

No admin passwords are ever hardcoded in the frontend. Run the secure seed script once after configuring `backend/.env`:

```bash
npm run seed:admin
```

#### Run Backend Server & Tests

```bash
# Development (watch mode)
npm run dev

# Production
npm start

# Run automated API integration tests
npm test
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

For local development, `frontend/.env` can use:

```env
VITE_API_URL=http://localhost:5000/api
```

Run the frontend development server:

```bash
npm run dev
```

Visit:
- **Public Contact Form**: `http://localhost:5173/contact`
- **Admin Login**: `http://localhost:5173/login`
- **Admin Dashboard**: `http://localhost:5173/dashboard`

---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate admin and return JWT |
| `POST` | `/api/auth/logout` | Protected | Log out current admin session |
| `GET` | `/api/auth/me` | Protected | Get authenticated admin profile |
| `PUT` | `/api/auth/profile` | Protected | Update admin name/email |
| `PUT` | `/api/auth/password` | Protected | Change admin password |

### Leads & Notes
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/leads` | Protected | List leads with `search`, `status`, `source`, `sort`, `page`, `limit` |
| `GET` | `/api/leads/:id` | Protected | Get single lead with notes and follow-ups |
| `POST` | `/api/leads` | Protected | Create a new lead |
| `PUT` | `/api/leads/:id` | Protected | Update lead details or status |
| `DELETE` | `/api/leads/:id` | Protected | Delete lead and cascade notes/follow-ups |
| `GET` | `/api/leads/:id/notes` | Protected | Get notes for a lead |
| `POST` | `/api/leads/:id/notes` | Protected | Add a note to a lead |

### Follow-ups & Dashboard
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/followups` | Protected | List follow-ups (optional `status`, `leadId`) |
| `POST` | `/api/followups` | Protected | Schedule a new follow-up |
| `PUT` | `/api/followups/:id` | Protected | Update follow-up date, notes, or completion status |
| `GET` | `/api/dashboard/stats` | Protected | Get live KPIs, source breakdown, and upcoming follow-ups |
| `GET` | `/api/dashboard/recent-leads` | Protected | Get most recent leads |

### Public
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/contact` | Public | Submit public contact form (creates `NEW` lead) |
| `GET` | `/api/health` | Public | API health check |

---

## Deployment Instructions

### 1. Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for cloud hosting or specific IPs).
3. Copy the connection string into `MONGODB_URI`.

### 2. Backend (Render / Railway)
1. Deploy the `backend` directory as a Node.js Web Service.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Set environment variables: `PORT`, `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` (your Vercel frontend URL).
5. Run `npm run seed:admin` once via the platform shell to create the initial admin user.

### 3. Frontend (Vercel)
1. Import the repository into [Vercel](https://vercel.com) and set the **Root Directory** to `frontend`.
2. Framework Preset: `Vite`.
3. Add environment variable `VITE_API_URL=https://your-backend-url.onrender.com/api`.
4. Deploy (`frontend/vercel.json` handles React Router SPA rewrites automatically).

---

## Developer Information

- **Developer**: Swathi M
- **GitHub**: [@swathi-mani-13](https://github.com/swathi-mani-13)
- **Repository**: [https://github.com/swathi-mani-13/FUTURE_FS_02](https://github.com/swathi-mani-13/FUTURE_FS_02)
- **Internship**: Future Interns
- **Domain**: Full Stack Web Development
- **Task**: Task 2 – Client Lead Management System (Mini CRM)
