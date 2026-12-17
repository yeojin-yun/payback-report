import { state } from '../state.js';
import { enhanceDateInputs } from './dateInput.js';
import { SCHEDULE_STEPS } from '../config.js';
import { recalcSchedule, addBusinessDays, announceMemo, checkSchedule } from '../logic/schedule.js';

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

/** 진행일정 입력: 합격자 발표일을 고르면 나머지가 영업일 기준으로 채워집니다. */
export function bindSchedule(onChange) {
  const announce = document.getElementById('announce-date');
  announce.value = state.input.announceDate;
  announce.addEventListener('input', () => {
    state.input.announceDate = announce.value;
    recalcSchedule(state.input.schedule, announce.value);
    renderSchedule(onChange);
    onChange();
  });
  renderSchedule(onChange);
}

export function renderSchedule(onChange) {
  const box = document.getElementById('schedule');
  box.innerHTML = '';
  state.input.schedule.forEach((item, i) => {
    const step = SCHEDULE_STEPS[i];
    const isRange = Boolean(step?.days);
    const row = document.createElement('div');
    row.className = 'schedule-row';
    row.innerHTML = `
      <div class="step-name">${item.task}</div>
      <label>${isRange ? '시작일' : '날짜'}<input data-k="start" type="date" /></label>
      ${isRange ? '<label>종료일<input data-k="end" type="date" /></label>' : '<span></span>'}
      <label>담당부서<input data-k="dept" /></label>
      ${i === 0
        ? `<label>비고<input data-k="memo-auto" disabled value="${announceMemo(state.input.announceDate) || '합격자 발표일을 고르면 자동'}" /></label>`
        : '<label>비고<input data-k="memo" /></label>'}`;
    row.querySelectorAll('input[data-k]:not([disabled])').forEach((input) => {
      input.value = item[input.dataset.k] ?? '';
      input.addEventListener('change', () => {
        item[input.dataset.k] = input.value;
        // 날짜를 고치면 그 뒤 단계를 다시 계산
        if (input.dataset.k === 'start' || input.dataset.k === 'end') {
          if (input.dataset.k === 'start' && isRange && item.start) {
            item.end = addBusinessDays(item.start, step.days - 1);
          }
          recalcSchedule(state.input.schedule, state.input.announceDate || item.start, i);
          renderSchedule(onChange);
        }
        onChange();
      });
    });
    box.appendChild(row);
  });
  enhanceDateInputs(box);
  const warnings = checkSchedule(state.input.schedule, state.input.announceDate);
  document.getElementById('schedule-warnings').innerHTML = warnings.map((w) => `<li>${w}</li>`).join('');
}
