import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Copy, Link2, Loader2, RefreshCw } from 'lucide-react';
import { createShare, getErrorMessage, listShares, resolveFeedback, revokeShare } from '../../services/api.js';
import { copyText } from '../../utils/clipboard.js';
import { ErrorBox, Notice, Spinner, fmtDateTime } from './ui.jsx';

const STATUS = {
  PENDING: ['Pending', 'bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-300'],
  APPROVED: ['Approved', 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300'],
  REVISION_REQUESTED: ['Revision requested', 'bg-rose-500/10 text-rose-700 ring-rose-500/30 dark:text-rose-300'],
};
const TYPE_LABEL = { APPROVED: 'Approved', REVISION_REQUESTED: 'Requested revisions', COMMENT: 'Commented' };
const DAYS = [7, 14, 30, 60, 90];

export default function ShareTab({ briefId }) {
  const [shares, setShares] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [days, setDays] = useState(30);
  const [busy, setBusy] = useState('');
  const [fresh, setFresh] = useState(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setShares(await listShares(briefId));
    } catch (e) {
      setError(getErrorMessage(e));
      setShares([]);
    }
  }, [briefId]);

  useEffect(() => { load(); }, [load]);

  const hasActive = (shares || []).some((s) => s.active && !s.expired);

  const create = async () => {
    if (hasActive && !window.confirm('This turns off the current link and creates a new one with the latest version of the brief. Continue?')) return;
    setBusy('create');
    setActionError('');
    try {
      const res = await createShare(briefId, days);
      setFresh({ url: `${window.location.origin}/shared/${res.token}`, expiresAt: res.expiresAt });
      setCopied(false);
      await load();
    } catch (e) {
      setActionError(getErrorMessage(e));
    } finally {
      setBusy('');
    }
  };

  const revoke = async (s) => {
    if (!window.confirm('Turn off this link? The client will no longer be able to open it.')) return;
    setBusy(`revoke-${s.id}`);
    setActionError('');
    try {
      await revokeShare(briefId, s.id);
      setFresh(null);
      await load();
    } catch (e) {
      setActionError(getErrorMessage(e));
    } finally {
      setBusy('');
    }
  };

  const toggleResolved = async (s, f) => {
    setBusy(`fb-${f.id}`);
    setActionError('');
    try {
      await resolveFeedback(briefId, s.id, f.id, !f.resolved);
      await load();
    } catch (e) {
      setActionError(getErrorMessage(e));
    } finally {
      setBusy('');
    }
  };

  const copy = async () => setCopied(await copyText(fresh.url));

  if (shares === null) return <Spinner label="Loading sharing..." />;

  const open = shares.reduce((n, s) => n + s.openRevisionRequests, 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold text-slate-900 dark:text-white">Client approval &amp; feedback</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Share a private link. Your client can read the brief, approve it, request revisions or comment, with no account needed.
        </p>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}
      {actionError && <ErrorBox message={actionError} />}
      {open > 0 && <Notice type="warn">{open} revision request{open === 1 ? '' : 's'} waiting for your review.</Notice>}

      <div className="card space-y-3 p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="share-days" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Link valid for</label>
            <select id="share-days" className="input" value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {DAYS.map((d) => <option key={d} value={d}>{d} days</option>)}
            </select>
          </div>
          <button type="button" className="btn-primary" onClick={create} disabled={!!busy}>
            {busy === 'create' ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
            {hasActive ? 'Create new link' : 'Create share link'}
          </button>
          <button type="button" className="btn-secondary" onClick={load} disabled={!!busy}><RefreshCw size={16} />Refresh</button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          The client sees the brief exactly as it is now. After you update the brief, create a new link to share the latest version.
        </p>

        {fresh && (
          <div className="space-y-2 rounded-xl border border-emerald-300/60 bg-emerald-500/5 p-3 dark:border-emerald-700/60">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Your link is ready. Copy it now. For security it is shown only once.</p>
            <div className="flex flex-wrap gap-2">
              <input readOnly className="input min-w-0 flex-1 font-mono text-xs" value={fresh.url} aria-label="Share link" onFocus={(e) => e.target.select()} />
              <button type="button" className="btn-secondary" onClick={copy}>
                {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Expires {fmtDateTime(fresh.expiresAt)}. Anyone with this link can view the brief and respond.</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {shares.length === 0 && !error && <p className="text-sm text-slate-500 dark:text-slate-400">No links created yet.</p>}
        {shares.map((s) => {
          const [label, style] = STATUS[s.status] || STATUS.PENDING;
          const state = !s.active ? 'Turned off' : s.expired ? 'Expired' : 'Active';
          return (
            <div key={s.id} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}>{label}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{state}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Created {fmtDateTime(s.createdAt)} · expires {fmtDateTime(s.expiresAt)}</span>
                {s.active && !s.expired && (
                  <button type="button" className="btn-ghost ml-auto text-rose-600 dark:text-rose-400" onClick={() => revoke(s)} disabled={!!busy}>Turn off</button>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Status last changed {fmtDateTime(s.statusUpdatedAt)}</p>

              {s.feedback.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No client feedback yet.</p>}
              {s.feedback.map((f) => (
                <div key={f.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-white">{f.authorName}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{TYPE_LABEL[f.type]} · {fmtDateTime(f.createdAt)}</span>
                    {f.type === 'REVISION_REQUESTED' && (
                      <button type="button" className="btn-secondary ml-auto" onClick={() => toggleResolved(s, f)} disabled={!!busy}>
                        {busy === `fb-${f.id}` ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                        {f.resolved ? 'Mark as open' : 'Mark as reviewed'}
                      </button>
                    )}
                  </div>
                  {f.comment && <p className="mt-1 whitespace-pre-wrap text-slate-700 dark:text-slate-300">{f.comment}</p>}
                  {f.type === 'REVISION_REQUESTED' && (
                    <p className={`mt-1 text-xs font-semibold ${f.resolved ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'}`}>
                      {f.resolved ? 'Reviewed' : 'Waiting for your review'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}