import { NavLink } from 'react-router-dom';
import { CalendarRange, LayoutDashboard, ShieldCheck, Ticket, Users, LogOut, Sparkles, Presentation } from 'lucide-react';

const linkBase = 'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition';

const roleLinks = {
  student: [
    { to: '/dashboard/student', label: 'Overview', icon: LayoutDashboard },
    { to: '/events', label: 'Browse Events', icon: CalendarRange },
    { to: '/dashboard/student#tickets', label: 'My Tickets', icon: Ticket }
  ],
  society: [
    { to: '/dashboard/society', label: 'Society Dashboard', icon: LayoutDashboard },
    { to: '/dashboard/society#events', label: 'My Events', icon: Presentation },
    { to: '/dashboard/society#analytics', label: 'Analytics', icon: Sparkles }
  ],
  admin: [
    { to: '/dashboard/admin', label: 'Admin Overview', icon: LayoutDashboard },
    { to: '/dashboard/admin#moderation', label: 'Moderation', icon: ShieldCheck },
    { to: '/dashboard/admin#users', label: 'Users', icon: Users }
  ]
};

export default function DashboardSidebar({ role, onLogout }) {
  const links = roleLinks[role] || roleLinks.student;

  return (
    <aside className="glass-card sticky top-6 hidden h-[calc(100vh-3rem)] w-72 shrink-0 flex-col rounded-[28px] border border-white/10 p-5 lg:flex">
      <div>
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 text-slate-950 font-bold">U</div>
          <div>
            <p className="text-lg font-semibold text-white">UniPulse</p>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{role} panel</p>
          </div>
        </div>
        <nav className="mt-8 space-y-2">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${linkBase} ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <button onClick={onLogout} className="mt-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:bg-white/10">
        <LogOut size={18} /> Logout
      </button>
    </aside>
  );
}