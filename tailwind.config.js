/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // globals.css의 색 변수를 Tailwind 색 이름으로 연결 (다크 모드면 변수 값이 바뀜)
      colors: {
        page: 'var(--bg)',               // bg-page: 페이지·카드 배경
        ink: 'var(--text)',              // text-ink: 기본 글자
        sub: 'var(--text-sub)',          // text-sub: 연한 글자
        line: 'var(--border)',           // border-line: 카드·패널 테두리
        field: 'var(--input-border)',    // border-field: 입력창 테두리
        btn: 'var(--button-bg)',         // bg-btn: 저장 버튼 배경
        'btn-text': 'var(--button-text)',// text-btn-text: 저장 버튼 글자
        error: 'var(--error)',           // text-error: 오류 문구
      },
      fontFamily: {
        sans: ['IBM Plex Sans KR', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
