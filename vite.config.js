import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages는 https://<계정>.github.io/payback-report/ 아래에서 열리므로 상대 경로로 빌드합니다.
  base: './',
  build: { chunkSizeWarningLimit: 1200 }, // 엑셀 라이브러리는 다운로드 버튼을 누를 때만 불러옵니다.
  test: {
    environment: 'jsdom',
  },
});
