import Dexie, { Table } from "dexie";
import { Task } from "./types";

export class AppDB extends Dexie {
  tasks!: Table<Task, number>;
  constructor() {
    super("campusflow_db");
    this.version(1).stores({
      tasks: "++id, dueAt, status, priority, createdAt"
    });
  }
}
export const db = new AppDB();

/* CRUD helpers */
export async function addTask(t: Omit<Task, "id"|"createdAt"|"updatedAt"|"status"> & { status?: Task["status"] }) {
  const now = new Date().toISOString();
  const toSave: Task = { ...t, status: t.status ?? "open", createdAt: now, updatedAt: now };
  const id = await db.tasks.add(toSave);
  return { ...toSave, id };
}

export async function updateTask(id: number, patch: Partial<Task>) {
  const now = new Date().toISOString();
  await db.tasks.update(id, { ...patch, updatedAt: now });
}

export async function deleteTask(id: number) {
  await db.tasks.delete(id);
}

export async function getAllTasks() {
  return db.tasks.orderBy("createdAt").reverse().toArray();
}
