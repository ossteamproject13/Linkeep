import { policyResponse } from '@/server/policyResponse'

export const dynamic = 'force-dynamic'

export function GET(request) {
    return policyResponse(request)
}
