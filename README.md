<p align="center"><img src="docs/images/linkeep-logo-navy.png" alt="Linkeep 로고" width="200"></p>

# 오픈소스 스튜디오 01분반

팀명: 나도

22300705 / 조나은

22300650 / 전도원

| 팀원 | 담당 기능 |
| --- | --- |
| 조나은 | 로그인 화면, 북마크 업데이트 기능, 연령별 공공정보 패널(PolicyPanel, 서버 수집 로직), 반응형 CSS, 문서 정리와 멘토링 관리 |
| 전도원 | API 키 숨김(서버 함수), cheerio 본문 추출, BizRouter AI 요약과 태그, 서버 로그인과 접근 코드, Tailwind 테마 디자인, 태그 필터, README, 배포 설정 |

## Team Project. Linkeep (링킵)

## Deployment

GitHub URL: https://github.com/ossteamproject13/Linkeep

Vercel URL: https://linkeep-nado.vercel.app/

## Project Information

프로젝트 소개: 링크를 저장하면 AI가 내용을 세 줄로 요약하고 태그를 붙여 주는 북마크 웹앱이다. 수업 자료, 기술 블로그, GitHub 저장소를 자주 저장하는 대학생과 개발 입문자가 저장한 링크를 쉽게 다시 찾을 수 있도록 하는 것이 1차적 목표이며, 나이에 따라 다른 공공 데이터 api를 사용하여 나이대에 맞는 정책 및 문서를 표시하여 도움을 주는 것을 2차적 목표로 한다.

주요 기능:

1. 링크 저장, 검색, 복사, 삭제
2. 북마크 내보내기/가져오기, 다크모드
3. 로그인: 등록된 계정만 사용할 수 있다.
4. AI(BizRouter LLM API)로 세 줄 요약과 태그 생성
5. 북마크 수정(업데이트)
6. 태그 필터
7. 연령별 공공정보 패널: 청소년은 커리어넷, 청년은 온통청년, 35세 이상은 복지로 정보를 보여 주고, 원하는 항목은 북마크로 저장할 수 있다. 저장한 항목에는 `공공정보` 태그가 붙는다.

화면:

| 로그인 | 메인 화면 (북마크 + 공공정보 패널) |
| --- | --- |
| ![로그인 화면](docs/images/login.png) | ![메인 화면](docs/images/main.png) |

| 북마크 업데이트 | 태그 필터 (개발) | 모바일 |
| --- | --- | --- |
| ![업데이트 화면](docs/images/update.png) | ![태그 필터 화면](docs/images/tag-filter.png) | ![모바일 화면](docs/images/mobile.png) |

사용 기술:

| 분류 | 기술 |
| --- | --- |
| Framework | Next.js 13, React 18 |
| CSS Framework | Tailwind CSS 3.4 (PostCSS, autoprefixer) |
| HTML 파싱 | cheerio |
| 알림과 대화상자 | react-hot-toast, sweetalert2 |
| 기타 라이브러리 | @formkit/auto-animate, next-seo |
| AI | BizRouter Chat Completions API |
| 공공 API | 커리어넷 직업백과, 온통청년 청년정책, 한국사회보장정보원 복지서비스 |
| 배포 | Vercel |

원본 프로젝트: LinkSnatch

원본 GitHub URL: https://github.com/amitmerchant1990/linksnatch

License: MIT License (Copyright (c) 2023 Amit Merchant)

- 원본 LICENSE.md 파일을 그대로 유지했다.

## Installation

Node.js 20 이상이 필요하다.

```bash
git clone https://github.com/ossteamproject13/Linkeep.git
cd Linkeep
npm install
```

`.env.example`을 복사해 프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 넣는다.

```bash
cp .env.example .env.local
```

```env
ACCESS_CODE=임의의 긴 문자열
BIZROUTER_API_KEY=BizRouter에서 발급받은 API 키
CAREERNET_API_KEY=커리어넷 오픈API 인증키
YOUTH_POLICY_API_KEY=온통청년 청년정책 API 인증키
WELFARE_API_KEY=공공데이터포털 한국사회보장정보원 복지서비스 API 인증키
```

```bash
npm run dev
```

http://localhost:3000 에 접속한 뒤 로그인한다. 테스트 계정은 전도원 또는 조나은에게 문의한다.

## Changes

1. API 키 숨기기: 브라우저가 외부 API를 직접 호출해서 API 키가 노출되던 문제를 서버 함수(/api/analyze)로 옮겨 해결했다.
2. 서버에서 제목/본문 추출: 외부 서비스 jsonlink.io 대신 서버가 페이지 HTML을 직접 받아 cheerio로 제목과 본문을 추출한다.
3. AI 요약/태그 생성: 추출한 본문을 BizRouter로 보내 세 줄 요약과 태그(뉴스, 개발, 디자인, 학습, 영상, 쇼핑, 생활, 기타 중 하나)를 받는다. AI가 실패해도 북마크는 제목으로 저장된다.
4. 로그인: 로그인 화면을 추가하고, 로그인하지 않으면 메인 화면에 들어갈 수 없게 했다.
5. 로그인 서버 확인 및 접근 코드: 비밀번호 확인을 서버(/api/login)로 옮기고, 로그인한 사용자만 AI 분석 API를 사용할 수 있게 했다.
6. 북마크 수정: 저장한 북마크의 URL을 새 URL로 바꿀 수 있다.
7. 태그 필터: AI 태그 8개와 `공공정보` 태그, 전체 버튼으로 북마크를 태그별로 골라 볼 수 있다.
8. 연령별 공공정보 패널: 로그인한 계정의 나이에 따라 청소년(19세 미만)은 커리어넷 진로 정보, 청년(19~34세)은 온통청년 정책, 장년(35세 이상)은 복지로 복지 서비스를 보여 준다. 한 페이지에 3개씩 넘겨 볼 수 있고, 서버에서 1시간 동안 캐시한다(커리어넷은 전체 목록을 모아 하루 동안 캐시한다).
9. UI 개선: Tailwind CSS로 테마 색과 다크 모드를 정리하고, 키 색상을 남색으로 바꾸고, 둥근 모서리 디자인과 한국어로 화면을 통일했다.
10. About 페이지: 서비스 소개를 한국어로 새로 쓰고, 원작 About 페이지는 `/about/linksnatch`에 남겨 링크로 연결했다.
