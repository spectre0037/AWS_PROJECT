import { motion } from 'framer-motion';

import EventCard from './EventCard';
import Loader from './Loader';

export default function EventGrid({ events = [], loading, emptyMessage = 'No events found.' }) {
  if (loading) {
    return <Loader label="Loading events..." />;
  }

  if (!events.length) {
    return (
      <div className="glass-card rounded-[28px] border border-white/10 p-10 text-center text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <motion.div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" variants={{ animate: { transition: { staggerChildren: 0.08 } } }} initial="initial" animate="animate">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </motion.div>
  );
}