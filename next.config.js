/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  publicRuntimeConfig: {
    app_name: 'Linkeep',
    app_short_description: 'AI 북마크',
    description: '링크를 저장하면 AI가 세 줄 요약과 태그를 붙여 주고, 나이에 맞는 공공정보를 보여 주는 북마크 웹앱',
    app_url: 'https://linkeep-nado.vercel.app',
    app_locale: 'ko_KR',
    app_theme_color: '#2d3e7c',
  },
}

module.exports = nextConfig
