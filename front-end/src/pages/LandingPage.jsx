import { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, CalendarDays, Users, Building2, ShieldCheck, Rocket } from 'lucide-react';

import EventGrid from '../components/EventGrid';
import AnalyticsCard from '../components/AnalyticsCard';
import Loader from '../components/Loader';
import eventService from '../services/eventService';
import { fadeUp, stagger } from '../animations/motion';
import { AuthContext } from '../context/AuthContext';

const testimonials = [
  { name: 'Aarav Mehta', role: 'Student', text: 'The ticket flow feels polished and the QR access is instant.' },
  { name: 'Nisha Rao', role: 'Society President', text: 'Managing posters, approvals, and analytics from one place is exactly what we needed.' },
  { name: 'Dr. Sharma', role: 'Administrator', text: 'The moderation and audit trail are clean enough for real operations.' }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useContext(AuthContext);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventService.getFeaturedEvents()
      .then((response) => setFeaturedEvents(response.data.events || []))
      .catch(() => setFeaturedEvents([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 lg:px-6">
      <motion.section className="relative overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-br from-white/8 to-transparent px-6 py-16 shadow-glow lg:px-10 lg:py-24" variants={stagger} initial="initial" animate="animate">
        <div className="floating-orb left-10 top-12 h-40 w-40 bg-accent-400/20" />
        <div className="floating-orb right-0 top-0 h-64 w-64 bg-accent-600/20" />
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <motion.div variants={fadeUp}>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-accent-400">
              <Sparkles size={14} /> Premium university event platform
            </div>
            <h1 className="mt-6 max-w-3xl font-display text-5xl font-bold tracking-tight text-white lg:text-7xl">
              Manage university events with a <span className="text-gradient">cloud-native</span> ticket system.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              UniPulse brings together Cognito auth, S3 uploads, QR-backed tickets, waitlists, analytics, and clean role-based dashboards in one futuristic workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button onClick={() => navigate('/events')} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90">
                Explore events <ArrowRight size={16} />
              </button>
              <Link to={isAuthenticated ? (role === 'admin' ? '/dashboard/admin' : role === 'society' ? '/dashboard/society' : '/dashboard/student') : '/signup'} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                {isAuthenticated ? 'Open dashboard' : 'Create student account'}
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <AnalyticsCard label="Events live" value="128+" description="Across societies" icon={CalendarDays} />
              <AnalyticsCard label="Tickets sold" value="9.6k" description="QR-enabled passes" icon={Rocket} />
              <AnalyticsCard label="Managed roles" value="3" description="Student, society, admin" icon={ShieldCheck} />
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="glass-card rounded-[32px] border border-white/10 p-5">
            <div className="rounded-[28px] bg-[radial-gradient(circle_at_top,rgba(102,227,255,0.25),transparent_30%),linear-gradient(180deg,#111827,#0b1020)] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Live metrics</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">Event ops dashboard</h3>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2 text-xs text-white">Realtime</div>
              </div>
              <div className="mt-8 space-y-4">
                {[
                  { label: 'Seat utilization', value: '84%', bar: 'w-[84%]' },
                  { label: 'Ticket scan speed', value: '2.1s', bar: 'w-[72%]' },
                  { label: 'Approval SLA', value: '95%', bar: 'w-[95%]' }
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                      <span>{metric.label}</span>
                      <span>{metric.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div className={`h-2 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 ${metric.bar}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      <section className="mt-16 grid gap-6 md:grid-cols-3">
        <AnalyticsCard label="Why choose UniPulse" value="01" description="Professional design, role-based access, and clean workflows." icon={Users} />
        <AnalyticsCard label="Why choose UniPulse" value="02" description="S3 poster uploads, QR code ticketing, and PDF downloads." icon={Building2} />
        <AnalyticsCard label="Why choose UniPulse" value="03" description="Analytics and moderation tools for societies and admins." icon={ShieldCheck} />
      </section>

      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Featured events</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Upcoming experiences that feel premium</h2>
          </div>
          <Link to="/events" className="text-sm text-slate-300 hover:text-white">View all events</Link>
        </div>
        {loading ? <Loader label="Loading featured events..." /> : <EventGrid events={featuredEvents} emptyMessage="No featured events yet. Create one from the society dashboard." />}
      </section>

      <section className="mt-20 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="glass-card rounded-[32px] border border-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Testimonials</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Built to impress students, societies, and admins.</h2>
          <div className="mt-6 space-y-4">
            {testimonials.map((item) => (
              <div key={item.name} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-300">“{item.text}”</p>
                <p className="mt-3 text-sm font-semibold text-white">{item.name}</p>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{item.role}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card rounded-[32px] border border-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Platform promise</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">A final-year project that looks like a real SaaS product.</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              'Cognito authentication with role-aware routing',
              'S3 posters and QR ticket storage',
              'Waitlist promotion when seats open',
              'PDF ticket downloads for students',
              'Revenue and event analytics for admin',
              'Glassmorphism dashboard UI with motion'
            ].map((feature) => (
              <div key={feature} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">{feature}</div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}