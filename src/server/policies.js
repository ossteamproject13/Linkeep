import { createHash } from 'node:crypto'
import { load } from 'cheerio/slim'
import { unstable_cache } from 'next/cache'
import { publicInfoSource } from '@/data/publicInfo'

const PAGE_SIZE = 3
const HOUR = 3600
const DAY = 24 * HOUR

// Next의 데이터 캐시에 정제된 목록만 보관한다. 같은 서버의 동시 첫 요청도 합친다.
function cacheSource(name, read, revalidate = HOUR) {
    const inFlight = new Map()
    return unstable_cache(async (...args) => {
        const key = JSON.stringify(args)
        if (!inFlight.has(key)) {
            inFlight.set(key, read(...args).finally(() => inFlight.delete(key)))
        }
        return inFlight.get(key)
    }, ['linkeep-policies-v2', name], { revalidate })
}

async function upstream(endpoint, keyName, key, params) {
    if (!key?.trim()) throw new Error('공공정보 인증키 미설정')
    const url = new URL(endpoint)
    url.search = new URLSearchParams({ ...params, [keyName]: key.trim() })
    const response = await fetch(url, { signal: AbortSignal.timeout(7000), redirect: 'error' })
    if (!response.ok) throw new Error('공공정보 제공기관 응답 오류')
    return response
}

function plainText(value) {
    if (typeof value !== 'string') return ''
    let text = value
    if (/[<&]/.test(value)) {
        const $ = load(value, null, false)
        $('script, style').remove()
        $('br').replaceWith(' ')
        $('p, li, div').append(' ')
        text = $.root().text()
    }
    return text.replace(/\s+/g, ' ').trim()
}

function makeItem(id, name, description, url) {
    const title = plainText(name)
    const text = plainText(description)
    if (!title || !text) return null
    return { id, title, summary: text.length > 180 ? text.slice(0, 179).trimEnd() + '…' : text, url }
}

function sourcePage(total, size, rows) {
    const count = Number(total)
    const pageSize = Number(size)
    if (!Array.isArray(rows) || !Number.isSafeInteger(count) || count < 0 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1) throw new Error('공공정보 목록 형식 오류')
    return { count, pageSize, rows }
}

// 첫 페이지로 전체 건수를 확인한 뒤 나머지 페이지를 concurrency개씩 받는다.
// maxPages를 주면 앞쪽(최신) 페이지까지만 받는다.
async function collectPages(readPage, { concurrency = 3, maxPages = Infinity } = {}) {
    const first = await readPage(1)
    const result = [...first.rows]
    const last = Math.min(Math.ceil(first.count / first.pageSize), maxPages)
    for (let start = 2; start <= last; start += concurrency) {
        const batch = Array.from({ length: Math.min(concurrency, last - start + 1) }, (_, i) => readPage(start + i))
        for (const page of await Promise.all(batch)) result.push(...page.rows)
    }
    // 변환하지 못한 항목(null)은 여기서 빠지므로 화면에 쓰는 목록에는 빈 칸이 없다.
    const unique = new Map()
    for (const item of result) if (item) unique.set(item.id, item)
    return Array.from(unique.values())
}

// 커리어넷은 pageSize와 상관없이 10건씩만 주므로 전체 목록을 한 번에 모아 하루 동안 쓴다.
const careerCatalog = cacheSource('career', () => collectPages(async pageIndex => {
    const res = await upstream('https://www.career.go.kr/cnet/front/openapi/jobs.json',
        'apiKey', process.env.CAREERNET_API_KEY, { pageIndex })
    const data = await res.json()
    const page = sourcePage(data?.count, data?.pageSize, data?.jobs)
    page.rows = page.rows.map(job => {
        if (!job || !/^[1-9]\d*$/.test(job.job_cd)) return null
        // 상세 화면의 seq에는 목록의 내부 seq 대신 직업코드를 전달한다.
        return makeItem(`career:${job.job_cd}`, job.job_nm, job.work,
            `https://www.career.go.kr/cloud/w/job/view?seq=${job.job_cd}`)
    })
    return page
}, { concurrency: 8 }), DAY)

function matchesYouthPolicy(row, age, date) {
    const min = Number(row.sprtTrgtMinAge)
    const max = Number(row.sprtTrgtMaxAge)
    if (min > age || (max > 0 && max < age)) return false
    const end = row.bizPrdEndYmd?.trim()
    if (/^\d{8}$/.test(end) && end < date) return false
    const deadlines = Array.from((row.aplyYmd || '').matchAll(/\d{8}\s*~\s*(\d{8})/g), m => m[1])
    return !deadlines.length || deadlines.some(d => d >= date)
}

// 전체(약 4천 건, 페이지당 1MB 이상)를 받으면 첫 요청이 함수 제한 시간을 넘길 수 있어
// 최신 등록순 앞쪽 1,000건만 받는다. 연령·기간 조건을 거쳐도 수백 건이 남는다.
const YOUTH_PAGE_SIZE = 500
const YOUTH_MAX_PAGES = 2

const youthCatalog = cacheSource('youth', async age => {
    const today = seoulDate().replace(/-/g, '')
    return collectPages(async pageNum => {
        const res = await upstream('https://www.youthcenter.go.kr/go/ythip/getPlcy',
            'apiKeyNm', process.env.YOUTH_POLICY_API_KEY, { rtnType: 'json', pageType: 1, pageNum, pageSize: YOUTH_PAGE_SIZE })
        const data = await res.json()
        if (String(data.resultCode) !== '200') throw new Error('청년정책 응답 오류')
        const result = data.result
        const page = sourcePage(result?.pagging?.totCount, result?.pagging?.pageSize, result?.youthPolicyList)
        page.rows = page.rows.filter(row => row && /^\d+$/.test(row.plcyNo) && matchesYouthPolicy(row, age, today))
            .map(row => makeItem(`youth:${row.plcyNo}`, row.plcyNm, row.plcyExplnCn || row.plcySprtCn,
                `https://www.youthcenter.go.kr/youthPolicy/ythPlcyTotalSearch/ythPlcyDetail/${row.plcyNo}`))
        return page
    }, { maxPages: YOUTH_MAX_PAGES })
})

const welfareCatalog = cacheSource('welfare', () => collectPages(async pageNo => {
    const res = await upstream('https://apis.data.go.kr/B554287/NationalWelfareInformationsV001/NationalWelfarelistV001',
        'serviceKey', process.env.WELFARE_API_KEY, { callTp: 'L', srchKeyCode: '001', pageNo, numOfRows: 500 })
    const $ = load(await res.text(), { xml: true })
    const list = $('wantedList')
    if (!/^0+$/.test(list.children('resultCode').text().trim())) throw new Error('복지서비스 응답 오류')
    const rows = list.children('servList').toArray().map(node => {
        const row = $(node)
        const id = row.children('servId').text().trim()
        if (!/^WLF\d+$/.test(id)) return null
        const item = makeItem(`welfare:${id}`, row.children('servNm').text(), row.children('servDgst').text(),
            `https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=${id}&wlfareInfoReldBztpCd=01`)
        if (!item) return null
        return { ...item, stages: row.children('lifeArray').text().split(',').map(stage => stage.trim()) }
    })
    return sourcePage(list.children('totalCount').text(), list.children('numOfRows').text(), rows)
}))

function seoulDate() {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
}

// 항목 id로 순서를 정한다. 목록이 새로 고쳐져 항목이 추가·삭제돼도 나머지 항목의
// 상대 순서는 그대로라서, 페이지를 넘길 때 같은 항목이 반복되거나 빠지는 일이 드물다.
function pageItems(catalog, requested, source) {
    const total = catalog.length
    const totalPages = Math.ceil(total / PAGE_SIZE)
    const page = Math.min(requested, totalPages) || 1
    const seed = source + seoulDate()
    const rank = item => createHash('sha256').update(seed + ':' + item.id).digest().readUInt32BE(0)
    const ordered = catalog.map(item => ({ item, rank: rank(item) }))
        .sort((a, b) => a.rank - b.rank || (a.item.id < b.item.id ? -1 : 1))
    const start = (page - 1) * PAGE_SIZE
    const items = ordered.slice(start, start + PAGE_SIZE)
        .map(({ item: { id, title, summary, url } }) => ({ id, title, summary, url }))
    return { page, totalPages, total, items }
}

export async function getPolicies(age, pageNumber) {
    const source = publicInfoSource(age)
    let catalog
    if (source.id === 'teen') catalog = await careerCatalog()
    else if (source.id === 'youth') catalog = await youthCatalog(age)
    else catalog = (await welfareCatalog()).filter(item => source.stages.some(stage => item.stages.includes(stage)))
    return pageItems(catalog, pageNumber, source.id)
}
