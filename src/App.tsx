import { Outlet, Link, useLocation } from "react-router-dom";
import AppLayout from "./components/AppLayout";

export default function App() {
  const { pathname } = useLocation();
  const crumbs = [{ label: "Home", href: "/" }, { label: pathname.replace("/", "") || "today" }];

  const tabs = [
    { to: "/today", label: "Today/List" },
    { to: "/calendar", label: "Calendar" },
    { to: "/analytics", label: "Analytics" }
  ];

  return (
    <AppLayout pageTitle="CampusFlow" breadcrumbs={crumbs}>
      {/* Tabs điều hướng các view (3 view – cùng 1 dữ liệu) */}
      <div className="-mx-4 sm:-mx-6 lg:-mx-8 border-b px-4 sm:px-6 lg:px-8 mb-4 flex gap-6 overflow-x-auto">
        {tabs.map(t => (
          <Link
            key={t.to}
            to={t.to}
            className={`relative -mb-px px-1 py-3 text-sm border-b-2 border-transparent hover:text-gray-900 ${pathname===t.to ? "border-blue-600 text-gray-900" : ""}`}
            aria-current={pathname===t.to ? "page" : undefined}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <Outlet />
    </AppLayout>
  );
}
