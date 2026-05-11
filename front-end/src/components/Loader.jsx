import { motion } from 'framer-motion';

export default function Loader({ fullscreen = false, label = 'Loading platform...' }) {
  const container = fullscreen
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-ink-950/80 backdrop-blur-xl'
    : 'flex items-center justify-center py-12';

  return (
    <div className={container}>
      <div className="glass-card flex items-center gap-4 rounded-3xl px-5 py-4">
        <motion.div
          className="h-3 w-3 rounded-full bg-accent-400"
          animate={{ scale: [1, 1.35, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.1, repeat: Infinity }}
        />
        <motion.div
          className="h-3 w-3 rounded-full bg-accent-500"
          animate={{ scale: [1, 1.35, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: 0.15 }}
        />
        <motion.div
          className="h-3 w-3 rounded-full bg-accent-600"
          animate={{ scale: [1, 1.35, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: 0.3 }}
        />
        <span className="text-sm text-slate-300">{label}</span>
      </div>
    </div>
  );
}