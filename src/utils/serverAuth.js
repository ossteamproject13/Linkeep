import { randomBytes, timingSafeEqual } from 'node:crypto'

const ACCESS_CODE_KEY = Symbol.for('linkeep.serverAccessCode')

export function getAccessCode() {
    const configured = process.env.ACCESS_CODE?.trim()

    if (configured && configured !== 'undefined' && configured !== 'null') {
        return configured
    }

    // 배포 환경에서는 서버(인스턴스)마다 코드가 달라지면 로그인한 사용자도 401을 받으므로 필수로 둔다.
    if (process.env.NODE_ENV === 'production') {
        throw new Error('ACCESS_CODE 환경 변수를 설정해 주세요.')
    }

    // 개발 중에는 임시 코드를 만들고, 코드 변경으로 모듈이 다시 로드돼도 유지한다.
    if (!globalThis[ACCESS_CODE_KEY]) {
        globalThis[ACCESS_CODE_KEY] = randomBytes(32).toString('hex')
    }

    return globalThis[ACCESS_CODE_KEY]
}

export function hasValidAccessCode(code) {
    if (typeof code !== 'string' || !code || code === 'undefined' || code === 'null') {
        return false
    }

    const expected = Buffer.from(getAccessCode())
    const actual = Buffer.from(code)

    return expected.length === actual.length && timingSafeEqual(expected, actual)
}
