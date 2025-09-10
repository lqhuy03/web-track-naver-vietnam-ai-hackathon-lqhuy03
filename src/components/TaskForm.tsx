import { useEffect, useRef, useState } from "react";
import { addTask, updateTask } from "../db";
import { Task, Priority } from "../types";
import { isoToLocalInputValue, localInputValueToIso } from "../utils/date";

type Props = { editing?: Task | null; onDone?: () => void };

export default function TaskForm({ editing, onDone }: Props) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [dueLocal, setDueLocal] = useState<string>(
    isoToLocalInputValue(editing?.dueAt)
  );
  const [estimatedMin, setEstimatedMin] = useState<number | undefined>(
    editing?.estimatedMin ?? 60
  );
  const [priority, setPriority] = useState<Priority>(
    editing?.priority ?? "med"
  );
  const [note, setNote] = useState(editing?.note ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [editing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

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
    inputRef.current?.focus();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-5 gap-2"
    >
      <input
        ref={inputRef}
        className="rounded-xl border px-3 py-2 text-sm"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        type="datetime-local"
        className="rounded-xl border px-3 py-2 text-sm"
        value={dueLocal}
        onChange={(e) => setDueLocal(e.target.value)}
      />
      <input
        type="number"
        min={5}
        className="rounded-xl border px-3 py-2 text-sm"
        placeholder="Est. min"
        value={estimatedMin ?? ""}
        onChange={(e) =>
          setEstimatedMin(e.target.value ? Number(e.target.value) : undefined)
        }
      />
      <select
        className="rounded-xl border px-3 py-2 text-sm"
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
      >
        <option value="low">Low</option>
        <option value="med">Medium</option>
        <option value="high">High</option>
      </select>
      <button className="rounded-xl bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700">
        {editing ? "Save" : "Add Task"}
      </button>

      <textarea
        className="md:col-span-5 rounded-xl border px-3 py-2 text-sm"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
    </form>
  );
}
