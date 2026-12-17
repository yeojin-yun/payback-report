import { NON_PAYMENT_METHODS, REFUND_KEYWORD } from '../config.js';

/**
 * 파일 하나(전체 또는 환급 검색 결과)를 사이트 방식으로 집계합니다.
 *
 * 사이트 건수 = 결제 건수 − 환불 건수 − 기간외 환불 건수
 *  - 결제 건수: 결제수단이 "-"가 아닌 주문 (연장용 0원 지급 제외)
 *  - 환불 건수: 환불금액이 있는 주문 (부분 환불 포함)
 *  - 기간외 환불 건수: 파일에 없어서 화면에서 직접 입력
 *
 * @param {{ rows: object[], summary: object }} parsed
 */
export function summarizeFile(parsed) {
  const { rows, summary } = parsed;
  const paidRows = rows.filter((r) => !NON_PAYMENT_METHODS.includes(r.payMethod.trim()));
  const refundRows = paidRows.filter((r) => r.refundAmount !== 0);

  const dates = rows.map((r) => r.paidDate).filter(Boolean).sort();
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))];

  return {
    sales: summary.totalSales,
    refundOutOfPeriodAmount: summary.refundOutOfPeriod ?? 0,
    paidCount: paidRows.length,
    refundCount: refundRows.length,
    rowCount: rows.length,
    firstDate: dates[0] ?? '',
    lastDate: dates[dates.length - 1] ?? '',
    categories,
    productNames: [...new Set(rows.map((r) => r.productName))],
  };
}

/** 사이트 방식 최종 건수 */
export function siteCount(fileSummary, outOfPeriodRefundCount) {
  if (!fileSummary) return 0;
  return fileSummary.paidCount - fileSummary.refundCount - (Number(outOfPeriodRefundCount) || 0);
}

/**
 * 두 파일이 서로 맞는지 점검하고 경고 문구를 돌려줍니다.
 */
export function checkFiles(total, refund) {
  const warnings = [];
  if (total && total.categories.length > 1) {
    warnings.push(`전체 파일에 과정이 여러 개 있습니다: ${total.categories.join(', ')}`);
  }
  if (refund) {
    const notRefund = refund.productNames.filter((n) => !n.includes(REFUND_KEYWORD));
    if (notRefund.length > 0) {
      warnings.push(`환급 파일에 "${REFUND_KEYWORD}"가 없는 상품이 있습니다: ${notRefund.join(', ')}`);
    }
  }
  if (total && refund) {
    if (refund.sales > total.sales) {
      warnings.push('환급반 매출이 전체 매출보다 큽니다. 파일이 바뀌지 않았는지 확인해 주세요.');
    }
    if (total.categories.join() !== refund.categories.join()) {
      warnings.push('두 파일의 과정(카테고리)이 다릅니다.');
    }
  }
  return warnings;
}
