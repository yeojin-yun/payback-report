import { reportToHtml, reportToText, scheduleTableHtml } from '../report/toHtml.js';

/** 보고서 본문 전체를 서식째 복사합니다. */
export function copyReport(report) {
  return copyHtml(reportToHtml(report), reportToText(report));
}

/** 진행일정 표만 복사합니다. */
export function copySchedule(report) {
  const text = [report.schedule.headers, ...report.schedule.rows].map((r) => r.join('\t')).join('\n');
  return copyHtml(scheduleTableHtml(report.schedule), text);
}

async function copyHtml(html, text) {
  if (navigator.clipboard && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        }),
      ]);
      return;
    } catch {
      // 아래 방식으로 다시 시도
    }
  }
  // 예전 브라우저용: 화면 밖에 붙여 두고 선택해서 복사
  const box = document.createElement('div');
  box.innerHTML = html;
  box.style.cssText = 'position:fixed;left:-9999px;top:0;';
  document.body.appendChild(box);
  const range = document.createRange();
  range.selectNodeContents(box);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  const ok = document.execCommand('copy');
  sel.removeAllRanges();
  box.remove();
  if (!ok) throw new Error('복사하지 못했습니다. 미리보기를 직접 선택해서 복사해 주세요.');
}
