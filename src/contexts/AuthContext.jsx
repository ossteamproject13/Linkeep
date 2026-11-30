import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const SESSION_KEY = 'linkeepUser'
const CODE_KEY = 'linkeepAccessCode'

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        try {
            const storedUser = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
            const storedCode = sessionStorage.getItem(CODE_KEY)

            // 사용자 정보와 접근 코드가 모두 있어야 로그인 상태로 본다
            setUser(storedUser && storedCode ? storedUser : null)
        } catch (error) {
            setUser(null)
        } finally {
            setIsLoading(false)
        }
    }, [])

    // 아이디와 비밀번호는 서버(/api/login)에서 확인한다
    async function login(id, password) {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, password }),
        })

        if (!response.ok) return false

        const { user: loggedInUser, accessCode } = await response.json()
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser))
        sessionStorage.setItem(CODE_KEY, accessCode)
        setUser(loggedInUser)
        return true
    }

    function logout() {
        try {
            sessionStorage.removeItem(SESSION_KEY)
            sessionStorage.removeItem(CODE_KEY)
        } catch (error) {
            // Storage can be unavailable; still end the in-memory session.
        }

        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const auth = useContext(AuthContext)

    if (!auth) throw new Error('useAuth must be used inside AuthProvider')

    return auth
}
