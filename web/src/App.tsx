import { Outlet, NavLink } from "react-router-dom";
import { useState } from "react";
import { useSearch } from "./context/SearchContext";
import { apiPost, setToken, getToken } from "./lib/api";
import TaskForm from "./components/TaskForm";

export default function App() {
  const { search, setSearch } = useSearch();
  const [showNew, setShowNew] = useState(false);
  const [email, setEmail] = useState("huy@example.com");

  async function loginLocal() {
    const res = await apiPost("/auth/lqogin", { email });
    setToken(res.access_token);
    location.reload();
  }

  const loggedIn = !!getToken();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl h-16 flex items-center gap-3 px-4">
          <NavLink to="/" className="font-semibold">CampusFlow</NavLink>

          <input
            type="search"
            placeholder="Search tasks…"
            value={search}
            onChange={e=>setSearch(e.target.value)}
            className="ml-2 flex-1 rounded-xl border px-3 py-2 text-sm"
          />

          {loggedIn ? (
            <button onClick={()=>setShowNew(true)} className="rounded-xl bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700">New Task</button>
          ) : (
            <div className="flex items-center gap-2">
              <input value={email} onChange={e=>setEmail(e.target.value)} className="rounded-xl border px-3 py-2 text-sm" placeholder="email@example.com"/>
              <button onClick={loginLocal} className="rounded-xl bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700">Login (LOCAL)</button>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-0 lg:gap-6 px-4">
        <aside className="lg:sticky lg:top-16 lg:self-start">
          <nav className="mt-3 hidden lg:block rounded-2xl border bg-white p-2">
            {[
              { to: "/today", label: "Today" },
              { to: "/calendar", label: "Calendar" },
              { to: "/analytics", label: "Analytics" },
            ].map(i=> (
              <NavLink key={i.to} to={i.to} className={({isActive})=>`block rounded-xl px-3 py-2 text-sm hover:bg-gray-50 ${isActive?"bg-gray-100":""}`}>{i.label}</NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0">
          <div className="sticky top-16 z-30 bg-gray-50/80 backdrop-blur">
            <div className="flex items-center justify-between py-4">
              <h1 className="text-xl font-semibold">CampusFlow</h1>
              <div className="flex items-center gap-2">
                <NavLink to="/today" className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">Filter</NavLink>
                <button className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">Export</button>
              </div>
            </div>
          </div>
          <section className="py-6">
            <Outlet />
          </section>
          <footer className="border-t py-6 text-center text-xs text-gray-500">© {new Date().getFullYear()} CampusFlow</footer>
        </main>
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={()=>setShowNew(false)} />
          <div className="relative w-[28rem] max-w-[95vw] rounded-xl bg-white p-6 shadow">
            <div className="text-base font-semibold mb-2">New Task</div>
            <TaskForm onDone={()=>setShowNew(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
