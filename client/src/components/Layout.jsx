import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const adminNavItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/books', label: 'Books' },
  { to: '/members', label: 'Members' },
  { to: '/borrows', label: 'Borrows' },
  { to: '/reports', label: 'Reports' },
];

const userNavItems = [
  { to: '/user', label: 'Dashboard', end: true },
  { to: '/user/books', label: 'Available Books' },
  { to: '/user/history', label: 'Borrow History' },
  { to: '/user/profile', label: 'My Profile' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';
  const navItems = isAdmin ? adminNavItems : userNavItems;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-library-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-library-600 font-bold text-white shadow">
              📚
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight sm:text-xl">
                {isAdmin ? 'Library Admin' : 'Library Portal'}
              </h1>
              <p className="text-xs text-library-100 sm:text-sm">
                {isAdmin ? 'Book Management System' : 'Member Borrowing System'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-semibold text-white">{user?.name || 'User'}</span>
              <span className="text-[11px] text-library-100 uppercase tracking-wider">
                {user?.role || 'Guest'}
              </span>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isAdmin ? 'bg-library-700 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {isAdmin ? 'Admin View' : 'Member View'}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-library-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-red-600 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <nav className="hidden w-52 shrink-0 md:block">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-library-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1">
          <nav className="mb-4 flex gap-2 overflow-x-auto md:hidden pb-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium ${
                    isActive
                      ? 'bg-library-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
