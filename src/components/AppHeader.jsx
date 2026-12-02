import { publicRuntimeConfig } from "next.config"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"

const THEME_OPTIONS = [
    { value: 'auto', label: 'Auto (system default)' },
    { value: 'default', label: 'Default (light mode)' },
    { value: 'dark', label: 'Dark' },
]

// 테마 값에 맞게 html에 dark 클래스를 붙이거나 뗌. 어두운 화면이면 true를 돌려줌
function applyTheme(theme) {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const dark = theme === 'dark' || (theme === 'auto' && systemDark)
    document.documentElement.classList.toggle('dark', dark)
    return dark
}

export function AppHeader() {
    const { user, logout } = useAuth()
    const [theme, setTheme] = useState('default')
    const [isDark, setIsDark] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef(null)

    // 처음 열 때 저장해 둔 테마를 불러옴
    useEffect(() => {
        const saved = localStorage.getItem('hs_theme') || 'default'
        setTheme(saved)
        setIsDark(applyTheme(saved))
    }, [])

    // Auto일 때는 컴퓨터 설정이 바뀌면 따라 바꿈
    useEffect(() => {
        if (theme !== 'auto') return

        const media = window.matchMedia('(prefers-color-scheme: dark)')
        const onChange = () => setIsDark(applyTheme('auto'))
        media.addEventListener('change', onChange)
        return () => media.removeEventListener('change', onChange)
    }, [theme])

    // 메뉴가 열려 있을 때 바깥을 클릭하면 닫음
    useEffect(() => {
        if (!menuOpen) return

        const onClick = (event) => {
            if (!menuRef.current.contains(event.target)) setMenuOpen(false)
        }
        document.addEventListener('mousedown', onClick)
        return () => document.removeEventListener('mousedown', onClick)
    }, [menuOpen])

    function chooseTheme(value) {
        setTheme(value)
        setIsDark(applyTheme(value))
        localStorage.setItem('hs_theme', value)
        setMenuOpen(false)
    }

    return (
        <header className="header">
            <div className="header-inner">
                <div className="header-left">
                    <Link href="/" className="header-logo">
                        <Image src="/linkeep-icon.png" alt="" width={22} height={22} />
                        <span>{publicRuntimeConfig.app_name}</span>
                    </Link>

                    <div className="theme" ref={menuRef}>
                        <button type="button" className="theme-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="테마 선택">
                            {isDark ? (
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                                    <path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z" />
                                </svg>
                            ) : (
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                                    <path d="M6 .278a.768.768 0 0 1 .08.858 7.208 7.208 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277.527 0 1.04-.055 1.533-.16a.787.787 0 0 1 .81.316.733.733 0 0 1-.031.893A8.349 8.349 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.752.752 0 0 1 6 .278zM4.858 1.311A7.269 7.269 0 0 0 1.025 7.71c0 4.02 3.279 7.276 7.319 7.276a7.316 7.316 0 0 0 5.205-2.162c-.337.042-.68.063-1.029.063-4.61 0-8.343-3.714-8.343-8.29 0-1.167.242-2.278.681-3.286z" />
                                </svg>
                            )}
                        </button>

                        {menuOpen && (
                            <div className="theme-menu">
                                {THEME_OPTIONS.map(option => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        className={option.value === theme ? 'selected' : ''}
                                        onClick={() => chooseTheme(option.value)}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <nav className="header-menu">
                    <Link href="/about">About</Link>
                    {user && (
                        <>
                            <span>{user.id} 님</span>
                            <button type="button" onClick={logout}>로그아웃</button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    )
}
