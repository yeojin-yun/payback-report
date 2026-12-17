# CLAUDE.md

환급일 지정 보고서를 만드는 정적 웹 도구 (Vite + 순수 JavaScript, GitHub Pages 배포).
사용자는 비개발 직군이며 로컬에 Node가 없습니다. 설명과 커밋 메시지는 한국어로 씁니다.

## 규칙

- 실제 판매 데이터(.xls/.xlsx/.csv)나 개인정보를 커밋하지 않는다. 테스트는 `tests/fixtures/sample.xls` 같은 가짜 데이터만 쓴다.
- 판매 파일은 브라우저 안에서만 처리한다. 외부로 데이터를 보내는 코드(fetch, 분석 도구 등)를 넣지 않는다.
- 계산 기준이나 문구 기본값은 `src/config.js`에 모은다.
- 계산 로직을 바꾸면 `tests/core.test.js`를 함께 고치고 `npm test`를 통과시킨다.
  "과거 기안서 숫자를 재현한다" 테스트는 2026 관세사 기안서(2026.10.02)의 실제 숫자다. 기준이 바뀌지 않았다면 깨지면 안 된다.
- 보고서 내용은 `buildReport` 한 곳에서 만들고, 미리보기·복사·엑셀이 모두 그 결과를 쓴다.
- 진행일정은 `src/logic/schedule.js`가 `config.js`의 `SCHEDULE_STEPS`, `HOLIDAYS`로 영업일 계산한다. 공휴일 목록은 매년 갱신이 필요하다.
- 팝업 요청 PPT는 `src/templates/popup-template.pptx`의 `{{이름표}}`를 `toPptx.js`가 채운다. 이름표 목록은 README에 있다. 양식을 바꾸면 이름표가 한 `<a:t>` 안에 온전히 있는지 확인한다.
- main 브랜치에 올리면 GitHub Actions가 테스트 → 빌드 → Pages 배포를 한다.

## 명령

- `npm test` 테스트
- `npm run build` 빌드 (dist/)
- `npm run dev` 로컬 실행
