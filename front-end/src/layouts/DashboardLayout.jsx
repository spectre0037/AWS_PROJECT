import { Outlet } from 'react-router-dom';
import { useContext } from 'react';

import DashboardSidebar from '../components/DashboardSidebar';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

export default function DashboardLayout() {
  const { role, logout, user } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-ink-950">
      <Navbar />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 lg:px-6">
        <DashboardSidebar role={role || user?.role} onLogout={logout} />
        <main className="min-w-0 flex-1 pb-10">
          <div className="mb-6 rounded-[28px] border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl lg:hidden">
            <p className="text-sm text-slate-300">{user?.full_name || 'Dashboard'}</p>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}