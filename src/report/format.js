/** 1234567 → "1,234,567" */
export function won(n) {
  return Math.round(Number(n) || 0).toLocaleString('ko-KR');
}

/** "2026-01-27" → "26/01/27" */
export function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${y.slice(2)}/${m}/${d}`;
}

/** "2026-12-14" → "2026.12.14" */
export function dotDate(iso) {
  return iso ? iso.replaceAll('-', '.') : '';
}

/** 16 → "16", 12.5 → "12.5" */
export function pct(n) {
  return String(Number(n) || 0);
}

/** 오늘 날짜 "YYYY-MM-DD" (사용자 컴퓨터 시간 기준) */
export function todayIso() {
  const d = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
