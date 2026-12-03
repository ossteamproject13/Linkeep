import { dummyUsers } from "@/data/users";
import { getAccessCode } from "@/utils/serverAuth";

// 아이디와 비밀번호를 서버에서 확인하고 ACCESS_CODE를 줌
export default function handler(req, res) {
  // 비밀번호가 주소창에 남지 않도록 POST만 받음
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST만 사용가능." });
  }

  const { id, password } = req.body ?? {};

  const account = typeof id === "string" && typeof password === "string"
    ? dummyUsers.find((account) => account.id === id.trim() && account.password === password)
    : null;

  if (!account) {
    return res.status(401).json({ error: "아이디 또는 비밀번호가 올바르지 않습니다." });
  }

  res.status(200).json({
    user: { id: account.id, age: account.age },
    accessCode: getAccessCode(),
  });
}
