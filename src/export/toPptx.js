import JSZip from 'jszip';
import templateUrl from '../templates/popup-template.pptx?url';
import { saveBlob } from './download.js';

/**
 * 환급 팝업 요청 PPT를 만듭니다.
 * 양식 파일 안의 {{이름표}}를 값으로 바꾸고, {{상품목록}}이 있는 줄은 상품 수만큼 복사합니다.
 */
export async function downloadPopupPpt(values, productLines, fileName) {
  const res = await fetch(templateUrl); // 이 사이트 안의 양식 파일만 읽습니다.
  if (!res.ok) throw new Error('PPT 양식 파일을 불러오지 못했습니다.');
  // createFolders: false → 폴더 항목을 만들지 않아야 클라우드(OneDrive 등)에서도 잘 열립니다.
  const zip = await JSZip.loadAsync(await res.arrayBuffer(), { createFolders: false });

  const slides = Object.keys(zip.files).filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p));
  for (const path of slides) {
    const xml = await zip.file(path).async('string');
    zip.file(path, fillSlideXml(xml, values, productLines), { createFolders: false });
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    compression: 'DEFLATE',
  });
  saveBlob(blob, fileName);
}

const PARAGRAPH = /<a:p>(?:(?!<\/a:p>).)*?\{\{상품목록\}\}(?:(?!<\/a:p>).)*?<\/a:p>/gs;

/** 슬라이드 XML 한 장의 이름표를 채웁니다. (테스트에서도 씁니다) */
export function fillSlideXml(xml, values, productLines) {
  const lines = productLines.length ? productLines : ['(환급 상품 없음)'];
  let out = xml.replace(PARAGRAPH, (para) => lines.map((l) => para.replace('{{상품목록}}', esc(l))).join(''));
  out = out.replace(/\{\{([^{}]+)\}\}/g, (tag, key) => (key in values ? esc(values[key]) : tag));
  return out;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
}
