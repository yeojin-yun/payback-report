import { state } from '../state.js';
import { syncDateInputs } from './dateInput.js';

const NUMBER_FIELDS = new Set([
  'passRate', 'applyRatio', 'bookCost',
]);

/** data-field가 붙은 입력칸과 state.input을 연결합니다. */
export function bindFields(onChange) {
  document.querySelectorAll('[data-field]').forEach((el) => {
    el.addEventListener('input', () => {
      const key = el.dataset.field;
      state.input[key] = NUMBER_FIELDS.has(key) ? Number(el.value) || 0 : el.value;
      onChange();
    });
  });
}

/** state.input 값을 입력칸에 채웁니다. (파일을 읽은 뒤 등) */
export function fillFields() {
  document.querySelectorAll('[data-field]').forEach((el) => {
    const v = state.input[el.dataset.field];
    el.value = v ?? '';
  });
  syncDateInputs();
}

/** 비워 두면 들어갈 자동 문구를 회색 안내 글자로 보여줍니다. */
export function showAutoPlaceholders(auto) {
  document.querySelectorAll('[data-auto]').forEach((el) => {
    el.placeholder = auto[el.dataset.auto] ?? '';
  });
}
