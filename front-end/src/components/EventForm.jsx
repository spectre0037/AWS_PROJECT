import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

export default function EventForm({ initialValues, onSubmit, loading = false }) {
  const { register, handleSubmit, reset } = useForm({ defaultValues: initialValues });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
      <input {...register('title', { required: true })} placeholder="Event title" className="input-field md:col-span-2" />
      <textarea {...register('description')} rows={5} placeholder="Event description" className="input-field md:col-span-2" />
      <input {...register('eventDate', { required: true })} type="datetime-local" className="input-field" />
      <input {...register('venue', { required: true })} placeholder="Venue" className="input-field" />
      <input {...register('ticketPrice', { required: true })} type="number" placeholder="Ticket price" className="input-field" />
      <input {...register('totalCapacity', { required: true })} type="number" placeholder="Capacity" className="input-field" />
      <input {...register('posterFile')} type="file" accept="image/*" className="input-field md:col-span-2 file:mr-4 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:text-white" />
      <input {...register('posterUrl')} placeholder="Poster URL after upload (auto-filled on save)" className="input-field md:col-span-2" />
      <div className="md:col-span-2 flex justify-end">
        <button disabled={loading} type="submit" className="rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60">
          {loading ? 'Saving...' : 'Save Event'}
        </button>
      </div>
    </form>
  );
}