import { load } from 'cheerio'
import { publicInfoSource } from '@/data/publicInfo'
import { hasValidAccessCode } from '@/utils/serverAuth'

const CACHE_MS = 60 * 60 * 1000
const listsByAge = new Map()

function plainText(value) {
    if (typeof value !== 'string') return ''
    const $ = load(value, null, false)
    $('script, style').remove()
    $('br').replaceWith(' ')
    $('p, li, div').append(' ')
    return $.root().text().replace(/\s+/g, ' ').trim()
}

function makeCard(rawTitle, rawSummary, url) {
    const title = plainText(rawTitle)
    const summary = plainText(rawSummary)
    if (!title || !summary) return null
    return { title, summary: summary.length > 180 ? summary.slice(0, 179).trimEnd() + '…' : summary, url }
}

async function fetchList(endpoint, params) {
    const url = new URL(endpoint)
    url.search = new URLSearchParams(params).toString()
    const response = await fetch(url, { signal: AbortSignal.timeout(7000), redirect: 'error' })
    if (!response.ok) throw new Error('공공정보 조회 실패')
    return response
}

function isCurrentYouthPolicy(row, age, today) {
    const minAge = Number(row.sprtTrgtMinAge)
    const maxAge = Number(row.sprtTrgtMaxAge)
    if (minAge > age || (maxAge > 0 && maxAge < age)) return false

    const end = row.bizPrdEndYmd?.trim()
    if (/^\d{8}$/.test(end) && end < today) return false

    // 여러 차례 모집하는 경우 마지막 접수 기간까지 노출한다.
    const deadlines = Array.from((row.aplyYmd || '').matchAll(/\d{8}\s*~\s*(\d{8})/g), match => match[1])
    return !deadlines.length || deadlines.some(date => date >= today)
}

async function youthPolicies(age) {
    const key = process.env.YOUTH_POLICY_API_KEY
    if (!key) throw new Error('청년정책 인증키 미설정')
    const response = await fetchList('https://www.youthcenter.go.kr/go/ythip/getPlcy', {
        apiKeyNm: key, rtnType: 'json', pageType: '1', pageNum: '1', pageSize: '50',
    })
    const data = await response.json()
    const rows = data.result?.youthPolicyList
    if (String(data.resultCode) !== '200' || !Array.isArray(rows)) throw new Error('청년정책 응답 오류')

    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()).replace(/-/g, '')
    return rows.filter(row => row && /^\d+$/.test(row.plcyNo) && isCurrentYouthPolicy(row, age, today))
        .map(row => makeCard(row.plcyNm, row.plcyExplnCn || row.plcySprtCn,
            `https://www.youthcenter.go.kr/youthPolicy/ythPlcyTotalSearch/ythPlcyDetail/${row.plcyNo}`))
        .filter(Boolean)
}

async function welfareServices(age) {
    const key = process.env.WELFARE_API_KEY
    if (!key) throw new Error('복지서비스 인증키 미설정')
    const response = await fetchList('https://apis.data.go.kr/B554287/NationalWelfareInformationsV001/NationalWelfarelistV001', {
        serviceKey: key, callTp: 'L', srchKeyCode: '001', age: String(age), pageNo: '1', numOfRows: '50',
    })
    const $ = load(await response.text(), { xml: true })
    const list = $('wantedList')
    if (!/^0+$/.test(list.children('resultCode').text().trim())) throw new Error('복지서비스 응답 오류')

    return list.children('servList').toArray().map(node => {
        const row = $(node)
        const id = row.children('servId').text().trim()
        if (!/^WLF\d+$/.test(id)) return null
        const url = `https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=${id}&wlfareInfoReldBztpCd=01`
        return makeCard(row.children('servNm').text(), row.children('servDgst').text(), url)
    }).filter(Boolean)
}

function candidatesFor(age, source) {
    const cached = listsByAge.get(age)
    if (cached && Date.now() < cached.expires) return cached.promise

    // 목록만 재사용해 호출 한도를 아끼고, 카드 선택은 요청마다 새로 한다.
    const promise = source.id === 'youth' ? youthPolicies(age) : welfareServices(age)
    listsByAge.set(age, { expires: Date.now() + CACHE_MS, promise })
    promise.catch(() => listsByAge.delete(age))
    return promise
}

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store')
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET')
        return res.status(405).end()
    }
    const code = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
    if (!hasValidAccessCode(code)) return res.status(401).end()

    const rawAge = req.query.age
    const age = Number(rawAge)
    if (typeof rawAge !== 'string' || !/^\d{1,3}$/.test(rawAge) || age > 120) {
        return res.status(400).end()
    }

    const source = publicInfoSource(age)
    if (source.id === 'teen') return res.status(200).json({ card: null })

    try {
        const candidates = await candidatesFor(age, source)
        const card = candidates[Math.floor(Math.random() * candidates.length)] || null
        return res.status(200).json({ card })
    } catch {
        return res.status(503).json({ error: '공공정보를 불러올 수 없습니다.' })
    }
}
