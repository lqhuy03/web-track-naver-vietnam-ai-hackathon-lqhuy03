import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { useSearch } from "../context/SearchContext";

/** Task có thể là schema cũ (Prisma) hoặc schema mới, nên gom field theo kiểu “any” */
type AnyTask = {
  id: string;
  title: string;
  // legacy:
  due_at?: string | null;
  created_at?: string | null;
  // new:
  dueDate?: string | null;
  createdAt?: string | null;
};

export default function CalendarView() {
  const { search } = useSearch();
  const [cursor, setCursor] = useState(dayjs());          // tháng đang xem
  const [items, setItems] = useState<AnyTask[]>([]);
  const [loading, setLoading] = useState(false);

  // Range bao trùm cả tháng (full tuần để đủ 6 hàng)
  const start = cursor.startOf("month").startOf("week");
  const end   = cursor.endOf("month").endOf("week");
  const days: dayjs.Dayjs[] = [];
  for (let d = start; d.isBefore(end) || d.isSame(end, "day"); d = d.add(1, "day")) days.push(d);

  // Fetch tasks theo range & search
  async function load() {
    setLoading(true);
    try {
      const data: AnyTask[] = await api.get("/tasks", {
        q: search || undefined,
        status: "open",                    // chỉ đếm task chưa xong
        due_from: start.toISOString(),
        due_to: end.toISOString(),
      } as any); // backend chấp nhận due_from/due_to; ép any để không vướng type
      setItems(Array.isArray(data) ? data : (data as any)?.items ?? []);
    } catch (e) {
      console.warn("[CalendarView] load failed:", e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [cursor, search]);

  // Nghe sự kiện mutate để tự refetch (khi tạo/sửa/xoá task ở view khác)
  useEffect(() => {
    const refetch = () => load();
    window.addEventListener("data:tasks-mutated", refetch);
    return () => window.removeEventListener("data:tasks-mutated", refetch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gom số lượng task theo ngày (ưu tiên dueDate/due_at; fallback created)
  const byDate = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of items) {
      const iso =
        (t.dueDate ?? t.due_at ?? t.createdAt ?? t.created_at ?? "") as string;
      const key = iso ? iso.slice(0, 10) : "";
      if (!key) continue;
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return m;
  }, [items]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          className="h-8 px-3 rounded-lg border border-[--border]"
          onClick={() => setCursor((c) => c.subtract(1, "month"))}
          aria-label="Prev month"
        >
          ◀
        </button>
        <div className="font-semibold">{cursor.format("MMMM YYYY")}</div>
        <button
          className="h-8 px-3 rounded-lg border border-[--border]"
          onClick={() => setCursor((c) => c.add(1, "month"))}
          aria-label="Next month"
        >
          ▶
        </button>
        <button
          className="h-8 px-3 rounded-lg border border-[--border]"
          onClick={() => setCursor(dayjs())}
        >
          Today
        </button>
        <button
          className="ml-auto h-8 px-3 rounded-lg border border-[--border]"
          onClick={load}
          disabled={loading}
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-xs text-[--text-2] px-2">
            {d}
          </div>
        ))}
        {days.map((d) => {
          const k = d.format("YYYY-MM-DD");
          const count = byDate.get(k) ?? 0;
          const inMonth = d.month() === cursor.month();
          return (
            <div
              key={k}
              className={[
                "h-28 rounded-[var(--radius)] border p-2",
                inMonth
                  ? "bg-[--surface] border-[--border]"
                  : "bg-transparent border-dashed border-[--border] opacity-70",
              ].join(" ")}
            >
              <div className="text-xs text-[--text-2]">{d.date()}</div>
              {count > 0 && (
                <div className="mt-2 text-xs">
                  • {count} task{count > 1 ? "s" : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
