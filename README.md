# Sutra — Student Performance Tracker

Sutra is a role-based student performance tracking application for students, faculty, parents, and administrators. It provides account access, student profile management, marks entry and viewing, and basic user administration through a React web app and an Express API backed by PostgreSQL.

## Features

- **Authentication and roles:** Sign up and log in as a student, faculty member, parent, or administrator. Passwords are hashed with bcrypt; successful logins return a JWT.
- **Student dashboard:** View a student profile and marks, alongside performance charts and summary cards.
- **Profile management:** Students can view and update their name, college, department, year, date of birth, and additional details.
- **Faculty dashboard:** Submit marks for a student by student or profile ID, subject, semester, and numeric mark.
- **Parent dashboard:** View marks for a linked student, subject to the parent-to-student association.
- **Admin dashboard:** View registered users and a role breakdown.
- **Role-protected access:** Protected frontend routes and backend middleware restrict dashboard and API access by role.
- **Landing page:** Product overview, role descriptions, feature cards, and demo charts.

> **Current demo limitations:** Some dashboard summary values and charts are sample UI data, not calculated from stored attendance or marks. The parent dashboard currently requests marks for profile ID `1`; it should be wired to the authenticated parent's linked student before using it with other accounts.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite 7, React Router, Axios, Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL, Prisma ORM |
| Authentication | bcrypt password hashing, JWT |

## Architecture

```mermaid
flowchart LR
    Browser["Browser / React SPA"]
    Router["React Router"]
    Auth["AuthContext<br/>JWT in localStorage"]
    API["Axios API client"]
    Server["Express API<br/>JSON + CORS"]
    Middleware["JWT authentication<br/>Role authorization"]
    Routes["Route handlers<br/>auth · profile · marks · users"]
    Prisma["Prisma ORM"]
    DB[("PostgreSQL")]

    Browser --> Router
    Router --> Auth
    Auth --> API
    API -->|"HTTP /api + Bearer token"| Server
    Server --> Middleware
    Middleware --> Routes
    Routes --> Prisma
    Prisma --> DB
```

The frontend is a single-page application. `AuthContext` manages the login state and Axios attaches the stored bearer token to API requests. Express mounts the API routers under `/api`; authentication middleware verifies JWTs and role middleware checks permissions. Route handlers read and write PostgreSQL data through Prisma.

### Data model

- **User:** Email, bcrypt-hashed password, role, and account timestamps.
- **StudentProfile:** Optional student details, associated with one user. A parent can be linked to a student profile.
- **Mark:** Subject, score, semester, and the associated student profile.
- **Role:** `student`, `faculty`, `admin`, or `parent`.

## Project structure

```text
.
├── backend/
│   ├── prisma/                 # Prisma schema and database migrations
│   └── src/
│       ├── middleware/         # JWT and role authorization
│       ├── routes/             # Auth, profile, marks, and user APIs
│       ├── seed.js             # Local sample accounts and marks
│       └── server.js           # Express app and API setup
└── frontend/
    └── src/
        ├── components/         # Shared navigation and route guards
        ├── context/            # Authentication state and API client
        ├── layouts/            # Root and dashboard layouts
        └── pages/              # Landing, login, signup, and dashboards
```

## Getting started

### Prerequisites

- Node.js compatible with Vite 7 (Node.js `20.19+` or `22.12+`)
- npm
- A running PostgreSQL database

### 1. Configure the backend

Create `backend/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/sutra?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=8000
CORS_ORIGIN="http://localhost:5173"
```

Replace the database username, password, and database name with values for your PostgreSQL instance. Keep `.env` files and production secrets out of version control. The application has a development fallback JWT secret; always set a strong `JWT_SECRET` outside local development.

Install backend dependencies, generate the Prisma client, and apply migrations:

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
```

To insert local sample accounts, a sample student profile, and marks:

```bash
npm run seed
```

The seed script uses demo passwords and is for local development only. Do not rely on seeded credentials in a deployed environment.

### 2. Configure and run the frontend

The frontend defaults to `http://localhost:8000/api`. If your backend API is hosted elsewhere, create `frontend/.env`:

```env
VITE_API_URL="http://localhost:8000/api"
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (by default, `http://localhost:5173`). Start the backend in its own terminal:

```bash
cd backend
npm run dev
```

The backend health check is available at `http://localhost:8000/api/health`.

## API overview

All API routes are prefixed with `/api`. Endpoints marked as protected require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Check backend health |
| `POST` | `/auth/signup` | Public | Create an account; creates a student profile for student accounts |
| `POST` | `/auth/login` | Public | Authenticate and receive an access token |
| `GET` | `/profile` | Authenticated roles | Get the current student's profile or basic account details |
| `PUT` | `/profile/update` | Student | Update the current student's profile |
| `POST` | `/marks/upload` | Faculty, admin | Add marks for a student |
| `GET` | `/marks/student/:id` | Authenticated roles | Get marks for a student profile, subject to student/parent ownership checks |
| `GET` | `/users` | Admin | List users with their roles |

The profile update endpoint accepts date of birth as `YYYY-MM-DD` (preferred) or legacy `DD/MM/YYYY`.

## Useful commands

From `frontend/`:

```bash
npm run dev       # Start the Vite development server
npm run build     # Create a production build in dist/
npm run preview   # Preview the production build
npm run lint      # Run ESLint
```

From `backend/`:

```bash
npm run dev             # Start Express with nodemon
npm start               # Start Express
npm run prisma:generate # Generate Prisma Client
npm run prisma:migrate  # Apply development migrations
npm run seed             # Insert local sample data
```
