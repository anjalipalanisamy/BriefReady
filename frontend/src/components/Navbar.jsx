import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, HelpCircle, Settings, Monitor } from 'lucide-react';
import Logo from './Logo.jsx';
import NotificationBell from './NotificationBell.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import UserMenu from './UserMenu.jsx';

const links = [
  { to: '/#home', label: 'Home' },
  { to: '/#how', label: 'How It Works' },
  { to: '/#features', label: 'Features' },
  { to: '/#about', label: 'About' },
];

const steps = [
  'Click Get Started and paste a client message.',
  'Press Analyse Request and wait for the AI.',
  'Review Confirmed, Unclear and Missing items.',
  'Copy the questions and send them to your client.',
  'Edit the brief, tick the checklist, then export a PDF.',
];

const faqs = [
  ['What do the labels mean?', 'Confirmed means clearly stated in the request. Unclear means mentioned but vague. Missing means not mentioned at all.'],
  ['Is my request stored?', 'No. It is sent to Google Gemini for analysis. Only a brief that you click Save on is stored.'],
  ['Is the AI always right?', 'No. Results are suggestions. Review them and confirm unclear or missing items with your client.'],
  ['Why is a phrase not highlighted?', 'Only phrases that match the original text word for word are highlighted.'],
];

function IconButton({ label, onClick, active, children }) {
  return (
    <span className="tooltip-host">
      <button
        type="button"
        aria-label={label}
        aria-expanded={active}
        onClick={onClick}
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition duration-200
          hover:-translate-y-0.5 hover:bg-brand-50 hover:text-brand-600 active:scale-90
          dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300
          ${active ? 'bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-300' : ''}`}
      >
        {children}
      </button>
      <span className="tooltip" role="tooltip">{label}</span>
    </span>
  );
}

const panel =
  'glass-strong fixed inset-x-4 top-full z-50 mt-2 animate-pop rounded-2xl p-4 text-sm sm:absolute sm:inset-x-auto sm:right-0 sm:w-80';

export default function Navbar() {
  const { theme, setTheme, resolvedTheme, toggleTheme } = useTheme();
  const { user, ready } = useAuth();
  const [menu, setMenu] = useState(null); // 'help' | 'settings' | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapRef = useRef(null);
  const { pathname, hash } = useLocation();
  const dark = resolvedTheme === 'dark';

  useEffect(() => { setMenu(null); setMobileOpen(false); }, [pathname, hash]);

  useEffect(() => {
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setMenu(null); };
    const onKey = (e) => { if (e.key === 'Escape') { setMenu(null); setMobileOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  const toggleMenu = (name) => setMenu((m) => (m === name ? null : name));

  return (
    <header ref={wrapRef} className="glass-strong sticky top-0 z-50 border-x-0 border-t-0">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
        <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} to={l.to}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300">
              {l.label}
            </Link>
          ))}
          {user && (
            <Link to="/briefs"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300">
              My Briefs
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <IconButton label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            <Sun size={19} className={`absolute transition-all duration-300 ${dark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
            <Moon size={19} className={`absolute transition-all duration-300 ${dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} />
          </IconButton>

          <NotificationBell />

          <div className="sm:relative">
            <IconButton label="Help and support" active={menu === 'help'} onClick={() => toggleMenu('help')}>
              <HelpCircle size={19} />
            </IconButton>
            {menu === 'help' && (
              <div className={`${panel} max-h-[75vh] overflow-y-auto`} role="dialog" aria-label="Help and support">
                <p className="mb-2 font-bold text-slate-900 dark:text-white">How to use BriefReady</p>
                <ol className="mb-4 list-decimal space-y-1 pl-5 text-slate-600 dark:text-slate-300">
                  {steps.map((s) => <li key={s}>{s}</li>)}
                </ol>
                <p className="mb-2 font-bold text-slate-900 dark:text-white">FAQs</p>
                <div className="space-y-2">
                  {faqs.map(([q, a]) => (
                    <details key={q} className="group rounded-xl border border-slate-200/70 px-3 py-2 dark:border-slate-700/70">
                      <summary className="cursor-pointer list-none font-medium text-slate-800 marker:hidden dark:text-slate-100">{q}</summary>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">{a}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden min-[420px]:block sm:relative">
            <IconButton label="Settings" active={menu === 'settings'} onClick={() => toggleMenu('settings')}>
              <Settings size={19} className={`transition-transform duration-500 ${menu === 'settings' ? 'rotate-90' : ''}`} />
            </IconButton>
            {menu === 'settings' && (
              <div className={panel} role="dialog" aria-label="Settings">
                <p className="mb-2 font-bold text-slate-900 dark:text-white">Appearance</p>
                <div className="grid grid-cols-3 gap-2">
                  {[['light', 'Light', Sun], ['dark', 'Dark', Moon], ['system', 'System', Monitor]].map(([k, l, Icon]) => (
                    <button key={k} type="button" onClick={() => setTheme(k)}
                      className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-semibold transition active:scale-95
                        ${theme === k
                          ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
                          : 'border-slate-200 text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:text-slate-300'}`}>
                      <Icon size={18} />{l}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Your choice is remembered on this device.</p>
              </div>
            )}
          </div>

          <Link to="/analyse" className="btn-primary ml-1 hidden sm:inline-flex">Get Started</Link>
          {user ? (
            <UserMenu />
          ) : ready ? (
            <>
              <Link to="/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-600 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300">
                Log in
              </Link>
              <Link to="/signup"
                className="hidden rounded-lg border border-brand-500 px-3 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-50 sm:inline-flex dark:text-brand-300 dark:hover:bg-slate-800">
                Sign up
              </Link>
            </>
          ) : null}
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition active:scale-90 lg:hidden dark:text-slate-200"
            aria-label="Toggle menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen((o) => !o)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="animate-fade-in space-y-1 border-t border-slate-200/60 px-4 py-3 lg:hidden dark:border-slate-700/60" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.label} to={l.to}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800">
              {l.label}
            </Link>
          ))}
            {user && (
            <Link to="/briefs"
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800">
              My Briefs
            </Link>
          )}
          <Link to="/analyse" className="btn-primary mt-2 w-full">Get Started</Link>
          {!user && ready && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link to="/login" className="rounded-xl border border-slate-300 px-3 py-2.5 text-center text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200">Log in</Link>
              <Link to="/signup" className="rounded-xl border border-brand-500 px-3 py-2.5 text-center text-sm font-semibold text-brand-600 dark:text-brand-300">Sign up</Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}