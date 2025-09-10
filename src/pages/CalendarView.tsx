import { useLiveQuery } from "dexie-react-hooks";
import { getAllTasks } from "../db";
import { weekDays, fmt } from "../utils/date";
import { isSameDay, parseISO } from "date-fns";
import { useMemo } from "react";

export default function CalendarView() {
  const tasks = useLiveQuery(() => getAllTasks(), [], [])!;
  const days = weekDays(new Date());

  const grouped = useMemo(() => {
    return days.map(d => ({
      day: d,
      tasks: tasks
        .filter(t => t.dueAt && isSameDay(parseISO(t.dueAt), d))
        .sort((a,b)=> +new Date(a.dueAt!) - +new Date(b.dueAt!)),
    }));
  }, [tasks]);

  return (
    <section className="grid grid-cols-1 md:grid-cols-7 gap-3">
      {grouped.map(({day, tasks}) => (
        <div key={day.toISOString()} className="rounded-2xl border bg-white p-3">
          <div className="text-sm font-semibold">{fmt(day.toISOString(), "EEE dd/MM")}</div>
          <div className="mt-2 space-y-2">
            {tasks.map(t => (
              <div key={t.id} className="rounded-lg border px-2 py-1 text-xs">
                <div className="font-medium truncate">{t.title}</div>
                <div className="text-gray-600">{fmt(t.dueAt, "HH:mm")} • {t.priority}</div>
              </div>
            ))}
            {tasks.length===0 && <div className="text-xs text-gray-500">No tasks</div>}
          </div>
        </div>
      ))}
    </section>
  );
}
