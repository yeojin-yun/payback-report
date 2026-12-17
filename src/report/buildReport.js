import { won, shortDate, dotDate, pct } from './format.js';
import { announceMemo } from '../logic/schedule.js';

/**
 * 화면 입력값과 계산 결과로 보고서 내용을 만듭니다.
 * 미리보기, 표 복사, 엑셀 다운로드가 모두 이 결과를 그대로 씁니다.
 */
export function buildReport({ input, totals, result }) {
  const course = input.course || '';
  const title = input.title?.trim() || `${input.year || ''} ${course} 환급반 환급일 지정 보고서`.trim();
  const request = input.request?.trim()
    || `${course} 환급반 상품운영 보고와 환급금 지급일을 아래와 같이 요청드리오니, 검토 후 재가하여 주시기 바랍니다.`;

  const basis = input.basisText?.trim() || defaultBasis(input);

  const sections = [
    {
      heading: '1. 환급반 운영 매출',
      lines: [
        `- 판매 기간 : ${shortDate(input.periodStart)} ~ ${shortDate(input.periodEnd)}`,
        `- 전체 매출 : ${won(totals.totalSales)}원 (${won(totals.totalCount)}건)`,
        `- 환급반 매출 : ${won(totals.refundSales)}원 (${won(totals.refundCount)}건)`,
        `- 전체 매출액 대비 환급반 매출액 약 ${result.share}%`,
      ],
    },
    {
      heading: '2. 예상 환급액',
      lines: [
        `- 환급 대상 금액 : ${won(result.targetAmount)}원 (1인 평균 결제액 : 약 ${won(result.avgPayment)}원)`,
        `- 환급 대상자 : 약 ${result.targets}명 (${basis})`,
        `- 교재 공제금액 : ${won(result.bookDeduction)}원 (교재비 : ${won(input.bookCost)}원)`,
        `- 환급액 : 약 ${won(result.refundAmount)}원 (${input.refundMethodText || ''})`,
        `- 환급 비율 : 약 ${result.refundRatio}% (환급반 매출액 대비 환급액 비율)`,
      ],
      notes: (input.notes ?? []).filter((n) => n.trim()),
    },
  ];

  const schedule = {
    headers: ['업무내용', '일정', '담당부서', '비고'],
    rows: (input.schedule ?? [])
      .filter((r) => r.task?.trim())
      .map((r, i) => [
        r.task,
        r.end ? `${shortDate(r.start)} ~ ${shortDate(r.end)}` : shortDate(r.start),
        r.dept ?? '',
        // 첫 행 비고는 항상 "합격자 발표 m/d"
        i === 0 ? [announceMemo(input.announceDate), r.memo].filter(Boolean).join(' ') : (r.memo ?? ''),
      ]),
  };

  return {
    header: [
      `담당부서 : ${input.department || ''}`,
      `작 성 자 : ${input.author || ''}`,
      `작성일자 : ${dotDate(input.writtenDate)}`,
    ],
    title,
    request,
    sections,
    schedule,
    footerNote: input.footerNote?.trim() || '',
  };
}

export function defaultBasis(input) {
  const pass = Number(input.passRate) || 0;
  const ratio = Number(input.applyRatio) || 0;
  if (ratio === 100) return `평균 합격률 ${pct(pass)}%로 산정`;
  return `평균 합격률(${pct(pass)}%)의 ${pct(ratio)}%로 산정`;
}
