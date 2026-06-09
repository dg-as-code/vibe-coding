import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Source_Sans_3, Bricolage_Grotesque, Geist_Mono } from 'next/font/google'
import './globals.css'

const sourceSans = Source_Sans_3({
  variable: '--font-source-sans',
  subsets: ['latin'],
})
const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
})
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Iputinga Conectada',
  description:
    'Plataforma comunitária para moradores da Iputinga registrarem e acompanharem problemas urbanos do bairro.',
  generator: 'v0.app',
}

export const viewport = {
  themeColor: '#2f8f5b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${sourceSans.variable} ${bricolage.variable} ${geistMono.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
