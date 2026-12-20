import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';
import { Header } from './Header.jsx';
import { SidebarOverlay } from './Header.jsx';

export const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SidebarOverlay />
      <Sidebar />
      <main className="md:pl-64 pt-16 pb-12 px-4 md:px-8">
        <Outlet />
      </main>
    </div>
  );
};
