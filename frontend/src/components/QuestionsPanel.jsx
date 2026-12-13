import { Flame, Target, Lightbulb, MessageSquareText } from 'lucide-react';
import CopyButton from './CopyButton.jsx';
import { questionsToText } from '../utils/format.js';

const GROUPS = [
  {
    key: 'CRITICAL', label: 'Critical', Icon: Flame,
    hint: 'Must be answered before development can be planned.',
    tile: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
    pill: 'bg-rose-500/10 text-rose-700 ring-rose-500/30 dark:text-rose-300',
    bar: 'bg-gradient-to-b from-rose-400 to-rose-600',
    num: 'text-rose-500',
  },
  {
    key: 'IMPORTANT', label: 'Important', Icon: Target,
    hint: 'Helps define the scope and implementation.',
    tile: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
    pill: 'bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-300',
    bar: 'bg-gradient-to-b from-amber-400 to-amber-600',
    num: 'text-amber-500',
  },
  {
    key: 'OPTIONAL', label: 'Optional', Icon: Lightbulb,
    hint: 'Improves quality but may not block initial planning.',
    tile: 'bg-brand-500/15 text-brand-600 dark:text-brand-300',
    pill: 'bg-brand-500/10 text-brand-700 ring-brand-500/30 dark:text-brand-300',
    bar: 'bg-gradient-to-b from-brand-400 to-brand-600',
    num: 'text-brand-500',
  },
];

export default function QuestionsPanel({ questions }) {
  return (
    <div className="space-y-6">
      <div className="glass-strong animate-fade-up flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <MessageSquareText size={20} className="text-brand-500" /> Clarification questions
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Send these to your client to close the gaps in the request.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <span key={g.key} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${g.pill}`}>
                <g.Icon size={12} />{g.label}: {questions.filter((q) => q.priority === g.key).length}
              </span>
            ))}
          </div>
        </div>
        <CopyButton label="Copy All Questions" text={questionsToText(questions)} />
      </div>

      {questions.length === 0 && (
        <p className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">No questions were generated for this request.</p>
      )}

      {GROUPS.map((g, gi) => {
        const qs = questions.filter((q) => q.priority === g.key);
        if (!qs.length) return null;
        return (
          <section key={g.key} className="animate-fade-up" style={{ animationDelay: `${gi * 100}ms` }}>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${g.tile}`}><g.Icon size={18} /></span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{g.label}</h3>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${g.pill}`}>{qs.length}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{g.hint}</span>
            </div>
            <ul className="space-y-3">
              {qs.map((q, i) => (
                <li key={i}
                  className="card group relative flex items-start justify-between gap-3 overflow-hidden py-3.5 pl-5 pr-3 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:hover:border-slate-600">
                  <span className={`absolute inset-y-0 left-0 w-1 ${g.bar}`} aria-hidden="true" />
                  <p className="flex gap-3 text-sm text-slate-800 dark:text-slate-100">
                    <span className={`font-bold ${g.num}`}>{i + 1}.</span>
                    <span>{q.question}</span>
                  </p>
                  <CopyButton small text={q.question} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}