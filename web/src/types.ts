export type TaskStatus = "todo" | "doing" | "done";
export type Task = {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: 1|2|3;
  due_at?: string;
  start_at?: string;
  estimated_min?: number;
  created_at: string;
  updated_at: string;
};
