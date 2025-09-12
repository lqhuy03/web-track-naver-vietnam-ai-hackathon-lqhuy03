// src/pages/ListView.tsx
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, getAllTasks } from "../db";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";
import { Task } from "../types";
import { parseISO, isToday, isBefore } from "date-fns";
import { useLocalStorage } from "../hooks/useLocalStorage";

/**
 * ListView với:
 * - Quick filters: All / Today / Overdue + High only
 * - Sort: Urgency (overdue > <24h > others > done) hoặc Due date
 * - Lưu trạng thái: filter, search, sort, high-only vào localStorage
 * - Seed 25 items: luôn có >= 8 task của hôm nay để demo
 */

export default function ListView() {
  const tasks = useLiveQuery(() => getAllTasks(), [], [])!;
  const [editing, setEditing] = useState<Task | null>(null);

  // Lưu trạng thái vào localStorage
  const [filter, setFilter] = useLocalStorage<"today" | "all" | "overdue">("lf_filter", "all");
  const [q, setQ] = useLocalStorage<string>("lf_q", "");
  const [sort, setSort] = useLocalStorage<"due" | "urgency">("lf_sort", "urgency");
  const [onlyHigh, setOnlyHigh] = useLocalStorage<boolean>("lf_onlyHigh", false);

  // Lọc + Sắp xếp
  const filtered = useMemo(() => {
    let list = tasks;

    // Quick filter
    if (filter === "today") {
      // Today = (dueAt hôm nay) OR (không dueAt nhưng created hôm nay)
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

    // Search theo title
    if (q.trim()) {
      const qq = q.toLowerCase();
      list = list.filter((t) => t.title.toLowerCase().includes(qq));
    }

    // Chỉ high priority
    if (onlyHigh) list = list.filter((t) => t.priority === "high");

    // Sort
    if (sort === "urgency") {
      const now = Date.now();
      const in24h = now + 24 * 60 * 60 * 1000;
      const score = (t: Task) => {
        if (t.status === "done") return 4;
        const due = t.dueAt ? +new Date(t.dueAt) : Infinity;
        if (due < now) return 0;        // overdue
        if (due < in24h) return 1;      // < 24h
        if (isFinite(due)) return 2;    // có due nhưng >24h
        return 3;                       // không due
      };
      list = list.slice().sort((a, b) => score(a) - score(b));
    } else {
      // Due date: open trước, done sau; trong nhóm -> dueAsc, cuối cùng không due
      list = list.slice().sort((a, b) => {
        if (a.status !== b.status) return a.status === "done" ? 1 : -1;
        const da = a.dueAt ? +new Date(a.dueAt) : Infinity;
        const dbb = b.dueAt ? +new Date(b.dueAt) : Infinity;
        return da - dbb;
      });
    }

    return list;
  }, [tasks, filter, q, onlyHigh, sort]);

  // Seed mẫu: >= 8 task của hôm nay + thêm các ngày khác
  async function seed() {
    if (tasks.length >= 25) return;
    const now = new Date();

    // Hôm nay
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
    // Các ngày khác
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
        <select
          className="rounded-xl border px-3 py-2 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value as any)}
        >
          <option value="urgency">Sort: Urgency</option>
          <option value="due">Sort: Due date</option>
        </select>
        <label className="inline-flex items-center gap-2 text-sm border rounded-xl px-3 py-2">
          <input
            type="checkbox"
            checked={onlyHigh}
            onChange={(e) => setOnlyHigh(e.target.checked)}
          />
          High only
        </label>
        <button
          className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
          onClick={seed}
        >
          Seed 25 items
        </button>
        {q && (
          <button
            className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
            onClick={() => setQ("")}
          >
            Clear
          </button>
        )}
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
