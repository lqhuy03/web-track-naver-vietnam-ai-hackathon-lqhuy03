import {
  format,
  isToday,
  isBefore,
  startOfWeek,
  addDays,
  parseISO,
  isSameDay,
} from "date-fns";

/** hiển thị đẹp */
export const fmt = (iso?: string, f = "dd/MM HH:mm") =>
  iso ? format(parseISO(iso), f) : "";

/** quá hạn (trừ hôm nay) */
export const overdue = (iso?: string) =>
  iso ? isBefore(parseISO(iso), new Date()) && !isToday(parseISO(iso)) : false;

/** 7 ngày của tuần hiện tại (bắt đầu thứ 2) */
export const weekDays = (base = new Date()) =>
  Array.from({ length: 7 }, (_, i) =>
    addDays(startOfWeek(base, { weekStartsOn: 1 }), i)
  );

/** convert ISO -> value cho input datetime-local (local time, không Z) */
export function isoToLocalInputValue(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const tzOffset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - tzOffset * 60000);
  return local.toISOString().slice(0, 16); // yyyy-MM-ddTHH:mm
}

/** convert value datetime-local -> ISO (UTC) */
export function localInputValueToIso(val?: string) {
  if (!val) return undefined;
  const d = new Date(val);
  const tzOffset = d.getTimezoneOffset();
  const utc = new Date(d.getTime() + tzOffset * 60000);
  return utc.toISOString();
}

/** có phải cùng ngày (local) */
export function sameDay(iso: string, day: Date) {
  return isSameDay(parseISO(iso), day);
}
