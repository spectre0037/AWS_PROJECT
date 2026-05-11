import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-950/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-3 lg:px-6">
        <div>
          <p className="font-display text-2xl font-bold text-white">UniPulse</p>
          <p className="mt-3 max-w-sm text-sm text-slate-400">
            A premium university event and ticket management platform built for societies, students, and administrators.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-slate-300">
          <Link to="/events">Browse Events</Link>
          <Link to="/login">Login</Link>
          <Link to="/signup">Student Signup</Link>
        </div>
        <div className="text-sm text-slate-400">
          <p>Modern cloud-native system with AWS Cognito, S3, PostgreSQL, and responsive dashboards.</p>
        </div>
      </div>
    </footer>
  );
}