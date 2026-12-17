import { PERCENT_ROUNDING, TARGET_ROUNDING } from '../config.js';

const roundBy = (mode, n) => (mode === 'round' ? Math.round(n) : Math.floor(n));

/**
 * 예상 환급액을 계산합니다.
 *
 * @param {object} p
 * @param {number} p.totalSales      전체 매출(원)
 * @param {number} p.refundSales     환급반 매출(원)
 * @param {number} p.refundCount     환급반 건수
 * @param {number} p.passRate        합격률(%)
 * @param {number} p.applyRatio      반영 비율(%)
 * @param {number} p.bookCost        1인 교재비(원)
 * @param {number|null} p.targetOverride  환급 대상자 수를 직접 정할 때
 */
export function estimate(p) {
  const share = p.totalSales > 0 ? roundBy(PERCENT_ROUNDING, (p.refundSales / p.totalSales) * 100) : 0;
  const avgPayment = p.refundCount > 0 ? Math.round(p.refundSales / p.refundCount) : 0;
  const rate = (Number(p.passRate) || 0) / 100 * ((Number(p.applyRatio) || 0) / 100);
  const targetCalculated = roundBy(TARGET_ROUNDING, p.refundCount * rate);
  const targets = isSet(p.targetOverride) ? Number(p.targetOverride) : targetCalculated;
  const targetAmount = targets * avgPayment;
  const bookDeduction = targets * (Number(p.bookCost) || 0);
  const refundAmount = targetAmount - bookDeduction;
  const refundRatio = p.refundSales > 0 ? roundBy(PERCENT_ROUNDING, (refundAmount / p.refundSales) * 100) : 0;

  return {
    share,
    avgPayment,
    rate,
    targetCalculated,
    targets,
    targetAmount,
    bookDeduction,
    refundAmount,
    refundRatio,
  };
}

function isSet(v) {
  return v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
}
