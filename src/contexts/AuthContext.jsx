import { createContext, useContext, useEffect, useState } from 'react'
import { SESSION_KEY, CODE_KEY, SESSION_ENDED_EVENT, isUsableAccessCode, isValidSessionUser, clearAuthSession } from '@/utils/authSession'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const handleSessionEnded = () => setUser(null)
        window.addEventListener(SESSION_ENDED_EVENT, handleSessionEnded)

        try {
            const storedUser = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
            const storedCode = sessionStorage.getItem(CODE_KEY)

            if (isValidSessionUser(storedUser) && isUsableAccessCode(storedCode)) {
                setUser({ id: storedUser.id, age: storedUser.age })
            } else {
                clearAuthSession()
                setUser(null)
            }
        } catch (error) {
            clearAuthSession()
            setUser(null)
        } finally {
            setIsLoading(false)
        }

        return () => window.removeEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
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

        if (!isValidSessionUser(loggedInUser) || !isUsableAccessCode(accessCode)) {
            clearAuthSession()
            throw new Error('로그인 응답에 유효한 접근 코드가 없습니다.')
        }

        const sessionUser = { id: loggedInUser.id, age: loggedInUser.age }
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
            sessionStorage.setItem(CODE_KEY, accessCode)
        } catch (error) {
            clearAuthSession()
            throw error
        }

        setUser(sessionUser)
        return true
    }

    function logout() {
        clearAuthSession()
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
