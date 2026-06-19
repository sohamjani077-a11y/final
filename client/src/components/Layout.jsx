import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/visitors', label: 'Visitors' },
  { to: '/appointments', label: 'Appointments' },
  { to: '/passes', label: 'Passes' },
  { to: '/scanner', label: 'Scanner' },
  { to: '/reports', label: 'Reports' }
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar glass">
        <div>
          <div className="brand-mark">VP</div>
          <h1>Visitor Pass</h1>
          <p>Digital entry, QR passes, secure logs.</p>
        </div>
        <nav className="nav-links">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
          <button className="secondary-button" onClick={logout}>Logout</button>
        </div>
      </aside>
      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}
