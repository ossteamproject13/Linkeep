// AI가 고를 수 있는 태그 목록 (analyze API와 태그 필터가 같이 사용)
export const TAGS = ["뉴스", "개발", "디자인", "학습", "영상", "쇼핑", "생활", "기타"];

// 공공정보 패널에서 저장한 북마크에만 붙는 태그 (AI는 고르지 않음)
export const PUBLIC_TAG = "공공정보";

// 태그 필터 버튼 순서: AI 태그 + 공공정보 ("기타"는 맨 뒤)
export const FILTER_TAGS = [...TAGS.filter(tag => tag !== "기타"), PUBLIC_TAG, "기타"];
