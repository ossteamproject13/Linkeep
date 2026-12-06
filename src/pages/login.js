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
            <main className="min-h-screen flex items-center justify-center px-4 py-12">
                <section className="w-full max-w-[420px] border border-line p-8" aria-labelledby="login-heading">
                    <div className="flex items-center justify-center gap-2 mb-8 text-[22px] font-bold">
                        <Image src="/linkeep-icon.png" alt="" width={32} height={32} className="dark:invert" />
                        <span>{publicRuntimeConfig.app_name}</span>
                    </div>

                    <h1 id="login-heading" className="text-2xl font-bold">로그인</h1>
                    <p className="mt-2 text-sm text-sub">아이디와 비밀번호를 입력해 주세요.</p>

                    <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-[18px]" aria-labelledby="login-heading">
                        <div>
                            <label htmlFor="login-id" className="block mb-1.5 text-sm font-semibold">아이디</label>
                            <input
                                id="login-id"
                                className="block w-full h-12 px-4 text-[15px] bg-page border border-field outline-none focus:border-ink disabled:opacity-60"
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
                            <label htmlFor="login-password" className="block mb-1.5 text-sm font-semibold">비밀번호</label>
                            <input
                                id="login-password"
                                className="block w-full h-12 px-4 text-[15px] bg-page border border-field outline-none focus:border-ink disabled:opacity-60"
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

                        {error && <p id="login-error" role="alert" className="text-sm text-error">{error}</p>}

                        <button type="submit" className="h-12 bg-btn text-btn-text font-semibold disabled:opacity-60 disabled:cursor-not-allowed" disabled={isSubmitting || isLoading}>
                            {isSubmitting ? '로그인 중...' : '로그인'}
                        </button>
                    </form>
                </section>
            </main>
        </>
    )
}
