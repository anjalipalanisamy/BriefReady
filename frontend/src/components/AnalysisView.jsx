import { AlertTriangle, Info, FileText, Layers } from 'lucide-react';
import RequirementCard from './RequirementCard.jsx';
import HighlightedRequest from './HighlightedRequest.jsx';
import CopyButton from './CopyButton.jsx';
import { STATUS } from './StatusBadge.jsx';

function SectionHeader({ id, status, title, count }) {
  const s = STATUS[status];
  return (
    <div id={id} className="mb-3 flex scroll-mt-24 items-center gap-3">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.tile}`}><s.Icon size={18} /></span>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
      <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700/70 dark:text-slate-300">{count}</span>
    </div>
  );
}

function Empty({ children }) {
  return <p className="card p-4 text-sm text-slate-500 dark:text-slate-400">{children}</p>;
}

export default function AnalysisView({ request, analysis }) {
  const confirmed = analysis.confirmedRequirements || [];
  const unclear = analysis.unclearRequirements || [];
  const missing = analysis.missingRequirements || [];
  const conflicts = analysis.contradictions || [];
  const total = confirmed.length + unclear.length + missing.length;

  const phrases = [
    ...confirmed.map((c) => ({ phrase: c.evidence, status: 'CONFIRMED' })),
    ...unclear.map((u) => ({ phrase: u.originalPhrase, status: 'UNCLEAR' })),
  ];

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const tiles = [
    ['CONFIRMED', confirmed.length, 'sec-confirmed'],
    ['UNCLEAR', unclear.length, 'sec-unclear'],
    ['MISSING', missing.length, 'sec-missing'],
  ];
  const barColor = { CONFIRMED: 'bg-emerald-500', UNCLEAR: 'bg-amber-500', MISSING: 'bg-rose-500' };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <aside className="animate-fade-up lg:col-span-1">
        <div className="card p-4 lg:sticky lg:top-24">
          <div className="mb-1 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><FileText size={16} className="text-brand-500" />Original request</h3>
            <CopyButton small text={request} label="Copy" />
          </div>
          <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-emerald-400" />Confirmed</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-amber-400" />Unclear</span>
          </p>
          <div className="max-h-[60vh] overflow-auto rounded-xl bg-slate-100/70 p-3 dark:bg-slate-800/50">
            <HighlightedRequest text={request} phrases={phrases} />
          </div>
        </div>
      </aside>

      <div className="space-y-8 lg:col-span-2">
        <section className="animate-fade-up overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur [animation-delay:80ms] dark:border-slate-700/60 dark:bg-slate-900/60">
          <div className="bg-gradient-to-r from-brand-600 via-fuchsia-500 to-accent-500 px-5 py-4 text-white">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/80"><Layers size={14} />{analysis.projectType || 'Project'}</p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">{analysis.projectTitle}</h2>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm text-slate-600 dark:text-slate-300">{analysis.projectOverview}</p>

            <div className="grid grid-cols-3 gap-3">
              {tiles.map(([k, n, id]) => {
                const s = STATUS[k];
                return (
                  <button key={k} type="button" onClick={() => go(id)}
                    className="group rounded-xl border border-slate-200/80 bg-white/60 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md active:scale-95 dark:border-slate-700/60 dark:bg-slate-800/40">
                    <span className={`mb-1 flex h-7 w-7 items-center justify-center rounded-lg ${s.tile}`}><s.Icon size={15} /></span>
                    <span className="block text-2xl font-extrabold text-slate-900 dark:text-white">{n}</span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</span>
                  </button>
                );
              })}
            </div>

            {total > 0 && (
              <div className="flex h-2 overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/60" aria-hidden="true">
                {tiles.map(([k, n]) => (n ? <div key={k} className={`${barColor[k]} transition-all duration-700`} style={{ width: `${(n / total) * 100}%` }} /> : null))}
              </div>
            )}
          </div>
        </section>

        {analysis.needsMoreDetail && (
          <div className="animate-fade-up flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50/80 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <Info size={18} className="mt-0.5 shrink-0" />
            <p>{analysis.note || 'This request needs more details before a reliable brief can be created.'}</p>
          </div>
        )}

        {conflicts.length > 0 && (
          <section className="animate-fade-up space-y-3">
            <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900 dark:text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300"><AlertTriangle size={18} /></span>
              Possible conflicts for review
            </h2>
            {conflicts.map((c, i) => (
              <div key={i} className="rounded-2xl border border-rose-300/60 bg-rose-50/80 p-4 text-sm dark:border-rose-500/30 dark:bg-rose-500/10">
                <p className="font-semibold text-rose-800 dark:text-rose-200">{c.title}</p>
                <p className="mt-1 text-rose-700 dark:text-rose-300">{c.description}</p>
                <div className="mt-3 flex items-start justify-between gap-3 rounded-xl bg-white/70 p-3 dark:bg-slate-900/50">
                  <p className="text-slate-700 dark:text-slate-200"><span className="font-medium">Suggested question: </span>{c.question}</p>
                  <CopyButton small text={c.question} />
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="animate-fade-up">
          <SectionHeader id="sec-confirmed" status="CONFIRMED" title="Confirmed Requirements" count={confirmed.length} />
          {confirmed.length === 0 ? <Empty>Nothing in this category.</Empty> : (
            <div className="space-y-3">
              {confirmed.map((c, i) => (
                <RequirementCard key={i} status="CONFIRMED" title={c.title}
                  rows={[{ label: 'Explanation', value: c.description }, { label: 'Evidence', value: c.evidence, quote: true }]} />
              ))}
            </div>
          )}
        </section>

        <section className="animate-fade-up">
          <SectionHeader id="sec-unclear" status="UNCLEAR" title="Unclear Requirements" count={unclear.length} />
          {unclear.length === 0 ? <Empty>Nothing in this category.</Empty> : (
            <div className="space-y-3">
              {unclear.map((u, i) => (
                <RequirementCard key={i} status="UNCLEAR" title={u.title} question={u.question}
                  rows={[{ label: 'Original phrase', value: u.originalPhrase, quote: true }, { label: 'Why it is unclear', value: u.reason }]} />
              ))}
            </div>
          )}
        </section>

        <section className="animate-fade-up">
          <SectionHeader id="sec-missing" status="MISSING" title="Missing Requirements" count={missing.length} />
          {missing.length === 0 ? <Empty>Nothing in this category.</Empty> : (
            <div className="space-y-3">
              {missing.map((m, i) => (
                <RequirementCard key={i} status="MISSING" title={m.title} question={m.question}
                  rows={[{ label: 'Missing information', value: m.title }, { label: 'Why it matters', value: m.reason }, { label: 'Value', value: 'To be confirmed' }]} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}