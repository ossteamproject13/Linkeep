import '@/styles/globals.css'
import { useEffect } from 'react'
import { applyTheme } from '@/utils/common'
import { NextSeo, DefaultSeo } from 'next-seo'
import { publicRuntimeConfig } from 'next.config'
import { AuthProvider } from '@/contexts/AuthContext'
import { AuthGuard } from '@/components/AuthGuard'

export default function App({ Component, pageProps }) {
  // 헤더가 없는 페이지(로그인)에서도 저장된 테마를 적용
  useEffect(() => {
    applyTheme(localStorage.getItem('hs_theme') || 'default')
  }, [])

  return (
    <>
      <NextSeo
        description={publicRuntimeConfig.description}
        themeColor={publicRuntimeConfig.app_theme_color}
      />

      <DefaultSeo
        openGraph={{
          type: 'application',
          locale: publicRuntimeConfig.app_locale,
          url: publicRuntimeConfig.app_url,
          siteName: publicRuntimeConfig.app_name + ' — ' + publicRuntimeConfig.app_short_description,
          images: [
            { url: publicRuntimeConfig.app_url + '/linksnatch-cover.png' },
          ],
        }}
        twitter={{
          handle: publicRuntimeConfig.app_creator,
          site: publicRuntimeConfig.app_creator,
          creator: publicRuntimeConfig.app_creator,
          cardType: 'summary_large_image',
        }}
      />

      <AuthProvider>
        <AuthGuard>
          <Component {...pageProps} />
        </AuthGuard>
      </AuthProvider>
    </>
  )
}
