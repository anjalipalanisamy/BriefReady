import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { deleteBrief, getErrorMessage, listBriefs } from '../services/api.js';
import { ErrorBox, Spinner, fmtDateTime } from '../components/workspace/ui.jsx';

export default function MyBriefs() {
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      setBriefs(await listBriefs());
    } catch (e) {
      setError(getErrorMessage(e));
      setBriefs([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (b) => {
    if (!window.confirm(`Delete "${b.title}"? Its estimate, versions, share links and feedback will be deleted too.`)) return;
    setBusyId(b.id);
    try {
      await deleteBrief(b.id);
      setBriefs((list) => list.filter((x) => x.id !== b.id));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      <div className="animate-fade-up mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">Workspace</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            My <span className="text-gradient">Briefs</span>
          </h1>
        </div>
        <Link to="/analyse" className="btn-primary"><Plus size={16} />New brief</Link>
      </div>

      {error && <div className="mb-4"><ErrorBox message={error} onRetry={load} /></div>}
      {briefs === null && <Spinner label="Loading your briefs... the server may take a moment to wake up." />}

      {briefs && briefs.length === 0 && !error && (
        <div className="card p-8 text-center">
          <FileText size={32} className="mx-auto mb-3 text-brand-500" />
          <p className="font-semibold text-slate-900 dark:text-white">No saved briefs yet</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Analyse a client request, then press Save Brief in the Project Brief tab. It will appear here.
          </p>
        </div>
      )}

      {briefs && briefs.length > 0 && (
        <ul className="space-y-3">
          {briefs.map((b) => (
            <li key={b.id} className="card animate-fade-up flex flex-wrap items-center justify-between gap-3 p-4">
              <Link to={`/briefs/${b.id}`} className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-300">{b.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Updated {fmtDateTime(b.updatedAt)}</p>
              </Link>
              <div className="flex items-center gap-2">
                <Link to={`/briefs/${b.id}`} className="btn-secondary">Open workspace</Link>
                <button type="button" className="btn-ghost text-rose-600 dark:text-rose-400" onClick={() => remove(b)}
                  disabled={busyId === b.id} aria-label={`Delete ${b.title}`}>
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}