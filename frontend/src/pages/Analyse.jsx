import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Eraser, Sparkles, AlertCircle, RefreshCw, Lightbulb, ShieldCheck, CornerDownLeft } from 'lucide-react';
import { analyzeRequest, fetchQuestions, generateBrief, getErrorMessage } from '../services/api.js';
import { useAnalysis } from '../context/AnalysisContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { buildChecklist } from '../utils/format.js';

const MAX = 5000;

const EXAMPLES = [
  ['Complete request', 'Develop an e-commerce website with customer registration, login, product listings, cart, online payment, and admin dashboard. Deliver it by 30 January.'],
  ['Vague request', 'Build a modern website quickly.'],
  ['Incomplete request', 'Create a student management system with login.'],
  ['Conflicting request', 'Build a website with no login, but allow only registered users to access the dashboard.'],
  ['Very short request', 'Create an app.'],
];

const TIPS = [
  'Paste the client message exactly as received.',
  'Include deadlines, budgets and named features if they were mentioned.',
  'One project request at a time works best.',
  'You do not need to fix wording. Gaps are what BriefReady looks for.',
];

export default function Analyse() {
  const nav = useNavigate();
  const ctx = useAnalysis();
  const { notify } = useNotifications();
  const [text, setText] = useState(ctx.draft || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const pct = Math.min(100, (text.length / MAX) * 100);
  const over = text.length > MAX;
  const near = text.length > MAX * 0.9;

  const run = async () => {
    if (loading) return;
    const value = text.trim();
    if (!value) return setError('Please enter a project description before analysing.');
    if (!/[a-z0-9]/i.test(value)) return setError('Please enter a meaningful project description.');
    if (text.length > MAX) return setError(`The project description is too long. Please keep it under ${MAX} characters.`);
    setError(null);
    setLoading(true);
    try {
      const analysis = await analyzeRequest(value);
      if (!analysis || !Array.isArray(analysis.confirmedRequirements)) throw new Error('empty');
      const [questions, brief] = await Promise.all([fetchQuestions(analysis), generateBrief(analysis)]);
      ctx.update({ draft: text, request: value, analysis, questions, brief, originalBrief: brief, checklist: buildChecklist(analysis) });
      notify({
        type: 'success',
        title: 'Analysis completed',
        message: `${analysis.projectTitle}: ${analysis.confirmedRequirements.length} confirmed, ${analysis.unclearRequirements.length} unclear, ${analysis.missingRequirements.length} missing.`,
      });
      nav('/results');
    } catch (e) {
      const msg = e.message === 'empty' ? 'The analysis came back empty. Please try again.' : getErrorMessage(e);
      setError(msg);
      notify({ type: 'error', title: 'Analysis failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="animate-fade-up mb-8 max-w-2xl">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur dark:border-brand-500/30 dark:bg-slate-900/60 dark:text-brand-200">
          <Sparkles size={14} /> AI requirement analysis
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Analyse Your <span className="text-gradient">Project Request</span>
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Paste one client message or project description. Nothing is analysed until you click the button.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="animate-fade-up lg:col-span-2 [animation-delay:100ms]">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Try an example</span>
            {EXAMPLES.map(([label, value]) => (
              <button key={label} type="button" disabled={loading} onClick={() => { setText(value); setError(null); }}
                className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-600 active:scale-95 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:text-brand-300">
                {label}
              </button>
            ))}
          </div>

          <div className="glass-strong group rounded-3xl p-3 transition focus-within:shadow-glow focus-within:ring-2 focus-within:ring-brand-400/60 sm:p-4">
            <textarea
              className="min-h-[300px] w-full resize-y rounded-2xl border-0 bg-transparent p-3 text-base leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-slate-100 dark:placeholder:text-slate-500"
              placeholder="Paste your client's project description here. For example: Build a modern e-commerce website with user login and payment functionality..."
              value={text}
              maxLength={MAX + 500}
              disabled={loading}
              onKeyDown={onKeyDown}
              onChange={(e) => { setText(e.target.value); if (error) setError(null); }}
              aria-label="Project request"
            />

            <div className="px-3 pb-1">
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/60">
                <div className={`h-full rounded-full transition-all duration-300 ${over ? 'bg-rose-500' : near ? 'bg-amber-500' : 'bg-gradient-to-r from-brand-500 to-accent-500'}`} style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-2 pt-3">
              <span className={`text-xs font-medium ${over ? 'text-rose-600' : 'text-slate-500 dark:text-slate-400'}`}>
                {text.length.toLocaleString()} / {MAX.toLocaleString()} characters
              </span>
              <div className="flex items-center gap-2">
                <button className="btn-secondary" onClick={() => { setText(''); setError(null); }} disabled={loading || !text}>
                  <Eraser size={16} />Clear
                </button>
                <button className="btn-primary relative overflow-hidden px-6" onClick={run} disabled={loading}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  {loading ? 'Analysing...' : 'Analyse Request'}
                  {loading && <span className="absolute inset-x-0 bottom-0 h-0.5 animate-shimmer bg-gradient-to-r from-transparent via-white to-transparent bg-[length:200%_100%]" />}
                </button>
              </div>
            </div>
          </div>

          <p className="mt-2 hidden items-center gap-1 text-xs text-slate-400 sm:flex">
            <CornerDownLeft size={12} /> Press Ctrl + Enter to analyse
          </p>

          {loading && (
            <div className="glass animate-fade-in mt-5 flex items-center gap-3 rounded-2xl p-4 text-sm text-brand-700 dark:text-brand-200" role="status">
              <Loader2 size={18} className="animate-spin" />
              Analysing your project request. Please wait...
            </div>
          )}

          {error && (
            <div className="animate-pop mt-5 flex items-start justify-between gap-3 rounded-2xl border border-rose-300/60 bg-rose-50/80 p-4 text-sm text-rose-800 backdrop-blur dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200" role="alert">
              <span className="flex gap-2"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</span>
              {text.trim() && !loading && (
                <button className="inline-flex shrink-0 items-center gap-1 font-semibold underline underline-offset-2" onClick={run}>
                  <RefreshCw size={14} />Retry
                </button>
              )}
            </div>
          )}
        </div>

        <aside className="animate-fade-up space-y-4 [animation-delay:200ms]">
          <div className="card p-5">
            <p className="mb-3 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Lightbulb size={18} className="text-amber-500" /> For best results
            </p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {TIPS.map((t) => (
                <li key={t} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="card p-5 text-sm text-slate-600 dark:text-slate-300">
            <p className="mb-2 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <ShieldCheck size={18} className="text-emerald-500" /> Your data
            </p>
            Your text is sent to Google Gemini for analysis and is not stored by BriefReady. AI-generated results are suggestions and must be reviewed by a person.
          </div>
        </aside>
      </div>
    </div>
  );
}