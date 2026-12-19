import { useCallback, useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { analyzeRisks, getErrorMessage, getRisks } from '../../services/api.js';
import { ErrorBox, LevelBadge, Notice, Spinner, fmtDateTime } from './ui.jsx';

const VERDICTS = { FEASIBLE: 'Feasible', FEASIBLE_WITH_CHANGES: 'Feasible with changes', HIGH_RISK: 'High risk' };
const CATEGORIES = { TECHNICAL: 'Technical', TIMELINE: 'Timeline', BUDGET: 'Budget', RESOURCE: 'Resource', SCOPE: 'Scope', OTHER: 'Other' };
const BAR = { LOW: 'bg-emerald-500', MEDIUM: 'bg-amber-500', HIGH: 'bg-rose-500' };

export default function RisksTab({ briefId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('ALL');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getRisks(briefId));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [briefId]);

  useEffect(() => { load(); }, [load]);

  const run = async () => {
    setBusy(true);
    setActionError('');
    try {
      setData(await analyzeRisks(briefId));
    } catch (e) {
      setActionError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner label="Loading risk analysis..." />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const risks = (data?.risks || []).filter((r) => filter === 'ALL' || r.level === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">Risk &amp; feasibility analysis</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Finds technical challenges, unrealistic expectations and budget or resource limits. It also uses your estimate when you have one.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={run} disabled={busy}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldAlert size={16} />}
          {busy ? 'Analysing...' : data ? 'Re-run analysis' : 'Analyse risks'}
        </button>
      </div>

      {actionError && <ErrorBox message={actionError} />}

      {!data && !busy && (
        <div className="card p-8 text-center text-sm text-slate-600 dark:text-slate-400">No analysis yet. Press Analyse risks to start.</div>
      )}

      {data && (
        <>
          <Notice type="warn">{data.disclaimer}</Notice>
          {data.outdated && <Notice type="info">This brief was edited after this analysis ran. Re-run it to include the latest changes.</Notice>}

          <div className="card space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-3">
              <LevelBadge level={data.overallLevel}>Overall risk: {data.overallLevel}</LevelBadge>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {VERDICTS[data.verdict] || data.verdict}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Analysed {fmtDateTime(data.updatedAt)}</span>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Feasibility score</span><span>{data.feasibilityScore} / 100</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-valuenow={data.feasibilityScore} aria-valuemin={0} aria-valuemax={100}>
                <div className={`h-full rounded-full ${data.feasibilityScore >= 70 ? BAR.LOW : data.feasibilityScore >= 40 ? BAR.MEDIUM : BAR.HIGH}`} style={{ width: `${data.feasibilityScore}%` }} />
              </div>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{data.summary}</p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter risks">
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${filter === f
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'}`}>
                {f === 'ALL' ? `All (${data.risks.length})` : `${f[0]}${f.slice(1).toLowerCase()} (${data.risks.filter((r) => r.level === f).length})`}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {risks.map((r) => (
              <div key={r.id} className="card space-y-3 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <LevelBadge level={r.level} />
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{CATEGORIES[r.category] || r.category}</span>
                  <h3 className="min-w-0 flex-1 font-semibold text-slate-900 dark:text-white">{r.title}</h3>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Why this was identified</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{r.why}</p>
                </div>
                {r.mitigation && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">How to reduce it</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{r.mitigation}</p>
                  </div>
                )}
              </div>
            ))}
            {risks.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No risks at this level.</p>}
          </div>
        </>
      )}
    </div>
  );
}