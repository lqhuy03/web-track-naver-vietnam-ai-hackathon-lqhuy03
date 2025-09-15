import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";

// ✅ Single CSS entry
import "./styles/index.css";

import App from "./App";
import ListView from "./pages/ListView";
import CalendarView from "./pages/CalendarView";
import AnalyticsView from "./pages/AnalyticsView";

import { AuthProvider } from "./lib/auth";
import { SearchProvider } from "./context/SearchContext";

/** Apply saved theme ASAP (avoid FOUC) */
(() => {
  try {
    const saved = localStorage.getItem("cf-theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch {}
})();

// Router (App là layout có <Outlet/>)
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/today" replace /> },
      { path: "today", element: <ListView /> },
      { path: "calendar", element: <CalendarView /> },
      { path: "analytics", element: <AnalyticsView /> },
    ],
  },
]);

// HMR-safe: chỉ tạo root 1 lần
declare global {
  interface Window { __app_root?: ReturnType<typeof ReactDOM.createRoot>; }
}
const container = document.getElementById("root")!;
const root = window.__app_root ?? ReactDOM.createRoot(container);
window.__app_root = root;

root.render(
  <React.StrictMode>
    <AuthProvider>
      <SearchProvider>
        <RouterProvider router={router} />
      </SearchProvider>
    </AuthProvider>
  </React.StrictMode>
);
