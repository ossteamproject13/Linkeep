import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* 탭 아이콘 */}
        <link rel="icon" href="/linkeep-icon.png" />
      </Head>
      <body className="bg-page text-ink font-sans">
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
