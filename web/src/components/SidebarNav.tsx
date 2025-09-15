import { NavLink } from "react-router-dom";

type NavItem = {
  to: string;
  label: string;
  icon?: string;
  /** Optional: hiển thị số lượng (ví dụ: tasks hôm nay) */
  badge?: number;
};

const BASE =
  "group relative flex items-center gap-2 h-9 px-3 rounded-lg text-sm transition outline-none " +
  "hover:bg-[--muted] focus-visible:ring-2 focus-visible:ring-[--primary]";
const ACTIVE = "bg-[--muted] font-medium";

export function SidebarNav({ onNavigate }: { onNavigate?: (to: string) => void }) {
  const items: NavItem[] = [
    { to: "/today", label: "Today", icon: "📋" },
    { to: "/calendar", label: "Calendar", icon: "📅" },
    { to: "/analytics", label: "Analytics", icon: "📈" },
  ];

  return (
    <nav aria-label="Primary" className="space-y-1">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          onClick={() => onNavigate?.(it.to)}
          className={({ isActive }) => `${BASE} ${isActive ? ACTIVE : ""}`}
        >
          {/* Indicator khi active (mảnh nhỏ bên trái) */}
          <NavLink
            key={it.to}
            to={it.to}
            onClick={() => onNavigate?.(it.to)}
            className={({ isActive }) => `${BASE} ${isActive ? ACTIVE : ""}`}
            children={({ isActive }) =>
              isActive ? (
                <span
                  aria-hidden
                  className="absolute left-1 h-5 w-1 rounded-full bg-[--primary]"
                />
              ) : null
            }
          />

          {/* Icon */}
          {it.icon && (
            <span className="shrink-0" aria-hidden>
              {it.icon}
            </span>
          )}

          {/* Nhãn */}
          <span className="min-w-0 truncate">{it.label}</span>

          {/* Badge (nếu có) */}
          {typeof it.badge === "number" && it.badge > 0 && (
            <span className="ml-auto pill">{it.badge}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default SidebarNav;
