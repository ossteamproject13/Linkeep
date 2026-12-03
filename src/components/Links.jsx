import { LinkContainer } from '@/components/LinkContainer'
import { useAutoAnimate } from '@formkit/auto-animate/react'

export function Links({
    links,
    deleteLink,
    updateLink,
    isSaving
}) {
    const [parent, enableAnimations] = useAutoAnimate()

    // 저장된 링크들에 있는 태그만 중복 없이 모음 (필터 동작은 아직 없음)
    const tags = [...new Set(links.map(link => link.tag).filter(Boolean))]

    return (
        <section className="bookmarks">
            <h1 className="bookmarks-title">내 북마크</h1>

            {tags.length > 0 && (
                <div className="tags">
                    <button type="button" className="selected">전체</button>
                    {tags.map(tag => (
                        <button type="button" key={tag}>{tag}</button>
                    ))}
                </div>
            )}

            <div className="cards" ref={parent}>
                {links.slice(0).reverse().map((link, index) => (
                    <LinkContainer key={link.id} link={link} deleteLink={deleteLink} updateLink={updateLink} isSaving={isSaving} />
                ))}
            </div>
        </section>
    )
}
