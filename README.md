# Opportunity Hub — AI Opportunity Portal
### Full-Stack: Node.js + Express + MongoDB + JWT + Chart.js

---

## 📁 Project Structure

```
opportunity-hub/
├── backend/
│   ├── server.js                  # Express entry point
│   ├── package.json
│   ├── .env.example               # Copy to .env and fill in
│   ├── models/
│   │   ├── User.js                # Student profiles + skills
│   │   ├── Opportunity.js         # Internships, scholarships etc.
│   │   └── Application.js         # Tracks student applications
│   ├── controllers/
│   │   ├── authController.js      # Signup / Login / JWT
│   │   ├── opportunityController.js  # CRUD + AI ranking
│   │   ├── applicationController.js  # Apply + tracker
│   │   ├── userController.js      # Profile + resume upload
│   │   ├── analyticsController.js # Real DB aggregations
│   │   └── alertController.js     # Urgent deadlines + new opps
│   ├── routes/
│   │   ├── auth.js
│   │   ├── opportunities.js
│   │   ├── applications.js
│   │   ├── users.js
│   │   ├── analytics.js
│   │   └── alerts.js
│   ├── middleware/
│   │   └── auth.js                # JWT protect + adminOnly
│   └── utils/
│       ├── aiMatch.js             # AI match scoring engine
│       └── seed.js                # Seed 12 real opportunities + demo users
├── frontend/
│   └── index.html                 # Complete SPA (auth + all pages)
└── README.md
```

---

## 🚀 Setup Instructions

### 1. Prerequisites
- Node.js v18+ → https://nodejs.org
- MongoDB Community → https://www.mongodb.com/try/download/community
- Git (optional)

### 2. Configure Environment
```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb://localhost:27017/opportunity_hub
JWT_SECRET=any_random_string_at_least_32_characters_long
PORT=5000
OPENAI_API_KEY=sk-...   # Optional — for AI resume parsing
```

### 3. Install Dependencies
```bash
cd backend
npm install
```

### 4. Start MongoDB
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Windows — run MongoDB from Start Menu or:
mongod --dbpath C:\data\db

# Linux
sudo systemctl start mongod
```

### 5. Seed the Database
```bash
cd backend
node utils/seed.js
```
This creates:
- ✅ 12 real opportunities (DRDO, IBM, Google, IIT Bombay, NHAI, etc.)
- ✅ Admin account: admin@hub.com / admin123
- ✅ Demo student: student@hub.com / student123

### 6. Start the Server
```bash
npm run dev      # Development (auto-restart with nodemon)
# or
npm start        # Production
```

### 7. Open the App
Visit: **http://localhost:5000**

Log in with:
- **Student**: student@hub.com / student123
- **Admin**: admin@hub.com / admin123

---

## 🔗 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | None | Register new student |
| POST | /api/auth/login | None | Login + get JWT |
| GET | /api/opportunities | Optional | AI-ranked list |
| GET | /api/opportunities/:id | Optional | Single opportunity |
| POST | /api/opportunities | Admin | Create opportunity |
| PUT | /api/opportunities/:id | Admin | Update opportunity |
| DELETE | /api/opportunities/:id | Admin | Soft delete |
| POST | /api/applications | Student | Apply to opportunity |
| GET | /api/applications | Student | My applications |
| GET | /api/applications/all | Admin | All applications |
| PATCH | /api/applications/:id/status | Admin | Update status |
| GET | /api/users/profile | Student | Get profile |
| PUT | /api/users/profile | Student | Update profile |
| POST | /api/users/resume | Student | Upload PDF resume |
| GET | /api/analytics/overview | Any | Platform stats |
| GET | /api/analytics/by-branch | Any | Applications by branch |
| GET | /api/analytics/match-distribution | Any | Match score buckets |
| GET | /api/analytics/applications-over-time | Any | Daily application counts |
| GET | /api/alerts | Student | Urgent + new + my updates |

---

## 🤖 AI Match Score Formula

```
matchScore = (skillOverlap × 0.60) + (branchMatch × 0.25) + (yearEligibility × 0.15) − cgpaPenalty

Where:
  skillOverlap     = (matched skills / total required skills) × 100
  branchMatch      = 100 if user branch in allowed branches, else 20
  yearEligibility  = 100 if year within minYear–maxYear, else 30
  cgpaPenalty      = 15 points if user CGPA < minimum required
```

Every authenticated `GET /opportunities` call re-ranks in real time based on the logged-in user's profile.

---

## 🔐 Authentication Flow

1. User signs up → password hashed with bcrypt (salt 12)
2. Login returns a JWT (7 day expiry)
3. Frontend stores JWT in localStorage
4. All protected routes read `Authorization: Bearer <token>`
5. Middleware verifies JWT → attaches `req.user`

---

## 📊 Analytics (Real Data)

Charts are powered by **Chart.js** with data from MongoDB aggregation pipelines:
- **Applications by Branch** — bar chart, grouped by user.branch
- **AI Match Distribution** — doughnut, bucketed into 0-60/60-75/75-90/90-100
- **Applications Over Time** — line chart, daily counts

Charts appear after the first applications are submitted.

---

## 📄 Resume Analyzer

Upload a PDF → backend extracts text with `pdf-parse` → if OpenAI key is set, GPT-3.5 extracts skills → else falls back to keyword matching against 50+ common tech skills. Click extracted skills to add them to your profile.

---

## 🔔 Smart Alerts

- **Urgent**: Active opportunities with deadline ≤ 7 days
- **New This Week**: Opportunities created in last 7 days
- **My Updates**: Student's own application status changes
- Notification badge on bell icon shows urgent count

---

## 📱 Mobile Responsive

- Hamburger menu for sidebar on screens < 900px
- Single-column opportunity grid on mobile
- Touch-friendly tap targets

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML + CSS + Vanilla JS (SPA) |
| Charts | Chart.js (CDN) |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Resume AI | pdf-parse + OpenAI API (optional) |
| Dev Server | nodemon |
