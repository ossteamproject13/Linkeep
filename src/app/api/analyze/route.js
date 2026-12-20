import { load } from "cheerio/slim";
import { unstable_cache } from "next/cache";
import { hasValidAccessCode } from "@/utils/serverAuth";
import { TAGS } from "@/data/tags";

const MAX_CONTENT_LENGTH = 3000;
const WEEK = 7 * 24 * 60 * 60;

// BizRouter에 본문을 보내 요약과 태그를 받는다. 실패하면 null을 돌려준다.
async function analyzeWithAI(title, content) {
  if (!process.env.BIZROUTER_API_KEY) return null;

  try {
    const response = await fetch("https://api.bizrouter.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.BIZROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-6-luna",
        messages: [
          {
            role: "system",
            content:
              `웹페이지를 한국어로 세 줄 요약하고, 태그를 [${TAGS.join(", ")}] 중 하나만 고르세요. ` +
              '다른 말 없이 {"summary": "요약", "tag": "태그"} 형식의 JSON으로만 답하세요.',
          },
          { role: "user", content: `제목: ${title}\n본문: ${content}` },
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);

    // 응답 형식 확인: 요약이 문자열이고 태그가 목록 안에 있어야 한다
    if (typeof result.summary !== "string" || !TAGS.includes(result.tag)) {
      return null;
    }

    return { summary: result.summary, tag: result.tag };
  } catch (error) {
    return null;
  }
}

// 페이지를 받아 제목과 본문을 꺼낸다. 페이지를 받지 못하면 상태 코드를 담은 에러를 던진다.
async function readPage(url) {
  let response;

  try {
    response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Linkeep/1.0)" } });
  } catch (error) {
    const pageError = new Error("Failed to fetch the page.");
    pageError.status = 400;
    throw pageError;
  }

  if (!response.ok) {
    const pageError = new Error("Failed to fetch the page.");
    pageError.status = response.status;
    throw pageError;
  }

  const $ = load(await response.text());

  // 본문과 관계없는 태그 제거
  $("script, style, noscript, svg, nav, header, footer").remove();

  // 태그 사이 단어가 붙지 않도록 띄어쓰기 추가
  $("body *").append(" ");

  const title = $('meta[property="og:title"]').attr("content") || $("title").text().trim() || url;

  // 본문 텍스트가 없으면 meta description으로 대체
  const content =
    $("body").text().replace(/\s+/g, " ").trim() ||
    $('meta[property="og:description"]').attr("content") ||
    $('meta[name="description"]').attr("content") ||
    "";

  return { title, content };
}

// 같은 URL은 누가 저장해도 같은 요약과 태그를 받도록, 분석 결과를 서버에 1주일 동안 저장한다.
// AI가 실패하면 에러를 던진다. 그래서 실패한 결과는 저장되지 않고, 다음 요청 때 다시 분석한다.
const getAnalysis = unstable_cache(
  async (url) => {
    const { title, content } = await readPage(url);
    const ai = await analyzeWithAI(title, content.slice(0, MAX_CONTENT_LENGTH));

    if (!ai) {
      const aiError = new Error("AI 분석 실패");
      aiError.title = title;
      throw aiError;
    }

    return { title, url, summary: ai.summary, tag: ai.tag };
  },
  ["linkeep-analyze-v1"],
  { revalidate: WEEK }
);

export async function GET(request) {
  const code = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];

  // 로그인할 때 받은 코드가 없거나 틀리면 접근 불가 처리
  if (!hasValidAccessCode(code)) {
    return Response.json({ error: "접근 코드가 올바르지 않습니다." }, { status: 401 });
  }

  const url = new URL(request.url).searchParams.get("url");

  try {
    return Response.json(await getAnalysis(url));
  } catch (error) {
    // AI가 실패하면 제목과 주소만 돌려준다
    if (error.title) {
      return Response.json({ title: error.title, url });
    }

    return Response.json({ error: "Failed to fetch the page." }, { status: error.status || 400 });
  }
}
