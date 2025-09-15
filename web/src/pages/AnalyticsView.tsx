import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

// Task có thể từ 2 schema
type AnyTask = {
  id: string;
  status?: string;             // legacy: "done"
  completedAt?: string | null; // new
  updated_at?: string | null;  // legacy fallback
  due_at?: string | null;      // legacy fallback (khi không có completed time)
};

export default function AnalyticsView() {
  const [items, setItems] = useState<AnyTask[]>([]);
  const [loading, setLoading] = useState(false);

  const end = dayjs();                   // hôm nay
  const start = end.subtract(6, "day");  // 7 ngày gần nhất

  async function load() {
    setLoading(true);
    try {
      // Ưu tiên lấy task “done” trong khoảng thời gian này
      // (backend legacy chỉ có status, không có completedAt)
      const data: AnyTask[] = await api.get("/tasks", {
        status: "done",
        // lấy rộng để an toàn (7 ngày)
        due_from: start.startOf("day").toISOString(),
        due_to: end.endOf("day").toISOString(),
      } as any);
      setItems(Array.isArray(data) ? data : (data as any)?.items ?? []);
    } catch (e) {
      console.warn("[AnalyticsView] load failed:", e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  // Chuẩn hoá “ngày hoàn thành”
  function completionDay(t: AnyTask): string | null {
    const iso =
      t.completedAt ??
      t.updated_at ??    // legacy: coi cập nhật cuối là ngày hoàn thành
      t.due_at ?? null;  // fallback cuối: ngày đến hạn
    return iso ? iso.slice(0, 10) : null;
  }

  // Tính mảng 7 ngày và số lượng hoàn thành theo ngày
  const last7 = useMemo(() => {
    const arr: { day: string; completed: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = start.add(i, "day").format("YYYY-MM-DD");
      arr.push({ day: d, completed: 0 });
    }
    for (const t of items) {
      if (t.status && t.status !== "done") continue;
      const d = completionDay(t);
      if (!d) continue;
      const idx = arr.findIndex((x) => x.day === d);
      if (idx >= 0) arr[idx].completed += 1;
    }
    return arr;
  }, [items]); // start không đổi trong render này

  // Tính streak hiện tại (liên tiếp từ hôm nay lùi về) có >=1 completion
  const streak = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 365; i++) { // giới hạn 1 năm cho an toàn
      const d = end.subtract(i, "day").format("YYYY-MM-DD");
      const found = last7.find((x) => x.day === d);
      const cnt = found?.completed ?? 0;
      if (cnt > 0) s++;
      else break;
    }
    return s;
  }, [last7]);

  const max = Math.max(1, ...last7.map((x) => x.completed));

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <div className="bg-[--surface] border border-[--border] rounded-[var(--radius)] p-4">
        <div className="text-sm text-[--text-2]">Current Streak</div>
        <div className="text-3xl font-bold">{streak} days</div>
        <button
          className="mt-3 h-8 px-3 rounded-lg border border-[--border] text-sm"
          onClick={load}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="bg-[--surface] border border-[--border] rounded-[var(--radius)] p-4 md:col-span-2">
        <div className="text-sm font-medium mb-2">Completions (last 7 days)</div>
        <div className="flex items-end gap-2 h-36">
          {last7.map((s) => (
            <div key={s.day} className="flex flex-col items-center gap-1">
              <div
                className="w-8 bg-[--primary] rounded-t"
                style={{ height: `${(s.completed / max) * 100}%` }}
                aria-label={`${s.day}: ${s.completed} completed`}
                title={`${s.day}: ${s.completed}`}
              />
              <div className="text-[11px] text-[--text-2]">
                {s.day.slice(5)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
