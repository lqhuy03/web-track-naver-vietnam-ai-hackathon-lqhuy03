// src/routes/tasks.ts
import { Router } from "express";
import { z } from "zod";
import { createTask, deleteTask, listTasks, updateTask, ensureUser } from "../services/taskService";

type JwtUser = { sub: string; email?: string };

export const tasks = Router();

// Middleware: đảm bảo user tồn tại trong DB cho tất cả route dưới
tasks.use(async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser; // đã được gắn bởi middleware auth
    if (!user?.sub) return res.status(401).json({ error: "Unauthorized" });
    await ensureUser(user.sub, user.email);
    next();
  } catch (e:any) {
    next(e);
  }
});

// GET /tasks
tasks.get("/", async (req, res) => {
  const user = (req as any).user as JwtUser;
  const q = {
    status: typeof req.query.status === "string" ? req.query.status : undefined,
    due_from: typeof req.query.due_from === "string" ? req.query.due_from : undefined,
    due_to: typeof req.query.due_to === "string" ? req.query.due_to : undefined,
  };
  const data = await listTasks(user.sub, q);
  res.json(data);
});

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["todo", "doing", "done"]).optional(),
  priority: z.number().int().min(1).max(3).default(2),
  due_at: z.string().datetime().optional(),
  start_at: z.string().datetime().optional(),
  estimated_min: z.number().int().optional(),
});

// POST /tasks
tasks.post("/", async (req, res) => {
  const user = (req as any).user as JwtUser;
  const body = createSchema.parse(req.body);
  const data = await createTask(user.sub, body);
  res.status(201).json(data);
});

const patchSchema = createSchema.partial();

// PATCH /tasks/:id
tasks.patch("/:id", async (req, res) => {
  const user = (req as any).user as JwtUser;
  const patch = patchSchema.parse(req.body);
  const data = await updateTask(user.sub, req.params.id, patch);
  res.json(data);
});

// DELETE /tasks/:id
tasks.delete("/:id", async (req, res) => {
  const user = (req as any).user as JwtUser;
  await deleteTask(user.sub, req.params.id);
  res.status(204).end();
});
