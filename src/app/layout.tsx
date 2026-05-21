import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '💌 表白小人 — 用最可爱的方式说爱你',
  description: '定制专属卡通形象，写一封心意情书，生成链接转发给TA。这是一场专属你们的告白小剧场。',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  )
}
