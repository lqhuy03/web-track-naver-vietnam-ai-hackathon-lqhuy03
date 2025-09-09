import { NavLink, Outlet } from "react-router-dom";
import Header from "./components/Header";
import "./App.css";

export default function App() {
  return (
    <div className="container">
      {/* Cột trái: cố định header */}
      <aside className="left">
        <Header />
      </aside>

      {/* Cột phải: tabs + nội dung */}
      <main className="right">
        <nav className="tabs">
          <NavLink to="/list" className={({isActive}) => isActive ? "tab active" : "tab"}>List</NavLink>
          <NavLink to="/calendar" className={({isActive}) => isActive ? "tab active" : "tab"}>Calendar</NavLink>
          <NavLink to="/stats" className={({isActive}) => isActive ? "tab active" : "tab"}>Stats</NavLink>
        </nav>

        <section className="card">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
