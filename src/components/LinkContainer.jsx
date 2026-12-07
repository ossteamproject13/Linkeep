import { extractDomainName, copyLink } from '@/utils/common'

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
                <span aria-hidden="true">{domain.replace(/^www\./, '').split('.')[0]}</span>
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
