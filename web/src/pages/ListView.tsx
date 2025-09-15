import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { apiGet } from "../lib/api";
import TaskItem from "../components/TaskItem";
import TaskForm from "../components/TaskForm";
import Modal from "../components/Modal";
import { useSearch } from "../context/SearchContext";

/** Union type nhẹ cho 2 schema (cũ/mới) */
type AnyTask = {
  id: string;
  title: string;
  // legacy
  status?: "todo" | "done";
  due_at?: string | null;
  priority?: number; // 1=high, 2=med, else low
  description?: string | null;
  created_at?: string;
  // new
  completedAt?: string | null;
  dueDate?: string | null;
  priorityStr?: "LOW" | "MEDIUM" | "HIGH";
  note?: string | null;
  createdAt?: string;
};

export default function ListView() {
  const { search } = useSearch();
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "overdue">("all");
  const [status, setStatus] = useState<"all" | "open" | "done">("open");
  const [sort, setSort] = useState<"due-asc" | "due-desc" | "priority" | "created">("due-asc");
  const [tasks, setTasks] = useState<AnyTask[]>([]);
  const [loading, setLoading] = useState(true);

  // modal create/edit
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    // Tương thích cả API trả array hoặc {items:[]}
    const res = await apiGet("/tasks");
    const data = Array.isArray(res) ? res : (res?.items ?? []);
    setTasks(data);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  // helpers mapping
  const isDone = (t: AnyTask) => (t.status ? t.status === "done" : !!t.completedAt);
  const dueISO = (t: AnyTask) => t.dueDate ?? t.due_at ?? null;
  const createdISO = (t: AnyTask) => t.createdAt ?? t.created_at ?? "";
  const prioWeight = (t: AnyTask) => {
    const ps = (t as any).priorityStr as AnyTask["priorityStr"];
    if (ps) return ps === "HIGH" ? 3 : ps === "MEDIUM" ? 2 : 1;
    return t.priority === 1 ? 3 : t.priority === 2 ? 2 : 1; // legacy number
  };

  const list = useMemo(() => {
    const now = dayjs();
    let arr = [...tasks];

    // status filter
    if (status !== "all") {
      arr = arr.filter((t) => (status === "done" ? isDone(t) : !isDone(t)));
    }

    // date filter
    if (dateFilter !== "all") {
      arr = arr.filter((t) => {
        const d = dueISO(t) ? dayjs(dueISO(t)!) : null;
        if (!d) return false;
        if (dateFilter === "today") return d.isSame(now, "day");
        if (dateFilter === "overdue") return d.isBefore(now, "day");
        return true;
      });
    }

    // search (SearchContext)
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter((t) => t.title.toLowerCase().includes(q));
    }

    // sort
    arr.sort((a, b) => {
      if (sort === "priority") return prioWeight(b) - prioWeight(a);
      if (sort === "created") {
        const ca = createdISO(a) || "";
        const cb = createdISO(b) || "";
        return cb.localeCompare(ca);
      }
      const da = dueISO(a) ? dayjs(dueISO(a)!).valueOf() : Infinity;
      const db = dueISO(b) ? dayjs(dueISO(b)!).valueOf() : Infinity;
      return sort === "due-asc" ? da - db : db - da;
    });

    // đẩy task hoàn thành xuống dưới nếu không ở tab "done"
    if (status !== "done") {
      arr.sort((a, b) => (isDone(a) === isDone(b) ? 0 : isDone(a) ? 1 : -1));
    }

    return arr;
  }, [tasks, dateFilter, status, sort, search]);

  const editingTask = editId ? tasks.find((x) => x.id === editId) : undefined;

  return (
    <section className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          className="h-9 rounded-lg border border-[--border] bg-[--surface] px-3 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
        >
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="done">Done</option>
        </select>

        <select
          className="h-9 rounded-lg border border-[--border] bg-[--surface] px-3 text-sm"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as any)}
        >
          <option value="all">All dates</option>
          <option value="today">Today</option>
          <option value="overdue">Overdue</option>
        </select>

        <select
          className="h-9 rounded-lg border border-[--border] bg-[--surface] px-3 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value as any)}
        >
          <option value="due-asc">Sort: Due ↑</option>
          <option value="due-desc">Sort: Due ↓</option>
          <option value="priority">Sort: Priority</option>
          <option value="created">Sort: Created</option>
        </select>

        <button
          className="h-9 px-3 rounded-lg border border-[--border] text-sm hover:bg-[--muted]"
          onClick={load}
        >
          Refresh
        </button>

        <div className="ml-auto flex items-center gap-2">
          <button
            className="h-9 px-3 rounded-lg border border-[--border] text-sm"
            onClick={() => exportCsv(list)}
          >
            Export CSV
          </button>
          <button
            className="h-9 px-3 rounded-lg bg-[--primary] text-white text-sm font-semibold hover:bg-[--primary-600]"
            onClick={() => setCreateOpen(true)}
          >
            New Task
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <SkeletonList />
      ) : list.length === 0 ? (
        <EmptyState onNew={() => setCreateOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {list.map((t) => (
            <TaskItem
              key={t.id}
              t={t as any}
              onAfter={load}
              onEdit={(id) => {
                setEditId(id);
              }}
            />
          ))}
        </div>
      )}

      {/* Modal Create */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Task"
        size="md"
        footer={null}
      >
        <TaskForm
          onCancel={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false);
            load();
          }}
        />
      </Modal>

      {/* Modal Edit */}
      <Modal
        open={!!editId}
        onClose={() => setEditId(null)}
        title="Edit Task"
        size="md"
        footer={null}
      >
        <TaskForm
          initial={editingTask as any}
          onCancel={() => setEditId(null)}
          onSaved={() => {
            setEditId(null);
            load();
          }}
        />
      </Modal>
    </section>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-20 bg-[--surface] border border-[--border] rounded-[var(--radius)] animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="bg-[--surface] border border-[--border] rounded-[var(--radius)] p-8 text-center">
      <div className="text-lg font-semibold">No tasks</div>
      <div className="text-[13px] text-[--text-2]">
        Create your first task to get started.
      </div>
      <button
        className="mt-3 h-9 px-3 rounded-lg bg-[--primary] text-white text-sm font-semibold"
        onClick={onNew}
      >
        New Task
      </button>
    </div>
  );
}

function exportCsv(rows: AnyTask[]) {
  const head = "title,priority,dueDate,completed\n";
  const body = rows
    .map((r) => {
      const title = `"${r.title.replace(/"/g, '""')}"`;
      const pr =
        (r as any).priorityStr ??
        (r.priority === 1 ? "HIGH" : r.priority === 2 ? "MEDIUM" : "LOW");
      const due = r.dueDate ?? r.due_at ?? "";
      const done = r.completedAt ? "true" : r.status === "done" ? "true" : "false";
      return [title, pr, due, done].join(",");
    })
    .join("\n");
  const blob = new Blob([head + body], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "tasks.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
