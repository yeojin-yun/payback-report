/**
 * 날짜 입력칸을 "yyyy-mm-dd"로 보이게 바꿉니다.
 *
 * 브라우저 기본 날짜 칸은 컴퓨터 언어 설정에 따라 "01/07/2026"처럼 보여서,
 * 보이는 칸은 글자 입력칸으로 바꾸고 원래 날짜 칸은 숨겨서 달력 열기에만 씁니다.
 * 값과 이벤트는 원래 날짜 칸(숨김)이 그대로 가지고 있어서 다른 코드는 바꿀 필요가 없습니다.
 */
const ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';

export function enhanceDateInputs(root = document) {
  root.querySelectorAll('input[type="date"]:not([data-enhanced])').forEach(enhance);
}

/** 코드에서 날짜 값을 바꾼 뒤 보이는 칸을 맞춥니다. */
export function syncDateInputs(root = document) {
  root.querySelectorAll('input[data-enhanced]').forEach((native) => {
    if (native.dateText) native.dateText.value = native.value;
  });
}

function enhance(native) {
  native.dataset.enhanced = '1';
  native.tabIndex = -1;
  native.classList.add('date-native');

  const wrap = document.createElement('span');
  wrap.className = 'date-field';
  const text = document.createElement('input');
  text.type = 'text';
  text.inputMode = 'numeric';
  text.placeholder = 'yyyy-mm-dd';
  text.maxLength = 10;
  text.className = 'date-text';
  text.value = native.value;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'date-btn';
  btn.title = '달력에서 선택';
  btn.innerHTML = ICON;

  native.parentNode.insertBefore(wrap, native);
  wrap.append(text, btn, native);
  native.dateText = text;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    try {
      native.showPicker();
    } catch {
      native.focus();
    }
  });

  // 달력에서 고르면 보이는 칸에 반영
  native.addEventListener('input', () => {
    text.value = native.value;
    text.classList.remove('invalid');
  });

  // 직접 입력: 숫자만 넣어도 "2026-12-18"로 맞춰 주고, 완성된 날짜일 때만 값으로 씁니다.
  text.addEventListener('input', () => {
    const formatted = formatDigits(text.value);
    text.value = formatted;
    if (formatted === '' || isValidDate(formatted)) {
      text.classList.remove('invalid');
      if (native.value !== formatted) {
        native.value = formatted;
        native.dispatchEvent(new Event('input', { bubbles: true }));
        native.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  });
  text.addEventListener('blur', () => {
    text.classList.toggle('invalid', Boolean(text.value) && !isValidDate(text.value));
  });
}

export function formatDigits(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean).join('-');
}

export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
