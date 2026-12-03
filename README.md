# Smart Citizen Grievance System (SCGS)

A complete, responsive civic grievance web application enabling citizens aged 16+ to report public defects (potholes, water pipeline bursts, power hazards, garbage overflow, etc.), while municipal administrators and department officers verify, assign, investigate, and resolve grievances with photographic proof and transparent public tracking.

---

## 🏛️ System Architecture

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Leaflet & React-Leaflet (OpenStreetMap), Recharts, React Hot Toast.
- **Backend**: Node.js, Express REST API, JSON Web Token (JWT) authentication, Role-Based Access Control (RBAC).
- **Database**: SQLite managed via Prisma ORM (schema is portable to PostgreSQL).
- **File Storage**: Multer local disk storage (`backend/uploads/`) with mime-type filtering and 5MB size limits.
- **Maps**: Interactive Leaflet maps with HTML5 Geolocation API auto-detection and click-to-pin coordinate picker.

---

## 👥 User Roles & Permissions

| Role | Permissions & Capabilities |
| :--- | :--- |
| **Citizen** | Register (Must be 16+ years old), login, submit grievance with photos & GPS coordinates, track complaints by ID, access "My Complaints" dashboard with category & status filters. |
| **Admin** | Access administrative analytics dashboard, review all complaints, verify complaints, reject out-of-scope issues with mandatory reasons, assign grievances to departments & officers, manage departments and officer accounts. |
| **Department Officer** | Access department-scoped queue (Roads, Water, Electricity), advance workflow (`Assigned` → `In Progress` → `Resolved`), record resolution remarks, and upload on-site completion proof photo. |

---

## 🔄 Complaint Resolution Flow

```
SUBMITTED ──────────────> VERIFIED ──────────────> ASSIGNED ──────────────> IN_PROGRESS ──────────────> RESOLVED
    │                     (Admin Approval)       (Dept Dispatch)       (Field Crew Dispatched)   (Work Completed + Photo)
    │
    └───────────────────> REJECTED
                          (Out of scope with mandatory reason)
```
*Every transition is recorded with timestamp, actor name, actor role, and remarks in the audit trail.*

---

## 🔑 Demo Login Credentials

The database seeder comes pre-loaded with realistic accounts and 10+ initial complaints. The login screen also features **1-click quick-fill buttons** for fast evaluation:

| Role | Name | Email | Password | Department / Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Super Admin | `admin@scgs.gov` | `Admin@123` | Full Municipal Administrative Access |
| **Officer** | Vikram Singh | `officer.roads@scgs.gov` | `Officer@123` | Roads & Infrastructure (`RDS`) |
| **Officer** | Anjali Desai | `officer.water@scgs.gov` | `Officer@123` | Water Supply & Drainage (`WTR`) |
| **Officer** | Karan Mehra | `officer.electricity@scgs.gov` | `Officer@123` | Electricity & Streetlights (`ELE`) |
| **Citizen** | Rahul Sharma | `rahul@example.com` | `Citizen@123` | DOB: 1995-05-12 (Age: 31) |
| **Citizen** | Priya Patel | `priya@example.com` | `Citizen@123` | DOB: 2004-11-20 (Age: 22) |

---

## 🚀 Quick Setup & Run Instructions

### Prerequisites
- Node.js (v18+ or LTS)
- npm (v9+)

### 1. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Initialize SQLite database and generate Prisma Client
npx prisma db push

# Populate demo departments, officers, citizens, and sample grievances
node prisma/seed.js

# Start backend server (runs on http://localhost:5000)
npm run start
```

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server (runs on http://localhost:5173)
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

---

## ☁️ Cloud Deployment (Render)

This repository includes a unified production setup (`package.json` + `render.yaml`) where the Express server serves both `/api/*`, `/uploads/*`, and the built React frontend (`frontend/dist`), and automatically initializes and seeds the SQLite database on first boot.

### Deploy via Render Blueprint (Recommended)
1. Open Render Blueprints: https://dashboard.render.com/blueprint/new?repo=https://github.com/sandeephugar564/smart-citizen-grievance-portal
2. Sign in with GitHub and authorize the repository (`smart-citizen-grievance-portal`).
3. Click **Apply** — Render reads `render.yaml`, builds the backend & frontend (`npm run build`), generates `JWT_SECRET`, and starts the live web service (`npm start`).

### Manual Render Web Service Settings
- **Runtime**: Node
- **Build Command**: `npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Environment Variables**:
  - `NODE_VERSION=20`
  - `DATABASE_URL=file:./dev.db`
  - `JWT_SECRET=<your-secure-secret>`
  - `JWT_EXPIRES_IN=7d`

> **Note on Persistence**: Render's free tier uses an ephemeral filesystem (resets on redeploy/spin-down; the app automatically re-seeds demo data on startup). For persistent user data across deploys, attach a Render Persistent Disk or switch `backend/prisma/schema.prisma` to `postgresql`.

---

## 🧪 Automated End-to-End Test Suite

Run the comprehensive test script to verify all 17 critical acceptance criteria across roles:

```bash
cd backend
node test-suite.js
```

### Verified Checks:
1. API Health Check (`GET /api/health`)
2. Underage Registration Rejection (Age < 16 blocked with 400 Bad Request)
3. Valid Citizen Registration (Age >= 16 allowed with 201 Created)
4. Admin Authentication & JWT Generation
5. Department Officer Authentication & Scope
6. RBAC Route Protection (Citizen forbidden from Admin routes with 403)
7. Grievance Submission with GPS Coordinates & Image Upload
8. Unique Tracking ID Generation (`SCGS-YYYY-NNNNNN`)
9. Public Tracking by ID with Status Timeline Logs
10. Admin Verification Workflow (`SUBMITTED` → `VERIFIED`)
11. Admin Department & Officer Assignment (`VERIFIED` → `ASSIGNED`)
12. Officer Department-Scoped Queue Isolation
13. Status Progression (`ASSIGNED` → `IN_PROGRESS`)
14. Final Resolution with Photo Proof Upload (`IN_PROGRESS` → `RESOLVED`)
15. Mandatory Reason Enforcement on Rejections (`REJECTED`)
16. Analytics Dashboard Aggregations & Category Breakdown
17. Frontend Vite Web Server Responsive Check

---

## 📁 Project Directory Layout

```
smart citizen gravence/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # SQLite data schema
│   │   ├── seed.js             # Demo data populator
│   │   └── dev.db              # SQLite local database
│   ├── src/
│   │   ├── config/             # DB & Multer upload config
│   │   ├── controllers/        # Auth, Complaints, Admin, Officer, Analytics
│   │   ├── middlewares/        # JWT auth, RBAC, error handler
│   │   ├── routes/             # Express API routes
│   │   ├── utils/              # 16+ Age validator, SCGS ID generator
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # Server listen entrypoint
│   ├── test-suite.js           # Automated end-to-end test runner
│   └── uploads/                # Local storage for images
├── frontend/
│   ├── src/
│   │   ├── components/         # Navbar, Footer, StatusBadge, Maps, Charts
│   │   ├── context/            # AuthContext (JWT, user, roles)
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx         # Hero, quick search, workflow
│   │   │   ├── LoginPage.jsx           # Sign in with 1-click demo buttons
│   │   │   ├── RegisterPage.jsx        # 16+ Age verified registration
│   │   │   ├── TrackComplaintPage.jsx  # Public grievance status tracker
│   │   │   ├── citizen/                # Submit grievance, My Complaints
│   │   │   ├── admin/                  # Analytics, review queue, depts/officers
│   │   │   └── officer/                # Department queue & resolution modal
│   │   ├── services/api.js             # Axios client with JWT interceptor
│   │   ├── App.jsx                     # Route declarations & ProtectedRoute
│   │   └── index.css                   # Tailwind base & Leaflet styles
│   ├── vite.config.js                  # Vite bundler & API proxy
│   └── package.json
└── README.md
```

---

## 📑 License & Civic Compliance
Licensed under the MIT License for public municipal governance and civic modernization.
