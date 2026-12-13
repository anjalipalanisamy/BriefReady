import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="group flex items-center gap-2" aria-label="BriefReady home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 text-sm font-extrabold text-white shadow-lg shadow-brand-600/30 transition duration-300 group-hover:rotate-6 group-hover:shadow-glow">
        BR
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
        Brief<span className="text-gradient">Ready</span>
      </span>
    </Link>
  );
}