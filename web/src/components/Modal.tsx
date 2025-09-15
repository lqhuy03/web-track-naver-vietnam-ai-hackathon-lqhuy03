import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  footer?: ReactNode;
  children: ReactNode;
  closeOnEsc?: boolean;
  closeOnOverlay?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement>;
  container?: Element | null;
  showCloseButton?: boolean;
  className?: string;
};

export default function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  footer,
  children,
  closeOnEsc = true,
  closeOnOverlay = true,
  initialFocusRef,
  container,
  showCloseButton = true,
  className = "",
}: ModalProps) {
  if (typeof window === "undefined") return null;

  const dialogRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);
  const pointerDownOnOverlay = useRef(false);

  const titleId = useId();
  const descId = useId();

  // Khóa scroll + vô hiệu nền + trap focus
  useEffect(() => {
    if (!open) return;

    lastActiveRef.current = (document.activeElement as HTMLElement) ?? null;

    const html = document.documentElement;
    const body = document.body;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverflow = html.style.overflow;

    // Ưu tiên vô hiệu phần app nếu có #app-content, nếu không fallback #root
    const app = document.getElementById("app-content") ?? document.getElementById("root");
    const prevAriaHidden = app?.getAttribute("aria-hidden");
    const hadInert = app?.hasAttribute("inert");

    // khoá scroll
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.classList.add("is-locked");
    body.classList.add("is-locked");

    // vô hiệu nền
    app?.setAttribute("inert", "");
    app?.setAttribute("aria-hidden", "true");

    // auto focus vào panel/element chỉ định
    const t = window.setTimeout(() => {
      (initialFocusRef?.current ??
        dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]") ??
        dialogRef.current)?.focus();
    }, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnEsc) {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === "Tab") trapTab(e);
    };
    document.addEventListener("keydown", onKey, true);

    return () => {
      document.removeEventListener("keydown", onKey, true);
      window.clearTimeout(t);

      // khôi phục scroll & a11y
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.classList.remove("is-locked");
      body.classList.remove("is-locked");

      if (app) {
        if (!hadInert) app.removeAttribute("inert");
        if (prevAriaHidden == null) app.removeAttribute("aria-hidden");
        else app.setAttribute("aria-hidden", prevAriaHidden);
      }

      // trả focus về chỗ cũ
      lastActiveRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function trapTab(e: KeyboardEvent) {
    const root = dialogRef.current;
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

  const maxW = size === "lg" ? "max-w-2xl" : size === "sm" ? "max-w-sm" : "max-w-xl";

  const Panel = (
    <div className="fixed inset-0 z-[9999]">
      {/* Overlay che toàn màn */}
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-black/40 opacity-100 transition-opacity"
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

      {/* Panel */}
      <div className="fixed inset-0 grid place-items-center p-4">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          className={[
            "w-full",
            maxW,
            "bg-[--surface] border border-[--border] rounded-[var(--radius)] shadow-[var(--shadow2)] outline-none",
            "max-h-[85vh] overflow-hidden flex flex-col",
            "animate-[modalIn_.16s_ease-out]",
            className,
          ].join(" ")}
          data-autofocus
        >
          {(title || description || showCloseButton) && (
            <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-4 border-b border-[--border]">
              <div className="min-w-0">
                {title && (
                  <div id={titleId} className="text-base font-semibold">
                    {title}
                  </div>
                )}
                {description && (
                  <div id={descId} className="mt-1 text-[13px] text-[--text-2]">
                    {description}
                  </div>
                )}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 h-8 w-8 grid place-items-center rounded-md border border-[--border] hover:bg-[--muted]"
                  aria-label="Close"
                >
                  <span aria-hidden>×</span>
                </button>
              )}
            </div>
          )}

          <div className="p-4 overflow-auto">{children}</div>

          {footer && <div className="px-4 pb-4 pt-2 border-t border-[--border]">{footer}</div>}
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          0% { opacity: 0; transform: translateY(4px) scale(.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes modalIn { 0% { opacity: 0 } 100% { opacity: 1 } }
        }
      `}</style>
    </div>
  );

  return createPortal(Panel, container ?? document.body);
}
