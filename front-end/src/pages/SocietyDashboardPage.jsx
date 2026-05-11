import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, BarChart3, Ticket, Users, FileUp } from 'lucide-react';
import toast from 'react-hot-toast';

import eventService from '../services/eventService';
import AnalyticsCard from '../components/AnalyticsCard';
import EventForm from '../components/EventForm';
import Modal from '../components/Modal';
import Loader from '../components/Loader';

export default function SocietyDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadEvents = () => {
    setLoading(true);
    eventService.getMyEvents()
      .then((response) => setEvents(response.data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const summary = useMemo(() => ({
    events: events.length,
    ticketsSold: events.reduce((sum, event) => sum + (event.stats?.ticketsSold || 0), 0),
    waitlist: events.reduce((sum, event) => sum + (event.stats?.waitlistCount || 0), 0)
  }), [events]);

  const openCreate = () => {
    setSelectedEvent(null);
    setModalOpen(true);
  };

  const openEdit = (event) => {
    setSelectedEvent(event);
    setModalOpen(true);
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      let posterUrl = data.posterUrl;
      if (data.posterFile?.length) {
        const formData = new FormData();
        formData.append('poster', data.posterFile[0]);
        const uploadResponse = await eventService.uploadPoster(formData);
        posterUrl = uploadResponse.data.imageUrl;
      }

      const payload = {
        title: data.title,
        description: data.description,
        eventDate: data.eventDate,
        venue: data.venue,
        ticketPrice: data.ticketPrice,
        totalCapacity: data.totalCapacity,
        posterUrl
      };

      if (selectedEvent) {
        await eventService.updateEvent(selectedEvent.id, payload);
        toast.success('Event updated');
      } else {
        await eventService.createEvent(payload);
        toast.success('Event created and submitted for approval');
      }

      setModalOpen(false);
      loadEvents();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to save event');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eventId) => {
    try {
      await eventService.deleteEvent(eventId);
      toast.success('Event removed');
      loadEvents();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to delete event');
    }
  };

  if (loading) return <Loader label="Loading society dashboard..." />;

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-3">
        <AnalyticsCard label="My events" value={summary.events} description="Managed by your society" icon={BarChart3} />
        <AnalyticsCard label="Tickets sold" value={summary.ticketsSold} description="Confirmed tickets across events" icon={Ticket} />
        <AnalyticsCard label="Waitlist requests" value={summary.waitlist} description="Potential overflow interest" icon={Users} />
      </section>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Society operations</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Manage your events and upload posters.</h2>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90">
          <Plus size={16} /> Create event
        </button>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {events.map((event) => (
          <motion.div key={event.id} className="glass-card rounded-[28px] border border-white/10 p-5" whileHover={{ y: -3 }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-accent-400">{event.status}</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">{event.title}</h3>
                <p className="mt-3 max-w-xl text-sm text-slate-400">{event.description}</p>
              </div>
              {event.posterUrl ? <img src={event.posterUrl} alt={event.title} className="h-28 w-28 rounded-3xl object-cover" /> : null}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Sold</p><p className="mt-1 font-semibold text-white">{event.stats?.ticketsSold || 0}</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Seats</p><p className="mt-1 font-semibold text-white">{event.remainingCapacity}</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Waitlist</p><p className="mt-1 font-semibold text-white">{event.stats?.waitlistCount || 0}</p></div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => openEdit(event)} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10"><Pencil size={15} /> Edit</button>
              <button onClick={() => handleDelete(event.id)} className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-100 transition hover:bg-rose-500/20"><Trash2 size={15} /> Delete</button>
            </div>
          </motion.div>
        ))}
      </div>

      {!events.length ? <div className="glass-card rounded-[28px] border border-white/10 p-10 text-center text-slate-400">No events created yet. Start with a poster and a strong title.</div> : null}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={selectedEvent ? 'Edit event' : 'Create event'}>
        <EventForm
          initialValues={{
            title: selectedEvent?.title || '',
            description: selectedEvent?.description || '',
            eventDate: selectedEvent?.date ? new Date(selectedEvent.date).toISOString().slice(0, 16) : '',
            venue: selectedEvent?.venue || '',
            ticketPrice: selectedEvent?.price || '',
            totalCapacity: selectedEvent?.totalCapacity || '',
            posterUrl: selectedEvent?.posterUrl || ''
          }}
          loading={saving}
          onSubmit={handleSave}
        />
        <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
          <FileUp size={14} /> Upload poster image and let the backend store it in S3.
        </div>
      </Modal>
    </div>
  );
}