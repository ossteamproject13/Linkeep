import { extractDomainName, copyLink } from '@/utils/common'

// 커버에 보여줄 사이트 이름: 도메인의 뒤에서 두 번째 부분
// 예) m.blog.naver.com → naver, docs.google.com → google
// snu.ac.kr처럼 끝이 '.ac.kr', '.co.kr'이면 뒤에서 세 번째 부분 → snu
function getSiteName(domain) {
    const parts = domain.split('.')
    if (parts.length < 2) return domain
    const secondLast = parts[parts.length - 2]
    if (parts.length >= 3 && ['co', 'ac', 'go', 'or', 'ne', 'com'].includes(secondLast)) {
        return parts[parts.length - 3]
    }
    return secondLast
}

export function LinkContainer({
    link,
    deleteLink,
    updateLink,
    isSaving
}) {
    const domain = extractDomainName(link.url ?? '')

    return (
        <article className="bookmark-card">
            <a className="bookmark-cover" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.title || domain}>
                <span aria-hidden="true">{getSiteName(domain)}</span>
            </a>
            <div className="bookmark-details">
            <div className="flex items-center gap-1.5 text-[13px] text-sub">
                <img src={'https://' + domain + '/favicon.ico'} alt="" className="w-4 h-4" onError={(e) => e.target.style.display = 'none'} />
                <span>{domain}</span>
            </div>

            <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-base font-semibold leading-[1.45] hover:underline">
                {link.title ?? domain}
            </a>

            {/* AI 요약 */}
            {link.summary ? (
                <p className="text-sm leading-[1.6] text-sub whitespace-pre-line line-clamp-3">{link.summary}</p>
            ) : (
                <p className="text-sm leading-[1.6] text-sub whitespace-pre-line line-clamp-3">요약 없음</p>
            )}

            <div className="mt-auto flex items-center justify-between text-[13px]">
                <span>{link.tag && '#' + link.tag}</span>
                <div className="flex gap-3.5">
                    <button type="button" className="py-1.5 text-sub hover:text-ink" onClick={() => copyLink(link.url)}>복사</button>
                    <button type="button" className="py-1.5 text-sub hover:text-ink" onClick={() => updateLink(link)} disabled={isSaving}>업데이트</button>
                    <button type="button" className="py-1.5 text-sub hover:text-ink" onClick={() => deleteLink(link.id)} disabled={isSaving}>삭제</button>
                </div>
            </div>
            </div>
        </article>
    )
}
