import { Outlet, NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSearch } from "./context/SearchContext";
import TaskForm from "./components/TaskForm";

import { supabase } from "./lib/supabase";
import AuthBox from "./components/AuthBox";

export default function App() {
  const { search, setSearch } = useSearch();
  const [showNew, setShowNew] = useState(false);

  // Supabase session
  const [session, setSession] =
    useState<import("@supabase/supabase-js").Session | null>(null);

  useEffect(() => {
    // lấy session hiện tại
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    // lắng nghe thay đổi đăng nhập/đăng xuất
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    // reload để làm sạch state client (router, caches…)
    location.reload();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* TOPBAR */}
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl h-16 flex items-center gap-3 px-4">
          <NavLink to="/" className="font-semibold">
            CampusFlow
          </NavLink>

          {/* Global Search (filter realtime) */}
          <input
            type="search"
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ml-2 flex-1 rounded-xl border px-3 py-2 text-sm"
          />

          {/* Actions: phụ thuộc trạng thái đăng nhập */}
          {session ? (
            <>
              <button
                onClick={() => setShowNew(true)}
                className="rounded-xl bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
              >
                New Task
              </button>
              <div className="hidden sm:block text-xs text-gray-600">
                {session.user.email}
              </div>
              <button
                onClick={signOut}
                className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          ) : (
            <AuthBox />
          )}
        </div>
      </header>

      {/* SHELL */}
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-0 lg:gap-6 px-4">
        {/* SIDEBAR */}
        <aside className="lg:sticky lg:top-16 lg:self-start">
          <nav className="mt-3 hidden lg:block rounded-2xl border bg-white p-2">
            {[
              { to: "/today", label: "Today" },
              { to: "/calendar", label: "Calendar" },
              { to: "/analytics", label: "Analytics" },
            ].map((i) => (
              <NavLink
                key={i.to}
                to={i.to}
                className={({ isActive }) =>
                  `block rounded-xl px-3 py-2 text-sm hover:bg-gray-50 ${
                    isActive ? "bg-gray-100" : ""
                  }`
                }
              >
                {i.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* MAIN */}
        <main className="min-w-0">
          {/* Page header (giữ chỗ) */}
          <div className="sticky top-16 z-30 bg-gray-50/80 backdrop-blur">
            <div className="flex items-center justify-between py-4">
              <h1 className="text-xl font-semibold">CampusFlow</h1>
              <div className="flex items-center gap-2">
                <NavLink
                  to="/today"
                  className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Filter
                </NavLink>
                <button className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Nội dung các view */}
          <section className="py-6">
            <Outlet />
          </section>

          <footer className="border-t py-6 text-center text-xs text-gray-500">
            © {new Date().getFullYear()} CampusFlow
          </footer>
        </main>
      </div>

      {/* Modal New Task */}
      {session && showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowNew(false)}
          />
          <div className="relative w-[28rem] max-w-[95vw] rounded-xl bg-white p-6 shadow">
            <div className="mb-2 text-base font-semibold">New Task</div>
            <TaskForm onDone={() => setShowNew(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
