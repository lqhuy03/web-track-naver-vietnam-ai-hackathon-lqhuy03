/* ===========================
   Canonical API types (snake_case)
   =========================== */

export type TaskStatus = "todo" | "doing" | "done";

/** Bản ghi Task như API trả về */
export type TaskApi = {
  id: string;
  user_id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  /** 1=LOW, 2=MEDIUM, 3=HIGH */
  priority: 1 | 2 | 3;
  due_at?: string | null;       // ISO
  start_at?: string | null;     // ISO
  estimated_min?: number | null;
  created_at: string;           // ISO
  updated_at: string;           // ISO
};

/** Payload tạo Task (API) */
export type CreateTaskApi = {
  title: string;
  description?: string;
  status?: TaskStatus;          // default 'todo' phía server
  priority?: 1 | 2 | 3;         // default 2
  due_at?: string;              // ISO
  start_at?: string;            // ISO
  estimated_min?: number;
};

/** Payload cập nhật Task (API) */
export type UpdateTaskApi = Partial<Omit<CreateTaskApi, "title">> & {
  title?: string;
  /** toggle completed sẽ được biểu diễn qua status='done' */
};

/** Response phân trang chuẩn server */
export type PaginatedApi<T> = {
  items: T[];
  total: number;
  page: number;
  size: number;
};

/* ===========================
   UI-facing types (camelCase)
   =========================== */

export type Priority = "LOW" | "MEDIUM" | "HIGH";

/** Model dùng trong UI/Components */
export type TaskModel = {
  id: string;
  userId: string;
  title: string;
  note?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string | null;      // ISO
  startAt?: string | null;      // ISO
  estimateMin?: number | null;
  /** Suy diễn từ status === 'done' (nếu API không có completed_at riêng) */
  completedAt?: string | null;  // ISO
  createdAt: string;            // ISO
  updatedAt: string;            // ISO
};

export type PaginatedModel<T> = PaginatedApi<T>;

/* ===========================
   Mappers & Utilities
   =========================== */

export const PRIORITY_NUM_TO_STR: Record<1 | 2 | 3, Priority> = {
  1: "LOW",
  2: "MEDIUM",
  3: "HIGH",
};
export const PRIORITY_STR_TO_NUM: Record<Priority, 1 | 2 | 3> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
};

/** Map từ API → UI model */
export function mapTaskApiToModel(t: TaskApi): TaskModel {
  const priority = PRIORITY_NUM_TO_STR[t.priority ?? 2] ?? "MEDIUM";
  const completedAt =
    t.status === "done" ? (t.updated_at ?? t.due_at ?? null) : null;

  return {
    id: t.id,
    userId: t.user_id,
    title: t.title,
    note: t.description ?? undefined,
    status: t.status,
    priority,
    dueDate: t.due_at ?? null,
    startAt: t.start_at ?? null,
    estimateMin: t.estimated_min ?? null,
    completedAt,
    createdAt: t.created_at,
    updatedAt: t.updated_at,
  };
}

/** Map từ UI model/inputs → payload API (create/update) */
export function toCreateTaskApi(input: {
  title: string;
  note?: string;
  status?: TaskStatus;
  priority?: Priority;
  dueDate?: string | null;
  startAt?: string | null;
  estimateMin?: number | null;
}): CreateTaskApi {
  const payload: CreateTaskApi = {
    title: input.title,
  };
  if (input.note) payload.description = input.note;
  if (input.status) payload.status = input.status;
  if (input.priority) payload.priority = PRIORITY_STR_TO_NUM[input.priority];
  if (input.dueDate) payload.due_at = input.dueDate;
  if (input.startAt) payload.start_at = input.startAt;
  if (typeof input.estimateMin === "number") payload.estimated_min = input.estimateMin;
  return payload;
}

export function toUpdateTaskApi(input: Partial<{
  title: string;
  note: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  startAt: string | null;
  estimateMin: number | null;
}>): UpdateTaskApi {
  const payload: UpdateTaskApi = {};
  if (typeof input.title === "string") payload.title = input.title;
  if (typeof input.note === "string") payload.description = input.note;
  if (input.status) payload.status = input.status;
  if (input.priority) payload.priority = PRIORITY_STR_TO_NUM[input.priority];
  if (typeof input.dueDate === "string") payload.due_at = input.dueDate;
  if (typeof input.startAt === "string") payload.start_at = input.startAt;
  if (typeof input.estimateMin === "number") payload.estimated_min = input.estimateMin;
  return payload;
}

/* ===========================
   Helpers cho sort/filter UI
   =========================== */

export const priorityWeight = (p: Priority | undefined): number =>
  p === "HIGH" ? 3 : p === "LOW" ? 1 : 2;

export type ISODateString = string & { __brand: "iso-date" };
export function isISODateString(s?: string | null): s is ISODateString {
  if (!s) return false as any;
  // đơn giản, đủ dùng cho UI (YYYY-MM-DDTHH:mm:ss.sssZ)
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(s);
}
