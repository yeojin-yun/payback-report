import { PRODUCT_CODE_PLACEHOLDER } from '../config.js';
import { dotDate } from './format.js';

/**
 * 환급 팝업 요청 PPT에 들어갈 값을 만듭니다.
 * 키 이름은 PPT 양식(src/templates/popup-template.pptx) 안의 {{이름표}}와 같습니다.
 */
export function buildPopupValues(input) {
  const receipt = input.schedule?.[0] ?? {};
  const payment = input.schedule?.[input.schedule.length - 1] ?? {};
  return {
    과정명: input.course || '',
    연도: input.year || '',
    작성일: input.writtenDate ? `${dotDate(input.writtenDate)}.` : '',
    작성자정보: [input.department, input.author].filter(Boolean).join(' '),
    작성자: input.author || '',
    접수시작일: dotDate(receipt.start),
    접수종료일: dotDate(receipt.end || receipt.start),
    환급일: dotDate(payment.start),
    // 팝업 화면 그림 안은 칸이 좁아서 월.일만 씁니다.
    접수시작일_짧게: monthDay(receipt.start),
    접수종료일_짧게: monthDay(receipt.end || receipt.start),
    환급일_짧게: monthDay(payment.start),
  };
}

/** "2026-12-18" → "12.18" */
function monthDay(iso) {
  return iso ? iso.slice(5).replace('-', '.') : '';
}

/** 환급 검색 파일의 상품명 목록 → "상품명 (상품코드)" */
export function buildProductLines(productNames = []) {
  return [...new Set(productNames.filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'ko'))
    .map((name) => `${name} (${PRODUCT_CODE_PLACEHOLDER})`);
}
