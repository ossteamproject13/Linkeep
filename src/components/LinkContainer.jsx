import { extractDomainName, copyLink } from '@/utils/common'

export function LinkContainer({
    link,
    deleteLink,
    updateLink,
    isSaving
}) {
    const domain = extractDomainName(link.url ?? '')

    return (
        <article className="card">
            <div className="card-domain">
                <img src={'https://' + domain + '/favicon.ico'} alt="" onError={(e) => e.target.style.display = 'none'} />
                <span>{domain}</span>
            </div>

            <a href={link.url} target="_blank" rel="noopener noreferrer" className="card-title">
                {link.title ?? domain}
            </a>

            {/* AI 요약 */}
            {link.summary ? (
                <p className="card-summary">{link.summary}</p>
            ) : (
                <p className="card-summary">요약 없음</p>
            )}

            <div className="card-bottom">
                <span>{link.tag && '#' + link.tag}</span>
                <div className="card-actions">
                    <button type="button" onClick={() => copyLink(link.url)}>복사</button>
                    <button type="button" onClick={() => updateLink(link)} disabled={isSaving}>업데이트</button>
                    <button type="button" onClick={() => deleteLink(link.id)} disabled={isSaving}>삭제</button>
                </div>
            </div>
        </article>
    )
}
