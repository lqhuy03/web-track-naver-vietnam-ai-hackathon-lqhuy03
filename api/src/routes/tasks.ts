// api/src/routes/tasks.ts
import { Router } from "express";
import { z } from "zod";
import { createTask, deleteTask, listTasks, updateTask, ensureUser } from "../services/taskService";

type JwtUser = { sub: string; email?: string };

export const tasks = Router();

/* ---------- Mapping helpers ---------- */
const prioNumToWord = (n?: number | null): "LOW" | "MEDIUM" | "HIGH" => {
  if (n === 1) return "HIGH";
  if (n === 3) return "LOW";
  return "MEDIUM";
};
const prioWordToNum = (w?: string | null): 1 | 2 | 3 => {
  const W = (w || "").toUpperCase();
  if (W === "HIGH") return 1 as const;
  if (W === "LOW") return 3 as const;
  return 2 as const;
};

function rowToApi(row: any) {
  // row là schema cũ từ service (id,title,description,status,priority,due_at,estimated_min,created_at,updated_at)
  const done = row.status === "done";
  return {
    id: row.id,
    title: row.title,
    note: row.description ?? null,
    priority: prioNumToWord(row.priority),
    estimateMin: row.estimated_min ?? null,
    dueDate: row.due_at ?? null,
    completedAt: done ? (row.completed_at ?? row.updated_at ?? null) : null,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
}

/* ---------- Guard: ensure user exists in DB for all below ---------- */
tasks.use(async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser;
    if (!user?.sub) return res.status(401).json({ error: "Unauthorized" });
    await ensureUser(user.sub, user.email);
    next();
  } catch (e) {
    next(e);
  }
});

/* ---------- GET /tasks ---------- */
tasks.get("/", async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser;
    const q = {
      status: typeof req.query.status === "string" ? req.query.status : undefined,
      due_from: typeof req.query.due_from === "string" ? req.query.due_from : undefined,
      due_to: typeof req.query.due_to === "string" ? req.query.due_to : undefined,
      // có thể mở rộng: page/size/q ...
    };
    const rows = await listTasks(user.sub, q);
    const items = rows.map(rowToApi);
    res.json({ items, total: items.length });
  } catch (e) {
    next(e);
  }
});

/* ---------- POST /tasks ---------- */
const createNewSchema = z.object({
  // schema mới
  title: z.string().min(1),
  note: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  estimateMin: z.number().int().nonnegative().optional(),
  dueDate: z.string().datetime().optional(),
  // legacy compatible (optional)
  description: z.string().optional(),
  status: z.enum(["todo", "doing", "done"]).optional(),
  priority_legacy: z.number().int().min(1).max(3).optional(), // dự phòng nếu FE cũ gửi
  due_at: z.string().datetime().optional(),
  start_at: z.string().datetime().optional(),
  estimated_min: z.number().int().optional(),
}).strict().transform((b) => {
  const description = b.note ?? b.description;
  const priorityNum = b.priority_legacy ?? prioWordToNum(b.priority);
  const due_at = b.dueDate ?? b.due_at;
  const estimated_min = b.estimateMin ?? b.estimated_min;
  return {
    title: b.title,
    description,
    status: b.status ?? "todo",
    priority: priorityNum,
    due_at,
    start_at: b.start_at,
    estimated_min,
  };
});

tasks.post("/", async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser;
    const body = createNewSchema.parse(req.body);
    const row = await createTask(user.sub, body);
    res.status(201).json(rowToApi(row));
  } catch (e) {
    next(e);
  }
});

/* ---------- PATCH /tasks/:id ---------- */
const patchNewSchema = z.object({
  // schema mới
  title: z.string().min(1).optional(),
  note: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  estimateMin: z.number().int().nonnegative().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  completed: z.boolean().optional(),
  // legacy fields (để tương thích)
  description: z.string().optional(),
  status: z.enum(["todo", "doing", "done"]).optional(),
  priority_legacy: z.number().int().min(1).max(3).optional(),
  due_at: z.string().datetime().nullable().optional(),
  start_at: z.string().datetime().nullable().optional(),
  estimated_min: z.number().int().optional(),
}).strict().transform((p) => {
  // Nếu có completed -> map sang status
  const status =
    typeof p.completed === "boolean" ? (p.completed ? "done" : "todo") : p.status;

  const description = p.note ?? p.description;
  const priority = p.priority_legacy ?? (p.priority ? prioWordToNum(p.priority) : undefined);
  const due_at = p.dueDate ?? p.due_at;
  const estimated_min = p.estimateMin ?? p.estimated_min;

  return {
    title: p.title,
    description,
    status,
    priority,
    due_at,
    start_at: p.start_at,
    estimated_min,
  };
});

tasks.patch("/:id", async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser;
    const patch = patchNewSchema.parse(req.body);
    const row = await updateTask(user.sub, req.params.id, patch);
    res.json(rowToApi(row));
  } catch (e) {
    next(e);
  }
});

/* ---------- DELETE /tasks/:id ---------- */
tasks.delete("/:id", async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser;
    await deleteTask(user.sub, req.params.id);
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});
