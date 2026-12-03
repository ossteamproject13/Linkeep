import { LinkContainer } from '@/components/LinkContainer'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { useState } from 'react'
import { TAGS } from '@/data/tags'

export function Links({
    links,
    deleteLink,
    updateLink,
    isSaving
}) {
    const [parent, enableAnimations] = useAutoAnimate()

    // 선택한 태그 (null이면 전체)
    const [selectedTag, setSelectedTag] = useState(null)

    const shownLinks = selectedTag
        ? links.filter(link => link.tag === selectedTag)
        : links

    return (
        <section className="bookmarks">
            <h1 className="bookmarks-title">내 북마크</h1>

            <div className="tags">
                <button type="button" className={selectedTag === null ? 'selected' : ''} onClick={() => setSelectedTag(null)}>전체</button>
                {TAGS.map(tag => (
                    <button type="button" key={tag} className={selectedTag === tag ? 'selected' : ''} onClick={() => setSelectedTag(tag)}>{tag}</button>
                ))}
            </div>

            <div className="cards" ref={parent}>
                {shownLinks.slice(0).reverse().map((link, index) => (
                    <LinkContainer key={link.id} link={link} deleteLink={deleteLink} updateLink={updateLink} isSaving={isSaving} />
                ))}
            </div>
        </section>
    )
}
