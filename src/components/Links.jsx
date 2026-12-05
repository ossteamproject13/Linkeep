import { LinkContainer } from '@/components/LinkContainer'
import { Placeholder } from '@/components/Placeholder'
import { PolicyPanel } from '@/components/PolicyPanel'
import { useAuth } from '@/contexts/AuthContext'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { useState } from 'react'
import { TAGS } from '@/data/tags'

export function Links({
    links,
    deleteLink,
    updateLink,
    isSaving,
    search = '',
    savePolicy
}) {
    const [parent] = useAutoAnimate()
    const { user } = useAuth()

    // 선택한 태그 (null이면 전체)
    const [selectedTag, setSelectedTag] = useState(null)

    const query = search.toLowerCase()
    const shownLinks = links.filter(link =>
        (!selectedTag || link.tag === selectedTag) && (!query || link.title?.toLowerCase().includes(query))
    )

    const cards = shownLinks.slice().reverse().map(link => (
        <LinkContainer key={`bookmark:${link.id}`} link={link} deleteLink={deleteLink} updateLink={updateLink} isSaving={isSaving} />
    ))
    if (!cards.length) {
        cards.push(<div key="empty" className="col-span-full"><Placeholder filtered={Boolean(search || selectedTag)} /></div>)
    }

    return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 pb-12">
            <h1 className="mb-3 text-2xl font-bold">내 북마크</h1>

            <div className="flex flex-wrap gap-[18px] mb-4">
                <button type="button" className={`py-1.5 text-sm hover:text-ink ${selectedTag === null ? 'text-ink font-semibold underline underline-offset-[6px]' : 'text-sub'}`} onClick={() => setSelectedTag(null)}>전체</button>
                {TAGS.map(tag => (
                    <button type="button" key={tag} className={`py-1.5 text-sm hover:text-ink ${selectedTag === tag ? 'text-ink font-semibold underline underline-offset-[6px]' : 'text-sub'}`} onClick={() => setSelectedTag(tag)}>{tag}</button>
                ))}
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,28%)] xl:gap-8">
                <div className="grid min-w-0 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4" ref={parent}>
                    {cards}
                </div>
                {user && <PolicyPanel key={user.id} user={user} savedUrls={new Set(links.map(link => link.url))} onSave={savePolicy} />}
            </div>
        </section>
    )
}
