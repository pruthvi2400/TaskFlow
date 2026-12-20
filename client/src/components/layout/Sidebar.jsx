import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Folder,
  List,
  LogOut,
  X,
} from 'lucide-react';

const navIcons = {
  Dashboard: LayoutDashboard,
  Projects: Folder,
  Tasks: List,
};

export const Sidebar = ({ isOpen = false, onToggleSidebar }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Projects', href: '/projects' },
    { name: 'Tasks', href: '/tasks' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (href) => location.pathname === href;

  const handleNavClick = () => {
    onToggleSidebar(false);
  };

  return (
    <aside
      className={`fixed top-16 bottom-0 left-0 z-20 w-64 bg-white border-r border-emerald-100 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:shadow-none md:border-r md:border-emerald-100`}
    >
      <div className="flex h-16 items-center justify-between px-6 border-b border-emerald-100">
        <span className="text-xl font-bold text-emerald-700 tracking-tight">TaskFlow</span>
        <button
          onClick={() => onToggleSidebar(false)}
          className="md:hidden p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="mt-6 px-4 space-y-2">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = navIcons[item.name];
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={handleNavClick}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                active
                  ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-700'
                  : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-emerald-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-emerald-700 rounded-lg transition-colors hover:bg-emerald-50"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
};
