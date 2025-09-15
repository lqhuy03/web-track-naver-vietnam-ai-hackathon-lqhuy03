import { prisma } from "./db";

/** Bảo đảm user tồn tại (id/email từ Supabase) */
export async function ensureUser(id: string, email?: string | null) {
  return prisma.user.upsert({
    where: { id },
    create: {
      id,
      email: email ?? `${id}@users.supabase`,
      display_name: email ?? null,
    },
    update: { email: email ?? undefined },
  });
}

/** Query task list (hỗ trợ status=open/done/all, due_from/to, q, sort) */
export async function listTasks(
  user_id: string,
  q: {
    status?: string;
    due_from?: string;
    due_to?: string;
    q?: string;
    sort?: "due-asc" | "due-desc" | "priority" | "created";
  }
) {
  const where: any = { user_id };

  // status: open -> todo/doing, done -> done, all -> không lọc
  if (q.status === "done") where.status = "done";
  else if (q.status === "open") where.status = { in: ["todo", "doing"] };
  else if (q.status && ["todo", "doing", "done"].includes(q.status)) where.status = q.status;

  // due range
  if (q.due_from) where.due_at = { ...(where.due_at || {}), gte: new Date(q.due_from) };
  if (q.due_to) where.due_at = { ...(where.due_at || {}), lte: new Date(q.due_to) };

  // full-text đơn giản theo title
  if (q.q) where.title = { contains: q.q, mode: "insensitive" };

  // sort
  let orderBy: any = [];
  switch (q.sort) {
    case "due-desc":
      orderBy = [{ due_at: "desc" }, { created_at: "desc" }];
      break;
    case "priority":
      // priority: 1=HIGH,2=MED,3=LOW -> asc = ưu tiên cao trước
      orderBy = [{ priority: "asc" }, { created_at: "desc" }];
      break;
    case "created":
      orderBy = [{ created_at: "desc" }];
      break;
    default:
      orderBy = [{ due_at: "asc" }, { created_at: "desc" }];
  }

  return prisma.task.findMany({
    where,
    orderBy,
    // UI đã handle 20+ items mượt; có thể thêm take/skip sau nếu cần paginate
  });
}

/** Create task (data theo schema cũ: title, description, status, priority, due_at, start_at, estimated_min) */
export async function createTask(user_id: string, data: any) {
  const payload: any = {
    ...data,
    user_id,
    // Chuẩn hóa date string -> Date
    ...(data?.due_at ? { due_at: new Date(data.due_at) } : {}),
    ...(data?.start_at ? { start_at: new Date(data.start_at) } : {}),
  };
  // Default an toàn
  if (!payload.status) payload.status = "todo";
  if (!payload.priority) payload.priority = 2;
  return prisma.task.create({ data: payload });
}

/** Update task với bảo vệ quyền sở hữu (user_id) */
export async function updateTask(user_id: string, id: string, patch: any) {
  // Chuẩn hóa date field
  const data: any = {
    ...patch,
    ...(patch?.due_at === null ? { due_at: null } : {}),
    ...(typeof patch?.due_at === "string" ? { due_at: new Date(patch.due_at) } : {}),
    ...(patch?.start_at === null ? { start_at: null } : {}),
    ...(typeof patch?.start_at === "string" ? { start_at: new Date(patch.start_at) } : {}),
  };

  // Nếu status chuyển done/todo, có thể set completed_at tại đây nếu DB có cột đó
  // if (data.status === "done") data.completed_at = new Date();
  // if (data.status === "todo") data.completed_at = null;

  return prisma.task.update({
    where: { id, user_id }, // dùng where: { id, user_id } để bảo vệ quyền sở hữu
    data,
  });
}

/** Delete task (bảo vệ user_id) */
export async function deleteTask(user_id: string, id: string) {
  await prisma.task.delete({
    where: { id, user_id }, // tương tự lưu ý như trên
  });
}
export { prisma };

