'use client'
import { useState, type FormEvent } from 'react'
import { formatDate, tpl } from '@/lib/format'
import type { AdminRow } from '@/lib/server/admins'
import { adminPasswordLink, inviteAdmin, removeAdmin } from '@/lib/server/actions/admin'
import { both, tx, useAdmin, useRunAction } from './ui'

export function AdminsManager({ admins, myUid }: { admins: AdminRow[]; myUid: string }) {
  const { t, confirm, toast } = useAdmin()
  const run = useRunAction()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [shared, setShared] = useState<{ email: string; link: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const a = t.admins

  const showLink = (data: { email: string; link: string }) => {
    setShared(data)
    setCopied(false)
  }

  const onInvite = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    const result = await run(() => inviteAdmin(email), { success: false })
    setBusy(false)
    if (result.ok) {
      setEmail('')
      showLink(result.data)
    } else if (result.error === 'invalid:email') setError(a.errors.email)
  }

  const onNewLink = async (uid: string) => {
    const result = await run(() => adminPasswordLink(uid), { success: false, refresh: false })
    if (result.ok) showLink(result.data)
  }

  const onRemove = async (row: AdminRow) => {
    if (!(await confirm(tpl(a.removeConfirm, { email: row.email })))) return
    const result = await run(() => removeAdmin(row.uid), { success: false })
    if (!result.ok && (result.error === 'self' || result.error === 'last')) toast(a.errors[result.error], 'err')
  }

  const copy = async () => {
    if (!shared) return
    try {
      await navigator.clipboard.writeText(shared.link)
      setCopied(true)
    } catch {
      /* the link stays visible and selectable */
    }
  }

  return (
    <>
      <div className="a-head">
        <h1>{tx.admins.title}</h1>
      </div>
      <p className="policy">{tx.admins.lead}</p>

      {shared && (
        <section className="sect" aria-live="polite">
          <h3>{both((d) => tpl(d.admins.linkTitle, { email: shared.email }))}</h3>
          <p className="hint">{tx.admins.linkHint}</p>
          <input type="text" readOnly value={shared.link} aria-label={a.copy} onFocus={(e) => e.currentTarget.select()} style={{ margin: '.75rem 0' }} />
          <button type="button" className="b" onClick={copy}>
            {copied ? tx.admins.copied : tx.admins.copy}
          </button>
        </section>
      )}

      <ul className="plist">
        {admins.map((row) => (
          <li key={row.uid} className="card rcard">
            <header>
              <b>
                {row.email}
                {row.uid === myUid && <> ({tx.admins.you})</>}
              </b>
            </header>
            <small>
              {both(({ admins: d }, l) => (!row.hasPassword ? d.waiting : row.lastSignIn ? tpl(d.lastSignIn, { date: formatDate(row.lastSignIn, l) }) : d.never))}
            </small>
            <div className="pactions">
              <button type="button" className="b alt small" onClick={() => onNewLink(row.uid)}>
                {tx.admins.newLink}
              </button>
              <span className="spacer" />
              {row.uid !== myUid && (
                <button type="button" className="b danger alt small" onClick={() => onRemove(row)}>
                  {tx.admins.remove}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <form className="sect" style={{ marginTop: '1.25rem' }} onSubmit={onInvite} noValidate>
        <h3>{tx.admins.addTitle}</h3>
        <div className="field">
          <label htmlFor="f-admin-email">{tx.admins.email}</label>
          <input
            id="f-admin-email"
            type="email"
            inputMode="email"
            autoComplete="off"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'f-admin-email-err' : undefined}
          />
          {error && (
            <p className="ferr" id="f-admin-email-err">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="b" aria-disabled={busy}>
          {busy ? tx.admins.adding : tx.admins.add}
        </button>
      </form>
    </>
  )
}
