import { useEffect, useMemo, useState, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Users, BadgeIndianRupee, Clock3, Ticket, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

import eventService from '../services/eventService';
import ticketService from '../services/ticketService';
import EventGrid from '../components/EventGrid';
import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';
import { formatCurrency, formatDate, formatRelativeCountdown } from '../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useContext(AuthContext);
  const [event, setEvent] = useState(null);
  const [similarEvents, setSimilarEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoading(true);
    eventService.getEventById(id)
      .then((response) => {
        setEvent(response.data.event);
        setSimilarEvents(response.data.similarEvents || []);
      })
      .catch(() => {
        setEvent(null);
        setSimilarEvents([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const countdown = useMemo(() => event ? formatRelativeCountdown(event.date) : 'TBA', [event, now]);

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast.error('Please login as a student to book tickets');
      navigate('/login');
      return;
    }

    if (role !== 'student') {
      toast.error('Only students can book event tickets');
      return;
    }

    try {
      const response = await ticketService.bookTicket(event.id);
      if (response.data.waitlisted) {
        toast.success('Added to waitlist');
      } else {
        toast.success('Ticket booked successfully');
      }
      navigate('/dashboard/student');
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.error?.includes('full')) {
        try {
          await ticketService.joinWaitlist(event.id);
          toast.success('Event was full, you joined the waitlist');
        } catch (waitlistError) {
          toast.error(waitlistError.response?.data?.error || 'Unable to join waitlist');
        }
      } else {
        toast.error(error.response?.data?.error || 'Unable to book ticket');
      }
    }
  };

  if (loading) return <Loader fullscreen label="Loading event details..." />;
  if (!event) return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-slate-400">Event not found.</div>;

  const ticketAction = event.remainingCapacity > 0 ? 'Book ticket' : 'Join waitlist';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-[34px] border border-white/10 bg-white/5">
          {event.posterUrl ? <img src={event.posterUrl} alt={event.title} className="h-80 w-full object-cover lg:h-[30rem]" /> : <div className="grid h-80 place-items-center bg-slate-900 text-slate-400">No poster available</div>}
        </div>
        <div className="glass-card rounded-[34px] border border-white/10 p-7">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Event overview</p>
          <h1 className="mt-4 text-4xl font-bold text-white">{event.title}</h1>
          <p className="mt-4 text-base leading-8 text-slate-300">{event.description}</p>
          <div className="mt-6 space-y-3 text-sm text-slate-300">
            <p className="flex items-center gap-2"><CalendarDays size={16} className="text-accent-400" /> {formatDate(event.date, { time: true })}</p>
            <p className="flex items-center gap-2"><MapPin size={16} className="text-accent-400" /> {event.venue}</p>
            <p className="flex items-center gap-2"><Users size={16} className="text-accent-400" /> {event.remainingCapacity} seats remaining</p>
            <p className="flex items-center gap-2"><BadgeIndianRupee size={16} className="text-accent-400" /> {formatCurrency(event.price)}</p>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Clock3 size={16} className="text-accent-400" /> Starts in {countdown}
            </div>
            <div className="mt-4 h-2 rounded-full bg-white/10">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 origin-left"
                style={{ transform: `scaleX(${Math.max(0.05, event.remainingCapacity / event.totalCapacity)})` }}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={handleBooking} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90">
              <Ticket size={16} /> {ticketAction}
            </button>
            <Link to="/events" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Back to events <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Similar events</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">More experiences you might like</h2>
        </div>
        <EventGrid events={similarEvents} emptyMessage="No similar events found yet." />
      </section>
    </div>
  );
}