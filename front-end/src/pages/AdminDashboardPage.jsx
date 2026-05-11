import { useEffect, useState } from 'react';
import { ShieldCheck, Users, BadgeIndianRupee, Ticket, CalendarCheck2, ThumbsUp, ThumbsDown } from 'lucide-react';
import toast from 'react-hot-toast';

import adminService from '../services/adminService';
import eventService from '../services/eventService';
import AnalyticsCard from '../components/AnalyticsCard';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsResponse, analyticsResponse, usersResponse, eventsResponse] = await Promise.all([
        adminService.getStats(),
        adminService.getAnalytics(),
        adminService.getUsers(),
        eventService.getEvents({ status: 'PENDING', page: 1, limit: 50 })
      ]);

      setStats(statsResponse.data.stats);
      setAnalytics(analyticsResponse.data.analytics);
      setUsers(usersResponse.data.users || []);
      setPendingEvents(eventsResponse.data.events || []);
    } catch (error) {
      toast.error('Unable to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const moderate = async (eventId, status) => {
    try {
      await adminService.moderateEvent(eventId, { status, adminComment: status === 'APPROVED' ? 'Approved by admin' : 'Rejected by admin' });
      toast.success(`Event ${status.toLowerCase()}`);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to moderate event');
    }
  };

  if (loading) return <Loader label="Loading admin dashboard..." />;

  const monthlyRevenue = analytics?.monthlyRevenue || [];

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-4">
        <AnalyticsCard label="Total events" value={stats?.totalEvents ?? 0} description="Active and moderated" icon={CalendarCheck2} />
        <AnalyticsCard label="Tickets sold" value={stats?.totalTicketsSold ?? 0} description="Confirmed bookings" icon={Ticket} />
        <AnalyticsCard label="Platform revenue" value={formatCurrency(stats?.revenue || 0)} description="From all ticket sales" icon={BadgeIndianRupee} />
        <AnalyticsCard label="Active users" value={stats?.activeUsers ?? 0} description="Current platform accounts" icon={Users} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-card rounded-[28px] border border-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Revenue chart</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Monthly platform revenue</h2>
          <div className="mt-6 space-y-4">
            {monthlyRevenue.length ? monthlyRevenue.map((item) => (
              <div key={item.month}>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                  <span>{item.month}</span>
                  <span>{formatCurrency(item.revenue)}</span>
                </div>
                <div className="h-3 rounded-full bg-white/10">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 origin-left"
                    style={{ transform: `scaleX(${Math.min(1, Number(item.revenue) / 100000)})` }}
                  />
                </div>
              </div>
            )) : <p className="text-sm text-slate-400">No revenue data yet.</p>}
          </div>
        </div>

        <div className="glass-card rounded-[28px] border border-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">System insights</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Approval and moderation</h2>
          <div className="mt-6 space-y-3 text-sm text-slate-300">
            {(stats?.popularEvents || []).map((item) => (
              <div key={item.event_id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">{item.title}</p>
                <p className="text-slate-400">{item.tickets_sold} confirmed tickets</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="moderation" className="glass-card rounded-[28px] border border-white/10 p-6">
        <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Moderation queue</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">Approve or reject pending events</h2>
        <div className="mt-6 space-y-4">
          {pendingEvents.map((event) => (
            <div key={event.id} className="rounded-[26px] border border-white/10 bg-white/5 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-400">{event.society?.name || event.society?.societyName || 'Society'}</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">{event.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{event.description}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => moderate(event.id, 'APPROVED')} className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-2 text-sm text-emerald-200 transition hover:bg-emerald-500/25"><ThumbsUp size={15} /> Approve</button>
                  <button onClick={() => moderate(event.id, 'REJECTED')} className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/25"><ThumbsDown size={15} /> Reject</button>
                </div>
              </div>
            </div>
          ))}
          {!pendingEvents.length ? <p className="text-sm text-slate-400">No pending events at the moment.</p> : null}
        </div>
      </section>

      <section id="users" className="grid gap-6 xl:grid-cols-2">
        <div className="glass-card rounded-[28px] border border-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Recent users</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Students and societies</h2>
          <div className="mt-6 space-y-3">
            {users.slice(0, 8).map((user) => (
              <div key={user.user_id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                <div>
                  <p className="font-semibold text-white">{user.full_name}</p>
                  <p className="text-slate-400">{user.email}</p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-slate-200">{user.role}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-[28px] border border-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Analytics feed</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Event and ticket trends</h2>
          <div className="mt-6 space-y-3 text-sm text-slate-300">
            {(analytics?.eventStatus || []).map((item) => (
              <div key={item.status} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">{item.status}</p>
                <p className="text-slate-400">{item.count} events</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}