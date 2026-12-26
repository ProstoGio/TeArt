'use client'
import { useSearchParams } from 'next/navigation'
import type { MouseEvent, ReactNode } from 'react'
import { useAdmin } from './ui'

export const ADMIN_TABS = ['works', 'messages', 'info', 'admins'] as const
export type AdminTab = (typeof ADMIN_TABS)[number]

export const isAdminTab = (v: string | null | undefined): v is AdminTab => ADMIN_TABS.includes(v as AdminTab)
export const tabHref = (tab: AdminTab) => (tab === 'works' ? '/admin' : `/admin?tab=${tab}`)

/**
 * The admin's four sections live on one page. All data is loaded once on the server,
 * every panel stays mounted (hidden when inactive), and switching only changes the URL
 * with history.pushState, so it is instant and half-filled forms are kept.
 * Next.js syncs pushState with useSearchParams, so Back/Forward and shared links work too.
 */
export function AdminTabs({
  bar,
  intro,
  outro,
  labels,
  unread,
  panels,
}: {
  bar: ReactNode
  intro: ReactNode
  outro: ReactNode
  labels: Record<AdminTab, ReactNode>
  unread: number
  panels: Record<AdminTab, ReactNode>
}) {
  const { t } = useAdmin()
  const param = useSearchParams().get('tab')
  const active: AdminTab = isAdminTab(param) ? param : 'works'

  const open = (tab: AdminTab) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser handle new-tab / new-window clicks.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (tab !== active) window.history.pushState(null, '', tabHref(tab))
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <header className="a-top">
        {bar}
        <nav className="a-tabs" aria-label={t.title}>
          {ADMIN_TABS.map((tab) => (
            <a key={tab} href={tabHref(tab)} data-tab onClick={open(tab)} aria-current={tab === active ? 'page' : undefined}>
              {labels[tab]}
              {tab === 'messages' && unread > 0 && <span className="count">{unread}</span>}
            </a>
          ))}
        </nav>
      </header>
      <main className="a-main" id="main" tabIndex={-1}>
        {intro}
        {ADMIN_TABS.map((tab) => (
          <div key={tab} className="a-panel" hidden={tab !== active}>
            {panels[tab]}
          </div>
        ))}
        {outro}
      </main>
    </>
  )
}
