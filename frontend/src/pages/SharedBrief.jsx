import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, RotateCcw } from 'lucide-react';
import { getErrorMessage, getSharedBrief, sendShareFeedback } from '../services/api.js';
import { fmtDateTime } from '../components/workspace/ui.jsx';

const STATUS = {
  PENDING: ['Pending review', 'bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-300'],
  APPROVED: ['Approved', 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300'],
  REVISION_REQUESTED: ['Revisions requested', 'bg-rose-500/10 text-rose-700 ring-rose-500/30 dark:text-rose-300'],
};
const TYPE_LABEL = { APPROVED: 'Approved', REVISION_REQUESTED: 'Requested revisions', COMMENT: 'Commented' };

export default function SharedBrief() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState('');
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState('');

  // Keep the secret link out of referrers and search engines.
  useEffect(() => {
    const tags = [['referrer', 'no-referrer'], ['robots', 'noindex, nofollow']].map(([n, c]) => {
      const m = document.createElement('meta');
      m.name = n;
      m.content = c;
      document.head.appendChild(m);
      return m;
    });
    return () => tags.forEach((m) => m.remove());
  }, []);

  useEffect(() => {
    let active = true;
    getSharedBrief(token)
      .then((d) => active && setData(d))
      .catch((e) => active && setLoadError(getErrorMessage(e)));
    return () => { active = false; };
  }, [token]);

  const submit = async (type) => {
    setFormError('');
    setSent('');
    if (!name.trim()) return setFormError('Please enter your name.');
    if (type !== 'APPROVED' && !comment.trim()) return setFormError('Please write a comment first.');
    setBusy(type);
    try {
      const updated = await sendShareFeedback(token, { type, authorName: name.trim(), comment: comment.trim() });
      setData(updated);
      setComment('');
      setSent(type === 'APPROVED' ? 'Thank you. You approved this brief.'
        : type === 'REVISION_REQUESTED' ? 'Thank you. Your revision request was sent.' : 'Thank you. Your comment was sent.');
    } catch (e) {
      setFormError(getErrorMessage(e));
    } finally {
      setBusy('');
    }
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="card max-w-md p-8 text-center">
          <AlertCircle size={32} className="mx-auto mb-3 text-rose-500" />
          <p className="font-semibold text-slate-900 dark:text-white">{loadError}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Please ask the sender for a new link.</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400" role="status">
        <Loader2 size={18} className="mr-2 animate-spin" />Loading the brief... this can take up to a minute the first time.
      </div>
    );
  }

  const [statusLabel, statusStyle] = STATUS[data.status] || STATUS.PENDING;
  const content = data.content || {};

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl space-y-6">
        <p className="text-center text-lg font-bold text-brand-600 dark:text-brand-300">BriefReady</p>

        <div className="card space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">Shared by {data.sharedBy} for your review</p>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{data.title}</h1>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle}`}>{statusLabel}</span>
          </div>
          {content.overview && (
            <div>
              <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Project overview</h2>
              <p className="whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200">{content.overview}</p>
            </div>
          )}
        </div>

        {(content.sections || []).map((s, i) => (
          <section key={`${s.id}-${i}`} className="card p-5">
            <h2 className="mb-2 font-semibold text-slate-900 dark:text-white">{s.heading}</h2>
            <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{s.content?.trim() || 'To be confirmed'}</p>
          </section>
        ))}

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white">Your response</h2>
          <div>
            <label htmlFor="client-name" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Your name</label>
            <input id="client-name" className="input" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="client-comment" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Comments or requested changes</label>
            <textarea id="client-comment" className="input min-h-[110px]" maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          {formError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{formError}</p>}
          {sent && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">{sent}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={!!busy} onClick={() => submit('APPROVED')}>
              {busy === 'APPROVED' ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}Approve brief
            </button>
            <button type="button" className="btn-secondary" disabled={!!busy} onClick={() => submit('REVISION_REQUESTED')}>
              {busy === 'REVISION_REQUESTED' ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}Request revisions
            </button>
            <button type="button" className="btn-secondary" disabled={!!busy} onClick={() => submit('COMMENT')}>
              {busy === 'COMMENT' ? <Loader2 size={16} className="animate-spin" /> : <MessageSquare size={16} />}Send comment only
            </button>
          </div>
        </section>

        {data.feedback?.length > 0 && (
          <section className="card space-y-3 p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900 dark:text-white">Previous responses</h2>
            {data.feedback.map((f, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <p className="font-medium text-slate-900 dark:text-white">
                  {f.authorName} <span className="font-normal text-slate-500 dark:text-slate-400">· {TYPE_LABEL[f.type]} · {fmtDateTime(f.createdAt)}</span>
                </p>
                {f.comment && <p className="mt-1 whitespace-pre-wrap text-slate-700 dark:text-slate-300">{f.comment}</p>}
              </div>
            ))}
          </section>
        )}

        <p className="pb-6 text-center text-xs text-slate-500 dark:text-slate-400">This link expires on {fmtDateTime(data.expiresAt)}.</p>
      </div>
    </div>
  );
}