import { useState } from 'react';
import { ChevronDown, Quote } from 'lucide-react';
import StatusBadge, { STATUS } from './StatusBadge.jsx';
import CopyButton from './CopyButton.jsx';

export default function RequirementCard({ status, title, rows, question }) {
  const [open, setOpen] = useState(true);
  const s = STATUS[status] || STATUS.UNCLEAR;

  return (
    <div className="card relative overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:hover:border-slate-600">
      <span className={`absolute inset-y-0 left-0 w-1 ${s.bar}`} aria-hidden="true" />
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 py-3.5 pl-5 pr-4 text-left"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${s.tile}`}><s.Icon size={18} /></span>
          <span className="truncate font-semibold text-slate-900 dark:text-white">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <StatusBadge status={status} />
          <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="space-y-3 border-t border-slate-200/70 py-4 pl-5 pr-4 text-sm dark:border-slate-700/60">
            {rows.filter((r) => r.value).map((r) => (
              <div key={r.label}>
                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{r.label}</p>
                {r.quote ? (
                  <p className="flex gap-2 rounded-xl bg-slate-100/80 px-3 py-2 italic text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                    <Quote size={14} className="mt-0.5 shrink-0 text-slate-400" />
                    <span>{r.value}</span>
                  </p>
                ) : (
                  <p className="text-slate-700 dark:text-slate-300">{r.value}</p>
                )}
              </div>
            ))}
            {question && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-brand-200/70 bg-brand-50/70 p-3 dark:border-brand-500/30 dark:bg-brand-500/10">
                <p className="text-slate-700 dark:text-slate-200">
                  <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">Suggested question</span>
                  {question}
                </p>
                <CopyButton small text={question} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}