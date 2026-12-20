# TaskFlow

TaskFlow is a full-stack task and project management application. It helps teams organize work by creating projects, adding members, creating and assigning tasks, tracking status and priority, setting due dates, viewing dashboard statistics, and managing tasks on a Kanban board — all with secure authentication.

## Project Overview

TaskFlow is a modern SaaS-style project-management platform built with a Node.js/Express backend and a React 19 frontend. It provides end-to-end task lifecycle management: from user registration and login to project creation, member management, task assignment, Kanban-style status tracking, and dashboard analytics.

## Key Features

- **Authentication** — User registration, login, logout, session refresh, and protected routes. Access tokens are held in memory; refresh tokens are stored in an HttpOnly cookie.
- **Dashboard** — View total projects, total tasks, completed tasks, overdue tasks, upcoming deadlines, and recent projects.
- **Project Management** — Create, list, view, update, and delete projects. Each project has an owner and a list of members with roles (owner/member).
- **Task Management** — Create, view, edit, and delete tasks within a project.
- **Task Assignment** — Assign tasks to project members (only project members can be assignees).
- **Status Tracking** — Track tasks with statuses: `Todo`, `In Progress`, `In Review`, `Done`.
- **Priorities** — Assign priority levels: `Low`, `Medium`, `High`, `Urgent`.
- **Due Dates** — Set due dates on tasks; overdue tasks are flagged visually.
- **Access Control** — Project owners can update/delete projects and delete tasks. Any project member can create and update tasks within a project they belong to. Members can view tasks but cannot modify projects owned by others. Users cannot access tasks belonging to another project (returns 404).
- **Drag-and-Drop Kanban** — View all tasks across projects on a Kanban board with Todo, In Progress, In Review, and Done columns. Drag tasks between columns to update status, synchronized with the backend.
- **Activity Logging** — Project and task actions (create, update, delete, assign, status change) are logged.

## Screenshots

| Page | Screenshot |
|------|------------|
| Login | ![Login](docs/screenshots/login.png) |
| Register | ![Register](docs/screenshots/register.png) |
| Dashboard | ![Dashboard](docs/screenshots/dashboard.png) |
| Projects | ![Projects](docs/screenshots/projects.png) |
| Project Details | ![Project Details](docs/screenshots/project-details.png) |
| Tasks Board | ![Tasks Board](docs/screenshots/tasks-board.png) |

## Implemented vs. In Progress

The following table distinguishes fully implemented features from those that are partially built or planned.

| Feature | Backend API | Frontend UI | Status |
|---------|-------------|-------------|--------|
| Authentication (register, login, logout, me, refresh) | ✅ Implemented | ✅ Implemented (Login, Register pages) | Complete |
| Protected routes | ✅ Middleware | ✅ `ProtectedRoute` component | Complete |
| Dashboard statistics | ✅ API data | ✅ `Dashboard` page | Complete |
| Project CRUD | ✅ Implemented | ✅ `ProjectsPage`, `ProjectDetails` | Complete |
| Project membership (add/remove members) | ✅ Implemented | ✅ `ProjectDetails` member section | Complete |
| Task CRUD | ✅ Implemented | ✅ `TaskFormModal`, `TaskList`, `TaskCard` | Complete |
| Task assignment | ✅ Implemented | ✅ Assignee dropdown + "Assign to me" | Complete |
| Task status & priority | ✅ Implemented | ✅ Dropdowns in task form | Complete |
| Task due dates & overdue indicators | ✅ Implemented | ✅ Due date picker + overdue badge | Complete |
| Cross-project access prevention | ✅ Implemented (404) | ✅ Enforced via API responses | Complete |
| Sidebar "Tasks" link (`/tasks`) | — | ✅ `TasksPage` route added | Complete |
| Kanban board view | ✅ Task status update API | ✅ `TasksPage` with drag-and-drop | Complete |
| Task comments / attachments | — | ❌ Not implemented | Planned |
| Email notifications | — | ❌ Not implemented | Planned |

## Technology Stack

### Backend (`server/`)
- Node.js + Express (ES modules)
- MongoDB + Mongoose (ODM)
- JSON Web Tokens (access + refresh token rotation)
- bcryptjs (password hashing)
- zod (request validation)
- helmet, cors, express-rate-limit (security middleware)
- Jest + Supertest + mongodb-memory-server (testing)

### Frontend (`client/`)
- React 19 + Vite
- Tailwind CSS 4
- TanStack Query v5 (data fetching and caching)
- React Router DOM v7 (routing)
- Axios (HTTP client with automatic token refresh)
- react-hot-toast (notifications)

## Project Folder Structure

```
TaskFlow/
├── .env.example                 # Example environment variables (not secrets)
├── .gitignore
├── README.md                    # This file
├── client/                      # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── src/
│   │   ├── main.jsx             # Entry point (AuthProvider, QueryClientProvider)
│   │   ├── App.jsx              # Routes
│   │   ├── index.css            # Tailwind imports
│   │   ├── api/
│   │   │   ├── axios.js         # Axios instance + token refresh interceptor
│   │   │   ├── index.js         # API exports
│   │   │   ├── projects.js      # Project and task API calls
│   │   │   └── users.js         # User API calls
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   ├── EmptyState.jsx
│   │   │   │   ├── ErrorState.jsx
│   │   │   │   └── SkeletonLoader.jsx
│   │   │   ├── layout/
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Layout.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── projects/
│   │   │   │   ├── CreateProjectModal.jsx
│   │   │   │   └── ProjectCard.jsx
│   │   │   ├── tasks/
│   │   │   │   ├── TaskCard.jsx
│   │   │   │   ├── TaskFormModal.jsx
│   │   │   │   └── TaskList.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state (login, register, logout, user)
│   │   ├── hooks/
│   │   │   └── useProjects.js   # TanStack Query hooks for projects and tasks
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ProjectsPage.jsx
│   │   │   ├── ProjectDetails.jsx
│   │   │   ├── Register.jsx
│   │   │   └── TasksPage.jsx
│   │   └── assets/
│   └── README.md                # Frontend-specific README (do not modify)
├── docs/
│   └── screenshots/             # UI screenshots (login, register, dashboard, projects, project-details, tasks-board)
└── server/                      # Node.js + Express backend
    ├── .env.example             # Backend environment template (copy to .env)
    ├── package.json
    ├── src/
    │   ├── server.js            # Entry point (connects DB, starts server)
    │   ├── app.js               # Express app, middleware, routes, health checks
    │   ├── config/
    │   │   ├── config.js        # Environment validation and config export
    │   │   ├── db.js            # Mongoose connection helper
    │   │   └── errorMiddleware.js # ApiError class, error handler, 404 handler
    │   ├── controllers/         # (empty)
    │   ├── middleware/
    │   │   └── authMiddleware.js # JWT authentication middleware
    │   ├── models/
    │   │   ├── User.js          # User schema (email, password, refresh tokens)
    │   │   ├── Project.js       # Project schema (owner, members, roles)
    │   │   ├── Task.js          # Task schema (status, priority, dueDate, assignee)
    │   │   └── ActivityLog.js   # Activity log schema
    │   ├── routes/
    │   │   ├── auth.js          # Auth routes (/api/v1/auth/*)
    │   │   ├── project.js       # Project routes (/api/v1/projects/*)
    │   │   ├── task.js          # Task routes (nested under /:projectId/tasks)
    │   │   └── users.js         # User routes (/api/v1/users)
    │   ├── services/
    │   │   ├── authService.js   # Password hashing, JWT pair creation, refresh rotation
    │   │   ├── projectService.js# Project CRUD and membership services
    │   │   └── taskService.js   # Task CRUD, assignment, status/priority/due-date services
    │   ├── tests/
    │   │   ├── auth.test.js     # Auth API tests
    │   │   └── projectTask.test.js # Project and task API tests
    │   ├── utils/               # (empty)
    │   └── validators/
    │       ├── auth.js          # Zod schemas for register/login
    │       └── project.js       # Zod schemas for projects, tasks, members
```

## Architecture and Application Workflow

**Backend architecture:** The Express app (`server/src/app.js`) applies security middleware (helmet, CORS, body parsing, cookie parsing, request logging), mounts health checks (`/health`, `/health/mongo`), and routes API requests under `/api/v1`. Each route group delegates business logic to a service layer (`services/*`), which interacts with Mongoose models and writes activity logs. Request bodies are validated with zod schemas. Authentication is enforced by `authMiddleware.js`, which verifies the JWT access token from the `Authorization: Bearer <token>` header.

**Frontend architecture:** `client/src/main.jsx` wraps the app in `AuthProvider` (auth state), `QueryClientProvider` (TanStack Query), and a global `Toast`. `App.jsx` defines routes: public `/login` and `/register`, and protected routes behind `ProtectedRoute` (`/dashboard`, `/projects`, `/projects/:projectId`) wrapped in `Layout` (header + sidebar). API calls are made through an Axios instance with automatic access-token injection and refresh-token rotation on 401 responses.

**Typical user workflow:**
1. Register an account or log in.
2. Land on the Dashboard, which shows project and task statistics.
3. Create a project from the Projects page.
4. Open the project to view members, add/remove members (owner only), and manage tasks.
5. Create tasks with title, description, priority, status, due date, and assignee.
6. Edit task details, change status/priority, update due dates, assign or unassign members.
7. Delete tasks (owner only) or delete the entire project (owner only).

## Prerequisites

- Node.js (v18 or newer recommended)
- npm (comes with Node.js)
- A MongoDB database:
  - **MongoDB Atlas** (cloud), or
  - A local MongoDB instance (e.g. via Docker: `docker run -d -p 27017:27017 mongo:7`)
- Git (optional, for cloning)

## Installation

1. **Clone the repository** (or open the existing project folder):
   ```bash
   git clone <repository-url>
   cd TaskFlow
   ```

2. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../client
   npm install
   ```

4. **Return to the project root:**
   ```bash
   cd ..
   ```

## Environment Variable Setup

Create a `.env` file in the `server/` directory by copying `server/.env.example`:

```bash
cp server/.env.example server/.env
```

Then edit `server/.env` and fill in your values:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string (Atlas or local) | `mongodb://localhost:27017/taskflow` |
| `JWT_SECRET` | Secret used to sign JWTs (must be at least 32 characters) | `replace-with-a-long-random-secret` |
| `CLIENT_URL` | Frontend URL (used for CORS) | `http://localhost:5173` |
| `NODE_ENV` | Environment mode | `development` |

**Important:** The `.env` file is gitignored and must never be committed. Do not share real database credentials or JWT secrets.

## Running the Application

### Backend (from `server/`)

Start in development mode (auto-restarts on changes):
```bash
cd server
npm run dev
```

Or start in production mode:
```bash
cd server
npm start
```

The server runs on the port defined by `PORT` (default `5000`). Health checks:
- `GET http://localhost:5000/health`
- `GET http://localhost:5000/health/mongo`

### Frontend (from `client/`)

Start the Vite development server:
```bash
cd client
npm run dev
```

The frontend runs on `http://localhost:5173` by default and connects to `http://localhost:5000/api/v1` (configurable via `VITE_API_BASE_URL`).

### Run both together

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

Then open `http://localhost:5173` in your browser.

## API Endpoints

All backend routes are prefixed with `/api/v1`.

### Authentication
| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `POST` | `/auth/register` | Register a new user | `{ email, password }` |
| `POST` | `/auth/login` | Log in and receive access token + refresh cookie | `{ email, password }` |
| `POST` | `/auth/logout` | Log out and clear refresh cookie | — |
| `GET` | `/auth/me` | Get the current authenticated user | — (requires auth) |
| `POST` | `/auth/refresh` | Rotate refresh token and get a new access token | — (cookie) |

### Projects
| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `GET` | `/projects` | List projects for the current user | — (requires auth) |
| `POST` | `/projects` | Create a project | `{ name, description? }` |
| `GET` | `/projects/:projectId` | Get project details | — (requires auth) |
| `PUT` | `/projects/:projectId` | Update a project (owner only) | `{ name?, description? }` |
| `DELETE` | `/projects/:projectId` | Delete a project (owner only) | — (requires auth) |
| `POST` | `/projects/:projectId/members` | Add a member to a project (owner only) | `{ userId }` |
| `DELETE` | `/projects/:projectId/members/:userId` | Remove a member (owner only) | — (requires auth) |

### Tasks (nested under a project)
| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `POST` | `/projects/:projectId/tasks` | Create a task | `{ title, description?, status?, priority?, dueDate?, assignedTo? }` |
| `GET` | `/projects/:projectId/tasks` | List tasks in a project | — (requires auth) |
| `GET` | `/projects/:projectId/tasks/:taskId` | Get task details | — (requires auth) |
| `PUT` | `/projects/:projectId/tasks/:taskId` | Update task details | `{ title?, description?, status?, priority?, dueDate?, assignedTo? }` |
| `DELETE` | `/projects/:projectId/tasks/:taskId` | Delete a task (owner only) | — (requires auth) |
| `POST` | `/projects/:projectId/tasks/:taskId/assign` | Assign a task to a project member | `{ assigneeId }` |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users` | List all users (for member selection) |

**Task statuses:** `Todo`, `In Progress`, `In Review`, `Done`

**Task priorities:** `Low`, `Medium`, `High`, `Urgent`

## Testing

### Backend tests

Backend tests use Jest, Supertest, and `mongodb-memory-server` (a real in-memory MongoDB, so no external database is required for testing).

```bash
cd server
npm test
```

All tests run against a temporary in-memory database and clean up between cases.

**Verified results:** All 40 backend tests pass (2 test suites: auth + project/task).

### Frontend lint

```bash
cd client
npm run lint
```

**Verified results:** Zero lint errors (only pre-existing warnings).

### Frontend production build

```bash
cd client
npm run build
```

**Verified results:** Production build successful (2369 modules). Output is generated in `client/dist/`.

## Future Enhancements

Possible improvements for future versions:
- Task comments and file attachments
- Task filtering and sorting (by status, priority, assignee, due date)
- Email notifications for task assignments and due-date reminders
- Project activity feed
- Dark mode theme
- User profile management and password reset
- Pagination for project and task lists
- CI/CD pipeline with automated tests

## License

This project is open source and available under the [ISC License](LICENSE).
