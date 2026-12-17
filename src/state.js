import { DEFAULTS } from './config.js';
import { todayIso } from './report/format.js';

const STORAGE_KEY = 'payback-report:v1';
/** 다음 보고서에도 그대로 쓸 만한 항목만 브라우저에 저장합니다. */
const REMEMBERED = ['department', 'author', 'passRate', 'applyRatio', 'refundMethodText', 'notes', 'schedule', 'footerNote'];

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
    targetOverride: '',
    bookCost: DEFAULTS.bookCost,
    refundMethodText: DEFAULTS.refundMethodText,
    notes: [...DEFAULTS.notes],
    schedule: DEFAULTS.schedule.map((r) => ({ ...r })),
    footerNote: DEFAULTS.footerNote,
  },
};

export function loadRemembered() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    for (const key of REMEMBERED) {
      if (saved[key] !== undefined) state.input[key] = saved[key];
    }
  } catch {
    // 저장소를 쓸 수 없는 환경이면 기본값으로 진행
  }
}

export function saveRemembered() {
  try {
    const data = Object.fromEntries(REMEMBERED.map((k) => [k, state.input[k]]));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 무시
  }
}

export function resetRemembered() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* 무시 */ }
}
