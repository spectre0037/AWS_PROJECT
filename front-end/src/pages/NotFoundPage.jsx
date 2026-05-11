import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
      <p className="text-xs uppercase tracking-[0.35em] text-accent-400">404</p>
      <h1 className="mt-4 text-5xl font-bold text-white">Page not found</h1>
      <p className="mt-4 text-slate-400">The route you requested does not exist.</p>
      <Link to="/" className="mt-8 rounded-full bg-gradient-to-r from-accent-400 to-accent-600 px-5 py-3 text-sm font-semibold text-slate-950">Go home</Link>
    </div>
  );
}