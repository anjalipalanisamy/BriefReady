import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, Trash2, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext.jsx';

const ICONS = {
  success: { Icon: CheckCircle2, cls: 'text-emerald-500' },
  error: { Icon: AlertCircle, cls: 'text-rose-500' },
  info: { Icon: Info, cls: 'text-brand-500' },
};

function timeAgo(iso) {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export default function NotificationBell() {
  const { items, unreadCount, markRead, markAllRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  return (
    <div ref={ref} className="sm:relative">
      <span className="tooltip-host">
        <button
          type="button"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition duration-200
            hover:-translate-y-0.5 hover:bg-brand-50 hover:text-brand-600 active:scale-90
            dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300
            ${open ? 'bg-brand-50 text-brand-600 dark:bg-slate-800' : ''}`}
        >
          <Bell size={19} className={unreadCount ? 'origin-top animate-pulse' : ''} />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        <span className="tooltip" role="tooltip">Notifications</span>
      </span>

      {open && (
        <div className="glass-strong fixed inset-x-4 top-full z-50 mt-2 animate-pop rounded-2xl text-sm sm:absolute sm:inset-x-auto sm:right-0 sm:w-96" role="dialog" aria-label="Notifications">
          <div className="flex items-center justify-between border-b border-slate-200/60 px-4 py-3 dark:border-slate-700/60">
            <p className="font-bold text-slate-900 dark:text-white">Notifications</p>
            <div className="flex gap-1">
              <button type="button" onClick={markAllRead} disabled={!unreadCount}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50 disabled:opacity-40 dark:text-brand-300 dark:hover:bg-slate-800">
                <CheckCheck size={14} />Mark all as read
              </button>
              <button type="button" onClick={clearAll} disabled={!items.length} title="Clear all"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-slate-800">
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                No notifications yet. Updates about your analyses and saved briefs will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
                {items.map((n) => {
                  const { Icon, cls } = ICONS[n.type] || ICONS.info;
                  return (
                    <li key={n.id}>
                      <button type="button" onClick={() => markRead(n.id)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-brand-50/60 dark:hover:bg-slate-800/60 ${n.read ? 'opacity-70' : ''}`}>
                        <Icon size={18} className={`mt-0.5 shrink-0 ${cls}`} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</span>
                            {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
                          </span>
                          {n.message && <span className="mt-0.5 block text-slate-600 dark:text-slate-400">{n.message}</span>}
                          <span className="mt-1 block text-xs text-slate-400">{timeAgo(n.time)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}