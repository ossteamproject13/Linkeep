import { randomBytes, timingSafeEqual } from 'node:crypto'

const ACCESS_CODE_KEY = Symbol.for('linkeep.serverAccessCode')

export function getAccessCode() {
    const configured = process.env.ACCESS_CODE?.trim()

    if (configured && configured !== 'undefined' && configured !== 'null') {
        return configured
    }

    // Both API routes share this code, including across development reloads.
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
