import { COLUMNS, REQUIRED_COLUMNS, SUMMARY_LABELS } from '../config.js';

/**
 * 관리자 사이트에서 내려받은 판매 파일(.xls)을 읽습니다.
 * 이 파일은 확장자만 .xls이고 실제 내용은 웹페이지 표(HTML)입니다.
 *
 * @param {string} html 파일 내용(텍스트)
 * @returns {{ headers: string[], rows: object[], summary: object }}
 */
export function parseSalesHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const table = doc.querySelector('table');
  if (!table) {
    throw new Error('표를 찾을 수 없습니다. 관리자 사이트에서 내려받은 엑셀 파일이 맞는지 확인해 주세요.');
  }

  const headers = [...table.querySelectorAll('thead th')].map((th) => clean(th.textContent));
  const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
  if (headers.length === 0 || missing.length > 0) {
    throw new Error(`필요한 열이 없습니다: ${missing.join(', ') || '머리글'}`);
  }

  const rows = [];
  const bodyRows = [...table.querySelectorAll('tbody tr')];
  let summary = null;

  for (let i = 0; i < bodyRows.length; i++) {
    const cells = [...bodyRows[i].querySelectorAll('td')].map((td) => clean(td.textContent));

    // 하단 합계 줄: 항목 이름 줄 다음에 금액 줄이 옵니다.
    if (cells.includes(SUMMARY_LABELS.totalSales)) {
      const values = [...(bodyRows[i + 1]?.querySelectorAll('td') ?? [])].map((td) => clean(td.textContent));
      summary = readSummary(cells, values);
      break;
    }

    // 주문 행: 열 개수가 머리글과 같고 NO가 숫자인 행
    if (cells.length === headers.length && /^\d+$/.test(cells[0])) {
      const row = {};
      headers.forEach((h, idx) => { row[h] = cells[idx]; });
      rows.push(row);
    }
  }

  if (!summary) {
    throw new Error('파일 하단의 합계(총매출금액) 줄을 찾을 수 없습니다.');
  }

  return { headers, rows: rows.map(normalizeRow), summary };
}

/** 브라우저 File 객체를 읽어 파싱합니다. */
export async function readSalesFile(file) {
  const buffer = await file.arrayBuffer();
  const head = new Uint8Array(buffer.slice(0, 8));
  // 진짜 엑셀(xls/xlsx) 파일은 바이너리라 표로 읽을 수 없습니다.
  const isZip = head[0] === 0x50 && head[1] === 0x4b;
  const isOle = head[0] === 0xd0 && head[1] === 0xcf;
  if (isZip || isOle) {
    throw new Error('관리자 사이트에서 내려받은 원본 파일을 그대로 올려 주세요. (엑셀에서 다시 저장한 파일은 읽을 수 없습니다)');
  }
  let text = new TextDecoder('utf-8').decode(buffer);
  if (text.includes('\uFFFD')) {
    text = new TextDecoder('euc-kr').decode(buffer);
  }
  return parseSalesHtml(text);
}

function readSummary(labels, values) {
  const pick = (label) => {
    const idx = labels.indexOf(label);
    return idx >= 0 ? toNumber(values[idx]) : null;
  };
  const summary = {
    totalProduct: pick(SUMMARY_LABELS.totalProduct),
    totalPaid: pick(SUMMARY_LABELS.totalPaid),
    refundInPeriod: pick(SUMMARY_LABELS.refundInPeriod),
    refundOutOfPeriod: pick(SUMMARY_LABELS.refundOutOfPeriod),
    totalSales: pick(SUMMARY_LABELS.totalSales),
  };
  if (summary.totalSales === null) {
    throw new Error('하단 합계에서 총매출금액을 읽을 수 없습니다.');
  }
  return summary;
}

function normalizeRow(row) {
  return {
    category: row[COLUMNS.category] ?? '',
    paidDate: row[COLUMNS.paidDate] ?? '',
    orderNo: row[COLUMNS.orderNo] ?? '',
    productName: row[COLUMNS.productName] ?? '',
    payMethod: row[COLUMNS.payMethod] ?? '',
    paidAmount: toNumber(row[COLUMNS.paidAmount]),
    refundAmount: toNumber(row[COLUMNS.refundAmount]),
    netAmount: toNumber(row[COLUMNS.netAmount]),
  };
}

function clean(text) {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

export function toNumber(text) {
  const n = Number(String(text ?? '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
