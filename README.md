[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/YHSq4TPZ)
# CampusFlow – Student Time Manager

A focused **Student Time Manager** that prioritizes working solutions:
- **CRUD tasks** with due dates & priorities.
- **3 views: List (Do Now) / Calendar / Analytics.**
- Handles **100+ tasks** (pagination + virtual list).
- **AI-assisted input:** type natural language like “Math HW tomorrow 5pm”.
- **Accessible UI** with light/dark theme and keyboard shortcuts.
---
## 🚀 Project Setup & Usage
**Requirements**
- Node.js 18+ (recommended 20+)
- PNPM/NPM/Yarn (examples below use npm)
- A Postgres DB (local or Supabase)

### 1) Clone & install
```bash
# in project root
cd api && npm install
cd ../web && npm install
```
### 2) Backend (API)
1. Copy env file and edit values:
```bash
cd api
cp .env.example .env
```
Minimal required:
- `PORT=4000`
- `AUTH_MODE=SUPABASE|DEV` (see notes below)
- `DATABASE_URL=postgres://...` (remember `sslmode=require` if using Supabase pooler)
2. Prisma
:
```bash
npx prisma generate
# Remote DB or CI deploy:
npx prisma migrate deploy
# (optional for a fresh local DB)
# npx prisma migrate dev 
```
3. Run 
```bash
npm run dev # watch mode
# or 
npm run start # production 
```
The API boots on `http://localhost:4000` (or the PORT you set).
### 3) Frontend (Web)
1. Copy env file and edit values:
```
cd web
cp .env.example .env
```
Minimal required:
- `VITE_API_URL=http://localhost:4000` (your API)
- (optional) `VITE_DEV_USER_ID=demo` to create task without sign-in in dev
- (optional) Supabase public keys if you enable OAuth
2. Run:
```bash
npm run dev # local
# or 
npm run build # npm run preview
```
The web opens on `http://localhost:5173`.

---
## 🔗 Deployed URL
- **Web:** [https://campusflow-web.vercel.app/]
- **API:** [https://campusflow-api-production.up.railway.app/]

If the deploy API is running with `AUTH_MODE=DEV`, sign in to create tasks (or ask for a demo account). In `DEV` mode you can pass `x-user-id` and skip auth.

---

## 🎥 Demo Video (≤ 2 phút)
[Unlisted YouTube link]
 
---
## 💻 Project Introduction
### a. Overview
- **Create/Edit/Delete/Complete** tasks quickly.
- **Filters:** status (open/done), priority, query.
- **Calendar:** see deadlines by day.
- **Analytics:** completions by day, streak, estimate vs actual.
- **Shortcuts:**
  - Alt+N → New Task
  - Ctrl/Cmd+K → Focus Search
  - (when focused item) C complete, Del delete

### b. Unique bits
- **NLP due date parsing** (chrono-node) in the add/edit form.
- **Deadline pressure badges**: (Today, H-hours).
- **Auto-priority heuristic**: based on due proximity.

### c. Tech stack
- **Web**: React + Vite, React Query, RHF, Day.js, Tailwind.
- **API**: Node/Express, Zod, Prisma, PostgreSQL.
- **Auth**: Supabase OAuth (HS256 or JWKS) or Local JWT for dev.

### d. Architecture & DB
- **Layers**: Web (UI) ↔ API (REST) ↔ Postgres (Prisma).
- **Tables**: 
  - `User(id, email, display_name, created_at, updated_at)` 
  - `Task(id, user_id, title, description, status, priority, estimate_min, due_at, start_at, created_at,updated_at)`
- **Status**: `todo | doing | done`
- **Priority**: `1=high | 2=medium | 3=low` 
---
## 🔌 API Contract (short)
Base: `/` → `{ name: "campusflow-api" }` 

Health: `/health` → `{ ok: true }`

**Auth header**
- Bearer (Supabase/Local JWT), or dev header: `x-user-id: demo` (when `AUTH_MODE=DEV` or `ALLOW_DEV_X_USER=1`)

**Who am I**
```bash
GET /whoami
Authorization: Bearer ...
→ { id, email }
```
**Tasks**
```bash
GET /tasks?status=open|done|all&due_from=ISO&due_to=ISO
→ [
{ id, user_id, title, description, status, priority, due_at, start_at, estimated_min, created_at, updated_at }
]
```
```bash
POST /tasks
Content-Type: application/json
{
"title": "Math HW",
"description": "chapter 3",
"status": "todo",
"priority": 2,
"due_at": "2025-09-16T23:59:00.000Z",
"estimated_min": 60
}
→ 201 Created + task
```
```bash
PATCH /tasks/:id
Content-Type: application/json
# Accepts BOTH styles:
{ "completed": true }                     # NEW: will be mapped to {status:"done"}
# or
{ "status": "done" }
# plus any editable fields
→ 200 OK + task
```
```bash
DELETE /tasks/:id
→ 204 No Content
```

**Compatibility note**: The API accepts both the new `{ completed: boolean }` toggle and the legacy `{ status }` field. Frontend sends both for maximum compatibility.

---
## 🔐 Auth Modes
In `api/.env:`
- `AUTH_MODE=SUPABASE`
  - Use `SUPABASE_JWT_SECRET` (HS256) or `SUPABASE_JWKS_URL` (RS256) + `SUPABASE_ISSUER`
  - Optional dev fallback via `ALLOW_DEV_X_USER=1`
- AUTH_MODE=LOCAL
  - Use `JWT_SECRET, JWT_AUD`
- `AUTH_MODE=DEV`
  - No strict check; accepts `x-user-id` (e.g. `demo`). If Bearer is present, it’s verified when possible.
**CORT**: set `WEB_ORIGIN` to your web app origin.

---
## 🧪 Quick test (curl)
```bash
# Create (DEV mode with x-user-id):
curl -X POST http://localhost:4000/tasks \
-H "x-user-id: demo" -H "Content-Type: application/json" \
-d '{"title":"Try CampusFlow","priority":2,"status":"todo"}'

# List open
curl http://localhost:4000/tasks?status=open -H "x-user-id: demo"

# Toggle complete (new style)
curl -X PATCH http://localhost:4000/tasks/<id> \
-H "x-user-id: demo" -H "Content-Type: application/json" \
-d '{"completed": true}'
```
---

## 🎛 Environment Variables
`api/.env.example`
```bash
# ===== Server =====
PORT=4000
AUTH_MODE=DEV            # DEV | SUPABASE | LOCAL
NODE_ENV=development

# ===== Database (Postgres/Supabase) =====
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require

# ===== Supabase Auth (HS256 or RS256) =====
SUPABASE_JWT_SECRET=...
SUPABASE_JWT_AUD=authenticated
# SUPABASE_ISSUER=https://<ref>.supabase.co/auth/v1
# SUPABASE_JWKS_URL=https://<ref>.supabase.co/auth/v1/jwks

# ===== Local JWT (LOCAL mode) =====
JWT_SECRET=dev_secret
JWT_AUD=campusflow

# ===== Frontend CORS =====
WEB_ORIGIN=http://localhost:5173

# Optional dev bypass for SUPABASE/LOCAL
ALLOW_DEV_X_USER=1
```
`web/.env.example`
```bash
VITE_API_URL=http://localhost:4000

# Optional: let you create tasks without signing in (dev only)
VITE_DEV_USER_ID=demo

# Optional: Supabase for OAuth
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```
---
## 🧠 Reflection
### a) If I had more time
- Recurring tasks, reminders/notifications.
- Group projects & sharing.
- Deeper analytics: personal best time windows.

### b) If integrating more AI
- Scheduling agent: auto timeboxing tasks into calendar.
- Procrastination coefficient: learn personal multiplier vs estimates.
- Smart rewrite: convert messy notes to crisp task statements.

---
## ✅ Checklist
- [x] Code runs without errors
- [x] Full CRUD implemented
- [x] 3 views working
- [x] Time/date handling complete
- [x] 20+ items supported
- [x] All ✍️ sections filled
---
## 🧩 Troubleshooting
- **CORS blocked**: ensure `WEB_ORIGIN` matches your frontend origin exactly (including protocol & port).
- **Timeout / Unauthorized:**
  - In `SUPABASE` mode, make sure requests include a valid Bearer token.
  - For local/DEV, send `x-user-id: demo` or set `VITE_DEV_USER_ID` on the web.
- **Prisma migration errors**: if local dev, try `npx prisma migrate dev` or `npx prisma db push` (only if you know what you’re doing).
- **Tasks not syncing across views**: API accepts both `{completed}` and `{status}`; frontend dispatches a global `tasks:changed` event and views refetch on it.

---
## 📎 Grader Fast Path
```bash
# 1) API
cd api
cp .env.example .env
# set DATABASE_URL + WEB_ORIGIN=http://localhost:5173 + AUTH_MODE=DEV
npx prisma generate
npx prisma migrate deploy
npm run dev

# 2) Web
cd ../web
cp .env.example .env
# set VITE_API_URL=http://localhost:4000 and optionally VITE_DEV_USER_ID=demo
npm run dev
```

Open `http://localhost:5173`, create tasks, switch views, toggle complete. Keyboard: `Alt+N` for New, `Ctrl/Cmd+K` to search.

---
Happy grading! ✨

