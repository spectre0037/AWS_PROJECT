import { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ShieldCheck, GraduationCap, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { AuthContext } from '../context/AuthContext';
import { fadeUp } from '../animations/motion';

const roleOptions = {
  student: { label: 'Student', icon: GraduationCap },
  society: { label: 'Society President', icon: Building2 },
  admin: { label: 'Admin', icon: ShieldCheck }
};

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (data) => {
    try {
      await login({ role, email: data.email, password: data.password });
      toast.success('Login successful');
      const fallback = role === 'admin' ? '/dashboard/admin' : role === 'society' ? '/dashboard/society' : '/dashboard/student';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to login');
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1fr_0.9fr] lg:px-6">
      <motion.div {...fadeUp} className="glass-card rounded-[34px] border border-white/10 p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Secure access</p>
        <h1 className="mt-4 font-display text-5xl font-bold text-white">Welcome back.</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
          Sign in to manage tickets, approvals, analytics, and your university event workspace.
        </p>

        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {Object.entries(roleOptions).map(([key, value]) => {
            const Icon = value.icon;
            const active = role === key;
            return (
              <button key={key} onClick={() => setRole(key)} className={`rounded-3xl border px-4 py-4 text-left transition ${active ? 'border-accent-400/40 bg-accent-400/10 text-white' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}>
                <Icon size={18} className="text-accent-400" />
                <p className="mt-3 text-sm font-semibold">{value.label}</p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Email</label>
            <div className="input-shell"><Mail size={16} /><input {...register('email', { required: 'Email is required' })} className="input-control" placeholder="name@university.edu" /></div>
            {errors.email ? <p className="mt-2 text-xs text-rose-400">{errors.email.message}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Password</label>
            <div className="input-shell"><Lock size={16} /><input type="password" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })} className="input-control" placeholder="••••••••" /></div>
            {errors.password ? <p className="mt-2 text-xs text-rose-400">{errors.password.message}</p> : null}
          </div>
          <button disabled={isSubmitting} type="submit" className="w-full rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-6 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60">
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </motion.div>

      <motion.div {...fadeUp} className="relative overflow-hidden rounded-[34px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(102,227,255,0.22),transparent_28%),linear-gradient(180deg,#0b1020,#050816)] p-8">
        <div className="floating-orb left-10 top-10 h-44 w-44 bg-accent-400/20" />
        <div className="floating-orb bottom-10 right-10 h-56 w-56 bg-accent-600/20" />
        <p className="text-xs uppercase tracking-[0.35em] text-accent-400">Production-grade experience</p>
        <h2 className="mt-4 max-w-lg font-display text-4xl font-bold text-white">Role-based access across student, society, and admin workflows.</h2>
        <div className="mt-8 grid gap-4">
          {[
            'Persistent sessions stored in localStorage',
            'Automatic redirect when unauthorized',
            'JWT-protected APIs with secure role checks',
            'Cloud assets stored in AWS S3'
          ].map((item) => (
            <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">{item}</div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}