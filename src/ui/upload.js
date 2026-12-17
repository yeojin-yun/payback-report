import { readSalesFile } from '../reader/parseSalesFile.js';
import { summarizeFile } from '../logic/summarize.js';
import { won } from '../report/format.js';

/**
 * 파일 선택·끌어다 놓기를 연결합니다.
 * @param {(kind: 'total'|'refund', data: object|null, error?: Error) => void} onLoaded
 */
export function bindUploads(onLoaded) {
  for (const kind of ['total', 'refund']) {
    const input = document.querySelector(`[data-file="${kind}"]`);
    const drop = document.querySelector(`[data-drop="${kind}"]`);

    input.addEventListener('change', () => input.files[0] && handle(kind, input.files[0], onLoaded));

    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      drop.classList.remove('over');
      const file = e.dataTransfer.files[0];
      if (file) handle(kind, file, onLoaded);
    });
  }
}

async function handle(kind, file, onLoaded) {
  const status = document.querySelector(`[data-status="${kind}"]`);
  const drop = document.querySelector(`[data-drop="${kind}"]`);
  try {
    const summary = summarizeFile(await readSalesFile(file));
    drop.classList.remove('error');
    drop.classList.add('done');
    status.textContent = `${file.name} · ${won(summary.rowCount)}행`;
    onLoaded(kind, { name: file.name, summary });
  } catch (err) {
    drop.classList.remove('done');
    drop.classList.add('error');
    status.textContent = err.message;
    onLoaded(kind, null, err);
  }
}
