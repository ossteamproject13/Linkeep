import { useState } from 'react'
import { useRouter } from 'next/router'
import { NextSeo } from 'next-seo'
import Image from 'next/image'
import { publicRuntimeConfig } from 'next.config'
import { useAuth } from '@/contexts/AuthContext'

export default function Login() {
    const router = useRouter()
    const { login, isLoading } = useAuth()
    const [id, setId] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        if (isSubmitting || isLoading) return

        setError('')

        setIsSubmitting(true)

        try {
            if (!(await login(id, password))) {
                setError('아이디 또는 비밀번호가 올바르지 않습니다.')
                return
            }

            setPassword('')
            await router.replace('/')
        } catch (error) {
            setError('로그인하지 못했습니다. 다시 시도해 주세요.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <>
            <NextSeo title={`로그인 — ${publicRuntimeConfig.app_name}`} />
            <main className="login">
                <section className="login-box" aria-labelledby="login-heading">
                    <div className="login-logo">
                        <Image src="/linkeep-icon.png" alt="" width={32} height={32} />
                        <span>{publicRuntimeConfig.app_name}</span>
                    </div>

                    <h1 id="login-heading">로그인</h1>
                    <p className="login-desc">아이디와 비밀번호를 입력해 주세요.</p>

                    <form onSubmit={handleSubmit} className="login-form" aria-labelledby="login-heading">
                        <div>
                            <label htmlFor="login-id">아이디</label>
                            <input
                                id="login-id"
                                name="id"
                                type="text"
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                placeholder="아이디를 입력하세요"
                                value={id}
                                onChange={event => { setId(event.target.value); setError('') }}
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? 'login-error' : undefined}
                                disabled={isSubmitting || isLoading}
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="login-password">비밀번호</label>
                            <input
                                id="login-password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="비밀번호를 입력하세요"
                                value={password}
                                onChange={event => { setPassword(event.target.value); setError('') }}
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? 'login-error' : undefined}
                                disabled={isSubmitting || isLoading}
                                required
                            />
                        </div>

                        {error && <p id="login-error" role="alert" className="login-error">{error}</p>}

                        <button type="submit" disabled={isSubmitting || isLoading}>
                            {isSubmitting ? '로그인 중...' : '로그인'}
                        </button>
                    </form>
                </section>
            </main>
        </>
    )
}
