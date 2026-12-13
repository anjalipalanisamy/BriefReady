import { Link } from 'react-router-dom';
import { ArrowUp, ShieldCheck } from 'lucide-react';
import Logo from './Logo.jsx';

const nav = [
  ['Home', '/#home'],
  ['How It Works', '/#how'],
  ['Features', '/#features'],
  ['About', '/#about'],
];

export default function Footer() {
  return (
    <footer className="glass-strong mt-10 border-x-0 border-b-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-slate-600 dark:text-slate-400">
            An AI-powered tool that turns unclear client requests into clear, editable project briefs.
          </p>
          <p className="mt-4 text-xs font-medium text-brand-600 dark:text-brand-300">Clarify First. Agree on Scope. Build with Confidence.</p>
        </div>

        <div className="text-sm">
          <p className="mb-3 font-semibold text-slate-900 dark:text-white">Navigate</p>
          <ul className="space-y-2 text-slate-600 dark:text-slate-400">
            {nav.map(([label, to]) => (
              <li key={label}><Link to={to} className="transition hover:translate-x-0.5 hover:text-brand-600 dark:hover:text-brand-300">{label}</Link></li>
            ))}
            <li><Link to="/analyse" className="font-medium text-brand-600 transition hover:text-brand-700 dark:text-brand-300">Analyse Requirements</Link></li>
          </ul>
        </div>

        <div className="text-sm text-slate-600 dark:text-slate-400">
          <p className="mb-3 flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><ShieldCheck size={16} className="text-emerald-500" />Responsible AI</p>
          AI-generated results are suggestions and always require human review. Unclear and missing items are marked "To be confirmed".
        </div>
      </div>

      <div className="border-t border-slate-200/60 dark:border-slate-700/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
          <span>&copy; {new Date().getFullYear()} BriefReady. All rights reserved.</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition hover:bg-brand-50 hover:text-brand-600 active:scale-95 dark:hover:bg-slate-800 dark:hover:text-brand-300">
            <ArrowUp size={14} />Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}