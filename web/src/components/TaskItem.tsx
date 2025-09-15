import dayjs from "dayjs";
import clsx from "clsx";
import { TasksAPI } from "../lib/api";

/**
 * TaskItem v3 — nhất quán với TaskCard, hỗ trợ 2 schema (cũ/mới)
 * Props:
 *  - t: task (schema cũ hoặc mới)
 *  - onAfter: callback sau khi toggle/delete
 *  - onEdit: mở form edit
 */

type Priority = "LOW" | "MEDIUM" | "HIGH";

type LegacyTask = {
  id: string;
  title: string;
  description?: string;
  status: "todo" | "done";
  due_at?: string | null;
  priority?: number; // 1=high, 2=med, else low
};

type NewTask = {
  id: string;
  title: string;
  note?: string | null;
  priority?: Priority;
  dueDate?: string | null;
  completedAt?: string | null;
};

function normalize(t: LegacyTask | NewTask) {
  const isLegacy = (x: any): x is LegacyTask =>
    "status" in x || "due_at" in x || typeof x.priority === "number";

  const completed = isLegacy(t) ? t.status === "done" : !!(t as NewTask).completedAt;
  const dueISO = isLegacy(t) ? t.due_at : (t as NewTask).dueDate;

  const priority: Priority = isLegacy(t)
    ? t.priority === 1
      ? "HIGH"
      : t.priority === 3
      ? "LOW"
      : "MEDIUM"
    : (t as NewTask).priority ?? "MEDIUM";

  const note = isLegacy(t) ? t.description : (t as NewTask).note;

  return {
    id: t.id,
    title: t.title,
    completed,
    dueISO: dueISO ?? null,
    priority,
    note: note ?? "",
  };
}

export default function TaskItem({
  t,
  onAfter,
  onEdit,
}: {
  t: LegacyTask | NewTask;
  onAfter: () => void;
  onEdit: (id: string) => void;
}) {
  const view = normalize(t);

  const d = view.dueISO ? dayjs(view.dueISO) : null;
  const now = dayjs();
  const hoursLeft = d ? d.diff(now, "hour") : undefined;

  const dueClass = d
    ? hoursLeft! < 0
      ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-900"
      : hoursLeft! <= 24
      ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-900"
      : "bg-[--muted] text-[--text-2] border-[--border]"
    : "bg-[--muted] text-[--text-2] border-[--border]";

  const prioDot =
    view.priority === "HIGH"
      ? "bg-[--prio-high]"
      : view.priority === "LOW"
      ? "bg-[--prio-low]"
      : "bg-[--prio-med]";

  function fmtDueLabel() {
    if (!d) return null;
    const isToday = d.isSame(now, "day");
    const isTomorrow = d.isSame(now.add(1, "day"), "day");
    if (hoursLeft! < 0) return `Overdue ${Math.abs(hoursLeft!)}h`;
    if (isToday) return `Today ${d.format("HH:mm")}`;
    if (isTomorrow) return `Tomorrow ${d.format("HH:mm")}`;
    return `Due ${d.format("DD/MM, HH:mm")}`;
  }

  async function toggle() {
    try {
      await TasksAPI.update(view.id, { completed: !view.completed });
      onAfter();
    } catch (e: any) {
      alert(`Toggle failed: ${e?.message || "unknown error"}`);
    }
  }

  function onToggleKey(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggle();
    }
  }

  async function remove() {
    if (!confirm("Delete this task?")) return;
    try {
      await TasksAPI.remove(view.id);
      onAfter();
    } catch (e: any) {
      alert(`Delete failed: ${e?.message || "unknown error"}`);
    }
  }

  return (
    <div
      className="bg-[--surface] border border-[--border] rounded-[var(--radius)] p-4 shadow-[var(--shadow1)] hover:shadow-[var(--shadow2)] transition flex gap-3 items-start"
      role="listitem"
    >
      <button
        aria-label={view.completed ? "Mark as not completed" : "Mark as completed"}
        role="checkbox"
        aria-checked={view.completed}
        onClick={toggle}
        onKeyDown={onToggleKey}
        className={clsx(
          "mt-1 w-5 h-5 rounded grid place-items-center border-2 outline-none",
          "focus-visible:ring-2 focus-visible:ring-[--primary]",
          view.completed ? "border-[--ok] bg-[--ok]" : "border-[--border] bg-[--surface]"
        )}
        title={view.completed ? "Completed" : "Not completed"}
      >
        {view.completed && (
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-white" aria-hidden>
            <path
              fill="currentColor"
              d="M7.629 14.314a1 1 0 0 1-1.414 0l-2.95-2.95a1 1 0 1 1 1.414-1.415l2.243 2.243 6.4-6.4A1 1 0 0 1 14.836 7l-7.207 7.314z"
            />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className={clsx("w-2 h-2 rounded-full shrink-0", prioDot)} />
            <div
              className={clsx("font-semibold break-words", view.completed && "line-through opacity-60")}
              title={view.title}
            >
              {view.title}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {d && (
              <span
                className={clsx(
                  "px-2 h-6 border rounded-full text-xs grid place-items-center whitespace-nowrap select-none",
                  dueClass
                )}
                title={d.format("YYYY-MM-DD HH:mm")}
              >
                {fmtDueLabel()}
              </span>
            )}
            <button
              className="h-8 px-2 rounded-lg bg-[--muted] border border-[--border] text-sm outline-none hover:bg-[--muted] focus-visible:ring-2 focus-visible:ring-[--primary]"
              onClick={() => onEdit(view.id)}
              aria-label={`Edit task: ${view.title}`}
              title="Edit"
            >
              Edit
            </button>
            <button
              className="h-8 px-2 rounded-lg border border-[--border] text-sm outline-none hover:bg-[--muted] focus-visible:ring-2 focus-visible:ring-[--primary]"
              onClick={remove}
              aria-label={`Delete task: ${view.title}`}
              title="Delete"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="mt-1 text-[13px] text-[--text-2]">
          Priority: {view.priority.toLowerCase()}
          {typeof hoursLeft === "number" && (
            <span className="ml-2">• {hoursLeft < 0 ? `${-hoursLeft}h overdue` : `H-${hoursLeft}h`}</span>
          )}
        </div>

        {view.note && <div className="mt-2 text-sm text-[--text-2] break-words">{view.note}</div>}
      </div>
    </div>
  );
}
