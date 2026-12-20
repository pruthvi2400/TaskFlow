import { useAuth } from '../../context/AuthContext';

export const Header = () => {
  const { user } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-emerald-100 z-30">
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <button
            className="md:hidden p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg"
            aria-label="Toggle navigation"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-xl font-bold text-emerald-700 tracking-tight">TaskFlow</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-emerald-700 font-medium">Online</span>
          </div>
          <div className="flex items-center gap-3 pl-4 border-l border-emerald-100">
            <span className="text-sm text-gray-600">{user?.email || 'User'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export const SidebarOverlay = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-10 bg-black/50 md:hidden"
      onClick={onClose}
    />
  );
};
