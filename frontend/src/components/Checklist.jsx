import { useState } from 'react';
import { Plus, Trash2, Square, CheckSquare, HelpCircle, ListChecks } from 'lucide-react';
import CopyButton from './CopyButton.jsx';
import { checklistToText } from '../utils/format.js';

function ProgressRing({ percent }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" className="stroke-slate-200 dark:stroke-slate-700" />
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" strokeLinecap="round"
          className="stroke-brand-500 transition-all duration-700"
          strokeDasharray={c} strokeDashoffset={c - (c * percent) / 100} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-slate-900 dark:text-white">{percent}%</span>
    </div>
  );
}

export default function Checklist({ items, pending, onChange }) {
  const [filter, setFilter] = useState('all');
  const [text, setText] = useState('');
  const done = items.filter((i) => i.done).length;
  const percent = items.length ? Math.round((done / items.length) * 100) : 0;
  const shown = items.filter((i) => filter === 'all' || (filter === 'done' ? i.done : !i.done));

  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onChange([...items, { id: crypto.randomUUID(), title: text.trim(), source: '', done: false, custom: true }]);
    setText('');
  };
  const toggle = (id) => onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

  const filters = [
    ['all', 'All', items.length],
    ['pending', 'Pending', items.length - done],
    ['done', 'Completed', done],
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="animate-fade-up space-y-4 lg:col-span-2">
        <div className="glass-strong flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div className="flex items-center gap-4">
            <ProgressRing percent={percent} />
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                <ListChecks size={20} className="text-brand-500" />Deliverables Checklist
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{done} of {items.length} completed</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{items.length - done} pending</p>
            </div>
          </div>
          <CopyButton label="Copy Checklist" text={checklistToText(items)} />
        </div>

        <div className="card p-5">
          <div className="mb-4 flex flex-wrap gap-2 text-sm">
            {filters.map(([k, l, n]) => (
              <button key={k} type="button" onClick={() => setFilter(k)}
                className={`rounded-full px-3.5 py-1.5 font-medium transition active:scale-95 ${filter === k
                  ? 'bg-gradient-to-r from-brand-600 to-accent-500 text-white shadow-md shadow-brand-600/30'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}>
                {l} <span className="opacity-70">({n})</span>
              </button>
            ))}
          </div>

          <ul className="space-y-2">
            {shown.length === 0 && (
              <li className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">No items to show.</li>
            )}
            {shown.map((i) => (
              <li key={i.id}
                className={`group flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${i.done
                  ? 'border-emerald-300/50 bg-emerald-500/5 dark:border-emerald-500/20'
                  : 'border-slate-200/80 bg-white/60 dark:border-slate-700/60 dark:bg-slate-800/40'}`}>
                <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left text-sm" onClick={() => toggle(i.id)} aria-pressed={i.done}>
                  {i.done
                    ? <CheckSquare size={20} className="shrink-0 animate-pop text-emerald-500" />
                    : <Square size={20} className="shrink-0 text-slate-400 transition group-hover:text-brand-500" />}
                  <span className={`min-w-0 break-words ${i.done ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>{i.title}</span>
                  {i.custom && <span className="shrink-0 rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">custom</span>}
                </button>
                <button type="button" className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600" title="Remove" aria-label={`Remove ${i.title}`}
                  onClick={() => onChange(items.filter((x) => x.id !== i.id))}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={add} className="mt-5 flex gap-2">
            <input className="input" placeholder="Add your own item" value={text} onChange={(e) => setText(e.target.value)} aria-label="New checklist item" />
            <button className="btn-primary shrink-0" type="submit"><Plus size={16} />Add</button>
          </form>
        </div>
      </section>

      <section className="animate-fade-up h-fit rounded-2xl border border-amber-300/50 bg-amber-50/70 p-5 backdrop-blur [animation-delay:120ms] dark:border-amber-500/25 dark:bg-amber-500/5">
        <h2 className="mb-1 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <HelpCircle size={18} className="text-amber-500" />Pending Decisions
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">{pending.length}</span>
        </h2>
        <p className="mb-3 text-xs text-slate-600 dark:text-slate-400">Unclear, missing or conflicting items. These are not agreed deliverables.</p>
        {pending.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">None.</p>
        ) : (
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {pending.map((p, i) => (
              <li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />{p}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}