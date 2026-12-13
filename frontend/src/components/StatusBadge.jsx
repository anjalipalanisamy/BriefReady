import { CheckCircle2, HelpCircle, AlertCircle } from 'lucide-react';

export const STATUS = {
  CONFIRMED: {
    label: 'Confirmed',
    cls: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300',
    mark: 'bg-emerald-300/60 text-emerald-950 dark:bg-emerald-400/30 dark:text-emerald-100',
    bar: 'bg-gradient-to-b from-emerald-400 to-emerald-600',
    tile: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  UNCLEAR: {
    label: 'Unclear',
    cls: 'bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-300',
    mark: 'bg-amber-300/60 text-amber-950 dark:bg-amber-400/30 dark:text-amber-100',
    bar: 'bg-gradient-to-b from-amber-400 to-amber-600',
    tile: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
    Icon: HelpCircle,
  },
  MISSING: {
    label: 'Missing',
    cls: 'bg-rose-500/10 text-rose-700 ring-rose-500/30 dark:text-rose-300',
    mark: 'bg-rose-300/60 text-rose-950 dark:bg-rose-400/30 dark:text-rose-100',
    bar: 'bg-gradient-to-b from-rose-400 to-rose-600',
    tile: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
    Icon: AlertCircle,
  },
};

export default function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.UNCLEAR;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${s.cls}`}>
      <s.Icon size={13} /> {s.label}
    </span>
  );
}