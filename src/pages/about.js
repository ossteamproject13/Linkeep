import Link from "next/link"
import { AppHeader } from "@/components/AppHeader"
import { NextSeo } from "next-seo"
import { publicRuntimeConfig } from "next.config"

const features = [
    '링크 저장, 검색, 복사, 삭제',
    'AI(BizRouter LLM API)가 링크 내용을 세 줄로 요약하고 태그를 붙여 줌',
    '태그로 북마크 골라 보기',
    '계정 연령대에 맞는 공공정보(정책·복지·진로) 패널, 마음에 드는 정보는 북마크로 저장',
    '북마크 내보내기/가져오기, 다크 모드',
    '로그인: 등록된 계정만 사용 가능',
]

export default function About() {
    return (
        <>
            <NextSeo
                title={"About — " + publicRuntimeConfig.app_name + ' — ' + publicRuntimeConfig.app_short_description}
            />

            <AppHeader />

            <main className="max-w-3xl mx-auto px-4 sm:px-8 py-10 leading-relaxed">
                <h1 className="text-2xl font-bold">Linkeep (링킵) 소개</h1>

                <p className="mt-4 text-sub">
                    링크를 저장하면 AI가 내용을 세 줄로 요약하고 태그를 붙여 주는 북마크 웹앱입니다.
                    수업 자료, 기술 블로그, GitHub 저장소를 자주 저장하는 대학생과 개발 입문자가 저장한 링크를 쉽게 다시 찾을 수 있도록 돕고,
                    나이대에 맞는 정책과 공공정보도 함께 보여 줍니다.
                </p>

                <h2 className="mt-10 pb-2 border-b border-line text-lg font-bold">주요 기능</h2>
                <ul className="mt-4 ml-5 list-disc space-y-1 text-sub">
                    {features.map(feature => <li key={feature}>{feature}</li>)}
                </ul>

                <h2 className="mt-10 pb-2 border-b border-line text-lg font-bold">원본 프로젝트</h2>
                <p className="mt-4 text-sub">
                    Linkeep은 Amit Merchant의 오픈소스 북마크 앱 LinkSnatch(MIT License)를 바탕으로 만들었습니다.
                </p>
                <ul className="mt-4 ml-5 list-disc space-y-1">
                    <li><Link href="/about/linksnatch" className="underline underline-offset-2">원작 About 페이지 보기</Link></li>
                    <li><a href="https://github.com/amitmerchant1990/linksnatch" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">LinkSnatch GitHub</a></li>
                </ul>

                <h2 className="mt-10 pb-2 border-b border-line text-lg font-bold">만든 사람</h2>
                <p className="mt-4 text-sub">
                    오픈소스 스튜디오 01분반 팀 나도: 조나은, 전도원
                </p>
                <p className="mt-2">
                    <a href="https://github.com/ossteamproject13/Linkeep" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Linkeep GitHub</a>
                </p>
            </main>
        </>
    )
}
