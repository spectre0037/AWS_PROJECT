import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Users, BadgeIndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';

import { formatCurrency, formatDate } from '../utils/formatters';

export default function EventCard({ event }) {
  return (
    <motion.article className="glass-card group overflow-hidden rounded-[28px] border border-white/10" whileHover={{ y: -5 }}>
      <Link to={`/events/${event.id}`} className="block h-full">
        <div className="relative h-52 overflow-hidden bg-slate-900">
          {event.posterUrl ? (
            <img src={event.posterUrl} alt={event.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          ) : (
            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,rgba(102,227,255,0.18),transparent_30%),linear-gradient(135deg,#0f172a,#111827)] text-sm text-slate-400">
              Event poster coming soon
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
          <div className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur">{event.status}</div>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-semibold text-white">{event.title}</h3>
              <span className="shrink-0 rounded-full bg-accent-500/15 px-3 py-1 text-xs text-accent-400">{event.stats?.ticketsSold || 0} sold</span>
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-slate-400">{event.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm text-slate-300">
            <p className="flex items-center gap-2"><CalendarDays size={15} className="text-accent-400" /> {formatDate(event.date)}</p>
            <p className="flex items-center gap-2"><MapPin size={15} className="text-accent-400" /> {event.venue}</p>
            <p className="flex items-center gap-2"><Users size={15} className="text-accent-400" /> {event.remainingCapacity} seats left</p>
            <p className="flex items-center gap-2"><BadgeIndianRupee size={15} className="text-accent-400" /> {formatCurrency(event.price)}</p>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}