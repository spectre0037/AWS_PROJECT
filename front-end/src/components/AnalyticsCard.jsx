import { motion } from 'framer-motion';

export default function AnalyticsCard({ label, value, description, icon: Icon, trend }) {
  return (
    <motion.div
      className="glass-card rounded-3xl border border-white/10 p-5"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -3 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{label}</p>
          <h3 className="mt-3 text-3xl font-semibold text-white">{value}</h3>
          <p className="mt-2 text-sm text-slate-400">{description}</p>
        </div>
        {Icon ? (
          <div className="rounded-2xl bg-white/5 p-3 text-accent-400">
            <Icon size={20} />
          </div>
        ) : null}
      </div>
      {trend ? <div className="mt-4 text-sm text-emerald-400">{trend}</div> : null}
    </motion.div>
  );
}