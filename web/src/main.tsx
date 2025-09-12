import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import "./index.css";
import App from "./App";
import ListView from "./pages/ListView";
import CalendarView from "./pages/CalendarView";
import AnalyticsView from "./pages/AnalyticsView";
import { SearchProvider } from "./context/SearchContext";

const router = createBrowserRouter([
  { path: "/", element: <App />, children: [
    { index: true, element: <Navigate to="/today" replace /> },
    { path: "today", element: <ListView /> },
    { path: "calendar", element: <CalendarView /> },
    { path: "analytics", element: <AnalyticsView /> },
  ]}
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SearchProvider>
      <RouterProvider router={router} />
    </SearchProvider>
  </React.StrictMode>
);
