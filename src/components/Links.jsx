import { LinkContainer } from '@/components/LinkContainer'
import { Placeholder } from '@/components/Placeholder'
import { PublicInfoCard } from '@/components/PublicInfoCard'
import { useAuth } from '@/contexts/AuthContext'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { useState } from 'react'
import { TAGS } from '@/data/tags'

export function Links({
    links,
    deleteLink,
    updateLink,
    isSaving,
    isSearching
}) {
    const [parent] = useAutoAnimate()
    const { user } = useAuth()

    // 선택한 태그 (null이면 전체)
    const [selectedTag, setSelectedTag] = useState(null)

    const shownLinks = selectedTag
        ? links.filter(link => link.tag === selectedTag)
        : links

    const cards = shownLinks.slice().reverse().map(link => (
        <LinkContainer key={`bookmark:${link.id}`} link={link} deleteLink={deleteLink} updateLink={updateLink} isSaving={isSaving} />
    ))
    if (!cards.length) {
        cards.push(<Placeholder key="empty" filtered={isSearching || Boolean(selectedTag)} />)
    }
    if (user) {
        cards.splice(1, 0, <PublicInfoCard key={`public-info:${user.age}`} age={user.age} />)
    }

    return (
        <section className="max-w-7xl mx-auto px-8 pt-6 pb-12">
            <h1 className="mb-3 text-2xl font-bold">내 북마크</h1>

            <div className="flex flex-wrap gap-[18px] mb-4">
                <button type="button" className={`py-1.5 text-sm hover:text-ink ${selectedTag === null ? 'text-ink font-semibold underline underline-offset-[6px]' : 'text-sub'}`} onClick={() => setSelectedTag(null)}>전체</button>
                {TAGS.map(tag => (
                    <button type="button" key={tag} className={`py-1.5 text-sm hover:text-ink ${selectedTag === tag ? 'text-ink font-semibold underline underline-offset-[6px]' : 'text-sub'}`} onClick={() => setSelectedTag(tag)}>{tag}</button>
                ))}
            </div>

            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4" ref={parent}>
                {cards}
            </div>
        </section>
    )
}
