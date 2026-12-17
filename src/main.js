import './styles/main.css';
import { state, loadRemembered, saveRemembered, resetRemembered } from './state.js';
import { siteCount, checkFiles } from './logic/summarize.js';
import { estimate } from './logic/estimate.js';
import { buildReport, defaultBasis } from './report/buildReport.js';
import { reportToHtml } from './report/toHtml.js';
import { won } from './report/format.js';
import { bindFields, fillFields, showAutoPlaceholders } from './ui/fields.js';
import { bindUploads } from './ui/upload.js';
import { renderNotes, bindSchedule } from './ui/lists.js';
import { enhanceDateInputs } from './ui/dateInput.js';
import { copyReport, copySchedule } from './export/toClipboard.js';
import { downloadExcel } from './export/toExcel.js';
import { downloadPopupPpt } from './export/toPptx.js';
import { buildPopupValues, buildProductLines } from './report/buildPopup.js';

let current = null; // 마지막으로 만든 보고서

/** 입력값과 파일로 숫자와 보고서를 다시 계산합니다. */
function compute() {
  const { input, files } = state;
  const total = files.total?.summary;
  const refund = files.refund?.summary;

  const autoTotalCount = siteCount(total, input.outOfPeriodTotal);
  const autoRefundCount = siteCount(refund, input.outOfPeriodRefund);
  const totals = {
    totalSales: total?.sales ?? 0,
    refundSales: refund?.sales ?? 0,
    totalCount: input.totalCountOverride !== '' ? Number(input.totalCountOverride) : autoTotalCount,
    refundCount: input.refundCountOverride !== '' ? Number(input.refundCountOverride) : autoRefundCount,
  };
  const result = estimate({
    totalSales: totals.totalSales,
    refundSales: totals.refundSales,
    refundCount: totals.refundCount,
    passRate: input.passRate,
    applyRatio: input.applyRatio,
    bookCost: input.bookCost,
  });
  const report = buildReport({ input, totals, result });

  return { total, refund, autoTotalCount, autoRefundCount, result, report };
}

function render() {
  const c = compute();
  current = c.report;

  const out = {
    'total.sales': c.total && won(c.total.sales),
    'refund.sales': c.refund && won(c.refund.sales),
    'total.paidCount': c.total?.paidCount,
    'refund.paidCount': c.refund?.paidCount,
    'total.refundCount': c.total?.refundCount,
    'refund.refundCount': c.refund?.refundCount,
    'total.count': c.total && c.autoTotalCount,
    'refund.count': c.refund && c.autoRefundCount,
  };
  document.querySelectorAll('[data-out]').forEach((el) => {
    const v = out[el.dataset.out];
    el.textContent = v === undefined || v === null || v === '' ? '-' : v;
  });

  showAutoPlaceholders({
    title: `${state.input.year} ${state.input.course || '[과정명]'} 환급반 환급일 지정 보고서`,
    request: `${state.input.course || '[과정명]'} 환급반 상품운영 보고와 환급금 지급일을 아래와 같이 요청드리오니, 검토 후 재가하여 주시기 바랍니다.`,
    basis: defaultBasis(state.input),
  });

  const warnings = checkFiles(c.total, c.refund);
  document.getElementById('warnings').innerHTML = warnings.map((w) => `<li>${w}</li>`).join('');

  const ready = Boolean(c.total && c.refund);
  document.getElementById('preview').innerHTML = ready
    ? reportToHtml(c.report)
    : '<p class="empty">파일 두 개를 올리면 여기에 보고서가 나타납니다.</p>';
  ['copy-all', 'copy-table', 'download', 'download-ppt'].forEach((id) => { document.getElementById(id).disabled = !ready; });
}

function onChange() {
  saveRemembered();
  render();
}

function onFileLoaded(kind, data) {
  state.files[kind] = data;
  const s = data?.summary;
  // 전체 파일에서 과정명과 판매 기간 기본값을 가져옵니다.
  if (kind === 'total' && s) {
    if (s.categories.length === 1) state.input.course = s.categories[0];
    state.input.periodStart = s.firstDate;
    state.input.periodEnd = s.lastDate;
    state.input.totalCountOverride = '';
    fillFields();
  }
  if (kind === 'refund') {
    state.input.refundCountOverride = '';
    fillFields();
  }
  render();
}

function toast(message, { error = false } = {}) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.toggle('error', error);
  el.classList.add('show');
  clearTimeout(toast.timer);
  // 오류는 직접 읽을 수 있게 오래 보여줍니다.
  toast.timer = setTimeout(() => el.classList.remove('show'), error ? 15000 : 2500);
}

function bindActions() {
  document.getElementById('copy-all').addEventListener('click', async () => {
    try { await copyReport(current); toast('본문을 복사했습니다. 전자결재에 붙여 넣으세요.'); } catch (e) { toast(e.message, { error: true }); }
  });
  document.getElementById('copy-table').addEventListener('click', async () => {
    try { await copySchedule(current); toast('진행일정 표를 복사했습니다.'); } catch (e) { toast(e.message, { error: true }); }
  });
  document.getElementById('download').addEventListener('click', async () => {
    const date = state.input.writtenDate.replaceAll('-', '');
    const name = `${date}_${state.input.year}_${state.input.course}_환급반_환급일_지정_보고서.xlsx`.replace(/\s+/g, '_');
    try {
      await downloadExcel(current, name);
      toast('엑셀 파일을 내려받았습니다.');
    } catch (e) {
      console.error(e);
      toast(`엑셀을 만들지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요. (${e.message})`, { error: true });
    }
  });
  document.getElementById('download-ppt').addEventListener('click', async () => {
    const date = state.input.writtenDate.replaceAll('-', '');
    const name = `${date}_${state.input.year}_${state.input.course}_환급팝업_요청.pptx`.replace(/\s+/g, '_');
    try {
      await downloadPopupPpt(
        buildPopupValues(state.input),
        buildProductLines(state.files.refund?.summary.productNames),
        name,
      );
      toast('팝업 요청 PPT를 내려받았습니다.');
    } catch (e) {
      console.error(e);
      toast(`PPT를 만들지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요. (${e.message})`, { error: true });
    }
  });
  document.getElementById('add-note').addEventListener('click', () => {
    state.input.notes.push('');
    renderNotes(onChange);
    onChange();
  });
  document.getElementById('reset').addEventListener('click', () => {
    if (!confirm('저장된 담당부서, 작성자, 문구, 일정 담당부서를 기본값으로 되돌릴까요?')) return;
    resetRemembered();
    location.reload();
  });
}

loadRemembered();
fillFields();
bindFields(onChange);
bindUploads(onFileLoaded);
renderNotes(onChange);
bindSchedule(onChange);
bindActions();
enhanceDateInputs();
render();
