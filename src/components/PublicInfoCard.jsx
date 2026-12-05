import { useEffect, useState } from 'react'
import { publicInfoSource } from '@/data/publicInfo'
import { CODE_KEY } from '@/utils/authSession'

export function PublicInfoCard({ age }) {
    const source = publicInfoSource(age)
    const [card, setCard] = useState(null)
    const [message, setMessage] = useState('정보를 불러오는 중입니다.')

    useEffect(() => {
        if (source.id === 'teen') return
        const controller = new AbortController()

        async function loadCard() {
            try {
                const response = await fetch(`/api/public-info?age=${age}`, {
                    headers: { Authorization: `Bearer ${sessionStorage.getItem(CODE_KEY)}` },
                    signal: controller.signal,
                })
                if (!response.ok) throw new Error('공공정보 조회 실패')
                const { card } = await response.json()
                if (controller.signal.aborted) return
                setCard(card)
                if (!card) setMessage('현재 소개할 정보가 없습니다.')
            } catch {
                if (!controller.signal.aborted) setMessage('지금은 정보를 불러올 수 없습니다.')
            }
        }

        loadCard()
        return () => controller.abort()
    }, [age, source])

    return (
        <aside aria-label="공공정보 광고" className="min-w-0 border border-line border-t-2 border-t-[var(--accent)] p-5 min-h-[220px] flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[color:var(--accent)]">공공광고</span>
                {source.provider && <span className="text-sub">{source.provider}</span>}
            </div>
            {source.id === 'teen' ? (
                <>
                    <h2 className="text-base font-semibold">{source.label}</h2>
                    <p className="text-sm text-sub">준비 중입니다.</p>
                </>
            ) : (
                <>
                    <h2 className="text-base font-semibold leading-[1.45]">{card?.title || source.label}</h2>
                    <p className="text-sm leading-[1.6] text-sub line-clamp-3">{card?.summary || message}</p>
                    <a href={card?.url || source.portal} target="_blank" rel="noopener noreferrer"
                        aria-label={card ? `${card.title} 상세 보기 (새 창)` : `${source.provider}에서 보기 (새 창)`}
                        className="mt-auto self-start py-1.5 text-[13px] font-semibold underline underline-offset-4 hover:text-[color:var(--accent)]">
                        {card ? '상세 보기' : `${source.provider}에서 보기`} <span aria-hidden="true">↗</span>
                    </a>
                </>
            )}
        </aside>
    )
}
