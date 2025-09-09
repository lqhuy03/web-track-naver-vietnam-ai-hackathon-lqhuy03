import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { TodoProvider } from "./state/TodoContext";
import App from "./App";
import ListView from "./views/ListView";
import CalendarView from "./views/CalendarView";
import StatsView from "./views/StatsView";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <TodoProvider>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Navigate to="/list" replace />} />
          <Route path="list" element={<ListView />} />
          <Route path="calendar" element={<CalendarView />} />
          <Route path="stats" element={<StatsView />} />
        </Route>
      </Routes>
    </TodoProvider>
  </BrowserRouter>
);
