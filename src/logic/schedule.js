import { HOLIDAYS, SCHEDULE_STEPS, PAYMENT_DEADLINE_MONTHS } from '../config.js';

const holidaySet = new Set(HOLIDAYS);
const lastHolidayYear = Math.max(...HOLIDAYS.map((d) => Number(d.slice(0, 4))));

// 날짜는 모두 "YYYY-MM-DD" 문자열로 다룹니다. (시간대 문제를 피하려고 UTC로 계산)
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (d) => d.toISOString().slice(0, 10);

export function isBusinessDay(iso) {
  const day = toDate(iso).getUTCDay();
  return day !== 0 && day !== 6 && !holidaySet.has(iso);
}

function nextDay(iso) {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + 1);
  return toIso(d);
}

/** 그날이 영업일이면 그대로, 아니면 다음 영업일 */
export function onOrAfterBusinessDay(iso) {
  let d = iso;
  while (!isBusinessDay(d)) d = nextDay(d);
  return d;
}

/** n 영업일 뒤 (n = 0이면 그날 또는 다음 영업일) */
export function addBusinessDays(iso, n) {
  let d = onOrAfterBusinessDay(iso);
  for (let i = 0; i < n; i++) d = onOrAfterBusinessDay(nextDay(d));
  return d;
}

/** 한 단계의 날짜: 시작일 기준으로 끝나는 날 계산 */
function fillStep(step, start) {
  const s = onOrAfterBusinessDay(start);
  return { start: s, end: step.days ? addBusinessDays(s, step.days - 1) : '' };
}

/**
 * 합격자 발표일(또는 특정 단계)부터 그 뒤 단계 날짜를 다시 채웁니다.
 * @param {object[]} rows       state.input.schedule
 * @param {string} announceDate 합격자 발표일
 * @param {number} fromIndex    이 단계부터 다시 계산 (-1이면 첫 단계부터 발표일 기준)
 */
export function recalcSchedule(rows, announceDate, fromIndex = -1) {
  if (!announceDate) return rows;
  for (let i = fromIndex + 1; i < SCHEDULE_STEPS.length; i++) {
    const step = SCHEDULE_STEPS[i];
    let start;
    if (i === 0) {
      start = announceDate;
    } else {
      const prev = rows[i - 1];
      const prevEnd = prev.end || prev.start;
      if (!prevEnd) return rows;
      start = addBusinessDays(prevEnd, step.after);
    }
    Object.assign(rows[i], fillStep(step, start));
  }
  return rows;
}

/** 첫 행 비고: "합격자 발표 12/18" */
export function announceMemo(announceDate) {
  if (!announceDate) return '';
  const [, m, d] = announceDate.split('-').map(Number);
  return `합격자 발표 ${m}/${d}`;
}

/** 일정 점검 문구 */
export function checkSchedule(rows, announceDate) {
  const warnings = [];
  const dates = rows.flatMap((r) => [r.start, r.end]).filter(Boolean);
  if (dates.some((d) => Number(d.slice(0, 4)) > lastHolidayYear)) {
    warnings.push(`${lastHolidayYear + 1}년 공휴일이 아직 등록되지 않아 주말만 빼고 계산했습니다. 날짜를 확인해 주세요.`);
  }
  const receiptStart = rows[0]?.start || announceDate;
  const payment = rows[rows.length - 1];
  const payDate = payment?.end || payment?.start;
  if (receiptStart && payDate) {
    const limit = toDate(receiptStart);
    limit.setUTCMonth(limit.getUTCMonth() + PAYMENT_DEADLINE_MONTHS);
    if (toDate(payDate) > limit) {
      warnings.push(`환급금 지급일이 환급 접수 시작일로부터 ${PAYMENT_DEADLINE_MONTHS}개월을 넘습니다.`);
    }
  }
  return warnings;
}

/** 기본 일정 (날짜 없이) */
export function defaultScheduleRows() {
  return SCHEDULE_STEPS.map((s) => ({ key: s.key, task: s.task, start: '', end: '', dept: s.dept, memo: s.memo }));
}
