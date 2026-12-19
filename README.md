<p align="center"><img src="docs/images/linkeep-logo-navy.png" alt="Linkeep 로고" width="200"></p>

# Linkeep (링킵)

오픈소스 스튜디오 01분반, 팀 나도

- 22300705 조나은: 로그인 화면, 북마크 수정, 연령별 공공정보 패널, 반응형 CSS, 문서와 멘토링 관리
- 22300650 전도원: API 키 숨김, cheerio 본문 추출, AI 요약과 태그, 서버 로그인, Tailwind 테마, 태그 필터, README, 배포

- GitHub: https://github.com/ossteamproject13/Linkeep
- Vercel: https://linkeep-nado.vercel.app/

## 소개

링크를 저장하면 AI가 내용을 세 줄로 요약하고 태그를 붙여 주는 북마크 웹앱입니다. 또한 로그인한 사용자의 나이에 맞는 공공 정책을 보여 줍니다.

## 차별성

1. 링크를 저장하면 LLM이 내용을 세 줄로 요약하고 태그를 붙여 줍니다. 그래서 링크를 열지 않아도 어떤 내용인지 알 수 있습니다.
2. 공공 API로 내 나이에 맞는 정책을 확인할 수 있습니다. 마음에 드는 정책은 바로 북마크에 저장할 수 있습니다.

## 주요 기능

1. 링크 저장, 검색, 복사, 삭제, 수정
2. AI(BizRouter) 세 줄 요약과 태그 자동 생성
3. 태그 필터
4. 연령별 공공정보 패널 (청소년: 커리어넷, 청년: 온통청년, 35세 이상: 복지로)
5. 로그인, 다크 모드, 북마크 내보내기와 가져오기

## 화면

로그인

<img src="docs/images/login.png" alt="로그인 화면" width="600">

메인 (데스크톱)

<img src="docs/images/main.png" alt="메인 화면" width="600">

북마크 수정

<img src="docs/images/update.png" alt="수정 화면" width="600">

태그 필터

<img src="docs/images/tag-filter.png" alt="태그 필터 화면" width="600">

태블릿과 모바일

<img src="docs/images/tablet.png" alt="태블릿 화면" width="300"> <img src="docs/images/mobile.png" alt="모바일 화면" width="200">

## 사용 기술

- Framework: Next.js 13, React 18
- CSS Framework: Tailwind CSS 3.4
- 라이브러리: cheerio, react-hot-toast, sweetalert2
- AI: BizRouter Chat Completions API
- 공공 API: 커리어넷 직업백과, 온통청년 청년정책, 한국사회보장정보원 복지서비스
- 배포: Vercel

## 원본 오픈소스

- LinkSnatch: https://github.com/amitmerchant1990/linksnatch
- License: MIT License (Copyright (c) 2023 Amit Merchant). 원본 LICENSE.md를 그대로 유지했습니다.

원본에서 바꾼 점은 다음과 같습니다.

1. 브라우저가 외부 API를 직접 부르던 구조를 서버 함수로 옮겨서 API 키를 숨겼습니다.
2. 외부 서비스(jsonlink.io) 대신 서버에서 cheerio로 제목과 본문을 추출합니다.
3. AI 요약과 태그, 태그 필터, 로그인, 북마크 수정, 공공정보 패널을 새로 추가했습니다.
4. Tailwind CSS로 디자인을 다시 정리하고, 화면 글자를 한국어로 바꿨습니다.

## 설치 및 실행

Node.js 20 이상이 필요합니다.

```bash
git clone https://github.com/ossteamproject13/Linkeep.git
cd Linkeep
npm install
cp .env.example .env.local   # 값을 채운 뒤 실행
npm run dev
```

`.env.local`에 넣을 값은 `ACCESS_CODE`, `BIZROUTER_API_KEY`, `CAREERNET_API_KEY`, `YOUTH_POLICY_API_KEY`, `WELFARE_API_KEY`입니다.

## 테스트 계정

시연용 더미 계정입니다. 비밀번호는 모두 `1234`입니다.

- `teen` (16세): 커리어넷 진로 정보
- `young` (25세): 온통청년 정책
- `middle` (50세): 복지로 복지 서비스
- `senior` (70세): 복지로 복지 서비스
