import { STATUS } from './StatusBadge.jsx';

export default function HighlightedRequest({ text, phrases }) {
  const lower = text.toLowerCase();
  const ranges = [];
  phrases.forEach(({ phrase, status }) => {
    if (!phrase) return;
    const i = lower.indexOf(phrase.toLowerCase());
    if (i >= 0) ranges.push({ start: i, end: i + phrase.length, status });
  });
  ranges.sort((a, b) => a.start - b.start);
  const parts = [];
  let pos = 0;
  ranges.forEach((r) => {
    if (r.start < pos) return;
    if (r.start > pos) parts.push(<span key={`t${pos}`}>{text.slice(pos, r.start)}</span>);
    parts.push(
      <mark key={`m${r.start}`} className={`rounded px-1 py-0.5 font-medium ${STATUS[r.status].mark}`}>{text.slice(r.start, r.end)}</mark>
    );
    pos = r.end;
  });
  if (pos < text.length) parts.push(<span key="end">{text.slice(pos)}</span>);
  return <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-300">{parts}</p>;
}