import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyText } from '../utils/clipboard.js';

export default function CopyButton({ text, label = 'Copy', small = false, className = '' }) {
  const [state, setState] = useState('idle');
  const click = async (e) => {
    e.stopPropagation();
    const ok = await copyText(text);
    setState(ok ? 'done' : 'fail');
    setTimeout(() => setState('idle'), 1800);
  };
  const base = small
    ? 'inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-brand-50 hover:text-brand-600 active:scale-95 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-brand-300'
    : 'btn-secondary';
  return (
    <button type="button" onClick={click} className={`${base} ${state === 'done' ? '!text-emerald-600 dark:!text-emerald-300' : ''} ${className}`}>
      {state === 'done' ? <Check size={14} /> : <Copy size={14} />}
      {state === 'done' ? 'Copied' : state === 'fail' ? 'Copy failed' : label}
    </button>
  );
}