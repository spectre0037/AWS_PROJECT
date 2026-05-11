import { motion } from 'framer-motion';

export default function QRDisplay({ src, label = 'Ticket QR' }) {
  return (
    <motion.div
      className="glass-card rounded-3xl border border-white/10 p-4"
      whileHover={{ y: -2 }}
    >
      <p className="mb-3 text-xs uppercase tracking-[0.35em] text-slate-400">{label}</p>
      <div className="flex items-center justify-center rounded-2xl bg-white p-4">
        {src ? <img src={src} alt={label} className="h-44 w-44 object-contain" /> : <div className="h-44 w-44 animate-pulse rounded-2xl bg-slate-200" />}
      </div>
    </motion.div>
  );
}