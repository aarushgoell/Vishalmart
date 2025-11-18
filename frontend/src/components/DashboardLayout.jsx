import { useAuth } from "../context/AuthContext.jsx";

export default function DashboardLayout({
  title,
  description,
  sidebar,
  children,
}) {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <div>
          <p className="dashboard__eyebrow">VishalMart</p>
          <h1>{title}</h1>
          {description && <p className="dashboard__description">{description}</p>}
        </div>
        <div className="dashboard__profile">
          <div>
            <p className="dashboard__user-name">{user?.name}</p>
            <p className="dashboard__user-role">{user?.role}</p>
          </div>
          <button className="btn btn--secondary" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <div className="dashboard__body">
        <main className="dashboard__main">{children}</main>
        {sidebar && <aside className="dashboard__sidebar">{sidebar}</aside>}
      </div>
    </div>
  );
}

