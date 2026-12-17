/**
 * 보고서를 엑셀(.xlsx) 파일로 내려받습니다.
 * 양식은 결재용으로 확인한 엑셀 양식(A~D열, 진행일정 표 테두리)과 같습니다.
 */
import ExcelJS from 'exceljs';

// 엑셀 라이브러리는 페이지를 열 때 함께 불러옵니다.
// (버튼을 누를 때 불러오면, 페이지를 열어 둔 사이에 새 버전이 배포됐을 때 파일을 찾지 못해 실패합니다)
const FONT = '맑은 고딕';

export async function downloadExcel(report, fileName) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('보고서', {
    views: [{ showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  ws.columns = [{ width: 22 }, { width: 28 }, { width: 20 }, { width: 20 }];

  let r = 1;
  const line = (text, { bold = false, size = 10, align = 'left', height } = {}) => {
    ws.mergeCells(r, 1, r, 4);
    const cell = ws.getCell(r, 1);
    cell.value = text;
    cell.font = { name: FONT, size, bold };
    cell.alignment = { horizontal: align, vertical: 'middle', wrapText: true };
    if (height) ws.getRow(r).height = height;
    r += 1;
  };
  const skip = () => { r += 1; };

  line('보      고      서', { bold: true, size: 16, align: 'center', height: 30 });
  skip();
  report.header.forEach((h) => line(h));
  skip();
  line(report.title, { bold: true });
  line(report.request, { height: report.request.length > 50 ? 30 : undefined });
  skip();
  line('- 아        래 -', { align: 'center' });
  skip();

  for (const section of report.sections) {
    line(section.heading, { bold: true });
    section.lines.forEach((l) => line(l));
    (section.notes ?? []).forEach((n) => line(`※ ${n}`, { bold: true, size: 9 }));
    skip();
  }

  line('3. 진행일정', { bold: true });
  const thin = { style: 'thin', color: { argb: 'FF000000' } };
  const border = { top: thin, left: thin, bottom: thin, right: thin };
  const writeRow = (values, { header = false, bold = false } = {}) => {
    values.forEach((v, i) => {
      const cell = ws.getCell(r, i + 1);
      cell.value = v;
      cell.font = { name: FONT, size: 10, bold: header || bold };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = border;
      if (header) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
    });
    ws.getRow(r).height = 20;
    r += 1;
  };
  writeRow(report.schedule.headers, { header: true });
  report.schedule.rows.forEach((row, i) => writeRow(row, { bold: i === report.schedule.rows.length - 1 }));
  if (report.footerNote) line(`※ ${report.footerNote}`, { bold: true, size: 9 });
  skip();
  line('끝.');

  ws.pageSetup.printArea = `A1:D${r - 1}`;

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
