import { publicRuntimeConfig } from "next.config"
import Link from "next/link"

export function Placeholder() {
    return (
        <div className="placeholder">
            <p>아직 저장한 링크가 없습니다.</p>
            <Link href="/about">{publicRuntimeConfig.app_name} 알아보기</Link>
        </div>
    )
}
