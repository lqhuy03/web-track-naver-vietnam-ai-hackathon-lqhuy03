import { useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { TasksAPI } from "../lib/api";

/**
 * TaskForm v3 — Tailwind v4, hỗ trợ Create & Edit
 * - Props:
 *   - initial: dữ liệu ban đầu (khi edit) — hỗ trợ cả schema cũ & mới
 *   - onCancel: đóng form
 *   - onSaved: gọi lại sau khi lưu thành công
 */

type Priority = "LOW" | "MEDIUM" | "HIGH";

type LegacyTask = {
  id?: string;
  title?: string;
  description?: string;
  status?: "todo" | "done";
  due_at?: string | null;
  priority?: number; // 1=HIGH, 2=MEDIUM, 3=LOW (hay ngược) — legacy lộn xộn
};

type NewTask = {
  id?: string;
  title?: string;
  note?: string;
  priority?: Priority;
  estimateMin?: number | null;
  dueDate?: string | null;     // ISO
  completedAt?: string | null; // ISO
};

export default function TaskForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial?: Partial<LegacyTask & NewTask>;
  onCancel?: () => void;
  onSaved?: () => void;
}) {
  // ---- normalize initial (ưu tiên schema mới) ----
  const init = useMemo(() => {
    const title = initial?.title ?? "";
    const note = (initial as any)?.note ?? (initial as any)?.description ?? "";

    // Priority: ưu tiên chuỗi mới; nếu legacy number -> map tạm: 1=HIGH, 2=MEDIUM, 3/khác=LOW
    let prio: Priority = "MEDIUM";
    if (typeof (initial as any)?.priority === "string") {
      const p = String((initial as any)?.priority).toUpperCase();
      prio = p === "HIGH" || p === "LOW" ? (p as Priority) : "MEDIUM";
    } else if (typeof (initial as any)?.priority === "number") {
      const n = Number((initial as any)?.priority);
      prio = n === 1 ? "HIGH" : n === 3 ? "LOW" : "MEDIUM";
    }

    const dueISO = (initial as any)?.dueDate ?? (initial as any)?.due_at ?? null;
    const d = dueISO ? dayjs(dueISO) : null;
    const dateStr = d ? d.format("YYYY-MM-DD") : "";
    const timeStr = d ? d.format("HH:mm") : "";

    const est =
      typeof (initial as any)?.estimateMin === "number"
        ? (initial as any)?.estimateMin
        : "";

    return { title, note, prio, dateStr, timeStr, est };
  }, [initial]);

  const [title, setTitle] = useState(init.title);
  const [note, setNote] = useState(init.note);
  const [priority, setPriority] = useState<Priority>(init.prio);
  const [date, setDate] = useState(init.dateStr);
  const [time, setTime] = useState(init.timeStr);
  const [estimate, setEstimate] = useState<number | "">(init.est);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const valid = title.trim().length > 0;

  function buildDueISO(dStr: string, tStr: string) {
    if (!dStr) return undefined;
    const base = tStr ? `${dStr}T${tStr}` : dStr;
    // Nếu có giờ → giữ phút; nếu không có giờ → endOf day
    const m = tStr ? dayjs(base) : dayjs(base).endOf("day");
    return m.isValid() ? m.toISOString() : undefined;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || loading) return;

    setLoading(true);
    setMsg(null);

    const payload = {
      title: title.trim(),
      note: note.trim() || undefined,
      priority,
      estimateMin: estimate === "" ? undefined : Number(estimate),
      dueDate: buildDueISO(date, time),
    };

    try {
      if (initial?.id) {
        await TasksAPI.update(initial.id, payload);
      } else {
        await TasksAPI.create(payload);
      }
      setMsg({ type: "ok", text: "Saved." });
      onSaved?.();
    } catch (e: any) {
      const text =
        e?.message?.toString?.() ||
        "Save error. Please try again.";
      setMsg({ type: "err", text });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="space-y-1">
        <label htmlFor="tf-title" className="text-sm">Title</label>
        <input
          id="tf-title"
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="e.g., Finish OS report"
          className="h-10 w-full rounded-lg bg-[--muted] border border-[--border] px-3 text-sm outline-none focus:ring-2 focus:ring-[--primary]"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="tf-notes" className="text-sm">Notes</label>
        <textarea
          id="tf-notes"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Details, links, etc."
          className="w-full rounded-lg bg-[--surface] border border-[--border] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[--primary]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label htmlFor="tf-date" className="text-sm">Due date</label>
          <input
            id="tf-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 w-full rounded-lg bg-[--surface] border border-[--border] px-3 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="tf-time" className="text-sm">Time</label>
          <input
            id="tf-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="h-10 w-full rounded-lg bg-[--surface] border border-[--border] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-sm">Priority</label>
          <div className="flex gap-2">
            {(["LOW", "MEDIUM", "HIGH"] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={[
                  "h-9 px-3 rounded-full border text-sm outline-none",
                  "focus-visible:ring-2 focus-visible:ring-[--primary]",
                  priority === p
                    ? "bg-[--muted] border-[--primary]"
                    : "bg-[--surface] border-[--border]",
                ].join(" ")}
                aria-pressed={priority === p}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <label htmlFor="tf-est" className="text-sm">Estimate (min)</label>
          <input
            id="tf-est"
            type="number"
            min={0}
            value={estimate}
            onChange={(e) =>
              setEstimate(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="h-10 w-full rounded-lg bg-[--surface] border border-[--border] px-3 text-sm"
          />
        </div>
      </div>

      {msg && (
        <div className={msg.type === "err" ? "text-xs text-red-600" : "text-xs text-green-600"}>
          {msg.text}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-3 rounded-lg border border-[--border] text-sm"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!valid || loading}
          className="h-10 px-3 rounded-lg bg-[--primary] text-white text-sm font-semibold hover:bg-[--primary-600] disabled:opacity-60"
        >
          {initial?.id ? (loading ? "Saving…" : "Save") : loading ? "Creating…" : "Create"}
        </button>
      </div>
    </form>
  );
}
