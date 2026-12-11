import { NavLink, Outlet, useNavigate } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/students", label: "Students" },
  { to: "/faculty", label: "Faculty" },
  { to: "/attendance", label: "Attendance" },
  { to: "/marks", label: "Marks" },
  { to: "/ai", label: "AI Assistant" },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="w-60 bg-indigo-800 text-white p-5">
        <h2 className="mb-8 text-xl font-bold">SmartCampus AI</h2>
        <nav className="space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                "block rounded-lg px-3 py-2 " + (isActive ? "bg-indigo-600" : "hover:bg-indigo-700")
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between bg-white px-6 py-4 shadow">
          <span className="font-semibold text-slate-700">Welcome, {user.name}</span>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-700">{user.role}</span>
            <button onClick={logout} className="rounded-lg bg-slate-200 px-3 py-1 text-slate-700">Log out</button>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
