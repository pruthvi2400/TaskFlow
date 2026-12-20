import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar.jsx';
import { Header } from './Header.jsx';
import { SidebarOverlay } from './Header.jsx';

export const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onToggleSidebar={setIsSidebarOpen} />
      <SidebarOverlay isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <Sidebar isOpen={isSidebarOpen} onToggleSidebar={setIsSidebarOpen} />
      <main className="pt-16 pb-12 px-4 md:px-8 md:pl-64">
        <Outlet />
      </main>
    </div>
  );
};
