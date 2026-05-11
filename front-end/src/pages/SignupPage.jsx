import { useContext } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';

import { AuthContext } from '../context/AuthContext';
import { fadeUp } from '../animations/motion';

export default function SignupPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      await signup(data);
      toast.success('Student account created');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to sign up');
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:px-6">
      <motion.div {...fadeUp} className="glass-card rounded-[34px] border border-white/10 p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Student registration</p>
        <h1 className="mt-4 font-display text-5xl font-bold text-white">Join the event network.</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">Create your student profile and start booking tickets instantly.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Full name</label>
            <div className="input-shell"><User size={16} /><input {...register('name', { required: 'Name is required' })} className="input-control" placeholder="Your full name" /></div>
            {errors.name ? <p className="mt-2 text-xs text-rose-400">{errors.name.message}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Email</label>
            <div className="input-shell"><Mail size={16} /><input {...register('email', { required: 'Email is required' })} className="input-control" placeholder="student@university.edu" /></div>
            {errors.email ? <p className="mt-2 text-xs text-rose-400">{errors.email.message}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Password</label>
            <div className="input-shell"><Lock size={16} /><input type="password" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })} className="input-control" placeholder="••••••••" /></div>
            {errors.password ? <p className="mt-2 text-xs text-rose-400">{errors.password.message}</p> : null}
          </div>
          <button disabled={isSubmitting} type="submit" className="w-full rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-6 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60">
            {isSubmitting ? 'Creating account...' : 'Create student account'}
          </button>
        </form>
      </motion.div>

      <motion.div {...fadeUp} className="relative overflow-hidden rounded-[34px] border border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(102,227,255,0.24),transparent_28%),linear-gradient(180deg,#0b1020,#050816)] p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Student benefits</p>
        <h2 className="mt-4 max-w-lg font-display text-4xl font-bold text-white">A clean profile that keeps your event history and ticket access together.</h2>
        <div className="mt-8 grid gap-4">
          {[
            'Browse events with search, filters, and capacity status',
            'Book tickets and receive downloadable PDFs',
            'See QR codes and ticket history in one dashboard',
            'Get waitlisted automatically when events are full'
          ].map((item) => (
            <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">{item}</div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}