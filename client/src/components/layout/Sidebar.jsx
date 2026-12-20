import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Projects', href: '/projects', icon: '📁' },
    { name: 'Tasks', href: '/tasks', icon: '✅' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-20 w-64 bg-white border-r border-emerald-100 transform -translate-x-full transition-transform duration-300 md:translate-x-0 md:static md:w-64 md:shadow-none md:border-r md:border-emerald-100">
      <div className="flex h-16 items-center justify-between px-6 border-b border-emerald-100">
        <span className="text-xl font-bold text-emerald-700 tracking-tight">TaskFlow</span>
      </div>

      <nav className="mt-6 px-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors hover:bg-emerald-50 hover:text-emerald-700"
          >
            <span>{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-emerald-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-emerald-700 rounded-lg transition-colors hover:bg-emerald-50"
        >
          <span>🚪</span>
          Sign out
        </button>
      </div>
    </aside>
  );
};
