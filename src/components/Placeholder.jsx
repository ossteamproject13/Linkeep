import { publicRuntimeConfig } from "next.config"
import Link from "next/link"

export function Placeholder({ filtered = false }) {
    return (
        <div className="min-h-[220px] border border-dashed border-line p-5 flex flex-col justify-center items-center gap-2 text-center text-sm text-sub">
            <p>{filtered ? '조건에 맞는 북마크가 없습니다.' : '아직 저장한 링크가 없습니다.'}</p>
            {!filtered && <Link href="/about" className="font-semibold underline">{publicRuntimeConfig.app_name} 알아보기</Link>}
        </div>
    )
}
