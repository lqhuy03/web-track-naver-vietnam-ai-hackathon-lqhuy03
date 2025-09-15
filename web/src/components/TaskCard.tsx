import dayjs from "dayjs";
import clsx from "clsx";

export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Task = {
  id: string;
  title: string;
  priority: Priority;
  dueDate?: string | null;
  completedAt?: string | null;
  createdAt?: string;
};

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  onToggle: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
}) {
  const done = !!task.completedAt;
  const now = dayjs();
  const d = task.dueDate ? dayjs(task.dueDate) : null;
  const hoursLeft = d ? d.diff(now, "hour") : undefined;

  // Pill màu hạn chót
  const dueCls = d
    ? hoursLeft! < 0
      ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-900"
      : hoursLeft! <= 24
      ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-900"
      : "bg-[--muted] text-[--text-2] border-[--border]"
    : "bg-[--muted] text-[--text-2] border-[--border]";

  const prioDot = {
    LOW: "bg-[--prio-low]",
    MEDIUM: "bg-[--prio-med]",
    HIGH: "bg-[--prio-high]",
  }[task.priority || "MEDIUM"];

  function fmtDueLabel() {
    if (!d) return null;
    const isToday = d.isSame(now, "day");
    const isTomorrow = d.isSame(now.add(1, "day"), "day");
    const abs = d.format("DD/MM, HH:mm");
    if (hoursLeft! < 0) return `Overdue ${Math.abs(hoursLeft!)}h`;
    if (isToday) return `Today ${d.format("HH:mm")}`;
    if (isTomorrow) return `Tomorrow ${d.format("HH:mm")}`;
    return `Due ${abs}`;
  }

  function onToggleKey(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onToggle(task);
    }
  }

  return (
    <div
      className="bg-[--surface] border border-[--border] rounded-[var(--radius)] p-4 shadow-[var(--shadow1)] hover:shadow-[var(--shadow2)] transition grid grid-cols-[auto,1fr] gap-3"
      role="listitem"
    >
      {/* Checkbox hoàn thành */}
      <button
        aria-label={done ? "Mark as not completed" : "Mark as completed"}
        role="checkbox"
        aria-checked={done}
        onClick={() => onToggle(task)}
        onKeyDown={onToggleKey}
        className={clsx(
          "mt-1 w-5 h-5 rounded grid place-items-center border-2 outline-none",
          "focus-visible:ring-2 focus-visible:ring-[--primary]",
          done ? "border-[--ok] bg-[--ok]" : "border-[--border] bg-[--surface]"
        )}
        title={done ? "Completed" : "Not completed"}
      >
        {done && (
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-white" aria-hidden>
            <path
              fill="currentColor"
              d="M7.629 14.314a1 1 0 0 1-1.414 0l-2.95-2.95a1 1 0 1 1 1.414-1.415l2.243 2.243 6.4-6.4A1 1 0 0 1 14.836 7l-7.207 7.314z"
            />
          </svg>
        )}
      </button>

      <div className="min-w-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          {/* Title + prio */}
          <div className="flex items-start gap-2 min-w-0">
            <span className={clsx("mt-1 w-2 h-2 rounded-full shrink-0", prioDot)} aria-hidden />
            <div
              className={clsx(
                "font-semibold break-words",
                done && "line-through opacity-60"
              )}
              title={task.title}
            >
              {task.title}
            </div>
          </div>

          {/* Actions + due */}
          <div className="flex items-center gap-2 shrink-0">
            {d && (
              <span
                className={clsx(
                  "px-2 h-6 border rounded-full text-xs grid place-items-center",
                  "whitespace-nowrap select-none",
                  dueCls
                )}
                title={d.format("YYYY-MM-DD HH:mm")}
              >
                {fmtDueLabel()}
              </span>
            )}

            <button
              className="h-8 px-2 rounded-lg bg-[--muted] border border-[--border] text-sm outline-none hover:bg-[--muted] focus-visible:ring-2 focus-visible:ring-[--primary]"
              onClick={() => onEdit(task)}
              aria-label={`Edit task: ${task.title}`}
              title="Edit"
            >
              Edit
            </button>
            <button
              className="h-8 px-2 rounded-lg border border-[--border] text-sm outline-none hover:bg-[--muted] focus-visible:ring-2 focus-visible:ring-[--primary]"
              onClick={() => onDelete(task)}
              aria-label={`Delete task: ${task.title}`}
              title="Delete"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="mt-1 text-[13px] text-[--text-2] flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>Priority: {String(task.priority || "MEDIUM").toLowerCase()}</span>
          {typeof hoursLeft === "number" && (
            <span>
              • {hoursLeft < 0 ? `${-hoursLeft}h overdue` : `H-${hoursLeft}h`}
            </span>
          )}
          {task.createdAt && <span className="opacity-70">• created {dayjs(task.createdAt).format("DD/MM HH:mm")}</span>}
        </div>
      </div>
    </div>
  );
}
