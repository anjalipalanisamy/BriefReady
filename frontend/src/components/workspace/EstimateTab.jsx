import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { generateEstimate, getErrorMessage, getEstimate, saveEstimate } from '../../services/api.js';
import { ErrorBox, Notice, Spinner, fmtMoney } from './ui.jsx';

const DISCLAIMER =
  'AI-generated estimates are approximate. Real time and cost depend on project complexity, the assumptions listed below, team skill, scope changes and client feedback. Review and adjust every value before sharing it.';
const lbl = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';
const today = () => new Date().toISOString().slice(0, 10);
const newId = (p) => `${p}-${crypto.randomUUID().slice(0, 8)}`;
const fmtDay = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '');

const defaults = () => ({
  currency: 'USD', hourlyRate: '25', hoursPerDay: '6', teamSize: '1', startDate: today(),
  tasks: [], milestones: [], assumptions: '',
});

function toDraft(e) {
  return {
    currency: e.currency, hourlyRate: String(e.hourlyRate), hoursPerDay: String(e.hoursPerDay),
    teamSize: String(e.teamSize), startDate: e.startDate,
    tasks: e.tasks.map((t) => ({
      id: t.id, name: t.name, description: t.description || '', hours: String(t.hours),
      costOverride: t.costOverride == null ? '' : String(t.costOverride), manualStart: t.manualStart || '',
    })),
    milestones: e.milestones.map((m) => ({
      id: m.id, name: m.name, description: m.description || '', taskIds: m.taskIds || [], manualDate: m.manualDate || '',
    })),
    assumptions: (e.assumptions || []).join('\n'),
  };
}

function readSettings(d) {
  const currency = d.currency.trim().toUpperCase();
  if (!/^[A-Z]{3,8}$/.test(currency)) throw new Error('Currency must be 3 to 8 letters, for example USD or INR.');
  const hourlyRate = Number(d.hourlyRate);
  if (d.hourlyRate.trim() === '' || !(hourlyRate >= 0 && hourlyRate <= 100000)) throw new Error('Hourly rate must be between 0 and 100000.');
  const hoursPerDay = Number(d.hoursPerDay);
  if (!(hoursPerDay >= 1 && hoursPerDay <= 16)) throw new Error('Hours per day must be between 1 and 16.');
  const teamSize = Number(d.teamSize);
  if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 50) throw new Error('Team size must be a whole number from 1 to 50.');
  if (!d.startDate) throw new Error('Choose a start date.');
  return { currency, hourlyRate, hoursPerDay, teamSize, startDate: d.startDate };
}

function toRequest(d) {
  const settings = readSettings(d);
  if (d.tasks.length === 0) throw new Error('Add at least one task.');
  const tasks = d.tasks.map((t, i) => {
    const hours = Number(t.hours);
    if (!t.name.trim()) throw new Error(`Task ${i + 1} needs a name.`);
    if (t.hours.trim() === '' || !(hours >= 0.5 && hours <= 2000)) throw new Error(`Task ${i + 1}: hours must be between 0.5 and 2000.`);
    let costOverride = null;
    if (t.costOverride.trim() !== '') {
      costOverride = Number(t.costOverride);
      if (!(costOverride >= 0)) throw new Error(`Task ${i + 1}: the manual cost cannot be negative.`);
    }
    return { id: t.id, name: t.name.trim(), description: t.description.trim(), hours, costOverride, manualStart: t.manualStart || null };
  });
  const milestones = d.milestones.map((m, i) => {
    if (!m.name.trim()) throw new Error(`Milestone ${i + 1} needs a name.`);
    return { id: m.id, name: m.name.trim(), description: m.description.trim(), taskIds: m.taskIds, manualDate: m.manualDate || null };
  });
  const assumptions = d.assumptions.split('\n').map((a) => a.trim().slice(0, 300)).filter(Boolean);
  return { ...settings, tasks, milestones, assumptions };
}

export default function EstimateTab({ briefId }) {
  const [est, setEst] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState('');
  const [dirty, setDirty] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const e = await getEstimate(briefId);
      setEst(e);
      setDraft(e ? toDraft(e) : defaults());
      setDirty(false);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [briefId]);

  useEffect(() => { load(); }, [load]);

  const calc = useMemo(() => Object.fromEntries((est?.tasks || []).map((t) => [t.id, t])), [est]);
  const live = useMemo(() => {
    if (!draft) return { hours: 0, cost: 0 };
    const rate = Number(draft.hourlyRate) || 0;
    let hours = 0;
    let cost = 0;
    draft.tasks.forEach((t) => {
      const h = Number(t.hours) || 0;
      hours += h;
      cost += t.costOverride.trim() !== '' ? Number(t.costOverride) || 0 : h * rate;
    });
    return { hours: Math.round(hours * 10) / 10, cost };
  }, [draft]);

  if (loading) return <Spinner label="Loading estimate..." />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const change = (patch) => { setDraft((d) => ({ ...d, ...patch })); setDirty(true); setMsg(null); };
  const setTask = (i, patch) => change({ tasks: draft.tasks.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  const setMilestone = (i, patch) => change({ milestones: draft.milestones.map((m, j) => (j === i ? { ...m, ...patch } : m)) });
  const removeTask = (i) => {
    const id = draft.tasks[i].id;
    change({
      tasks: draft.tasks.filter((_, j) => j !== i),
      milestones: draft.milestones.map((m) => ({ ...m, taskIds: m.taskIds.filter((x) => x !== id) })),
    });
  };
  const toggleLink = (mi, taskId) => {
    const m = draft.milestones[mi];
    setMilestone(mi, { taskIds: m.taskIds.includes(taskId) ? m.taskIds.filter((x) => x !== taskId) : [...m.taskIds, taskId] });
  };

  const apply = (res) => { setEst(res); setDraft(toDraft(res)); setDirty(false); };

  const onGenerate = async () => {
    setMsg(null);
    let settings;
    try {
      settings = readSettings(draft);
    } catch (e) {
      return setMsg({ type: 'error', text: e.message });
    }
    if (est && !window.confirm('Regenerating replaces all current tasks, milestones and your manual edits. Continue?')) return;
    setBusy('generate');
    try {
      apply(await generateEstimate(briefId, settings));
      setMsg({ type: 'ok', text: 'Estimate generated. Review and adjust it before sharing.' });
    } catch (e) {
      setMsg({ type: 'error', text: getErrorMessage(e) });
    } finally {
      setBusy('');
    }
  };

  const onSave = async () => {
    setMsg(null);
    let body;
    try {
      body = toRequest(draft);
    } catch (e) {
      return setMsg({ type: 'error', text: e.message });
    }
    setBusy('save');
    try {
      apply(await saveEstimate(briefId, body));
      setMsg({ type: 'ok', text: 'Saved. The timeline and cost were recalculated.' });
    } catch (e) {
      setMsg({ type: 'error', text: getErrorMessage(e) });
    } finally {
      setBusy('');
    }
  };

  const currency = (draft.currency || 'USD').trim().toUpperCase();
  const showLive = dirty || !est;

  return (
    <div className="space-y-5">
      <Notice type="warn">{est?.disclaimer || DISCLAIMER}</Notice>

      <div className="card space-y-4 p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">Estimate settings</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div><label className={lbl} htmlFor="est-currency">Currency</label>
            <input id="est-currency" className="input" maxLength={8} value={draft.currency} onChange={(e) => change({ currency: e.target.value })} /></div>
          <div><label className={lbl} htmlFor="est-rate">Hourly rate</label>
            <input id="est-rate" className="input" inputMode="decimal" value={draft.hourlyRate} onChange={(e) => change({ hourlyRate: e.target.value })} /></div>
          <div><label className={lbl} htmlFor="est-hpd">Hours per day</label>
            <input id="est-hpd" className="input" inputMode="decimal" value={draft.hoursPerDay} onChange={(e) => change({ hoursPerDay: e.target.value })} /></div>
          <div><label className={lbl} htmlFor="est-team">Team size</label>
            <input id="est-team" className="input" inputMode="numeric" value={draft.teamSize} onChange={(e) => change({ teamSize: e.target.value })} /></div>
          <div><label className={lbl} htmlFor="est-start">Start date</label>
            <input id="est-start" type="date" className="input" value={draft.startDate} onChange={(e) => change({ startDate: e.target.value })} /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={onGenerate} disabled={!!busy}>
            {busy === 'generate' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {busy === 'generate' ? 'Generating...' : est ? 'Regenerate with AI' : 'Generate with AI'}
          </button>
          <button type="button" className="btn-secondary" onClick={onSave} disabled={!!busy || draft.tasks.length === 0}>
            {busy === 'save' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}Save &amp; recalculate
          </button>
        </div>
        {msg && <Notice type={msg.type === 'ok' ? 'ok' : 'error'}>{msg.text}</Notice>}
        {dirty && !msg && <p className="text-xs text-amber-600 dark:text-amber-300">Unsaved changes. Dates and final totals update when you save.</p>}
      </div>

      {(est || draft.tasks.length > 0) && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Estimated cost', fmtMoney(showLive ? live.cost : est.totalCost, currency)],
            ['Total effort', `${showLive ? live.hours : est.totalHours} hours`],
            ['Duration', est ? `${est.totalWorkingDays} working days` : '-'],
            ['Expected finish', est ? fmtDay(est.endDate) : '-'],
          ].map(([k, v]) => (
            <div key={k} className="card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{k}</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{v}</p>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 dark:text-white">Tasks ({draft.tasks.length})</h2>
          <button type="button" className="btn-secondary" onClick={() => change({ tasks: [...draft.tasks, { id: newId('t'), name: '', description: '', hours: '8', costOverride: '', manualStart: '' }] })}>
            <Plus size={16} />Add task
          </button>
        </div>
        {draft.tasks.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No tasks yet. Generate an estimate with AI or add tasks yourself.</p>}
        {draft.tasks.map((t, i) => {
          const c = calc[t.id];
          return (
            <div key={t.id} className="card space-y-3 p-4">
              <div className="flex items-start gap-2">
                <span className="mt-2 w-6 shrink-0 text-center text-xs font-bold text-slate-400">{i + 1}</span>
                <input className="input font-medium" placeholder="Task name" aria-label={`Task ${i + 1} name`} maxLength={150} value={t.name} onChange={(e) => setTask(i, { name: e.target.value })} />
                <button type="button" className="btn-ghost text-rose-600 dark:text-rose-400" aria-label={`Remove task ${i + 1}`} onClick={() => removeTask(i)}><Trash2 size={16} /></button>
              </div>
              <textarea className="input min-h-[56px]" placeholder="Description (optional)" aria-label={`Task ${i + 1} description`} maxLength={500} value={t.description} onChange={(e) => setTask(i, { description: e.target.value })} />
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className={lbl}>Hours</label>
                  <input className="input" inputMode="decimal" value={t.hours} onChange={(e) => setTask(i, { hours: e.target.value })} /></div>
                <div><label className={lbl}>Manual cost (optional)</label>
                  <input className="input" inputMode="decimal" placeholder="Auto" value={t.costOverride} onChange={(e) => setTask(i, { costOverride: e.target.value })} /></div>
                <div><label className={lbl}>Manual start (optional)</label>
                  <input type="date" className="input" value={t.manualStart} onChange={(e) => setTask(i, { manualStart: e.target.value })} /></div>
              </div>
              {c && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Scheduled {fmtDay(c.startDate)} to {fmtDay(c.endDate)} ({c.durationDays} working day{c.durationDays === 1 ? '' : 's'}) · {fmtMoney(c.cost, currency)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 dark:text-white">Milestones ({draft.milestones.length})</h2>
          <button type="button" className="btn-secondary" onClick={() => change({ milestones: [...draft.milestones, { id: newId('m'), name: '', description: '', taskIds: [], manualDate: '' }] })}>
            <Plus size={16} />Add milestone
          </button>
        </div>
        {draft.milestones.map((m, i) => {
          const done = est?.milestones.find((x) => x.id === m.id);
          return (
            <div key={m.id} className="card space-y-3 p-4">
              <div className="flex items-start gap-2">
                <input className="input font-medium" placeholder="Milestone name" aria-label={`Milestone ${i + 1} name`} maxLength={150} value={m.name} onChange={(e) => setMilestone(i, { name: e.target.value })} />
                <button type="button" className="btn-ghost text-rose-600 dark:text-rose-400" aria-label={`Remove milestone ${i + 1}`} onClick={() => change({ milestones: draft.milestones.filter((_, j) => j !== i) })}><Trash2 size={16} /></button>
              </div>
              <input className="input" placeholder="Description (optional)" aria-label={`Milestone ${i + 1} description`} maxLength={500} value={m.description} onChange={(e) => setMilestone(i, { description: e.target.value })} />
              <div>
                <p className={lbl}>Finishes when these tasks are done</p>
                <div className="flex flex-wrap gap-2">
                  {draft.tasks.map((t, ti) => (
                    <label key={t.id} className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${m.taskIds.includes(t.id)
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'}`}>
                      <input type="checkbox" className="sr-only" checked={m.taskIds.includes(t.id)} onChange={() => toggleLink(i, t.id)} />
                      {ti + 1}. {t.name.trim() || 'Untitled'}
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid items-end gap-3 sm:grid-cols-2">
                <div><label className={lbl}>Manual date (optional)</label>
                  <input type="date" className="input" value={m.manualDate} onChange={(e) => setMilestone(i, { manualDate: e.target.value })} /></div>
                {done && <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Expected: {fmtDay(done.date)}</p>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card space-y-2 p-5">
        <label className={lbl} htmlFor="est-assumptions">Assumptions (one per line)</label>
        <textarea id="est-assumptions" className="input min-h-[120px]" value={draft.assumptions} onChange={(e) => change({ assumptions: e.target.value })} />
      </div>
    </div>
  );
}