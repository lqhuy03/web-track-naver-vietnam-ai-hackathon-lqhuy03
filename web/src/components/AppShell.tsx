import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { SidebarNav } from "./SidebarNav";
import { useAuth } from "../lib/auth";
import Modal from "./Modal";
import AuthBox from "./AuthBox";
import RightDrawer from "./RightDrawer";

type Props = {
  children: ReactNode;
  toolbar?: ReactNode;
  /** Handler cho nút New Task (nếu không truyền, sẽ phát custom event 'app:new-task') */
  onNewTask?: () => void;
  /** Optional: controlled search từ ngoài (nếu muốn) */
  searchValue?: string;
  onSearchChange?: (v: string) => void;
};

export function AppShell({ children, toolbar, onNewTask, searchValue, onSearchChange }: Props) {
  const { user, loading } = useAuth();
  const [authOpen, setAuthOpen] = useState<false | "signin" | "signup">(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  function handleNewTaskClick() {
    if (!user) {
      setAuthOpen("signin");
      return;
    }
    if (onNewTask) onNewTask();
    else window.dispatchEvent(new CustomEvent("app:new-task"));
  }

  // Cmd/Ctrl+K để focus ô search
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Skip to content (a11y) */}
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[999] bg-[--surface] border border-[--border] rounded-lg px-3 py-2 text-sm"
      >
        Skip to content
      </a>

      {/* Topbar */}
      <header className="sticky top-0 z-40 bg-[--surface] border-b border-[--border]">
        <div className="mx-auto max-w-7xl px-4 h-14 flex items-center gap-3">
          <div className="font-semibold select-none">CampusFlow</div>

          {/* Search */}
          <label htmlFor="app-search" className="sr-only">Search tasks</label>
          <input
            id="app-search"
            ref={searchRef}
            placeholder="Search tasks… (Ctrl+K)"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="flex-1 max-w-[760px] h-9 rounded-lg bg-[--muted] border border-[--border] px-3 text-sm outline-none focus:ring-2 focus:ring-[--primary]"
          />

          {/* New Task luôn hiển thị */}
          <button
            className="h-9 px-3 rounded-lg bg-[--primary] text-white text-sm font-semibold hover:bg-[--primary-600] transition"
            id="btn-new-task"
            onClick={handleNewTaskClick}
          >
            New Task
          </button>

          {/* Auth controls */}
          <div className="flex items-center gap-2">
            {!loading && !user && (
              <>
                <button
                  onClick={() => setAuthOpen("signup")}
                  className="h-9 px-3 rounded-lg border border-[--border] text-sm hover:bg-[--muted]"
                >
                  Sign up
                </button>
                <button
                  onClick={() => setAuthOpen("signin")}
                  className="h-9 px-3 rounded-lg border border-transparent bg-[--surface] text-sm hover:bg-[--muted]"
                >
                  Sign in
                </button>
              </>
            )}

            {!loading && user && (
              <button
                onClick={() => setDrawerOpen(true)}
                className="w-9 h-9 rounded-full bg-[--muted] grid place-items-center text-xs"
                title={user.email || "Account"}
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
              >
                {(user.email?.[0] || "U").toUpperCase()}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Layout */}
      <div className="mx-auto max-w-7xl px-4 py-4 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        <aside className="hidden lg:block bg-[--surface] border border-[--border] rounded-[var(--radius)] p-3 sticky top-16 h-fit shadow-[var(--shadow1)]">
          <SidebarNav />
        </aside>
        <main id="app-main" className="min-w-0">
          {toolbar && <div className="mb-3">{toolbar}</div>}
          {children}
        </main>
      </div>

      {/* Auth Modal */}
      <Modal
        open={!!authOpen}
        onClose={() => setAuthOpen(false)}
        title={authOpen === "signup" ? "Create your account" : "Sign in"}
      >
        <AuthBox onSignedIn={() => setAuthOpen(false)} />
        <div className="mt-2 text-xs text-[--text-2]">
          {authOpen === "signin" ? (
            <>
              No account?{" "}
              <button className="underline" onClick={() => setAuthOpen("signup")}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Have an account?{" "}
              <button className="underline" onClick={() => setAuthOpen("signin")}>
                Sign in
              </button>
            </>
          )}
        </div>
      </Modal>

      {/* Right Drawer (avatar menu) */}
      <RightDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        email={user?.email}
      />
    </div>
  );
}

export default AppShell;
