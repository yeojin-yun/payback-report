import { state } from '../state.js';

/** ※ 안내 문구 목록 */
export function renderNotes(onChange) {
  const box = document.getElementById('notes');
  box.innerHTML = '';
  state.input.notes.forEach((text, i) => {
    const row = document.createElement('div');
    row.className = 'list-row';
    row.innerHTML = '<span class="mark">※</span><input /><button type="button" class="icon" title="삭제">✕</button>';
    const input = row.querySelector('input');
    input.value = text;
    input.addEventListener('input', () => { state.input.notes[i] = input.value; onChange(); });
    row.querySelector('button').addEventListener('click', () => {
      state.input.notes.splice(i, 1);
      renderNotes(onChange);
      onChange();
    });
    box.appendChild(row);
  });
}

/** 진행일정 표 입력 */
export function renderSchedule(onChange) {
  const box = document.getElementById('schedule');
  box.innerHTML = '';
  state.input.schedule.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'schedule-row';
    row.innerHTML = `
      <input data-k="task" placeholder="업무내용" />
      <input data-k="start" type="date" title="시작일" />
      <input data-k="end" type="date" title="종료일 (없으면 비움)" />
      <input data-k="dept" placeholder="담당부서" />
      <input data-k="memo" placeholder="비고" />
      <span class="row-tools">
        <button type="button" class="icon" data-act="up" title="위로">↑</button>
        <button type="button" class="icon" data-act="del" title="삭제">✕</button>
      </span>`;
    row.querySelectorAll('input').forEach((input) => {
      input.value = item[input.dataset.k] ?? '';
      input.addEventListener('input', () => { item[input.dataset.k] = input.value; onChange(); });
    });
    row.querySelector('[data-act="del"]').addEventListener('click', () => {
      state.input.schedule.splice(i, 1);
      renderSchedule(onChange);
      onChange();
    });
    row.querySelector('[data-act="up"]').addEventListener('click', () => {
      if (i === 0) return;
      const list = state.input.schedule;
      [list[i - 1], list[i]] = [list[i], list[i - 1]];
      renderSchedule(onChange);
      onChange();
    });
    box.appendChild(row);
  });
}
