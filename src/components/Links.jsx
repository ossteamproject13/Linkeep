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

    const [listView, setListView] = useState(false)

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
        <section className="library-collection">
            <div className="collection-toolbar">
            <h2>저장한 링크 <span>{links.length}</span></h2>

            <div className="tag-filters">
                <button type="button" className={`py-1.5 text-sm hover:text-ink ${selectedTag === null ? 'text-ink font-semibold underline underline-offset-[6px]' : 'text-sub'}`} aria-pressed={selectedTag === null} onClick={() => setSelectedTag(null)}>전체</button>
                {TAGS.map(tag => (
                    <button type="button" key={tag} className={`py-1.5 text-sm hover:text-ink ${selectedTag === tag ? 'text-ink font-semibold underline underline-offset-[6px]' : 'text-sub'}`} aria-pressed={selectedTag === tag} onClick={() => setSelectedTag(tag)}>{tag}</button>
                ))}
            </div>

            <div className="view-controls">
                    <button type="button" aria-label="격자 보기" aria-pressed={!listView} onClick={() => setListView(false)}>⊞</button>
                    <button type="button" aria-label="목록 보기" aria-pressed={listView} onClick={() => setListView(true)}>☰</button>
                </div>
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,28%)] xl:gap-8">
                <div className={listView ? "bookmark-grid list-view" : "bookmark-grid"} ref={parent}>
                    {cards}
                </div>
                {user && <PolicyPanel key={user.id} user={user} savedUrls={new Set(links.map(link => link.url))} onSave={savePolicy} />}
            </div>
        </section>
    )
}
