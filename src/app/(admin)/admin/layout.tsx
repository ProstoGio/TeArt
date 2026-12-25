import type { Metadata, Viewport } from 'next'
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from 'next/font/google'
import type { ReactNode } from 'react'
import './admin.css'

// The site's own two fonts, downloaded when the site is built.
const serif = Noto_Serif_Georgian({ subsets: ['georgian', 'latin'], variable: '--font-serif-ka', display: 'swap' })
const sans = Noto_Sans_Georgian({ subsets: ['georgian', 'latin'], variable: '--font-sans-ka', display: 'swap' })

export const metadata: Metadata = {
  title: 'TeArt admin',
  robots: { index: false, follow: false },
  icons: { icon: '/brand/icon.svg', apple: '/brand/icon-180.png' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#A78760' }

/** The admin shares no CSS or scripts with the public page. */
/** Runs before anything is drawn: tells the loading screen which tab is opening. */
const markTab = "document.documentElement.dataset.tab=new URLSearchParams(location.search).get('tab')||'works'"

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ka" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <body className="admin">
        <script dangerouslySetInnerHTML={{ __html: markTab }} />
        {children}
      </body>
    </html>
  )
}
