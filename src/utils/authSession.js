export const SESSION_KEY = 'linkeepUser'
export const CODE_KEY = 'linkeepAccessCode'
export const SESSION_ENDED_EVENT = 'linkeep:session-ended'

export function isUsableAccessCode(code) {
    return typeof code === 'string' && Boolean(code.trim()) &&
        code.trim() !== 'undefined' && code.trim() !== 'null'
}

export function isValidSessionUser(user) {
    return Boolean(user && typeof user.id === 'string' && user.id.trim() && Number.isFinite(user.age))
}

export function clearAuthSession() {
    try {
        sessionStorage.removeItem(SESSION_KEY)
        sessionStorage.removeItem(CODE_KEY)
    } catch (error) {
        // The app should still leave the authenticated screen if storage is unavailable.
    }

    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(SESSION_ENDED_EVENT))
    }
}
