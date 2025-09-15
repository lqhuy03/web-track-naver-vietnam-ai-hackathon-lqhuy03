import { useEffect, useMemo, useState } from "react";

type Mode = "system" | "light" | "dark";

/** Cập nhật data-theme + <meta name="color-scheme"> và phát event */
function applyMode(m: Mode) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  // data-theme (ưu tiên cao hơn @media trong CSS của bạn)
  if (m === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", m);

  // <meta name="color-scheme"> giúp control mặc định (iOS, form controls)
  const metaName = "color-scheme";
  let meta = document.querySelector<HTMLMetaElement>(`meta[name="${metaName}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", metaName);
    document.head.appendChild(meta);
  }
  // System: cho trình duyệt tự quyết; Light/Dark: ưu tiên tương ứng
  if (m === "system") meta.setAttribute("content", "light dark");
  else meta.setAttribute("content", m === "dark" ? "dark light" : "light dark");

  // Event cho phần khác trong app (nếu cần nghe)
  window.dispatchEvent(new CustomEvent<Mode>("themechange", { detail: m }));
}

function getSystemDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function readInitial(): Mode {
  if (typeof window === "undefined") return "system";
  const saved = (localStorage.getItem("cf-theme") || "").trim() as Mode;
  return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>(() => readInitial());
  const [systemDark, setSystemDark] = useState<boolean>(() => getSystemDark());

  // Init + listener system theme + sync giữa các tab
  useEffect(() => {
    // Áp dụng ngay trạng thái ban đầu
    applyMode(mode);

    // Theo dõi thay đổi hệ thống
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onSystem = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq?.addEventListener?.("change", onSystem);

    // Đồng bộ giữa các tab
    const onStorage = (e: StorageEvent) => {
      if (e.key === "cf-theme") {
        const v = (e.newValue || "system") as Mode;
        setMode(v === "light" || v === "dark" || v === "system" ? v : "system");
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      mq?.removeEventListener?.("change", onSystem);
      window.removeEventListener("storage", onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist + apply khi mode đổi trong tab hiện tại
  useEffect(() => {
    try {
      localStorage.setItem("cf-theme", mode);
    } catch {
      /* ignore private mode */
    }
    applyMode(mode);
  }, [mode]);

  const next = () =>
    setMode((m) => (m === "system" ? "light" : m === "light" ? "dark" : "system"));

  const label = useMemo(() => {
    if (mode === "system") return `System (${systemDark ? "Dark" : "Light"})`;
    return mode === "light" ? "Light" : "Dark";
  }, [mode, systemDark]);

  const icon = useMemo(() => {
    if (mode === "system") return "🖥️";
    return mode === "light" ? "🌤️" : "🌙";
  }, [mode]);

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={next}
        className="h-10 w-full px-3 rounded-lg border border-[--border] bg-[--surface] text-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-[--primary] hover:bg-[--muted] transition"
        title="Switch theme (system → light → dark)"
        aria-label="Toggle theme"
      >
        <span aria-hidden className="mr-2">{icon}</span>
        Theme: {label}
      </button>
    </div>
  );
}
