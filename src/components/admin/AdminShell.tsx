import Link from 'next/link'
import type { ReactNode } from 'react'
import { adminDict } from '@/lib/i18n/admin'
import type { Lang } from '@/lib/schema'
import type { Admin } from '@/lib/server/session'
import { AdminTabs, type AdminTab } from './AdminTabs'
import { both, tx } from './both'
import { Logo } from './Logo'
import { AdminProviders, LangSwitch, SignOutButton } from './ui'

export function AdminShell({ lang, admin, demo, unread, panels }: { lang: Lang; admin: Admin; demo: boolean; unread: number; panels: Record<AdminTab, ReactNode> }) {
  return (
    <AdminProviders lang={lang}>
      <a className="skip" href="#main">
        {tx.nav.skip}
      </a>
      <AdminTabs
        bar={
          <div className="a-bar">
            <Link className="a-brand" href="/admin" translate="no">
              <Logo />
              <small>{tx.nav.admin}</small>
            </Link>
            <div className="a-tools">
              <LangSwitch />
            </div>
          </div>
        }
        labels={{ works: tx.nav.works, messages: tx.nav.messages, info: tx.nav.info, admins: tx.nav.admins }}
        unread={unread}
        panels={panels}
        intro={
          <>
            {demo && <p className="demo">{tx.demo}</p>}
            {/* Secondary actions live here rather than in the header, which has to fit a 360px phone. */}
            <div className="who">
              <span className="who-mail">
                {admin.email}
              </span>
              <span className="who-links">
                <a href="/" target="_blank" rel="noopener">
                  {tx.nav.viewSite}
                </a>
                <SignOutButton />
              </span>
            </div>
          </>
        }
        outro={
          <details className="help">
            <summary>{tx.help.title}</summary>
            <ul>
              {adminDict.ka.help.items.map((_, i) => (
                <li key={i}>{both((t) => t.help.items[i])}</li>
              ))}
            </ul>
          </details>
        }
      />
    </AdminProviders>
  )
}

export function SetupNotice({ lang }: { lang: Lang }) {
  return (
    <main className="login" data-lang={lang}>
      <div className="card">
        <p className="a-brand">
          <Logo />
        </p>
        <h1>{tx.setup.title}</h1>
        <p className="lead">{tx.setup.text}</p>
      </div>
    </main>
  )
}
