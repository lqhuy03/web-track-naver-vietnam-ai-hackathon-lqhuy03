export type Priority = "low" | "med" | "high";
export type Status = "open" | "done";

export interface Task {
  id?: number;            // Dexie auto-increment key
  title: string;
  note?: string;
  dueAt?: string;         // ISO datetime
  estimatedMin?: number;  // 30, 60...
  priority: Priority;     // low | med | high
  status: Status;         // open | done
  createdAt: string;      // ISO
  updatedAt: string;      // ISO
  tags?: string[];
}
