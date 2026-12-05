import { policyResponse } from '@/server/policyResponse'

export const dynamic = 'force-dynamic'

// 기존 한 건 조회를 사용하는 클라이언트도 같은 제공기관 캐시를 사용한다.
export function GET(request) {
    return policyResponse(request, true)
}
