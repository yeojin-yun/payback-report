/**
 * 보고서를 HTML로 만듭니다. 미리보기와 "복사" 버튼이 같은 결과를 씁니다.
 * 전자결재 편집기에 붙여 넣어도 서식이 유지되도록 스타일은 모두 태그 안에 직접 적습니다.
 */
const FONT = "font-family:'맑은 고딕','Malgun Gothic',sans-serif;font-size:10pt;";
const P = `margin:0;line-height:1.7;${FONT}`;
const CELL = `border:1px solid #000;padding:4px 8px;text-align:center;${FONT}`;

export function reportToHtml(report) {
  const parts = [];
  parts.push(`<p style="${P}text-align:center;font-size:16pt;font-weight:bold;letter-spacing:1em;">보고서</p>`);
  parts.push(blank());
  report.header.forEach((h) => parts.push(p(h)));
  parts.push(blank());
  parts.push(p(report.title, 'font-weight:bold;'));
  parts.push(p(report.request));
  parts.push(blank());
  parts.push(p('- 아 래 -', 'text-align:center;'));
  parts.push(blank());

  for (const section of report.sections) {
    parts.push(p(section.heading, 'font-weight:bold;'));
    section.lines.forEach((l) => parts.push(p(l)));
    (section.notes ?? []).forEach((n) => parts.push(note(n)));
    parts.push(blank());
  }

  parts.push(p('3. 진행일정', 'font-weight:bold;'));
  parts.push(scheduleTableHtml(report.schedule));
  if (report.footerNote) parts.push(note(report.footerNote));
  parts.push(blank());
  parts.push(p('끝.'));
  return parts.join('\n');
}

export function scheduleTableHtml(schedule) {
  const head = schedule.headers
    .map((h) => `<th style="${CELL}background:#d9d9d9;font-weight:bold;">${esc(h)}</th>`)
    .join('');
  const last = schedule.rows.length - 1;
  const body = schedule.rows
    .map((row, i) => `<tr>${row
      .map((c) => `<td style="${CELL}${i === last ? 'font-weight:bold;' : ''}">${esc(c)}</td>`)
      .join('')}</tr>`)
    .join('');
  return `<table style="border-collapse:collapse;width:100%;${FONT}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/** 붙여 넣을 곳이 서식을 못 받을 때 쓰는 일반 텍스트 */
export function reportToText(report) {
  const lines = ['보 고 서', '', ...report.header, '', report.title, report.request, '', '- 아 래 -', ''];
  for (const s of report.sections) {
    lines.push(s.heading, ...s.lines, ...(s.notes ?? []).map((n) => `※ ${n}`), '');
  }
  lines.push('3. 진행일정', report.schedule.headers.join('\t'), ...report.schedule.rows.map((r) => r.join('\t')));
  if (report.footerNote) lines.push(`※ ${report.footerNote}`);
  lines.push('', '끝.');
  return lines.join('\n');
}

const p = (text, extra = '') => `<p style="${P}${extra}">${esc(text)}</p>`;
const note = (text) => `<p style="${P}font-size:9pt;font-weight:bold;">※ ${esc(text)}</p>`;
const blank = () => `<p style="${P}">&nbsp;</p>`;

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
