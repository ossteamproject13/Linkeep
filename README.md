# 오픈소스 스튜디오 01분반

팀명: 나도

22300705 / 조나은

22300650 / 전도원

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

프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 넣는다.

```env
BIZROUTER_API_KEY=BizRouter에서 발급받은 API 키
ACCESS_CODE=임의의 긴 문자열
```

```bash
npm run dev
```

http://localhost:3000 에 접속한 뒤 로그인한다.

## Changes

1. API 키 숨기기: 브라우저가 외부 API를 직접 호출해서 API 키가 노출되던 문제를 서버 함수(/api/analyze)로 옮겨 해결했다.
2. 서버에서 제목/본문 추출: 외부 서비스 jsonlink.io 대신 서버가 페이지 HTML을 직접 받아 cheerio로 제목과 본문을 추출한다.
3. AI 요약/태그 생성: 추출한 본문을 BizRouter로 보내 세 줄 요약과 태그(뉴스, 개발, 디자인, 학습, 영상, 쇼핑, 생활, 기타 중 하나)를 받는다. AI가 실패해도 북마크는 제목으로 저장된다.
4. 로그인: 로그인 화면을 추가하고, 로그인하지 않으면 메인 화면에 들어갈 수 없게 했다.
5. 로그인 서버 확인 및 접근 코드: 비밀번호 확인을 서버(/api/login)로 옮기고, 로그인한 사용자만 AI 분석 API를 사용할 수 있게 했다.
