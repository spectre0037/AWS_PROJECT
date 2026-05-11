import { motion } from 'framer-motion';
import { Menu, Ticket, Sparkles } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';

import { AuthContext } from '../context/AuthContext';

const navLinkClass = ({ isActive }) => `rounded-full px-4 py-2 text-sm transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`;

export default function Navbar() {
  const { isAuthenticated, user, role, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = role === 'admin' ? '/dashboard/admin' : role === 'society' ? '/dashboard/society' : '/dashboard/student';

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/70 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 text-ink-950 shadow-lg shadow-accent-500/20">
            <Ticket size={20} />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">UniPulse</p>
            <p className="text-xs text-slate-400">Event & Ticket Platform</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {!isAuthenticated ? (
            <>
              <NavLink to="/events" className={navLinkClass}>Events</NavLink>
              <NavLink to="/login" className={navLinkClass}>Login</NavLink>
              <NavLink to="/signup" className={navLinkClass}>Sign Up</NavLink>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => navigate(dashboardPath)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200">
                {user?.full_name || 'Dashboard'}
              </button>
              <button onClick={logout} className="text-sm text-slate-300 transition hover:text-white">Logout</button>
            </div>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/events" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10">
                <Sparkles size={16} /> Explore
              </Link>
            </>
          ) : (
            <>
              <button onClick={() => navigate(dashboardPath)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200">
                {user?.full_name || 'Dashboard'}
              </button>
              <button onClick={logout} className="text-sm text-slate-300 transition hover:text-white">Logout</button>
            </>
          )}
        </div>

        <button onClick={() => setOpen((value) => !value)} className="lg:hidden rounded-full border border-white/10 bg-white/5 p-2 text-white">
          <Menu size={18} />
        </button>
      </div>

      {open ? (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="border-t border-white/5 bg-ink-950/95 px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-2">
              {!isAuthenticated ? (
                <>
                  <Link to="/events" className="rounded-2xl px-4 py-3 text-sm text-slate-200 hover:bg-white/5">Events</Link>
                  <Link to="/login" className="rounded-2xl px-4 py-3 text-sm text-slate-200 hover:bg-white/5">Login</Link>
                  <Link to="/signup" className="rounded-2xl px-4 py-3 text-sm text-slate-200 hover:bg-white/5">Sign Up</Link>
                </>
              ) : (
                <>
                  <button onClick={() => navigate(dashboardPath)} className="rounded-2xl bg-white px-4 py-3 text-left text-sm font-semibold text-slate-950">{user?.full_name || 'Dashboard'}</button>
                  <button onClick={logout} className="rounded-2xl px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/5">Logout</button>
                </>
              )}
            </div>
        </motion.div>
      ) : null}
    </header>
  );
}