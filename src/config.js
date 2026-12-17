// ─────────────────────────────────────────────
// 기준이 바뀌면 이 파일부터 고치세요.
// ─────────────────────────────────────────────

/** 환급반 상품을 구분하는 키워드 (상품명에 포함되면 환급반) */
export const REFUND_KEYWORD = '환급';

/** 관리자 사이트 엑셀의 열 이름 */
export const COLUMNS = {
  no: 'NO',
  category: '카테고리',
  paidDate: '결제확인일',
  orderNo: '주문번호',
  productName: '상품명',
  payMethod: '결제',
  paidAmount: '실결제금액',
  refundAmount: '환불금액',
  netAmount: '조건별매출금액',
};

/** 파일을 읽을 때 반드시 있어야 하는 열 */
export const REQUIRED_COLUMNS = [
  COLUMNS.productName,
  COLUMNS.payMethod,
  COLUMNS.refundAmount,
];

/** 하단 합계 줄의 항목 이름 */
export const SUMMARY_LABELS = {
  totalProduct: '총상품금액',
  totalPaid: '총실결제금액',
  refundInPeriod: '총기간내환불금액',
  refundOutOfPeriod: '기간외결제환불금액',
  totalSales: '총매출금액(총실결제금액-환불)',
};

/**
 * 결제 건수에서 빼는 결제수단 값.
 * 결제수단이 "-"인 행은 연장용 0원 지급 등 실제 결제가 없는 건이라 사이트 건수에 포함되지 않습니다.
 */
export const NON_PAYMENT_METHODS = ['-', ''];

/** 화면 입력의 기본값 (한 번 입력하면 브라우저에 저장되어 다음에도 유지됩니다) */
export const DEFAULTS = {
  department: '콘텐츠기획파트 콘텐츠기획2팀',
  author: '',
  passRate: 16, // %
  applyRatio: 25, // % (합격률 중 환급 대상으로 보는 비율, 합격률을 그대로 쓰면 100)
  bookCost: 0,
  refundMethodText: '교재비 제외 후 환급',
  notes: [
    '위 내용은 예상 수치로 실제 환급액과 다를 수 있음',
    '제세공과금 22% 차감 후 지급 예정',
  ],
  schedule: [
    { task: '환급 접수', start: '', end: '', dept: '고객서비스파트', memo: '합격자 발표 ' },
    { task: '서류 심사', start: '', end: '', dept: '고객서비스파트', memo: '' },
    { task: '지출결의서 제출', start: '', end: '', dept: '고객서비스파트', memo: '' },
    { task: '환급금 지급', start: '', end: '', dept: '재무회계파트', memo: '협의 완료' },
  ],
  footerNote: '환급 접수 후 1개월 이내 환급금 지급해야 함',
};

/** 퍼센트 표시 방식: 'floor'(버림) | 'round'(반올림) */
export const PERCENT_ROUNDING = 'floor';
/** 환급 대상자 수 계산 방식: 'floor'(버림) | 'round'(반올림) */
export const TARGET_ROUNDING = 'floor';
