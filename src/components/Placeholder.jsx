import { publicRuntimeConfig } from "next.config"
import Link from "next/link"

export function Placeholder() {
    return (
        <div className="text-center px-8 py-[120px] text-sub">
            <p className="my-4">아직 저장한 링크가 없습니다.</p>
            <Link href="/about" className="font-semibold underline">{publicRuntimeConfig.app_name} 알아보기</Link>
        </div>
    )
}
