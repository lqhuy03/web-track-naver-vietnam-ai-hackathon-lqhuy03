import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

type Crumb = { label: string; href?: string };
type Props = {
  pageTitle?: string;
  breadcrumbs?: Crumb[];
  children: React.ReactNode;
};

export default function AppLayout({
  pageTitle = "CampusFlow",
  breadcrumbs = [{ label: "Home", href: "/" }, { label: "Page" }],
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  // Theme toggle (Light/Dark)
  const [theme, setTheme] = useState<"light" | "dark">(
    (localStorage.getItem("theme") as "light" | "dark") ?? "light"
  );
  useEffect(() => {
    if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-[--bg] text-[--text]">
      {/* Topbar */}
      <header className="sticky top-0 z-40 border-b border-[--border] bg-[--surface]/80 backdrop-blur">
        <div className="mx-auto container-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3">
          <button
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((s) => !s)}
            className="inline-flex items-center justify-center rounded-xl p-2 hover:bg-black/5 lg:hidden"
          >
            ☰
          </button>

          <NavLink to="/" className="font-semibold tracking-tight">
            CampusFlow
          </NavLink>

          <div className="ml-2 flex-1">
            <label className="sr-only" htmlFor="global-search">
              Search
            </label>
            <input
              id="global-search"
              type="search"
              placeholder="Search tasks, projects…"
              className="w-full rounded-xl border border-[--border] bg-[--bg] px-3 py-2 text-sm focus:border-[--primary] focus:outline-none focus:ring-2 focus:ring-[--primary]/20"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              className="rounded-xl border border-[--border] px-3 py-2 text-sm hover:bg-black/5"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {theme === "light" ? "Dark" : "Light"}
            </button>

            <button className="rounded-xl border border-[--border] px-3 py-2 text-sm hover:bg-black/5">
              Create
            </button>
            <button className="rounded-xl p-2 hover:bg-black/5" aria-label="Notifications">
              🔔
            </button>
            <div className="rounded-full bg-black/10 h-8 w-8" aria-label="Account" />
          </div>
        </div>
      </header>

      {/* Shell */}
      <div className="mx-auto container-7xl grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-0 lg:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-16 lg:self-start lg:h-[calc(100vh-4rem)]">
          {/* Mobile drawer */}
          {open && (
            <div className="fixed inset-0 z-50 lg:hidden" aria-hidden="true">
              <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
              <nav className="absolute left-3 top-3 bottom-3 w-[16rem] rounded-2xl border border-[--border] bg-[--surface] p-2">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-black/5 ${
                        isActive ? "bg-black/5" : ""
                      }`
                    }
                  >
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          )}

          {/* Desktop nav */}
          <nav
            className="mt-3 lg:mt-6 hidden lg:block rounded-2xl border border-[--border] bg-[--surface] p-2"
            aria-label="Primary"
          >
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-black/5 ${
                    isActive ? "bg-black/5" : ""
                  }`
                }
              >
                <span className="text-base">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
            <div className="my-2 border-t border-[--border]" />
            <div className="px-3 py-2 text-xs font-medium text-[--muted]">SHORTCUTS</div>
            <NavLink to="/today" className="block rounded-xl px-3 py-2 text-sm hover:bg-black/5">
              Today
            </NavLink>
            <NavLink to="/calendar" className="block rounded-xl px-3 py-2 text-sm hover:bg-black/5">
              This Week
            </NavLink>
            <NavLink to="/analytics" className="block rounded-xl px-3 py-2 text-sm hover:bg-black/5">
              Analytics
            </NavLink>
          </nav>
        </aside>

        {/* Main */}
        <main className="min-w-0">
          <div className="sticky top-16 z-30 bg-[--bg]/80 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <nav aria-label="Breadcrumb" className="text-sm text-[--muted]">
                  {breadcrumbs.map((b, i) => (
                    <span key={i}>
                      {i > 0 && <span className="mx-1 text-[--muted]">/</span>}
                      {b.href ? (
                        <a className="hover:underline" href={b.href}>
                          {b.label}
                        </a>
                      ) : (
                        <span>{b.label}</span>
                      )}
                    </span>
                  ))}
                </nav>
                <h1 className="text-xl font-semibold leading-tight mt-1">{pageTitle}</h1>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded-xl border border-[--border] px-3 py-2 text-sm hover:bg-black/5">
                  Filter
                </button>
                <button className="rounded-xl border border-[--border] px-3 py-2 text-sm hover:bg-black/5">
                  Export
                </button>
                <NavLink
                  to="/today"
                  className="rounded-xl bg-[--primary] px-3 py-2 text-sm text-white hover:opacity-90"
                >
                  New Task
                </NavLink>
              </div>
            </div>
          </div>

          <section className="py-6">{children}</section>

          <footer className="border-t border-[--border] py-6 text-center text-xs text-[--muted]">
            © {new Date().getFullYear()} CampusFlow • v0.1
          </footer>
        </main>
      </div>
    </div>
  );
}

const NAV = [
  { label: "Dashboard", icon: "📊", to: "/today" },
  { label: "Tasks", icon: "✅", to: "/today" },
  { label: "Schedule", icon: "🗓️", to: "/calendar" },
  { label: "Reports", icon: "📈", to: "/analytics" },
];
