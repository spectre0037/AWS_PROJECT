import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Download, CircleDot, BadgeIndianRupee, X } from 'lucide-react';

import { formatCurrency, formatDate } from '../utils/formatters';

export default function TicketCard({ ticket, onDownload, onCancel }) {
  return (
    <motion.div className="glass-card overflow-hidden rounded-[28px] border border-white/10" whileHover={{ y: -3 }}>
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-800 p-5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(102,227,255,0.24),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(30,128,255,0.22),transparent_25%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Ticket #{ticket.id}</p>
            <h3 className="mt-3 text-xl font-semibold text-white">{ticket.event.title}</h3>
            <div className="mt-4 space-y-2 text-sm text-slate-300">
              <p className="flex items-center gap-2"><CalendarDays size={16} /> {formatDate(ticket.event.date, { time: true })}</p>
              <p className="flex items-center gap-2"><MapPin size={16} /> {ticket.event.venue}</p>
              <p className="flex items-center gap-2"><BadgeIndianRupee size={16} /> {formatCurrency(ticket.event.price)}</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 px-3 py-2 text-sm text-white backdrop-blur">
            <CircleDot size={14} className="mr-2 inline" /> {ticket.status}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="text-sm text-slate-400">Purchased {formatDate(ticket.purchaseDate, { time: true })}</div>
        <div className="flex items-center gap-2">
          <button onClick={onDownload} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10">
            <Download size={16} /> PDF
          </button>
          {onCancel ? (
            <button onClick={onCancel} className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/20">
              <X size={16} /> Cancel
            </button>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}