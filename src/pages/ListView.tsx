import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, getAllTasks } from "../db";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";
import { Task } from "../types";
import { parseISO, isToday, isBefore } from "date-fns";

export default function ListView() {
  const tasks = useLiveQuery(() => getAllTasks(), [], [])!;
  const [editing, setEditing] = useState<Task | null>(null);
  const [filter, setFilter] = useState<"today" | "all" | "overdue">("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    let list = tasks;

    if (filter === "today") {
      // hiển thị: dueAt là hôm nay HOẶC không có dueAt nhưng created hôm nay
      list = list.filter((t) => {
        const dueToday = t.dueAt ? isToday(parseISO(t.dueAt)) : false;
        const createdToday = t.createdAt ? isToday(parseISO(t.createdAt)) : false;
        return dueToday || (!t.dueAt && createdToday);
      });
    } else if (filter === "overdue") {
      list = list.filter((t) =>
        t.dueAt ? isBefore(parseISO(t.dueAt), new Date()) && !isToday(parseISO(t.dueAt)) : false
      );
    }

    if (q.trim()) list = list.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()));

    // Sort: open trước, sau đó due gần nhất, cuối cùng là không due
    return list.sort((a, b) => {
      if (a.status !== b.status) return a.status === "done" ? 1 : -1;
      const da = a.dueAt ? +new Date(a.dueAt) : Infinity;
      const dbb = b.dueAt ? +new Date(b.dueAt) : Infinity;
      return da - dbb;
    });
  }, [tasks, filter, q]);

  async function seed() {
    if (tasks.length >= 25) return;
    const now = new Date();
    // đảm bảo có ít nhất 8 task hôm nay (mặc định từ 08:00 đến 22:00)
    for (let i = 0; i < 8; i++) {
      const d = new Date(now);
      d.setHours(8 + i * 2, 0, 0, 0);
      await db.tasks.add({
        title: `Today task ${i + 1}`,
        dueAt: d.toISOString(),
        estimatedMin: 30 + (i % 4) * 15,
        priority: (["low", "med", "high"] as const)[i % 3],
        note: "Seeded for demo",
        status: "open",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        tags: [],
      });
    }
    // thêm các ngày khác trong tuần
    for (let i = 0; i < 17; i++) {
      const d = new Date(now.getTime() + (i % 6 + 1) * 86400000);
      d.setHours(10 + (i % 5), 0, 0, 0);
      await db.tasks.add({
        title: `Sample task ${i + 1}`,
        dueAt: d.toISOString(),
        estimatedMin: 30 + (i % 4) * 15,
        priority: (["low", "med", "high"] as const)[i % 3],
        note: i % 3 === 0 ? "Auto-generated" : "",
        status: "open",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        tags: [],
      });
    }
  }

  return (
    <section className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          className="rounded-xl border px-3 py-2 text-sm"
          placeholder="Search…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="rounded-xl border px-3 py-2 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
        >
          <option value="all">All</option>
          <option value="today">Today</option>
          <option value="overdue">Overdue</option>
        </select>
        <button
          className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
          onClick={seed}
        >
          Seed 25 items
        </button>
      </div>

      {/* Create / Edit */}
      <TaskForm editing={editing} onDone={() => setEditing(null)} />

      {/* List */}
      <div className="grid grid-cols-1 gap-3">
        {filtered.map((t) => (
          <TaskItem key={t.id} task={t} onEdit={setEditing} />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-gray-600">
            No items found. Add a task above.
          </div>
        )}
      </div>
    </section>
  );
}
