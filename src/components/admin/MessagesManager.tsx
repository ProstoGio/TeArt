'use client'
import { useState } from 'react'
import { formatDate, pick } from '@/lib/format'
import { MESSAGE_STATUSES, type Message, type MessageStatus, type Work } from '@/lib/schema'
import { deleteMessage, setMessageStatus } from '@/lib/server/actions/admin'
import { Icon, both, tx, useAdmin, useRunAction } from './ui'

export function MessagesManager({ messages, works }: { messages: Message[]; works: Work[] }) {
  const { t, confirm } = useAdmin()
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
  const about = (id: string) =>
    both((d, l) => {
      if (id === 'comm') return d.messages.commission
      const work = works.find((w) => w.id === id)
      return work ? pick(work.name, l) : id === 'other' ? d.messages.other : d.messages.gone
    })

  const list = messages.filter((x) => x.status === tab)
  return (
    <>
      <div className="a-head">
        <h1>{tx.messages.title}</h1>
      </div>
      <div className="rtabs" role="group" aria-label={m.title}>
        {MESSAGE_STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={tab === s} onClick={() => setTab(s)}>
            {tx.messages[s]}
            <span className="count">{messages.filter((x) => x.status === s).length}</span>
          </button>
        ))}
      </div>
      {!list.length && <p className="empty card">{tx.messages.empty[tab]}</p>}
      <ul className="plist">
        {list.map((x) => (
          <li key={x.id} className="card rcard msg" aria-busy={busy === x.id}>
            <header>
              <b>{x.name}</b>
              <small>
                <time dateTime={x.createdAt}>{both((_, l) => formatDate(x.createdAt, l, true))}</time>
              </small>
            </header>
            <p lang={x.lang}>{x.message}</p>
            <dl className="facts">
              <dt>{tx.messages.about}</dt>
              <dd>{about(x.about)}</dd>
              {x.phone && (
                <>
                  <dt>{tx.messages.phone}</dt>
                  <dd>{x.phone}</dd>
                </>
              )}
              {x.email && (
                <>
                  <dt>{tx.messages.email}</dt>
                  <dd>{x.email}</dd>
                </>
              )}
              {x.social && (
                <>
                  <dt>{tx.messages.social}</dt>
                  <dd>{x.social}</dd>
                </>
              )}
              <dt>{tx.messages.language}</dt>
              <dd>{x.lang === 'ka' ? tx.common.ka : tx.common.en}</dd>
            </dl>
            {(x.phone || x.email) && (
              <div className="pactions">
                {x.phone && (
                  <>
                    <a className="b small" href={`tel:${x.phone}`}>
                      {both((d) => d.messages.call, 'phone')}
                    </a>
                    <a className="b small" href={`https://wa.me/${x.phone.slice(1)}`} target="_blank" rel="noopener">
                      <Icon name="chat" />
                      WhatsApp
                    </a>
                  </>
                )}
                {x.email && (
                  <a className="b small" href={`mailto:${x.email}`}>
                    {both((d) => d.messages.write, 'mail')}
                  </a>
                )}
              </div>
            )}
            <div className="pactions">
              {MESSAGE_STATUSES.filter((s) => s !== x.status).map((s) => (
                <button key={s} type="button" className="b alt small" aria-disabled={busy !== null} onClick={() => act(x.id, () => setMessageStatus(x.id, s), m.moved)}>
                  {tx.messages.move[s]}
                </button>
              ))}
              <span className="spacer" />
              <button
                type="button"
                className="b danger alt small"
                aria-disabled={busy !== null}
                onClick={async () => {
                  if (await confirm(m.deleteConfirm)) await act(x.id, () => deleteMessage(x.id), m.deleted)
                }}
              >
                {tx.common.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
