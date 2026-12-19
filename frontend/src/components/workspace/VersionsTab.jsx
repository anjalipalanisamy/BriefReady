import { useCallback, useEffect, useState } from 'react';
import { GitCompare, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { compareVersion, createVersion, getErrorMessage, getVersion, listVersions } from '../../services/api.js';
import { ErrorBox, LevelBadge, Notice, Spinner, fmtDateTime } from './ui.jsx';

const lbl = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';
const IMPACT_LEVEL = { NONE: 'LOW', MINOR: 'LOW', MODERATE: 'MEDIUM', MAJOR: 'HIGH' };
const TONES = {
  added: 'border-emerald-300/70 bg-emerald-500/5 dark:border-emerald-700/60',
  modified: 'border-amber-300/70 bg-amber-500/5 dark:border-amber-700/60',
  removed: 'border-rose-300/70 bg-rose-500/5 dark:border-rose-700/60',
  other: 'border-brand-300/70 bg-brand-500/5 dark:border-brand-700/60',
};

function fromBrief(brief) {
  const c = brief.content || {};
  return {
    title: brief.title || '',
    overview: c.overview || '',
    sections: (c.sections || []).map((s, i) => ({ id: s.id || `s-${i}`, heading: s.heading || '', content: s.content || '' })),
    note: '',
  };
}

function diffSections(prev, cur) {
  if (!prev) return [];
  const key = (s) => s.id || s.heading;
  const p = new Map((prev.sections || []).map((s) => [key(s), s]));
  const c = new Map((cur.sections || []).map((s) => [key(s), s]));
  const out = [];
  if ((prev.overview || '') !== (cur.overview || '')) out.push({ kind: 'CHANGED', heading: 'Project overview', before: prev.overview, after: cur.overview });
  c.forEach((s, k) => {
    const o = p.get(k);
    if (!o) out.push({ kind: 'ADDED', heading: s.heading, after: s.content });
    else if ((o.content || '') !== (s.content || '') || o.heading !== s.heading) out.push({ kind: 'CHANGED', heading: s.heading, before: o.content, after: s.content });
  });
  p.forEach((s, k) => { if (!c.has(k)) out.push({ kind: 'REMOVED', heading: s.heading, before: s.content }); });
  return out;
}

function ChangeList({ title, items, tone }) {
  if (!items?.length) return null;
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{title} ({items.length})</h4>
      {items.map((it, i) => (
        <div key={i} className={`space-y-1 rounded-xl border p-3 text-sm ${TONES[tone]}`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-900 dark:text-white">{it.title}</span>
            <LevelBadge level={it.impact}>{it.impact} impact</LevelBadge>
          </div>
          {it.description && <p className="text-slate-700 dark:text-slate-300">{it.description}</p>}
          {(it.before || it.after) && (
            <div className="grid gap-2 text-xs sm:grid-cols-2">
              {it.before && <p className="rounded-lg bg-rose-500/10 p-2 text-slate-700 dark:text-slate-300"><b>Before:</b> {it.before}</p>}
              {it.after && <p className="rounded-lg bg-emerald-500/10 p-2 text-slate-700 dark:text-slate-300"><b>After:</b> {it.after}</p>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function VersionsTab({ briefId, brief, onBriefChanged }) {
  const [versions, setVersions] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState(() => fromBrief(brief));

  useEffect(() => { setForm(fromBrief(brief)); }, [brief.id, brief.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback(async (versionId) => {
    setLoadingDetail(true);
    try {
      setSelected(await getVersion(briefId, versionId));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoadingDetail(false);
    }
  }, [briefId]);

  const loadList = useCallback(async (openLatest) => {
    setError('');
    try {
      const list = await listVersions(briefId);
      setVersions(list);
      if (openLatest && list.length) open(list[0].id);
    } catch (e) {
      setError(getErrorMessage(e));
      setVersions([]);
    }
  }, [briefId, open]);

  useEffect(() => { loadList(true); }, [loadList]);

  const setSection = (i, patch) => setForm((f) => ({ ...f, sections: f.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));

  const submit = async () => {
    setMsg(null);
    if (!form.title.trim()) return setMsg({ type: 'error', text: 'The project title is required.' });
    setBusy('save');
    try {
      const content = {
        ...(brief.content || {}),
        title: form.title.trim(),
        overview: form.overview,
        sections: form.sections.map(({ id, heading, content: text }) => ({ id, heading, content: text })),
      };
      const res = await createVersion(briefId, { title: form.title.trim(), content, note: form.note.trim() });
      setSelected(res);
      setShowEditor(false);
      await loadList(false);
      onBriefChanged?.();
      setMsg(res.comparisonError
        ? { type: 'warn', text: `Version ${res.versionNumber} was saved, but the AI comparison failed: ${res.comparisonError} Open the version and press "Compare again".` }
        : { type: 'ok', text: `Version ${res.versionNumber} saved and compared with the previous version.` });
    } catch (e) {
      setMsg({ type: 'error', text: getErrorMessage(e) });
    } finally {
      setBusy('');
    }
  };

  const recompare = async () => {
    setBusy('compare');
    setMsg(null);
    try {
      setSelected(await compareVersion(briefId, selected.id));
      await loadList(false);
    } catch (e) {
      setMsg({ type: 'error', text: getErrorMessage(e) });
    } finally {
      setBusy('');
    }
  };

  if (versions === null) return <Spinner label="Loading version history..." />;

  const changes = selected?.changes;
  const sectionDiff = selected ? diffSections(selected.previousContent, selected.content) : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">Version history &amp; scope changes</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Every update is saved as a new version. Older versions are never overwritten.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowEditor((s) => !s)}>
          <Plus size={16} />{showEditor ? 'Close editor' : 'Update requirements'}
        </button>
      </div>

      {error && <ErrorBox message={error} onRetry={() => loadList(true)} />}
      {msg && <Notice type={msg.type === 'ok' ? 'ok' : msg.type === 'warn' ? 'warn' : 'error'}>{msg.text}</Notice>}

      {showEditor && (
        <div className="card space-y-4 p-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">Edit the requirements below, then save. Gemini compares your changes with the previous version.</p>
          <div><label className={lbl} htmlFor="v-title">Project title</label>
            <input id="v-title" className="input" maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className={lbl} htmlFor="v-overview">Project overview</label>
            <textarea id="v-overview" className="input min-h-[90px]" value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} /></div>
          <div className="space-y-3">
            {form.sections.map((s, i) => (
              <div key={`${s.id}-${i}`} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="mb-2 flex items-center gap-2">
                  <input className="input font-semibold" aria-label="Section heading" value={s.heading} onChange={(e) => setSection(i, { heading: e.target.value })} />
                  <button type="button" className="btn-ghost text-rose-600 dark:text-rose-400" aria-label="Remove section"
                    onClick={() => setForm({ ...form, sections: form.sections.filter((_, j) => j !== i) })}><Trash2 size={16} /></button>
                </div>
                <textarea className="input min-h-[100px] font-mono text-[13px]" aria-label={`${s.heading} content`} value={s.content} onChange={(e) => setSection(i, { content: e.target.value })} />
              </div>
            ))}
            <button type="button" className="btn-secondary"
              onClick={() => setForm({ ...form, sections: [...form.sections, { id: `custom-${Date.now()}`, heading: 'New Section', content: '' }] })}>
              <Plus size={16} />Add section
            </button>
          </div>
          <div><label className={lbl} htmlFor="v-note">What changed? (optional)</label>
            <input id="v-note" className="input" maxLength={300} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
          <button type="button" className="btn-primary" onClick={submit} disabled={!!busy}>
            {busy === 'save' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {busy === 'save' ? 'Saving and comparing...' : 'Save as new version'}
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[18rem,1fr]">
        <ol className="space-y-2" aria-label="Versions">
          {versions.map((v) => (
            <li key={v.id}>
              <button type="button" onClick={() => open(v.id)}
                className={`card w-full p-3 text-left transition ${selected?.id === v.id ? 'ring-2 ring-brand-500' : 'hover:-translate-y-0.5'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">Version {v.versionNumber}</span>
                  {v.current && <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">Current</span>}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{fmtDateTime(v.createdAt)}</p>
                {v.changeNote && <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{v.changeNote}</p>}
                {v.scopeImpact && (
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <LevelBadge level={IMPACT_LEVEL[v.scopeImpact]}>{v.scopeImpact} scope change</LevelBadge>
                    +{v.added} ~{v.modified} -{v.removed}
                  </p>
                )}
              </button>
            </li>
          ))}
        </ol>

        <div className="space-y-4">
          {loadingDetail && <Spinner label="Opening version..." />}
          {!loadingDetail && selected && (
            <>
              <div className="card space-y-1 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
                  Version {selected.versionNumber}{selected.current ? ' (current)' : ''} · {fmtDateTime(selected.createdAt)}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selected.title}</h3>
                {selected.changeNote && <p className="text-sm text-slate-600 dark:text-slate-400">{selected.changeNote}</p>}
              </div>

              {selected.previousVersionNumber == null && <Notice type="info">This is the first version, so there is nothing to compare it with.</Notice>}

              {selected.previousVersionNumber != null && !changes && (
                <Notice type="warn">
                  <p>There is no AI comparison with version {selected.previousVersionNumber} yet.</p>
                  <button type="button" className="btn-secondary mt-2" onClick={recompare} disabled={!!busy}>
                    {busy === 'compare' ? <Loader2 size={16} className="animate-spin" /> : <GitCompare size={16} />}Compare again
                  </button>
                </Notice>
              )}

              {changes && (
                <div className="card space-y-4 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">Changes since version {selected.previousVersionNumber}</h3>
                    <LevelBadge level={IMPACT_LEVEL[changes.scopeImpact]}>{changes.scopeImpact} scope change</LevelBadge>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{changes.summary}</p>
                  <ChangeList title="Added features" items={changes.added} tone="added" />
                  <ChangeList title="Modified features" items={changes.modified} tone="modified" />
                  <ChangeList title="Removed features" items={changes.removed} tone="removed" />
                  <ChangeList title="Changes to other requirements" items={changes.requirementChanges} tone="other" />
                  {!changes.added.length && !changes.modified.length && !changes.removed.length && !changes.requirementChanges.length && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No meaningful scope change was found.</p>
                  )}
                </div>
              )}

              {sectionDiff.length > 0 && (
                <div className="card space-y-3 p-5">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Highlighted text changes</h3>
                  {sectionDiff.map((d, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                      <p className="mb-1 font-medium text-slate-900 dark:text-white">
                        {d.heading} <span className="ml-1 text-xs font-semibold text-slate-500">{d.kind === 'ADDED' ? 'Added' : d.kind === 'REMOVED' ? 'Removed' : 'Changed'}</span>
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {d.before != null && <p className="whitespace-pre-wrap rounded-lg bg-rose-500/10 p-2 text-slate-700 dark:text-slate-300">{d.before || '(empty)'}</p>}
                        {d.after != null && <p className="whitespace-pre-wrap rounded-lg bg-emerald-500/10 p-2 text-slate-700 dark:text-slate-300">{d.after || '(empty)'}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <details className="card p-5">
                <summary className="cursor-pointer font-semibold text-slate-900 dark:text-white">View this version's full content</summary>
                <div className="mt-3 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  <p className="whitespace-pre-wrap">{selected.content?.overview || 'To be confirmed'}</p>
                  {(selected.content?.sections || []).map((s, i) => (
                    <div key={i}>
                      <p className="font-semibold text-slate-900 dark:text-white">{s.heading}</p>
                      <p className="whitespace-pre-wrap">{s.content || 'To be confirmed'}</p>
                    </div>
                  ))}
                </div>
              </details>
            </>
          )}
        </div>
      </div>
    </div>
  );
}