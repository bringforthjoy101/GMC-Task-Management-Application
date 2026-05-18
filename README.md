# GMC Task Management Application

A full-stack MERN (MongoDB, Express, React, Node.js) task manager. Users sign up, log in,
and manage personalized task lists with statuses, deadlines, priorities, tags, and subtasks.
Includes filtering, search, sorting, pagination, a kanban board with drag-and-drop, and
dark mode.

## 🚀 Live demo

**Try it now → [gmc-task-management-application.vercel.app](https://gmc-task-management-application.vercel.app/login)**

Create a free account in a few seconds and explore — create tasks, drag them across the
kanban board, toggle subtasks, switch to dark mode. The backend runs on Render's free
tier, so the very first request after the API has been idle may take ~30 seconds to wake
up; subsequent requests are instant.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Vite + React 18 + TypeScript + Tailwind + shadcn/ui + TanStack Query + React Router |
| Drag & drop | `@hello-pangea/dnd` |
| Backend | Node.js + Express + Mongoose + Zod + JWT (httpOnly cookies) + bcrypt |
| Database | MongoDB Atlas (free M0) |
| Tests | Jest + Supertest + `mongodb-memory-server` (backend) |
| Hosting | Backend on Render (free tier), Frontend on Vercel |

## Repository layout

```
.
├── client/   # React app (Vercel)
└── server/   # Express API (Render)
```

## Quick start (local development)

### 1. Prerequisites

- Node.js ≥ 18 and npm
- A MongoDB connection string (see "MongoDB Atlas setup" below for the free tier)

### 2. Server

```bash
cd server
cp .env.example .env
# Edit .env and set MONGODB_URI + JWT_SECRET
npm install
npm run dev
```

Server runs on `http://localhost:5000`. Health check: `GET /api/health` → `{ "ok": true }`.

### 3. Client

In a separate terminal:

```bash
cd client
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api (already set)
npm install
npm run dev
```

Open `http://localhost:5173`.

### 4. Backend tests

```bash
cd server
npm test
```

Tests use an in-memory MongoDB — no Atlas needed.

## MongoDB Atlas setup (free tier)

1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. **Create a free M0 cluster** (any cloud / region close to you).
3. **Database Access** → **Add new database user** → choose **Password** auth →
   save the username and password somewhere safe.
4. **Network Access** → **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`).
   Render's outgoing IPs are dynamic on the free tier, so this is required.
5. **Database** → **Connect** → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://USER:<password>@cluster0.xxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<password>` with your actual password and add `taskmanager` as the database
   name in the path:
   ```
   mongodb+srv://USER:PASS@cluster0.xxxx.mongodb.net/taskmanager?retryWrites=true&w=majority
   ```
7. This is your `MONGODB_URI`.

## Environment variables

### `server/.env`

| Var | Required | Example | Notes |
|---|---|---|---|
| `PORT` | dev | `5000` | Render sets `PORT` automatically in prod. |
| `NODE_ENV` | ✓ | `development` / `production` | Production switches cookies to `secure: true; sameSite: 'none'`. |
| `MONGODB_URI` | ✓ | `mongodb+srv://...` | From Atlas. |
| `JWT_SECRET` | ✓ | 64-byte random hex | Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` |   | `7d` | JWT lifetime. |
| `CLIENT_ORIGIN` | ✓ | `http://localhost:5173` | Comma-separated list of allowed CORS origins. In production set to your Vercel URL. |

### `client/.env`

| Var | Required | Example |
|---|---|---|
| `VITE_API_URL` | ✓ | `http://localhost:5000/api` (dev) / `https://YOUR-API.onrender.com/api` (prod) |

## API surface

All `/api/tasks/*` routes require an authenticated cookie.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/auth/signup` | `{ name, email, password }` → sets cookie, returns user |
| `POST` | `/api/auth/login` | `{ email, password }` → sets cookie |
| `POST` | `/api/auth/logout` | clears cookie |
| `GET`  | `/api/auth/me` | returns current user |
| `GET`  | `/api/tasks` | query: `status`, `q`, `sortBy=deadline\|priority\|createdAt`, `order=asc\|desc`, `page`, `limit` |
| `POST` | `/api/tasks` | create task |
| `GET`  | `/api/tasks/:id` | fetch one |
| `PATCH`| `/api/tasks/:id` | partial update |
| `DELETE`| `/api/tasks/:id` | delete |

## Deployment

### Step 1: Push to GitHub

The repo is `git@github.com:bringforthjoy101/GMC-Task-Management-Application.git`.

```bash
cd "Task Manager"
git init
git add .
git commit -m "Initial commit: MERN task manager"
git branch -M main
git remote add origin git@github.com:bringforthjoy101/GMC-Task-Management-Application.git
git push -u origin main
```

### Step 2: Deploy backend to Render

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New** → **Web Service**.
2. Connect your GitHub account and pick this repo.
3. Render auto-detects `server/render.yaml` (Blueprint). Confirm settings:
   - **Root directory**: `server`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Health check path**: `/api/health`
4. In the **Environment** tab, fill in the two `sync: false` vars (Render won't sync them automatically):
   - `MONGODB_URI` — your Atlas connection string
   - `CLIENT_ORIGIN` — **set this AFTER you deploy the frontend** to your Vercel URL
     (e.g. `https://gmc-task-management-application.vercel.app`). For now you can leave
     it as `http://localhost:5173` and update later.
   - `JWT_SECRET` is auto-generated by Render via `generateValue: true`.
5. **Create Web Service**. Wait for the build to finish. You'll get a URL like
   `https://task-manager-api-xyz.onrender.com`. Test it:
   ```
   curl https://task-manager-api-xyz.onrender.com/api/health
   # → { "ok": true }
   ```
6. **Note**: Render's free tier sleeps after 15 minutes of inactivity. The first request
   after a sleep takes ~30 seconds.

### Step 3: Deploy frontend to Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. Import your GitHub repo.
3. Set **Root Directory** to `client`.
4. Vercel auto-detects Vite. Confirm:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add environment variable:
   - `VITE_API_URL` = `https://task-manager-api-xyz.onrender.com/api` (your Render URL + `/api`)
6. **Deploy**. You'll get a URL like `https://gmc-task-management-application.vercel.app`.

### Step 4: Update CORS

Go back to Render → your service → **Environment** → set
`CLIENT_ORIGIN` to your Vercel URL (no trailing slash):

```
CLIENT_ORIGIN=https://gmc-task-management-application.vercel.app
```

Render will redeploy automatically. After it's live, the frontend can authenticate
properly with the backend.

### Step 5: Verify production

1. Open your Vercel URL.
2. Sign up → see the dashboard.
3. Create tasks, toggle subtasks, drag tasks between kanban columns.
4. Log out, log back in. Tasks persist.

## Why these defaults

- **JWT in httpOnly cookies**: immune to XSS-based token theft. Requires
  `withCredentials: true` on the client (axios), `credentials: true` + an explicit allowed
  origin on the server (CORS), and `sameSite: 'none'; secure: true` in production
  because the API and frontend are on different domains.
- **Atlas `0.0.0.0/0`**: Render's free tier outbound IPs are not stable, so we allow all.
  Move to a paid plan + IP allowlist for production-grade deployments.
- **Server-side filtering/sorting/pagination**: scales beyond what client-side filtering
  could handle and is what the brief requires.

## Project requirements coverage

| Step | Where |
|---|---|
| 1. Project setup + backend config | `server/` scaffold, `/api/health`, Mongoose connect |
| 2. Auth & authorization | `server/src/controllers/auth.controller.js`, `middleware/auth.js`, JWT cookies |
| 3. Task create & list | `server/src/models/Task.js`, `controllers/task.controller.js`, `client/src/pages/dashboard.tsx` |
| 4. Task update & delete | PATCH/DELETE endpoints + `TaskForm` + delete action in `TaskCard` |
| 5. Filter, search, sort | `client/src/components/task-filters.tsx` → server query params |
| 6. Deployment | `server/render.yaml`, `client/vercel.json`, this README |

## Scripts cheat sheet

```bash
# Server
npm run dev      # nodemon
npm start        # production
npm test         # jest

# Client
npm run dev      # vite dev server
npm run build    # tsc + vite build
npm run preview  # preview built bundle
```
