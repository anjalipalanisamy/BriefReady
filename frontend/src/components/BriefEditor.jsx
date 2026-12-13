import { useState } from 'react';
import { Save, RotateCcw, Plus, Trash2, FileDown, Printer, Copy, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { saveBrief, getErrorMessage } from '../services/api.js';
import { useNotifications } from '../context/NotificationContext.jsx';
import { briefToText, TBC } from '../utils/format.js';
import { exportPdf, printBrief } from '../utils/exporters.js';
import { copyText } from '../utils/clipboard.js';

const LABELS = {
  functional: ['Confirmed', 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300'],
  nonfunctional: ['Confirmed', 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300'],
  deliverables: ['Confirmed', 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300'],
  unclear: ['Unclear', 'bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-300'],
  missing: ['Missing', 'bg-rose-500/10 text-rose-700 ring-rose-500/30 dark:text-rose-300'],
  conflicts: ['Review', 'bg-fuchsia-500/10 text-fuchsia-700 ring-fuchsia-500/30 dark:text-fuchsia-300'],
  pending: ['Pending', 'bg-brand-500/10 text-brand-700 ring-brand-500/30 dark:text-brand-300'],
};

function SectionLabel({ section }) {
  const empty = !section.content?.trim() || section.content.trim() === TBC;
  const [text, cls] = empty
    ? ['To be confirmed', 'bg-slate-500/10 text-slate-600 ring-slate-500/30 dark:text-slate-300']
    : LABELS[section.id] || [null, null];
  if (!text) return null;
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${cls}`}>{text}</span>;
}

export default function BriefEditor({ brief, original, questions, checklist, pending, onChange }) {
  const { notify } = useNotifications();
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000); };
  const bundle = { brief, questions, checklist, pending };

  const setSection = (idx, patch) =>
    onChange({ ...brief, sections: brief.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)) });

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveBrief(brief);
      onChange({ ...brief, id: saved.id });
      flash('ok', 'Brief saved.');
      notify({ type: 'success', title: 'Brief saved', message: brief.title });
    } catch (e) {
      flash('err', `Save failed: ${getErrorMessage(e)}`);
      notify({ type: 'error', title: 'Brief not saved', message: getErrorMessage(e) });
    } finally { setSaving(false); }
  };

  const doPdf = () => {
    if (exportPdf(bundle)) {
      flash('ok', 'PDF exported.');
      notify({ type: 'success', title: 'PDF exported', message: brief.title });
    } else {
      flash('err', 'PDF export failed. Please try again.');
      notify({ type: 'error', title: 'PDF export failed', message: 'Please try again.' });
    }
  };

  const doPrint = () => {
    if (!printBrief(bundle)) flash('err', 'Print window was blocked. Allow pop-ups for this site and try again.');
  };

  const doCopy = async () =>
    ((await copyText(briefToText(brief)))
      ? flash('ok', 'Brief copied to clipboard.')
      : flash('err', 'Copy failed. Please select the text and copy manually.'));

  return (
    <div className="space-y-5">
      <div className="glass-strong sticky top-[68px] z-30 animate-fade-up rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{saving ? 'Saving...' : 'Save Brief'}
          </button>
          <button className="btn-secondary" onClick={() => onChange({ ...original, id: brief.id })}><RotateCcw size={16} />Reset to Generated</button>
          <button className="btn-secondary" onClick={doCopy}><Copy size={16} />Copy Brief</button>
          <button className="btn-secondary" onClick={doPdf}><FileDown size={16} />Export PDF</button>
          <button className="btn-secondary" onClick={doPrint}><Printer size={16} />Print</button>
        </div>
        {msg && (
          <p role="status" className={`animate-pop mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${msg.type === 'ok'
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>
            {msg.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}{msg.text}
          </p>
        )}
      </div>

      <div className="card animate-fade-up space-y-4 overflow-hidden p-0">
        <div className="h-1.5 bg-gradient-to-r from-brand-500 via-fuchsia-500 to-accent-500" />
        <div className="space-y-4 p-5 pt-3">
          <div>
            <label htmlFor="brief-title" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Project title</label>
            <input id="brief-title" className="input text-lg font-bold" value={brief.title} onChange={(e) => onChange({ ...brief, title: e.target.value })} />
          </div>
          <div>
            <label htmlFor="brief-overview" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Project overview</label>
            <textarea id="brief-overview" className="input min-h-[90px]" value={brief.overview} onChange={(e) => onChange({ ...brief, overview: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {brief.sections.map((s, i) => (
          <div key={s.id + i} className="card animate-fade-up p-5 transition duration-300 hover:shadow-lg" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <input className="w-full min-w-0 border-0 bg-transparent p-0 font-semibold text-slate-900 focus:outline-none focus:ring-0 dark:text-white"
                value={s.heading} onChange={(e) => setSection(i, { heading: e.target.value })} aria-label="Section heading" />
              <SectionLabel section={s} />
              <button type="button" className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600" title="Remove section" aria-label="Remove section"
                onClick={() => onChange({ ...brief, sections: brief.sections.filter((_, j) => j !== i) })}>
                <Trash2 size={16} />
              </button>
            </div>
            <textarea className="input min-h-[120px] font-mono text-[13px]" value={s.content} onChange={(e) => setSection(i, { content: e.target.value })} aria-label={`${s.heading} content`} />
          </div>
        ))}
      </div>

      <button className="btn-secondary" onClick={() => onChange({ ...brief, sections: [...brief.sections, { id: `custom-${Date.now()}`, heading: 'New Section', content: '' }] })}>
        <Plus size={16} />Add Section
      </button>
    </div>
  );
}