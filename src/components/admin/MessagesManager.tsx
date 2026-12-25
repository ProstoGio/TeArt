'use client'
import { useState } from 'react'
import { formatDate, pick } from '@/lib/format'
import { MESSAGE_STATUSES, type Message, type MessageStatus, type Work } from '@/lib/schema'
import { deleteMessage, setMessageStatus } from '@/lib/server/actions/admin'
import { Icon, useAdmin, useRunAction } from './ui'

export function MessagesManager({ messages, works }: { messages: Message[]; works: Work[] }) {
  const { t, lang, confirm } = useAdmin()
  const run = useRunAction()
  const [tab, setTab] = useState<MessageStatus>('new')
  const [busy, setBusy] = useState<string | null>(null)
  const m = t.messages

  const act = async (id: string, fn: () => ReturnType<typeof deleteMessage>, success: string) => {
    if (busy) return
    setBusy(id)
    await run(fn, { success })
    setBusy(null)
  }
  const about = (id: string) => {
    if (id === 'comm') return m.commission
    const work = works.find((w) => w.id === id)
    return work ? pick(work.name, lang) : id === 'other' ? m.other : m.gone
  }

  const list = messages.filter((x) => x.status === tab)
  return (
    <>
      <div className="a-head">
        <h1>{m.title}</h1>
      </div>
      <div className="rtabs" role="group" aria-label={m.title}>
        {MESSAGE_STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={tab === s} onClick={() => setTab(s)}>
            {m[s]}
            <span className="count">{messages.filter((x) => x.status === s).length}</span>
          </button>
        ))}
      </div>
      {!list.length && <p className="empty card">{m.empty[tab]}</p>}
      <ul className="plist">
        {list.map((x) => (
          <li key={x.id} className="card rcard msg" aria-busy={busy === x.id}>
            <header>
              <b>{x.name}</b>
              <small>
                <time dateTime={x.createdAt}>{formatDate(x.createdAt, lang, true)}</time>
              </small>
            </header>
            <p lang={x.lang}>{x.message}</p>
            <dl className="facts">
              <dt>{m.about}</dt>
              <dd>{about(x.about)}</dd>
              {x.phone && (
                <>
                  <dt>{m.phone}</dt>
                  <dd>{x.phone}</dd>
                </>
              )}
              {x.email && (
                <>
                  <dt>{m.email}</dt>
                  <dd>{x.email}</dd>
                </>
              )}
              {x.social && (
                <>
                  <dt>{m.social}</dt>
                  <dd>{x.social}</dd>
                </>
              )}
              <dt>{m.language}</dt>
              <dd>{x.lang === 'ka' ? t.common.ka : t.common.en}</dd>
            </dl>
            {(x.phone || x.email) && (
              <div className="pactions">
                {x.phone && (
                  <>
                    <a className="b small" href={`tel:${x.phone}`}>
                      <Icon name="phone" />
                      {m.call}
                    </a>
                    <a className="b small" href={`https://wa.me/${x.phone.slice(1)}`} target="_blank" rel="noopener">
                      <Icon name="chat" />
                      WhatsApp
                    </a>
                  </>
                )}
                {x.email && (
                  <a className="b small" href={`mailto:${x.email}`}>
                    <Icon name="mail" />
                    {m.write}
                  </a>
                )}
              </div>
            )}
            <div className="pactions">
              {MESSAGE_STATUSES.filter((s) => s !== x.status).map((s) => (
                <button key={s} type="button" className="b alt small" onClick={() => act(x.id, () => setMessageStatus(x.id, s), m.moved)}>
                  {m.move[s]}
                </button>
              ))}
              <span className="spacer" />
              <button
                type="button"
                className="b danger alt small"
                onClick={async () => {
                  if (await confirm(m.deleteConfirm)) await act(x.id, () => deleteMessage(x.id), m.deleted)
                }}
              >
                {t.common.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
