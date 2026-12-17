import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseSalesHtml } from '../src/reader/parseSalesFile.js';
import { summarizeFile, siteCount } from '../src/logic/summarize.js';
import { estimate } from '../src/logic/estimate.js';
import { buildReport } from '../src/report/buildReport.js';
import { recalcSchedule, defaultScheduleRows, checkSchedule } from '../src/logic/schedule.js';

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

  it('대상자 수는 소수점을 버린다', () => {
    const r = estimate({ totalSales: 100, refundSales: 100, refundCount: 210, passRate: 16, applyRatio: 25, bookCost: 0 });
    expect(r.targets).toBe(8); // 210 × 4% = 8.4
  });
});

describe('보고서 문구', () => {
  it('일정이 하루면 종료일 없이 표시한다', () => {
    const report = buildReport({
      input: {
        course: '관세사', year: '2026', periodStart: '2024-09-20', periodEnd: '2026-01-28',
        passRate: 16, applyRatio: 25, bookCost: 142200, refundMethodText: '교재비 제외 후 환급',
        notes: ['위 내용은 예상 수치로 실제 환급액과 다를 수 있음'],
        announceDate: '2026-10-14',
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
    expect(report.sections[1].lines[1]).toBe('- 환급 대상자 : 약 8명 (평균 합격률(16%)의 25%로 산정)');
    expect(report.schedule.rows[0][1]).toBe('26/10/14 ~ 26/10/20');
    expect(report.schedule.rows[0][3]).toBe('합격자 발표 10/14');
    expect(report.schedule.rows[1][1]).toBe('26/10/30');
  });
});

describe('진행일정 자동 계산 (영업일)', () => {
  const dates = (rows) => rows.map((r) => [r.start, r.end]);

  it('12/18 발표: 성탄절·신정을 빼고 계산한다', () => {
    const rows = recalcSchedule(defaultScheduleRows(), '2026-12-18');
    expect(dates(rows)).toEqual([
      ['2026-12-18', '2026-12-24'], // 접수 5영업일
      ['2026-12-28', '2026-12-29'], // 25일 공휴일·주말 제외, 2영업일
      ['2027-01-06', ''], // 심사 종료 + 5영업일 (1/1 제외)
      ['2027-01-08', ''], // + 2영업일
    ]);
    expect(checkSchedule(rows, '2026-12-18')).toEqual([]);
  });

  it('10/14 발표: 과거 기안서와 같은 접수 기간', () => {
    const rows = recalcSchedule(defaultScheduleRows(), '2026-10-14');
    expect(dates(rows)[0]).toEqual(['2026-10-14', '2026-10-20']);
  });

  it('중간 단계 날짜를 고치면 그 뒤만 다시 계산한다', () => {
    const rows = recalcSchedule(defaultScheduleRows(), '2026-12-18');
    rows[1].end = '2026-12-31';
    recalcSchedule(rows, '2026-12-18', 1);
    expect(rows[0].end).toBe('2026-12-24');
    expect(rows[2].start).toBe('2027-01-08'); // 12/31 + 5영업일 (1/1 제외)
    expect(rows[3].start).toBe('2027-01-12');
  });
});

import { formatDigits, isValidDate } from '../src/ui/dateInput.js';

describe('날짜 직접 입력', () => {
  it('숫자만 넣어도 yyyy-mm-dd로 맞춘다', () => {
    expect(formatDigits('20261218')).toBe('2026-12-18');
    expect(formatDigits('2026-1')).toBe('2026-1');
    expect(formatDigits('2026/12/18')).toBe('2026-12-18');
  });
  it('없는 날짜는 받지 않는다', () => {
    expect(isValidDate('2026-12-18')).toBe(true);
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('2026-12-1')).toBe(false);
  });
});

import { fillSlideXml } from '../src/export/toPptx.js';
import { buildPopupValues, buildProductLines } from '../src/report/buildPopup.js';

describe('환급 팝업 요청 PPT', () => {
  const xml = '<p:sp><a:p><a:r><a:t>{{과정명}}</a:t></a:r><a:r><a:t> 환급팝업</a:t></a:r></a:p>'
    + '<a:p><a:pPr/><a:r><a:rPr sz="1200"/><a:t>{{상품목록}}</a:t></a:r></a:p>'
    + '<a:p><a:r><a:t>{{접수시작일}} ~ {{접수종료일}} / {{환급일}} / {{없는이름표}}</a:t></a:r></a:p></p:sp>';

  it('이름표를 채우고 상품 줄을 상품 수만큼 늘린다', () => {
    const values = buildPopupValues({
      course: '관세사', year: '2026', writtenDate: '2026-12-17', department: '콘텐츠기획팀', author: '홍길동',
      schedule: [{ start: '2026-12-18', end: '2026-12-24' }, {}, {}, { start: '2027-01-08' }],
    });
    expect(values.작성일).toBe('2026.12.17.');
    expect(values.작성자정보).toBe('콘텐츠기획팀 홍길동');
    expect(values.작성자).toBe('홍길동');
    expect(values.접수시작일_짧게).toBe('12.18');
    expect(values.환급일_짧게).toBe('01.08');
    const lines = buildProductLines(['B 패키지', 'A & B 패키지', 'B 패키지']);
    const out = fillSlideXml(xml, values, lines);
    expect(out).toContain('<a:t>관세사</a:t>');
    expect(out).toContain('<a:t>A &amp; B 패키지 (상품코드)</a:t>');
    expect(out.match(/<a:rPr sz="1200"\/>/g)).toHaveLength(2); // 서식째 복사
    expect(out).toContain('2026.12.18 ~ 2026.12.24 / 2027.01.08 / {{없는이름표}}');
  });
});
