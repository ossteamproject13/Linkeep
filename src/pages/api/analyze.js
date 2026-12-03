import * as cheerio from "cheerio";
import { hasValidAccessCode } from "@/utils/serverAuth";

const MAX_CONTENT_LENGTH = 3000;
const TAGS = ["뉴스", "개발", "디자인", "학습", "영상", "쇼핑", "생활", "기타"];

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

export default async function handler(req, res) {
  const { url } = req.query;
  const authorization = req.headers?.authorization;
  const code = typeof authorization === "string"
    ? authorization.match(/^Bearer\s+(.+)$/i)?.[1]
    : req.query.code;

  // 로그인할 때 받은 코드가 없거나 틀리면 접근 불가 처리
  if (!hasValidAccessCode(code)) {
    return res.status(401).json({ error: "접근 코드가 올바르지 않습니다." });
  }

  let response;

  try {
    response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Linkeep/1.0)" } });
  } catch (error) {
    return res.status(400).json({ error: "Failed to fetch the page." });
  }

  if (!response.ok) {
    return res.status(response.status).json({ error: "Failed to fetch the page." });
  }

  const $ = cheerio.load(await response.text());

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

  const ai = await analyzeWithAI(title, content.slice(0, MAX_CONTENT_LENGTH));

  // AI가 실패하면 제목과 주소만 돌려준다
  if (!ai) {
    return res.status(200).json({ title, url });
  }

  res.status(200).json({ title, url, summary: ai.summary, tag: ai.tag });
}
