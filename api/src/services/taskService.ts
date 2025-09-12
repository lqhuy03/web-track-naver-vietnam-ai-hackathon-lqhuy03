import { PrismaClient } from "@prisma/client";
export const prisma = new PrismaClient();

export async function ensureUser(id: string, email?: string) {
  await prisma.user.upsert({
    where: { id },
    create: { id, email: email ?? `${id}@users.supabase`, display_name: email ?? null },
    update: { email: email ?? undefined },
  });
}

export async function listTasks(user_id: string, q: {status?: string; due_from?: string; due_to?: string}) {
  return prisma.task.findMany({
    where: {
      user_id,
      status: q.status as any | undefined,
      AND: [
        q.due_from ? { due_at: { gte: new Date(q.due_from) } } : {},
        q.due_to ? { due_at: { lte: new Date(q.due_to) } } : {},
      ]
    },
    orderBy: [{ status: "asc" }, { due_at: "asc" }],
  });
}
export async function createTask(user_id: string, data: any) {
  return prisma.task.create({ data: { ...data, user_id } });
}
export async function updateTask(user_id: string, id: string, patch: any) {
  return prisma.task.update({ where: { id }, data: patch });
}
export async function deleteTask(user_id: string, id: string) {
  await prisma.task.delete({ where: { id } });
}