import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "../lib/auth";

type DrawerItem = {
  label: string;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
  icon?: ReactNode;
};

type Props = {
  open: boolean;
  onClose: () => void;
  email?: string | null;
  avatarUrl?: string | null;
  extraItems?: DrawerItem[];
  /** Close bằng phím ESC (mặc định: true) */
  closeOnEsc?: boolean;
  /** Close khi click overlay (mặc định: true) */
  closeOnOverlay?: boolean;
  /** Portal vào container khác nếu cần (mặc định: document.body) */
  container?: Element | null;
  /** Tiêu đề A11y cho dialog */
  title?: string;
};

export default function RightDrawer({
  open,
  onClose,
  email,
  avatarUrl,
  extraItems,
  closeOnEsc = true,
  closeOnOverlay = true,
  container,
  title = "Account menu",
}: Props) {
  if (typeof window === "undefined") return null;

  const { signOut } = useAuth();

  const panelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);
  const pointerDownOnOverlay = useRef(false);

  // Lock scroll + ẩn nền với screen readers + focus trap
  useEffect(() => {
    if (!open) return;

    lastActiveRef.current = (document.activeElement as HTMLElement) ?? null;

    const html = document.documentElement;
    const body = document.body;
    const prevOverflow = body.style.overflow;

    html.classList.add("is-locked");
    body.classList.add("is-locked");
    body.style.overflow = "hidden";

    const appRoot = document.getElementById("root");
    const prevAriaHidden = appRoot?.getAttribute("aria-hidden");
    appRoot?.setAttribute("aria-hidden", "true");

    const t = window.setTimeout(() => panelRef.current?.focus(), 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnEsc) {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab") trapTab(e);
    };
    document.addEventListener("keydown", onKey, true);

    return () => {
      document.removeEventListener("keydown", onKey, true);
      window.clearTimeout(t);

      body.style.overflow = prevOverflow;
      html.classList.remove("is-locked");
      body.classList.remove("is-locked");

      if (appRoot) {
        if (prevAriaHidden === null) appRoot.removeAttribute("aria-hidden");
        else appRoot.setAttribute("aria-hidden", prevAriaHidden ?? "");
      }

      lastActiveRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function trapTab(e: KeyboardEvent) {
    const root = panelRef.current;
    if (!root) return;

    const focusables = root.querySelectorAll<HTMLElement>(
      [
        "a[href]",
        "button:not([disabled])",
        "textarea:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "[tabindex]:not([tabindex='-1'])",
      ].join(",")
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (e.shiftKey) {
      if (active === first || !root.contains(active)) {
        last.focus();
        e.preventDefault();
      }
    } else {
      if (active === last || !root.contains(active)) {
        first.focus();
        e.preventDefault();
      }
    }
  }

  if (!open) return null;

  const node = (
    <div className="fixed inset-0 z-[100]">
      {/* Overlay: cố định & dưới panel một lớp */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-10 bg-black/50"
        onPointerDown={(e) => {
          if (!closeOnOverlay) return;
          pointerDownOnOverlay.current = e.target === overlayRef.current;
        }}
        onPointerUp={(e) => {
          if (!closeOnOverlay) return;
          const upOnOverlay = e.target === overlayRef.current;
          if (pointerDownOnOverlay.current && upOnOverlay) onClose();
          pointerDownOnOverlay.current = false;
        }}
        onPointerCancel={() => {
          pointerDownOnOverlay.current = false;
        }}
      />

      {/* Panel: cố định & cao hơn overlay */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={[
          "fixed right-0 top-0 z-20 h-full w-[360px] max-w-[92vw]",
          "bg-[--surface] border-l border-[--border] shadow-[var(--shadow2)] outline-none",
          "animate-[drawerIn_.18s_ease-out]",
          "flex flex-col",
        ].join(" ")}
      >
        {/* Header */}
        <div className="p-4 border-b border-[--border] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[--muted] overflow-hidden grid place-items-center text-sm font-semibold">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              (email?.[0] || "U").toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm text-[--text-2]">Signed in</div>
            <div className="text-base font-semibold truncate">{email || "Account"}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto h-8 w-8 grid place-items-center rounded-md border border-[--border] hover:bg-[--muted]"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col gap-3 overflow-auto">
          <a
            href="/profile"
            className="h-10 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm grid place-items-center hover:bg-[--muted]"
          >
            Profile
          </a>

          <ThemeToggle />

          <button className="h-10 px-3 rounded-lg border border-[--border] text-sm hover:bg-[--muted]">
            Keyboard shortcuts
          </button>

          <button
            className="h-10 px-3 rounded-lg border border-[--border] text-sm hover:bg-[--muted]"
            onClick={() => {
              const blob = new Blob([`Export at ${new Date().toISOString()}`], { type: "text/plain" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "export.txt";
              a.click();
              URL.revokeObjectURL(a.href);
            }}
          >
            Export data
          </button>

          {extraItems?.map((it, i) =>
            it.href ? (
              <a
                key={i}
                href={it.href}
                className={[
                  "h-10 px-3 rounded-lg border text-sm grid place-items-center hover:bg-[--muted]",
                  it.danger ? "border-red-300 text-red-600" : "border-[--border]",
                ].join(" ")}
              >
                {it.label}
              </a>
            ) : (
              <button
                key={i}
                onClick={it.onClick}
                className={[
                  "h-10 px-3 rounded-lg border text-sm hover:bg-[--muted]",
                  it.danger ? "border-red-300 text-red-600" : "border-[--border]",
                ].join(" ")}
              >
                {it.label}
              </button>
            )
          )}
        </div>

        {/* Footer: Sign out */}
        <div className="mt-auto p-4 border-t border-[--border]">
          <button
            onClick={async () => {
              await signOut();
              onClose();
            }}
            className="h-10 w-full rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* keyframes cho slide-in */}
      <style>{`
        @keyframes drawerIn {
          0% { transform: translateX(8px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes drawerIn { 0% { opacity: 0 } 100% { opacity: 1 } }
        }
      `}</style>
    </div>
  );

  return createPortal(node, container ?? document.body);
}
