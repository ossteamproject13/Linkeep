import { useEffect, useState } from 'react'
import { publicInfoSource } from '@/data/publicInfo'
import { CODE_KEY, clearAuthSession } from '@/utils/authSession'

export function PolicyPanel({ user, savedUrls, onSave }) {
    const source = publicInfoSource(user.age)
    const [request, setRequest] = useState({ page: 1 })
    const [response, setResponse] = useState(null)
    const current = response?.request === request ? response : null
    const page = current?.data?.page ?? request.page
    const totalPages = response?.totalPages
    const items = current?.data?.items
    const loading = !current

    useEffect(() => {
        const controller = new AbortController()
        async function loadPage() {
            try {
                const res = await fetch(`/api/policies?page=${request.page}`, {
                    headers: {
                        Authorization: `Bearer ${sessionStorage.getItem(CODE_KEY)}`,
                        'X-Linkeep-User': user.id,
                    },
                    signal: controller.signal,
                })
                if (res.status === 401) {
                    // 접근 코드가 더는 유효하지 않으므로 세션을 지워 로그인 화면으로 보낸다.
                    clearAuthSession()
                    return
                }
                if (!res.ok) throw new Error('공공정보를 불러오지 못했습니다.')
                const data = await res.json()
                if (!Array.isArray(data.items)) throw new Error('공공정보 응답을 확인할 수 없습니다.')
                if (!controller.signal.aborted) setResponse({ request, data, totalPages: data.totalPages })
            } catch (error) {
                if (!controller.signal.aborted) {
                    setResponse(previous => ({ request, error: error.message, totalPages: previous?.totalPages }))
                }
            }
        }
        loadPage()
        return () => controller.abort()
    }, [user.id, request])

    return (
        <aside aria-labelledby="policy-heading" className="min-w-0 border border-line border-t-[3px] border-t-[var(--accent)] bg-page px-5 sm:px-6">
            <div className="flex items-baseline justify-between gap-3 border-b border-line py-4">
                <h2 id="policy-heading" className="text-lg font-bold">{source.heading}</h2>
                <span className="shrink-0 text-xs text-sub">{source.provider}</span>
            </div>
            <div aria-busy={loading}>
                {loading && <p role="status" className="py-8 text-sm text-sub">공공정보를 불러오는 중입니다…</p>}
                {current?.error && (
                    <div className="py-6">
                        <p role="alert" className="text-sm text-error">{current.error}</p>
                        <button type="button" className="mt-3 text-sm font-semibold underline" onClick={() => setRequest({ page })}>다시 시도</button>
                    </div>
                )}
                {items?.length === 0 && <p className="py-8 text-sm text-sub">현재 소개할 정보가 없습니다.</p>}
                {items?.map(item => {
                    const saved = savedUrls.has(item.url)
                    return (
                        <article key={item.id} className="border-b border-line py-5">
                            <h3 className="font-bold leading-snug">{item.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-sub line-clamp-3">{item.summary}</p>
                            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                                <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} 자세히 보기 (새 창)`} className="py-1 underline underline-offset-2">자세히 보기</a>
                                <button type="button" disabled={saved} onClick={() => onSave(item)}
                                    aria-label={`${item.title} ${saved ? '저장됨' : '북마크에 저장'}`}
                                    className="py-1 font-semibold hover:underline disabled:text-sub disabled:no-underline">
                                    {saved ? '저장됨' : '북마크에 저장'}
                                </button>
                            </div>
                        </article>
                    )
                })}
            </div>
            <nav aria-label="공공정보 페이지" className="flex items-center justify-between gap-3 py-3 text-sm">
                <button type="button" aria-label="이전 페이지" disabled={loading || page <= 1}
                    onClick={() => setRequest({ page: page - 1 })} className="py-1 hover:underline disabled:text-sub disabled:opacity-50 disabled:no-underline">‹ 이전</button>
                <span aria-live="polite" className="tabular-nums text-sub">{totalPages == null ? '—' : `${totalPages ? page : 0} / ${totalPages}`}</span>
                <button type="button" aria-label="다음 페이지" disabled={loading || !totalPages || page >= totalPages}
                    onClick={() => setRequest({ page: page + 1 })} className="py-1 hover:underline disabled:text-sub disabled:opacity-50 disabled:no-underline">다음 ›</button>
            </nav>
        </aside>
    )
}
