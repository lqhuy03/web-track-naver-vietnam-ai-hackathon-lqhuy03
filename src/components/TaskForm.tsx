import { useEffect, useRef, useState } from "react";
import { addTask, updateTask } from "../db";
import { Task, Priority } from "../types";
import { isoToLocalInputValue, localInputValueToIso } from "../utils/date";

type Props = { editing?: Task | null; onDone?: () => void };

export default function TaskForm({ editing, onDone }: Props) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [dueLocal, setDueLocal] = useState<string>(isoToLocalInputValue(editing?.dueAt));
  const [estimatedMin, setEstimatedMin] = useState<number | undefined>(editing?.estimatedMin ?? 60);
  const [priority, setPriority] = useState<Priority>(editing?.priority ?? "med");
  const [note, setNote] = useState(editing?.note ?? "");

  const [submitAttempted, setSubmitAttempted] = useState(false);

  const titleError = !title.trim() ? "Task title is required." : "";

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    setSubmitAttempted(false);
  }, [editing]);

  function setQuickDue(type: "30m" | "2h" | "tonight") {
    const d = new Date();
    if (type === "30m") d.setMinutes(d.getMinutes() + 30);
    else if (type === "2h") d.setHours(d.getHours() + 2, 0, 0, 0);
    else d.setHours(22, 0, 0, 0); // tonight 22:00
    const tzOffset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - tzOffset * 60000);
    setDueLocal(local.toISOString().slice(0, 16));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitAttempted(true);

    if (titleError) return;

    const dueAt = localInputValueToIso(dueLocal);
    if (editing?.id) {
      await updateTask(editing.id, { title, dueAt, estimatedMin, priority, note });
    } else {
      await addTask({ title, dueAt, estimatedMin, priority, note, tags: [] });
    }

    onDone?.();
    setTitle("");
    setNote("");
    setEstimatedMin(60);
    setDueLocal("");
    setPriority("med");
    setSubmitAttempted(false);
    inputRef.current?.focus();
  }

  const showTitleError = submitAttempted && !!titleError;

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_16rem_8rem_10rem_8rem] gap-2">
        <div className="flex flex-col">
          <input
            ref={inputRef}
            className={`rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2
              ${showTitleError
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"}`}
            placeholder="Task title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={showTitleError ? "true" : "false"}
            aria-describedby={showTitleError ? "title-error" : undefined}
          />
          {showTitleError && (
            <span id="title-error" className="mt-1 text-xs text-red-600">
              {titleError}
            </span>
          )}
        </div>

        <input
          type="datetime-local"
          className="rounded-xl border px-3 py-2 text-sm border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
          value={dueLocal}
          onChange={(e) => setDueLocal(e.target.value)}
        />

        <input
          type="number"
          min={5}
          className="rounded-xl border px-3 py-2 text-sm border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
          placeholder="Est. min"
          value={estimatedMin ?? ""}
          onChange={(e) => setEstimatedMin(e.target.value ? Number(e.target.value) : undefined)}
        />

        <select
          className="rounded-xl border px-3 py-2 text-sm border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          <option value="low">Low</option>
          <option value="med">Medium</option>
          <option value="high">High</option>
        </select>

        <button
          className={`rounded-xl px-3 py-2 text-sm text-white
            ${showTitleError ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
          disabled={showTitleError}
        >
          {editing ? "Save" : "Add Task"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-500">Quick due:</span>
        <button type="button" className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={() => setQuickDue("30m")}>
          +30m
        </button>
        <button type="button" className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={() => setQuickDue("2h")}>
          +2h
        </button>
        <button type="button" className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={() => setQuickDue("tonight")}>
          Tonight 22:00
        </button>
      </div>

      <textarea
        className="rounded-xl border px-3 py-2 text-sm border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
    </form>
  );
}
