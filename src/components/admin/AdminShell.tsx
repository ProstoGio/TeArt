import Link from 'next/link'
import type { ReactNode } from 'react'
import { tpl } from '@/lib/format'
import { adminDict } from '@/lib/i18n/admin'
import type { Lang } from '@/lib/schema'
import type { Admin } from '@/lib/server/session'
import { AdminTabs, type AdminTab } from './AdminTabs'
import { Logo } from './Logo'
import { AdminProviders, LangSwitch, SignOutButton } from './ui'

export function AdminShell({ lang, admin, demo, unread, panels }: { lang: Lang; admin: Admin; demo: boolean; unread: number; panels: Record<AdminTab, ReactNode> }) {
  const t = adminDict[lang]
  return (
    <AdminProviders lang={lang}>
      <a className="skip" href="#main">
        {t.nav.skip}
      </a>
      <AdminTabs
        bar={
          <div className="a-bar">
            <Link className="a-brand" href="/admin" translate="no">
              <Logo />
              <small>{t.nav.admin}</small>
            </Link>
            <div className="a-tools">
              <LangSwitch />
            </div>
          </div>
        }
        navLabel={t.title}
        labels={{ works: t.nav.works, messages: t.nav.messages, info: t.nav.info, admins: t.nav.admins }}
        unread={unread}
        panels={panels}
        intro={
          <>
            {demo && <p className="demo">{t.demo}</p>}
            {/* Secondary actions live here rather than in the header, which has to fit a 360px phone. */}
            <div className="who">
              <span className="who-mail" title={tpl(t.common.signedInAs, { email: admin.email })}>
                {admin.email}
              </span>
              <span className="who-links">
                <a href="/" target="_blank" rel="noopener">
                  {t.nav.viewSite}
                </a>
                <SignOutButton />
              </span>
            </div>
          </>
        }
        outro={
          <details className="help">
            <summary>{t.help.title}</summary>
            <ul>
              {t.help.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        }
      />
    </AdminProviders>
  )
}

export function SetupNotice({ lang }: { lang: Lang }) {
  const t = adminDict[lang]
  return (
    <main className="login">
      <div className="card">
        <p className="a-brand">
          <Logo />
        </p>
        <h1>{t.setup.title}</h1>
        <p className="lead">{t.setup.text}</p>
      </div>
    </main>
  )
}
