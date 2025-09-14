[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/YHSq4TPZ)
## 🚀 Project Setup & Usage
- `npm install` (web & api)
- Backend:
  - Copy `.env.example` → `.env`, điền `DATABASE_URL`, `WEB_ORIGIN`, `PORT`.
  - `npx prisma generate` → `npx prisma migrate deploy`
  - `npm run start` (hoặc `npm run dev`)
- Web:
  - Copy `.env.example` → `.env`, điền `VITE_API_URL`.
  - `npm run dev` (local) / `npm run build && npm run preview`

## 🔗 Deployed Web URL
[https://campusflow-web.vercel.app/]

## 🔗 API URL
[https://campusflow-api-production.up.railway.app/]

## 🎥 Demo Video (≤ 2 phút)
[Unlisted YouTube link]

## 💻 Project Introduction
### a. Overview
A focused **Student Time Manager** that prioritizes **working solutions**:
- **CRUD tasks** with due dates & priorities.
- **3 views**: Do Now / Calendar / Analytics.
- **Handles 100+ tasks** with pagination + virtual list.
- **AI-assisted input**: type natural language like “Math HW tomorrow 5pm”.

### b. Key Features & Function Manual
- **Create/Edit/Delete/Complete** tasks.
- **Filters**: status (open/done), priority, query.
- **Calendar**: view deadlines by day.
- **Analytics**: completions by day, streak, estimate vs actual.
- **Shortcuts**: N (new), C (complete), Del (delete), `/` focus search.

### c. Unique Features
- **NLP due date parsing** (chrono-node).
- **Deadline pressure badges**.
- **Auto-priority heuristic** by proximity to deadline.

### d. Stack & Implementation
- **Web**: React + Vite, React Query, React Hook Form, Day.js, Tailwind.
- **API**: Node/Express, Zod, Prisma, PostgreSQL.
- **Auth**: JWT (dev fallback via `x-user-id`).
- **CI-ready**: schema validation + typed client.

### e. Architecture & DB
- **Layers**: Web (UI) ↔ API (REST) ↔ Postgres (Prisma ORM).
- **Tables**: `User(id,email)`; `Task(id,userId,title,note,priority,estimateMin,dueDate,completedAt,createdAt,updatedAt)`.

## 🧠 Reflection
### a. If I had more time
- Recurring tasks, reminders/notifications.
- Group projects & sharing.
- Deeper analytics: personal best time windows.

### b. If integrating more AI
- **Scheduling agent**: auto timeboxing tasks into calendar blocks.
- **Procrastination coefficient**: learn personal multiplier vs estimates.
- **Smart rewrite**: convert messy notes to crisp task statements.

## ✅ Checklist
- [x] Code runs without errors
- [x] Full CRUD implemented
- [x] 3 views working
- [x] Time/date handling complete
- [x] 20+ items supported
- [x] All ✍️ sections filled
