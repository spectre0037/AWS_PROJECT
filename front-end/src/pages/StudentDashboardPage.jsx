import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Ticket, CalendarDays, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';

import ticketService from '../services/ticketService';
import QRDisplay from '../components/QRDisplay';
import TicketCard from '../components/TicketCard';
import AnalyticsCard from '../components/AnalyticsCard';
import Loader from '../components/Loader';

export default function StudentDashboardPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTickets = () => {
    setLoading(true);
    ticketService.getMyTickets()
      .then((response) => setTickets(response.data.tickets || []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleDownload = async (ticketId) => {
    try {
      const response = await ticketService.getTicketPdf(ticketId);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `ticket-${ticketId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Ticket downloaded');
    } catch (error) {
      toast.error('Unable to download ticket');
    }
  };

  const handleCancel = async (ticketId) => {
    try {
      await ticketService.cancelTicket(ticketId);
      toast.success('Ticket cancelled');
      loadTickets();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to cancel ticket');
    }
  };

  if (loading) return <Loader label="Loading student dashboard..." />;

  const upcomingTickets = tickets.filter((ticket) => ['CONFIRMED'].includes(ticket.status));

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-3">
        <AnalyticsCard label="Tickets owned" value={tickets.length} description="All time bookings" icon={Ticket} />
        <AnalyticsCard label="Upcoming tickets" value={upcomingTickets.length} description="Ready for scanning" icon={CalendarDays} />
        <AnalyticsCard label="Fast access" value="QR" description="Downloadable PDF and QR view" icon={Clock3} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Ticket history</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">Your purchased tickets</h2>
            </div>
            <button onClick={loadTickets} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10">Refresh</button>
          </div>

          <div className="space-y-4">
            {tickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} onDownload={() => handleDownload(ticket.id)} onCancel={ticket.status === 'CONFIRMED' ? () => handleCancel(ticket.id) : null} />
            ))}
            {!tickets.length ? <div className="glass-card rounded-[28px] border border-white/10 p-8 text-center text-slate-400">No tickets yet. Browse events to get started.</div> : null}
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass-card rounded-[28px] border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.35em] text-accent-400">QR access</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">Scan-ready passes.</h3>
            <div className="mt-5 space-y-4">
              {upcomingTickets.slice(0, 2).map((ticket) => (
                <div key={ticket.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">{ticket.event.title}</p>
                  <p className="mt-1 text-xs text-slate-400">Ticket #{ticket.id}</p>
                  <QRDisplay src={ticket.qrCodeUrl} />
                </div>
              ))}
              {!upcomingTickets.length ? <p className="text-sm text-slate-400">Your upcoming confirmed tickets will appear here.</p> : null}
            </div>
          </div>

          <div className="glass-card rounded-[28px] border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Upcoming events</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">Plan ahead.</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              {upcomingTickets.slice(0, 3).map((ticket) => (
                <div key={ticket.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="font-semibold text-white">{ticket.event.title}</p>
                  <p className="text-slate-400">{ticket.event.venue}</p>
                </div>
              ))}
              {!upcomingTickets.length ? <p className="text-slate-400">No upcoming confirmed tickets.</p> : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}