import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();
  const path = location.pathname;

  const routes = [
    { path: "/", label: "Home" },
    { path: "/chat", label: "Chat" },
    { path: "/voice", label: "Voice" },
    { path: "/settings", label: "Settings" },
    { path: "/emergency", label: "Emergency" },
    { path: "/history", label: "History" },
    { path: "/flow", label: "System Flow" }
  ];

  return (
    <aside className="side-nav" aria-label="Main navigation">
      <div className="brand-mark">
        <span className="brand-icon" aria-hidden="true">+</span>
        <div>
          <strong>SwasthyaMitra AI</strong>
          <span>MVP Prototype</span>
        </div>
      </div>
      {routes.map((route) => (
        <Link
          key={route.path}
          to={route.path}
          className={path === route.path ? "nav-item is-active" : "nav-item"}
        >
          {route.label}
        </Link>
      ))}
    </aside>
  );
}
