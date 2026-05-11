import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

import EventGrid from '../components/EventGrid';
import eventService from '../services/eventService';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', society: '', date: '', minPrice: '', maxPrice: '', availability: 'all' });

  useEffect(() => {
    setLoading(true);
    eventService.getEvents({ ...filters, availability: filters.availability === 'all' ? undefined : filters.availability, status: 'APPROVED', limit: 24, page: 1 })
      .then((response) => setEvents(response.data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <div className="mb-8 rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
        <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Discover events</p>
        <h1 className="mt-3 text-4xl font-bold text-white">Find events by society, date, price, and availability.</h1>

        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <input className="input-field" placeholder="Search events" value={filters.search} onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))} />
          <input className="input-field" placeholder="Society" value={filters.society} onChange={(e) => setFilters((prev) => ({ ...prev, society: e.target.value }))} />
          <input className="input-field" type="date" value={filters.date} onChange={(e) => setFilters((prev) => ({ ...prev, date: e.target.value }))} />
          <input className="input-field" type="number" placeholder="Min price" value={filters.minPrice} onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))} />
          <select className="input-field" value={filters.availability} onChange={(e) => setFilters((prev) => ({ ...prev, availability: e.target.value }))}>
            <option value="all">All availability</option>
            <option value="available">Available only</option>
          </select>
        </div>
      </div>

      <EventGrid loading={loading} events={events} emptyMessage="No matching events found. Try clearing filters." />
    </div>
  );
}