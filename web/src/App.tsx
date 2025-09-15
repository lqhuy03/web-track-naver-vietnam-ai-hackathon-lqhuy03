import { NavLink, Outlet } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearch } from "./context/SearchContext";
import TaskForm from "./components/TaskForm";
import AuthBox from "./components/AuthBox";
import Modal from "./components/Modal";
import RightDrawer from "./components/RightDrawer";
import { SidebarNav } from "./components/SidebarNav";
import { useAuth } from "./lib/auth";

export default function App() {
  const { search, setSearch } = useSearch();
  const { user, loading } = useAuth();

  // ======= Local UI state =======
  const [showNew, setShowNew] = useState(false);
  const [authOpen, setAuthOpen] = useState<false | "signin" | "signup">(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ======= Dev mode (cho phép tạo task không cần login) =======
  const devMode = !!import.meta.env.VITE_DEV_USER_ID || import.meta.env.DEV;
  const canCreate = useMemo(() => !!user || devMode, [user, devMode]);

  // ======= Search shortcuts =======
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select?.();
      }
      if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        handleNewTaskClick();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canCreate]);

  // ======= Allow open form từ nơi khác =======
  useEffect(() => {
    const onNew = () => setShowNew(true);
    window.addEventListener("app:new-task" as any, onNew);
    return () => window.removeEventListener("app:new-task" as any, onNew);
  }, []);

  // ======= Actions =======
  function handleNewTaskClick() {
    if (canCreate) setShowNew(true);
    else setAuthOpen("signin");
  }

  // ======= Render =======
  return (
    <div className="min-h-screen">
      {/* TOPBAR */}
      <header className="sticky top-0 z-40 bg-[--surface] border-b border-[--border]">
        <div className="mx-auto max-w-7xl min-h-16 flex flex-wrap items-center gap-2 px-4 py-2">
          {/* Logo */}
          <NavLink to="/today" className="font-semibold mr-2">
            CampusFlow
          </NavLink>

          {/* Search */}
          <div className="order-3 md:order-2 w-full md:w-auto md:flex-1">
            <input
              ref={searchRef}
              type="search"
              placeholder="Search tasks… (Ctrl+K)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full md:max-w-xl h-9 rounded-lg bg-[--muted] border border-[--border] px-3 text-sm outline-none focus:ring-2 focus:ring-[--primary]"
            />
          </div>

          {/* Actions: New Task + Auth/Avatar */}
          <div className="order-2 md:order-3 ml-auto flex items-center gap-2">
            <button
              onClick={handleNewTaskClick}
              className="h-9 px-3 rounded-lg bg-[--primary] text-white text-sm font-semibold hover:bg-[--primary-600] transition"
            >
              New Task
            </button>

            {!loading && user && (
              <button
                onClick={() => setDrawerOpen(true)}
                className="w-9 h-9 rounded-full bg-[--muted] grid place-items-center text-xs"
                title={user.email || "Account"}
              >
                {(user.email?.[0] || "U").toUpperCase()}
              </button>
            )}

            {!loading && !user && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAuthOpen("signup")}
                  className="h-9 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm hover:bg-[--muted]"
                >
                  Sign up
                </button>
                <button
                  onClick={() => setAuthOpen("signin")}
                  className="h-9 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm hover:bg-[--muted]"
                >
                  Sign in
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* SHELL */}
      <div id="app-content">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-0 lg:gap-6 px-4">
          {/* SIDEBAR - Desktop/Laptop */}
          <aside className="lg:sticky lg:top-16 lg:self-start">
            <div className="mt-3 hidden lg:block rounded-[var(--radius)] border border-[--border] bg-[--surface] p-2 shadow-[var(--shadow1)]">
              <SidebarNav />
            </div>

            {/* NAV MOBILE/TABLET: hiển thị khi < lg */}
            <nav className="mt-3 lg:hidden rounded-[var(--radius)] border border-[--border] bg-[--surface] p-2 shadow-[var(--shadow1)]">
              <div className="flex gap-2 overflow-x-auto">
                {[
                  { to: "/today", label: "Today" },
                  { to: "/calendar", label: "Calendar" },
                  { to: "/analytics", label: "Analytics" },
                ].map((i) => (
                  <NavLink
                    key={i.to}
                    to={i.to}
                    className={({ isActive }) =>
                      `whitespace-nowrap h-9 px-3 rounded-lg border text-sm grid place-items-center ${
                        isActive
                          ? "bg-[--muted] border-[--border] font-medium"
                          : "bg-[--surface] border-[--border] hover:bg-[--muted]"
                      }`
                    }
                  >
                    {i.label}
                  </NavLink>
                ))}
              </div>
            </nav>
          </aside>

          {/* MAIN */}
          <main className="min-w-0">
            {/* Page bar: nền đặc để không “đổ màu” khi có overlay phía trên */}
            <div className="sticky top-16 z-30 bg-[--bg] border-b border-transparent">
              <div className="flex items-center justify-between py-4">
                <h1 className="text-xl font-semibold">CampusFlow</h1>
                <div className="flex items-center gap-2">
                  <NavLink
                    to="/today"
                    className="h-9 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm hover:bg-[--muted]"
                  >
                    Filter
                  </NavLink>
                  <button className="h-9 px-3 rounded-lg border border-[--border] bg-[--surface] text-sm hover:bg-[--muted]">
                    Export
                  </button>
                </div>
              </div>
            </div>

            <section className="py-6">
              <Outlet />
            </section>

            <footer className="border-t border-[--border] py-6 text-center text-xs text-[--text-2]">
              © {new Date().getFullYear()} CampusFlow
            </footer>
          </main>
        </div>
      </div>

      {/* Modal: New Task */}
      {canCreate && showNew && (
        <Modal
          open={showNew}
          onClose={() => setShowNew(false)}
          title="New Task"
          size="md"
          footer={null}
        >
          <TaskForm onCancel={() => setShowNew(false)} onSaved={() => setShowNew(false)} />
        </Modal>
      )}

      {/* Modal: Auth */}
      <Modal
        open={!!authOpen}
        onClose={() => setAuthOpen(false)}
        title={authOpen === "signup" ? "Create your account" : "Sign in"}
        size="md"
        footer={null}
      >
        <AuthBox onSignedIn={() => setAuthOpen(false)} defaultMode={authOpen || "signin"} />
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

      {/* Right Drawer: account menu */}
      <RightDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} email={user?.email} />
    </div>
  );
}
