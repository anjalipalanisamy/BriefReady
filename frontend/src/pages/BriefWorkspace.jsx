import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calculator, History, Share2, ShieldAlert } from 'lucide-react';
import { getErrorMessage, getSavedBrief } from '../services/api.js';
import { ErrorBox, Spinner, fmtDateTime } from '../components/workspace/ui.jsx';
import EstimateTab from '../components/workspace/EstimateTab.jsx';
import RisksTab from '../components/workspace/RisksTab.jsx';
import VersionsTab from '../components/workspace/VersionsTab.jsx';
import ShareTab from '../components/workspace/ShareTab.jsx';

const TABS = [
  ['estimate', 'Estimate', Calculator],
  ['risks', 'Risks', ShieldAlert],
  ['versions', 'Versions', History],
  ['share', 'Share & Approval', Share2],
];

export default function BriefWorkspace() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab = TABS.some(([k]) => k === requested) ? requested : 'estimate';
  const [brief, setBrief] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setBrief(await getSavedBrief(id));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }, [id]);

  useEffect(() => {
    setBrief(null);
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="animate-fade-up mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">Brief workspace</p>
          <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {brief ? brief.title : 'Loading...'}
          </h1>
          {brief && <p className="text-xs text-slate-500 dark:text-slate-400">Last updated {fmtDateTime(brief.updatedAt)}</p>}
        </div>
        <Link to="/briefs" className="btn-secondary"><ArrowLeft size={16} />My briefs</Link>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}
      {!brief && !error && <Spinner label="Opening brief... the server may take a moment to wake up." />}

      {brief && (
        <>
          <div className="glass-strong sticky top-[68px] z-30 mb-6 flex gap-1 overflow-x-auto rounded-2xl p-1.5" role="tablist">
            {TABS.map(([k, label, Icon]) => {
              const active = tab === k;
              return (
                <button key={k} type="button" role="tab" aria-selected={active}
                  onClick={() => setParams({ tab: k }, { replace: true })}
                  className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 active:scale-95 ${active
                    ? 'bg-gradient-to-r from-brand-600 to-accent-500 text-white shadow-lg shadow-brand-600/30'
                    : 'text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-800/60'}`}>
                  <Icon size={16} />{label}
                </button>
              );
            })}
          </div>

          <div key={`${id}-${tab}`} className="animate-fade-in">
            {tab === 'estimate' && <EstimateTab briefId={brief.id} />}
            {tab === 'risks' && <RisksTab briefId={brief.id} />}
            {tab === 'versions' && <VersionsTab briefId={brief.id} brief={brief} onBriefChanged={load} />}
            {tab === 'share' && <ShareTab briefId={brief.id} />}
          </div>
        </>
      )}
    </div>
  );
}