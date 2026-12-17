import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseSalesHtml } from '../src/reader/parseSalesFile.js';
import { summarizeFile, siteCount } from '../src/logic/summarize.js';
import { estimate } from '../src/logic/estimate.js';
import { buildReport } from '../src/report/buildReport.js';

// 실제 데이터 대신 구조만 같은 가짜 파일을 씁니다.
const html = readFileSync(resolve(__dirname, 'fixtures/sample.xls'), 'utf-8');

describe('판매 파일 읽기', () => {
  const parsed = parseSalesHtml(html);

  it('주문 행만 읽고 하단 합계는 따로 읽는다', () => {
    expect(parsed.rows).toHaveLength(6);
    expect(parsed.summary.totalSales).toBe(1_800_000);
    expect(parsed.summary.refundOutOfPeriod).toBe(-100_000);
  });

  it('사이트 방식으로 건수를 센다', () => {
    const s = summarizeFile(parsed);
    expect(s.paidCount).toBe(5); // 결제수단 "-" 1건 제외
    expect(s.refundCount).toBe(2); // 부분 환불 + 전액 환불
    expect(siteCount(s, 1)).toBe(2); // 5 - 2 - 기간외 1
    expect(s.firstDate).toBe('2025-09-01');
    expect(s.lastDate).toBe('2026-01-20');
  });
});

describe('예상 환급액 계산', () => {
  // 2026 관세사 기안서(2026.10.02)의 숫자를 그대로 재현하는지 확인
  it('과거 기안서 숫자를 재현한다', () => {
    const r = estimate({
      totalSales: 226_115_173,
      refundSales: 183_640_488,
      refundCount: 256,
      passRate: 16,
      applyRatio: 25,
      bookCost: 142_200,
    });
    expect(r.share).toBe(81);
    expect(r.avgPayment).toBe(717_346);
    expect(r.targets).toBe(10);
    expect(r.targetAmount).toBe(7_173_460);
    expect(r.bookDeduction).toBe(1_422_000);
    expect(r.refundAmount).toBe(5_751_460);
    expect(r.refundRatio).toBe(3);
  });

  it('대상자 수를 직접 정할 수 있다', () => {
    const r = estimate({ totalSales: 100, refundSales: 100, refundCount: 10, passRate: 50, applyRatio: 100, bookCost: 0, targetOverride: 3 });
    expect(r.targetCalculated).toBe(5);
    expect(r.targets).toBe(3);
  });
});

describe('보고서 문구', () => {
  it('일정이 하루면 종료일 없이 표시한다', () => {
    const report = buildReport({
      input: {
        course: '관세사', year: '2026', periodStart: '2024-09-20', periodEnd: '2026-01-28',
        passRate: 16, applyRatio: 25, bookCost: 142200, refundMethodText: '교재비 제외 후 환급',
        notes: ['위 내용은 예상 수치로 실제 환급액과 다를 수 있음'],
        schedule: [
          { task: '환급 접수', start: '2026-10-14', end: '2026-10-20', dept: '고객서비스파트', memo: '' },
          { task: '환급금 지급', start: '2026-10-30', end: '', dept: '재무회계파트', memo: '협의 완료' },
        ],
      },
      totals: { totalSales: 226115173, totalCount: 276, refundSales: 183640488, refundCount: 210 },
      result: estimate({ totalSales: 226115173, refundSales: 183640488, refundCount: 210, passRate: 16, applyRatio: 25, bookCost: 142200 }),
    });
    expect(report.title).toBe('2026 관세사 환급반 환급일 지정 보고서');
    expect(report.sections[0].lines[0]).toBe('- 판매 기간 : 24/09/20 ~ 26/01/28');
    expect(report.sections[0].lines[1]).toBe('- 전체 매출 : 226,115,173원 (276건)');
    expect(report.sections[1].lines[1]).toBe('- 환급 대상자 : 약 8명 (합격률(16%)의 25%로 산정)');
    expect(report.schedule.rows[0][1]).toBe('26/10/14 ~ 26/10/20');
    expect(report.schedule.rows[1][1]).toBe('26/10/30');
  });
});
