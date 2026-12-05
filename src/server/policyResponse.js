import { dummyUsers } from '@/data/users'
import { getPolicies } from '@/server/policies'
import { hasValidAccessCode } from '@/utils/serverAuth'

export async function policyResponse(request) {
    const headers = { 'Cache-Control': 'private, no-store', Vary: 'Authorization, X-Linkeep-User' }
    const reply = (body, status) => Response.json(body, { status, headers })
    const code = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
    if (!hasValidAccessCode(code)) return reply({ error: '로그인이 필요합니다.' }, 401)

    const account = dummyUsers.find(user => user.id === request.headers.get('x-linkeep-user'))
    if (!account) return reply({ error: '로그인 계정을 확인해 주세요.' }, 401)

    const query = new URL(request.url).searchParams
    const raw = query.get('page') ?? '1'
    if (query.getAll('page').length > 1 || !/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
        return reply({ error: '올바른 페이지 번호를 입력해 주세요.' }, 400)
    }

    try {
        const result = await getPolicies(account.age, Number(raw))
        // 복지서비스 API는 하루 100건 제한이 있어 CDN에서도 한 시간 동안 재사용한다.
        headers['Cache-Control'] = 'max-age=0, s-maxage=3600, stale-while-revalidate=3600'
        return reply(result, 200)
    } catch (error) {
        console.error('[api/policies]', error)
        return reply({ error: '공공정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.' }, 503)
    }
}
