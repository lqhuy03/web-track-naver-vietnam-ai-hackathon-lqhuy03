type Props = {
  status: "all" | "open" | "done";
  onStatus: (s: Props["status"]) => void;
  onToday?: () => void;
  onOverdue?: () => void;
  onHigh?: () => void;
  sort: "due-asc" | "due-desc" | "priority" | "created";
  onSort: (s: Props["sort"]) => void;
  onExport?: () => void;
};

export function Toolbar(p: Props) {
  const chipBase =
    "h-8 px-3 rounded-full border text-sm select-none outline-none transition " +
    "border-[--border] bg-[--surface] hover:bg-[--muted] " +
    "focus-visible:ring-2 focus-visible:ring-[--primary]";
  const chipActive = "bg-[--muted] font-medium";

  return (
    <div
      className="bg-[--surface] border border-[--border] rounded-[var(--radius)] p-2 shadow-[var(--shadow1)]"
      role="region"
      aria-label="Tasks toolbar"
    >
      <div className="flex items-center justify-between gap-2">
        {/* Left group: Status + Quick filters */}
        <div
          className="flex items-center gap-2 overflow-x-auto scrollbar-none"
          aria-label="Filters"
        >
          {/* Status chips */}
          <div className="flex items-center gap-2" role="group" aria-label="Status">
            <button
              type="button"
              onClick={() => p.onStatus("all")}
              aria-pressed={p.status === "all"}
              className={`${chipBase} ${p.status === "all" ? chipActive : ""}`}
              title="Show all tasks"
            >
              All
            </button>
            <button
              type="button"
              onClick={() => p.onStatus("open")}
              aria-pressed={p.status === "open"}
              className={`${chipBase} ${p.status === "open" ? chipActive : ""}`}
              title="Show open tasks"
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => p.onStatus("done")}
              aria-pressed={p.status === "done"}
              className={`${chipBase} ${p.status === "done" ? chipActive : ""}`}
              title="Show completed tasks"
            >
              Done
            </button>
          </div>

          <span className="w-px h-5 bg-[--border] mx-1" aria-hidden />

          {/* Quick chips */}
          <div className="flex items-center gap-2" role="group" aria-label="Quick filters">
            <button
              type="button"
              onClick={p.onToday}
              disabled={!p.onToday}
              className={`${chipBase} ${!p.onToday ? "opacity-60 cursor-not-allowed" : ""}`}
              title="Filter tasks due today"
            >
              Today
            </button>
            <button
              type="button"
              onClick={p.onOverdue}
              disabled={!p.onOverdue}
              className={`${chipBase} ${!p.onOverdue ? "opacity-60 cursor-not-allowed" : ""}`}
              title="Filter overdue tasks"
            >
              Overdue
            </button>
            <button
              type="button"
              onClick={p.onHigh}
              disabled={!p.onHigh}
              className={`${chipBase} ${!p.onHigh ? "opacity-60 cursor-not-allowed" : ""}`}
              title="Filter high priority"
            >
              High
            </button>
          </div>
        </div>

        {/* Right group: Sort + Export */}
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="toolbar-sort" className="sr-only">
            Sort tasks
          </label>
          <select
            id="toolbar-sort"
            value={p.sort}
            onChange={(e) => p.onSort(e.target.value as Props["sort"])}
            className="h-8 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm outline-none focus-visible:ring-2 focus-visible:ring-[--primary]"
            title="Sort tasks"
          >
            <option value="due-asc">Sort: Due ↑</option>
            <option value="due-desc">Sort: Due ↓</option>
            <option value="priority">Sort: Priority</option>
            <option value="created">Sort: Created</option>
          </select>

          <button
            type="button"
            onClick={p.onExport}
            disabled={!p.onExport}
            className={[
              "h-8 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm outline-none",
              "hover:bg-[--muted] focus-visible:ring-2 focus-visible:ring-[--primary]",
              !p.onExport ? "opacity-60 cursor-not-allowed" : "",
            ].join(" ")}
            title="Export tasks"
          >
            Export
          </button>
        </div>
      </div>
    </div>
  );
}

export default Toolbar;
