import { jsPDF } from 'jspdf';
import { TBC } from './format.js';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function exportPdf({ brief, questions = [], checklist = [], pending = [] }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  const maxW = W - M * 2;
  let y = 0;

  const header = () => {
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, W, 54, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('BriefReady', M, 35);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Clarify First. Agree on Scope. Build with Confidence.', W - M, 35, { align: 'right' });
    y = 90;
  };
  const ensure = (h) => { if (y + h > H - 50) { doc.addPage(); header(); } };
  const heading = (t) => {
    ensure(40);
    y += 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(67, 56, 202);
    doc.text(t, M, y); y += 6;
    doc.setDrawColor(199, 210, 254); doc.line(M, y, W - M, y); y += 16;
  };
  const para = (t) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(30, 41, 59);
    String(t || TBC).split('\n').forEach((line) => {
      doc.splitTextToSize(line || ' ', maxW).forEach((l) => { ensure(15); doc.text(l, M, y); y += 15; });
    });
    y += 4;
  };

  try {
    header();
    doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(15, 23, 42);
    doc.splitTextToSize(brief.title || 'Untitled Project', maxW).forEach((l) => { doc.text(l, M, y); y += 26; });
    heading('Project Overview');
    para(brief.overview);
    (brief.sections || []).forEach((s) => { heading(s.heading); para(s.content?.trim() || TBC); });
    if (questions.length) {
      heading('Clarification Questions');
      ['CRITICAL', 'IMPORTANT', 'OPTIONAL'].forEach((p) => {
        const qs = questions.filter((q) => q.priority === p);
        if (!qs.length) return;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); ensure(18);
        doc.setTextColor(79, 70, 229); doc.text(p[0] + p.slice(1).toLowerCase(), M, y); y += 15;
        para(qs.map((q, i) => `${i + 1}. ${q.question}`).join('\n'));
      });
    }
    if (checklist.length) {
      heading('Deliverables Checklist');
      para(checklist.map((i) => `[${i.done ? 'x' : ' '}] ${i.title}`).join('\n'));
    }
    if (pending.length) {
      heading('Pending Decisions');
      para(pending.map((p) => `- ${p}`).join('\n'));
    }
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(100, 116, 139);
      doc.text('AI-generated content is a suggestion and requires human review.', M, H - 24);
      doc.text(`Page ${i} of ${pages}`, W - M, H - 24, { align: 'right' });
    }
    const name = (brief.title || 'project-brief').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    doc.save(`${name}-brief.pdf`);
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

export function printBrief({ brief, questions = [], checklist = [], pending = [] }) {
  const w = window.open('', '_blank');
  if (!w) return false;
  const sec = (h, c) => `<h2>${esc(h)}</h2><div class="c">${esc(c || TBC)}</div>`;
  const qs = ['CRITICAL', 'IMPORTANT', 'OPTIONAL']
    .map((p) => {
      const l = questions.filter((q) => q.priority === p);
      return l.length ? `<h3>${p[0]}${p.slice(1).toLowerCase()}</h3><ol>${l.map((q) => `<li>${esc(q.question)}</li>`).join('')}</ol>` : '';
    }).join('');
  w.document.write(`<!doctype html><html><head><title>${esc(brief.title)} - BriefReady</title><style>
    body{font-family:Arial,sans-serif;color:#1e293b;margin:0;padding:0 40px 40px}
    .top{background:#4f46e5;color:#fff;padding:16px 40px;margin:0 -40px 24px;display:flex;justify-content:space-between;align-items:center}
    .top b{font-size:20px}h1{margin:0 0 8px}h2{color:#4338ca;border-bottom:1px solid #c7d2fe;padding-bottom:4px;margin-top:22px;font-size:16px}
    h3{font-size:14px;color:#4f46e5}.c{white-space:pre-wrap;line-height:1.5;font-size:13px}li{font-size:13px;margin:3px 0}
    .foot{margin-top:30px;font-size:11px;color:#64748b}</style></head><body>
    <div class="top"><b>BriefReady</b><span>Clarify First. Agree on Scope. Build with Confidence.</span></div>
    <h1>${esc(brief.title)}</h1>${sec('Project Overview', brief.overview)}
    ${(brief.sections || []).map((s) => sec(s.heading, s.content)).join('')}
    ${qs ? `<h2>Clarification Questions</h2>${qs}` : ''}
    ${checklist.length ? `<h2>Deliverables Checklist</h2><div class="c">${esc(checklist.map((i) => `[${i.done ? 'x' : ' '}] ${i.title}`).join('\n'))}</div>` : ''}
    ${pending.length ? `<h2>Pending Decisions</h2><ul>${pending.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    <p class="foot">AI-generated content is a suggestion and requires human review.</p></body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
  return true;
}
