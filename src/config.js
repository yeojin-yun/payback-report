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
  footerNote: '환급 접수 후 1개월 이내 환급금 지급해야 함',
};

/** 퍼센트 표시 방식: 'floor'(버림) | 'round'(반올림) */
export const PERCENT_ROUNDING = 'floor';
/** 환급 대상자 수 계산 방식: 'floor'(버림) | 'round'(반올림) */
export const TARGET_ROUNDING = 'floor';

// ─────────────────────────────────────────────
// 진행일정
// ─────────────────────────────────────────────

/**
 * 진행일정 단계. 합격자 발표일을 고르면 위에서부터 차례로 날짜를 채웁니다. (영업일 기준)
 *  - after: 앞 단계가 끝난 날로부터 며칠(영업일) 뒤에 시작하는지. 첫 단계는 0 = 발표일 당일 시작
 *  - days:  기간으로 표시하는 단계의 길이(영업일, 시작일 포함). 없으면 하루짜리 단계
 */
export const SCHEDULE_STEPS = [
  { key: 'receipt', task: '환급 접수', after: 0, days: 5, dept: '고객서비스파트', memo: '' },
  { key: 'review', task: '서류 심사', after: 1, days: 2, dept: '고객서비스파트', memo: '' },
  { key: 'expense', task: '지출결의서 제출', after: 5, dept: '고객서비스파트', memo: '' },
  { key: 'payment', task: '환급금 지급', after: 2, dept: '재무회계파트', memo: '협의 완료' },
];

/** 환급금은 환급 접수 시작일로부터 이 기간 안에 지급해야 합니다. (넘으면 화면에 경고) */
export const PAYMENT_DEADLINE_MONTHS = 1;

/**
 * 주말 외에 쉬는 날 (관공서 공휴일 + 대체공휴일). 회사 휴무일도 여기에 추가하면 됩니다.
 * ★ 매년 말에 다음 해 공휴일을 추가해 주세요. (우주항공청 월력요항 기준)
 */
export const HOLIDAYS = [
  // 2026
  '2026-12-25',
  // 2027
  '2027-01-01',
  '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09',
  '2027-03-01',
  '2027-05-01', '2027-05-03', '2027-05-05', '2027-05-13',
  '2027-06-06',
  '2027-07-17', '2027-07-19',
  '2027-08-15', '2027-08-16',
  '2027-09-14', '2027-09-15', '2027-09-16',
  '2027-10-03', '2027-10-04', '2027-10-09', '2027-10-11',
  '2027-12-25', '2027-12-27',
];

// ─────────────────────────────────────────────
// 환급 팝업 요청 PPT
// ─────────────────────────────────────────────

/** 판매 파일에 상품코드가 없어서 상품명 옆에 대신 넣는 글자 */
export const PRODUCT_CODE_PLACEHOLDER = '상품코드';
