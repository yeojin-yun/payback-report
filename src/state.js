import { DEFAULTS } from './config.js';
import { todayIso } from './report/format.js';
import { defaultScheduleRows } from './logic/schedule.js';

const STORAGE_KEY = 'payback-report:v2';
/** 다음 보고서에도 그대로 쓸 만한 항목만 브라우저에 저장합니다. */
const REMEMBERED = ['department', 'author', 'passRate', 'applyRatio', 'refundMethodText', 'notes', 'footerNote'];
/** 일정은 날짜는 빼고 담당부서·비고만 저장합니다. */

export const state = {
  files: { total: null, refund: null }, // { name, summary } 파일별 집계 결과
  input: {
    department: DEFAULTS.department,
    author: DEFAULTS.author,
    writtenDate: todayIso(),
    year: todayIso().slice(0, 4),
    course: '',
    title: '',
    request: '',
    periodStart: '',
    periodEnd: '',
    outOfPeriodTotal: '',
    outOfPeriodRefund: '',
    totalCountOverride: '',
    refundCountOverride: '',
    passRate: DEFAULTS.passRate,
    applyRatio: DEFAULTS.applyRatio,
    basisText: '',
    bookCost: DEFAULTS.bookCost,
    refundMethodText: DEFAULTS.refundMethodText,
    notes: [...DEFAULTS.notes],
    announceDate: '',
    schedule: defaultScheduleRows(),
    footerNote: DEFAULTS.footerNote,
  },
};

export function loadRemembered() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    for (const key of REMEMBERED) {
      if (saved[key] !== undefined) state.input[key] = saved[key];
    }
    for (const row of state.input.schedule) {
      const meta = saved.scheduleMeta?.[row.key];
      if (meta) Object.assign(row, { dept: meta.dept, memo: meta.memo });
    }
  } catch {
    // 저장소를 쓸 수 없는 환경이면 기본값으로 진행
  }
}

export function saveRemembered() {
  try {
    const data = Object.fromEntries(REMEMBERED.map((k) => [k, state.input[k]]));
    data.scheduleMeta = Object.fromEntries(state.input.schedule.map((r) => [r.key, { dept: r.dept, memo: r.memo }]));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 무시
  }
}

export function resetRemembered() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* 무시 */ }
}
