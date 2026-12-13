import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, HelpCircle, AlertCircle, ClipboardList, Search, ListChecks,
  MessageSquareText, FileText, Sparkles, Eye, FilePen, Clock, RefreshCw, Shuffle, ShieldCheck,
} from 'lucide-react';
import TiltCard from '../components/TiltCard.jsx';

const steps = [
  ['Enter Project Request', 'Paste the client message exactly as received.', ClipboardList],
  ['AI Analyses Requirements', 'Gemini reads it and extracts what is stated.', Sparkles],
  ['Identify Missing Information', 'Gaps and vague wording are flagged.', Search],
  ['Generate Clarification Questions', 'Prioritised questions for your client.', MessageSquareText],
  ['Create Project Brief', 'An editable brief and deliverables checklist.', FileText],
];

const features = [
  ['Smart Requirement Extraction', 'Pulls out features, pages, deliverables and deadlines that are actually stated in the request.', Search, 'from-brand-500 to-fuchsia-500'],
  ['AI-Based Requirement Classification', 'Every item is labelled Confirmed, Unclear or Missing, with its evidence.', ListChecks, 'from-emerald-500 to-accent-500'],
  ['Ambiguity Detection', 'Spots vague wording such as "modern" or "fast" when it lacks real detail.', Eye, 'from-amber-500 to-rose-500'],
  ['Clarification Question Generation', 'Prioritised Critical, Important and Optional questions you can copy.', MessageSquareText, 'from-accent-500 to-brand-500'],
  ['Editable Project Brief', 'Edit, correct, save, copy, print or export the brief as a PDF.', FilePen, 'from-fuchsia-500 to-brand-500'],
  ['Deliverables Checklist', 'Confirmed deliverables to track, with pending decisions kept separate.', ClipboardList, 'from-brand-500 to-accent-500'],
];

const problems = [
  ['Misunderstandings', 'Both sides assume different things.', MessageSquareText],
  ['Project delays', 'Waiting for answers that should have been asked first.', Clock],
  ['Scope changes', 'New demands appear after work has started.', Shuffle],
  ['Unnecessary rework', 'Built the wrong thing, so it has to be rebuilt.', RefreshCw],
];

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { setShown(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-out ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}>
      {children}
    </div>
  );
}

const TONES = {
  CONFIRMED: { label: 'Confirmed', cls: 'bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:text-emerald-300', Icon: CheckCircle2 },
  UNCLEAR: { label: 'Unclear', cls: 'bg-amber-500/15 text-amber-600 ring-amber-500/30 dark:text-amber-300', Icon: HelpCircle },
  MISSING: { label: 'Missing', cls: 'bg-rose-500/15 text-rose-600 ring-rose-500/30 dark:text-rose-300', Icon: AlertCircle },
};

function Chip({ tone, className = '', style }) {
  const t = TONES[tone];
  return (
    <span style={style} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-lg ring-1 backdrop-blur ${t.cls} ${className}`}>
      <t.Icon size={13} />{t.label}
    </span>
  );
}

function Bar({ w = 'w-full', className = '' }) {
  return <div className={`h-2 rounded-full bg-slate-400/25 dark:bg-slate-500/30 ${w} ${className}`} />;
}

function HeroVisual() {
  return (
    <div className="perspective relative mx-auto h-[400px] w-full max-w-[460px] select-none" aria-hidden="true">
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-brand-500/40 via-fuchsia-500/30 to-accent-500/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 animate-orbit rounded-full border border-dashed border-brand-400/50" />
      <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 animate-orbit rounded-full border border-accent-400/30 [animation-direction:reverse]" />

      <div className="absolute inset-0 animate-float">
        <div className="preserve-3d absolute inset-0" style={{ transform: 'rotateX(12deg) rotateY(-18deg)' }}>
          <div className="glass absolute left-2 top-6 w-60 rounded-2xl p-4" style={{ transform: 'translateZ(0px)' }}>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Client request</p>
            <div className="space-y-2"><Bar /><Bar w="w-5/6" /><Bar w="w-full" /><Bar w="w-2/3" /></div>
          </div>

          <div className="glass-strong absolute right-0 top-28 w-64 rounded-2xl p-4 shadow-glow" style={{ transform: 'translateZ(70px)' }}>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-300">AI analysis</p>
            <div className="space-y-3">
              {['CONFIRMED', 'UNCLEAR', 'MISSING'].map((k, i) => (
                <div key={k} className="flex items-center justify-between gap-3">
                  <Bar w={['w-20', 'w-24', 'w-16'][i]} />
                  <Chip tone={k} className="shadow-none" />
                </div>
              ))}
            </div>
          </div>

          <div className="glass absolute bottom-6 left-8 w-52 rounded-2xl p-4" style={{ transform: 'translateZ(120px)' }}>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <FileText size={13} /> Project brief
            </p>
            <div className="space-y-2"><Bar /><Bar w="w-3/4" /></div>
          </div>

          <Chip tone="CONFIRMED" className="absolute -right-2 top-4 animate-float" style={{ transform: 'translateZ(150px)' }} />
          <Chip tone="MISSING" className="absolute bottom-24 right-4 animate-float [animation-delay:-2s]" style={{ transform: 'translateZ(150px)' }} />
          <Chip tone="UNCLEAR" className="absolute left-0 top-36 animate-float [animation-delay:-4s]" style={{ transform: 'translateZ(150px)' }} />
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <div className="overflow-x-clip">
      {/* HERO */}
      <section id="home" className="relative">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-14 lg:grid-cols-2 lg:pb-24 lg:pt-20">
          <div>
            <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur dark:border-brand-500/30 dark:bg-slate-900/60 dark:text-brand-200">
              <Sparkles size={14} /> Clarify First. Agree on Scope. Build with Confidence.
            </p>
            <h1 className="animate-fade-up mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 [animation-delay:100ms] sm:text-5xl lg:text-6xl dark:text-white">
              Turn Unclear Project Requests into <span className="text-gradient">Clear Project Briefs.</span>
            </h1>
            <p className="animate-fade-up mt-5 max-w-xl text-lg text-slate-600 [animation-delay:200ms] dark:text-slate-300">
              Paste a client message and BriefReady separates what is confirmed from what is unclear or missing. Then it prepares clarification questions, an editable brief and a deliverables checklist.
            </p>
            <div className="animate-fade-up mt-8 flex flex-wrap gap-3 [animation-delay:300ms]">
              <Link to="/analyse" className="btn-primary animate-pulse-glow px-7 py-3.5 text-base">
                Analyse Requirements <ArrowRight size={18} />
              </Link>
              <Link to="/#how" className="btn-secondary px-7 py-3.5 text-base">See How It Works</Link>
            </div>
            <ul className="animate-fade-up mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500 [animation-delay:400ms] dark:text-slate-400">
              {['Evidence-linked results', 'Three-state classification', 'Fully editable brief'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-emerald-500" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="animate-fade-in [animation-delay:300ms]"><HeroVisual /></div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <h2 className="section-title text-center">Vague requests cost real time</h2>
          <p className="section-sub text-center">A request like "Build a modern e-commerce website quickly" leaves out almost everything that matters.</p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {problems.map(([t, d, Icon], i) => (
            <Reveal key={t} delay={i * 90} className="h-full">
              <div className="card h-full p-5 transition hover:-translate-y-1 hover:shadow-lg">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300"><Icon size={20} /></span>
                <p className="font-semibold text-slate-900 dark:text-white">{t}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SOLUTION */}
      <section id="about" className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="section-title text-center">Know exactly what is confirmed</h2>
            <p className="section-sub text-center">BriefReady works only from the wording of the request. It never invents requirements, and anything uncertain is flagged for you to confirm.</p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ['CONFIRMED', 'Clearly stated, shown with the original supporting phrase.'],
              ['UNCLEAR', 'Mentioned, but without enough detail or limits to build from.'],
              ['MISSING', 'Important information that was not provided: To be confirmed.'],
            ].map(([k, d], i) => (
              <Reveal key={k} delay={i * 100} className="h-full">
                <TiltCard className="card h-full p-6">
                  <Chip tone={k} className="shadow-none" />
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{d}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          <Reveal delay={150}>
            <div className="glass mx-auto mt-10 max-w-3xl rounded-2xl p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Example</p>
              <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">"Build a modern e-commerce website quickly."</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
                <div className="space-y-2"><Chip tone="CONFIRMED" className="shadow-none" /><p className="text-slate-600 dark:text-slate-300">An e-commerce website</p></div>
                <div className="space-y-2"><Chip tone="UNCLEAR" className="shadow-none" /><p className="text-slate-600 dark:text-slate-300">What "modern" and "quickly" mean</p></div>
                <div className="space-y-2"><Chip tone="MISSING" className="shadow-none" /><p className="text-slate-600 dark:text-slate-300">Pages, payment options, content provider, deadline</p></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <h2 className="section-title text-center">How It Works</h2>
          <p className="section-sub text-center">From a messy message to a clear brief in five steps.</p>
        </Reveal>
        <div className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent lg:block" aria-hidden="true" />
          {steps.map(([t, d, Icon], i) => (
            <Reveal key={t} delay={i * 110} className="h-full">
              <div className="card relative h-full p-5 text-center transition hover:-translate-y-1 hover:shadow-lg">
                <span className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-glow">
                  <Icon size={24} />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-brand-700 shadow dark:bg-slate-900 dark:text-brand-200">{i + 1}</span>
                </span>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{t}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="section-title text-center">Everything you need before you build</h2>
            <p className="section-sub text-center">Hover over a card to see it respond.</p>
          </Reveal>
          <div className="perspective mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d, Icon, grad], i) => (
              <Reveal key={t} delay={(i % 3) * 100} className="h-full">
                <TiltCard className="card h-full p-6">
                  <span className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${grad} text-white shadow-lg`}><Icon size={22} /></span>
                  <p className="font-semibold text-slate-900 dark:text-white">{t}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-fuchsia-500 to-accent-500 bg-[length:200%_200%] p-10 text-center text-white shadow-glow-lg animate-gradient sm:p-14">
            <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" aria-hidden="true" />
            <div className="absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <h2 className="relative text-2xl font-extrabold sm:text-4xl">Ready to understand what your client really wants?</h2>
            <p className="relative mt-3 text-white/85">Analyse a project request and get clear questions to ask before you start.</p>
            <Link to="/analyse" className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:scale-95">
              Analyse Requirements <ArrowRight size={16} />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
