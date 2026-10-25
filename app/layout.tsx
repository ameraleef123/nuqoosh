import type { Metadata, Viewport } from 'next'
import { PRELOAD_FONTS } from '@/lib/fonts'
import { BootScript } from '@/components/boot-script'
import { Providers } from '@/components/providers'
import './fonts.css'
import './globals.css'
import './templates.css'
import './effects.css'

export const metadata: Metadata = {
  title: 'نُقوش — موقعك الشخصي بالعربية من سيرتك الذاتية',
  description:
    'ارفع سيرتك الذاتية، واختر قالبًا، وانشر موقعك الشخصي بالعربية برابطٍ يحمل اسمك. دون حساب، لكلّ العالم العربي.',
  applicationName: 'نُقوش',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Never disable zoom.
  maximumScale: 5,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Arabic is the source language, so rtl/ar is the served default.
    // The toggle rewrites both attributes; suppressHydrationWarning covers the
    // boot script having already done so from localStorage.
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        {PRELOAD_FONTS.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body>
        <BootScript />
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
