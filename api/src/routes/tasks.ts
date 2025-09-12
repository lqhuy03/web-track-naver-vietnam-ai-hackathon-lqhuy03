import { Router } from "express";
import { z } from "zod";
import { createTask, deleteTask, listTasks, updateTask } from "../services/taskService";

export const tasks = Router();

tasks.get("/", async (req, res) => {
  const user = (req as any).user as { sub: string };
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
  status: z.enum(["todo","doing","done"]).optional(),
  priority: z.number().int().min(1).max(3).default(2),
  due_at: z.string().datetime().optional(),
  start_at: z.string().datetime().optional(),
  estimated_min: z.number().int().optional(),
});

tasks.post("/", async (req, res) => {
  const user = (req as any).user as { sub: string };
  const body = createSchema.parse(req.body);
  const data = await createTask(user.sub, body);
  res.status(201).json(data);
});

const patchSchema = createSchema.partial();

tasks.patch("/:id", async (req, res) => {
  const user = (req as any).user as { sub: string };
  const patch = patchSchema.parse(req.body);
  const data = await updateTask(user.sub, req.params.id, patch);
  res.json(data);
});

tasks.delete("/:id", async (req, res) => {
  const user = (req as any).user as { sub: string };
  await deleteTask(user.sub, req.params.id);
  res.status(204).end();
});