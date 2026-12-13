import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, ClipboardList, MessageSquareText, FileText, ListChecks } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext.jsx';
import AnalysisView from '../components/AnalysisView.jsx';
import QuestionsPanel from '../components/QuestionsPanel.jsx';
import BriefEditor from '../components/BriefEditor.jsx';
import Checklist from '../components/Checklist.jsx';

export default function Results() {
  const ctx = useAnalysis();
  const [tab, setTab] = useState('analysis');
  const { request, analysis, questions, brief, originalBrief, checklist } = ctx;
  if (!analysis || !brief) return <Navigate to="/analyse" replace />;

  const items = checklist || [];
  const tabs = [
    ['analysis', 'Analysis', ClipboardList, (analysis.confirmedRequirements?.length || 0) + (analysis.unclearRequirements?.length || 0) + (analysis.missingRequirements?.length || 0)],
    ['questions', 'Questions', MessageSquareText, (questions || []).length],
    ['brief', 'Project Brief', FileText, null],
    ['checklist', 'Checklist', ListChecks, items.length],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="animate-fade-up mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">Results</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            AI <span className="text-gradient">Analysis Results</span>
          </h1>
        </div>
        <Link to="/analyse" className="btn-secondary"><ArrowLeft size={16} />Edit request / Re-analyse</Link>
      </div>

      <div className="glass animate-fade-up mb-6 flex gap-3 rounded-2xl p-4 text-sm text-amber-800 [animation-delay:60ms] dark:text-amber-200">
        <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-500" />
        <p>AI-generated results are suggestions and may contain mistakes. Please review everything, and confirm unclear or missing items with the client.</p>
      </div>

      <div className="glass-strong sticky top-[68px] z-30 mb-6 flex gap-1 overflow-x-auto rounded-2xl p-1.5" role="tablist">
        {tabs.map(([k, label, Icon, count]) => {
          const active = tab === k;
          return (
            <button key={k} type="button" role="tab" aria-selected={active} onClick={() => setTab(k)}
              className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 active:scale-95 ${active
                ? 'bg-gradient-to-r from-brand-600 to-accent-500 text-white shadow-lg shadow-brand-600/30'
                : 'text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-800/60'}`}>
              <Icon size={16} />
              {label}
              {count !== null && (
                <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${active ? 'bg-white/25 text-white' : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div key={tab} className="animate-fade-in">
        {tab === 'analysis' && <AnalysisView request={request} analysis={analysis} />}
        {tab === 'questions' && <QuestionsPanel questions={questions || []} />}
        {tab === 'brief' && (
          <BriefEditor brief={brief} original={originalBrief} questions={questions || []} checklist={items}
            pending={analysis.pendingDecisions || []} onChange={(b) => ctx.update({ brief: b })} />
        )}
        {tab === 'checklist' && (
          <Checklist items={items} pending={analysis.pendingDecisions || []} onChange={(c) => ctx.update({ checklist: c })} />
        )}
      </div>
    </div>
  );
}