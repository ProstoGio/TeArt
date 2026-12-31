'use client'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { formatPrice, pick, tpl } from '@/lib/format'
import { imageSrc, photo } from '@/lib/images'
import type { Topic, Work } from '@/lib/schema'
import { getWorkForEdit, moveWork, setWorkFlag } from '@/lib/server/actions/admin'
import { Icon, Switch, both, tx, useAdmin, useRunAction } from './ui'
import { WorkEditor } from './WorkEditor'

type Flag = 'available' | 'visible'

export function WorksManager({ works, topics: saved }: { works: Work[]; topics: Topic[] }) {
  const { t, lang, toast } = useAdmin()
  const run = useRunAction()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<{ work: Work; rev: string } | 'new' | null>(null)
  // The tags as last changed here; fresh data from the server replaces them.
  const [topics, setTopics] = useState(saved)
  const [seen, setSeen] = useState(saved)
  if (seen !== saved) {
    setSeen(saved)
    setTopics(saved)
  }
  /* A switch shows its new position at once, and until the refreshed list has it too, so it never flickers back. */
  const [pending, setPending] = useState<Record<string, boolean>>({})
  const shownFlag = (w: Work, field: Flag) => pending[`${w.id}:${field}`] ?? w[field]
  useEffect(() => {
    setPending((all) =>
      Object.fromEntries(
        Object.entries(all).filter(([key, value]) => {
          const [id, field] = key.split(':') as [string, Flag]
          const w = works.find((x) => x.id === id)
          return w && w[field] !== value
        }),
      ),
    )
  }, [works])

  const toggle = async (w: Work, field: Flag, value: boolean) => {
    const key = `${w.id}:${field}`
    setPending((all) => ({ ...all, [key]: value }))
    const result = await run(() => setWorkFlag(w.id, field, value))
    if (result.ok) return
    if (result.error === 'invalid:image') toast(t.form.errors.image, 'err')
    setPending(({ [key]: _, ...rest }) => (void _, rest))
  }

  /* The editor opens from the work as stored right now: the list can be a moment behind after a save, and saving
     the form would then undo it. (Actions run one after another, so a switch just changed is in it already.) */
  const [opening, setOpening] = useState<string | null>(null)
  const edit = async (w: Work) => {
    if (opening) return
    setOpening(w.id)
    const result = await run(() => getWorkForEdit(w.id), { success: false, refresh: false })
    setOpening(null)
    if (result.ok) setEditing(result.data)
  }

  const q = query.trim().toLowerCase()
  const shown = works.filter((w) => !q || `${w.name.ka} ${w.name.en}`.toLowerCase().includes(q))

  return (
    <>
      <div className="a-head">
        <h1>{tx.works.title}</h1>
        <input className="search" type="search" aria-label={t.works.search} placeholder={t.works.search} value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
        <button type="button" className="b" onClick={() => setEditing('new')}>
          {both((t) => t.works.add, 'plus')}
        </button>
      </div>
      {!shown.length && <p className="empty card">{works.length ? tx.works.noMatch : tx.works.empty}</p>}
      <ul className="wgrid">
        {shown.map((w, i) => {
          const visible = shownFlag(w, 'visible')
          const name = pick(w.name, lang)
          return (
            <li key={w.id} className={`wcard${visible ? '' : ' off'}`}>
              {/* The picture opens the editor too; the keyboard and screen readers have the button below. */}
              <button type="button" className="wpic" tabIndex={-1} aria-hidden="true" onClick={() => edit(w)}>
                {w.image ? <Image src={imageSrc(photo(w.image))} alt="" width={photo(w.image).width} height={photo(w.image).height} sizes="(max-width: 600px) 46vw, 240px" /> : <Icon name="camera" />}
                <span className="wtags">
                  {w.heroSlot && <span className="tag">{tpl(t.form.heroTag, { n: w.heroSlot })}</span>}
                  {!w.name.en && <span className="tag warn">{t.common.missingEn}</span>}
                </span>
              </button>
              <h2 className="wname" title={name}>
                {name}
              </h2>
              <p className="wmeta">{both((t) => [formatPrice(w.price) || t.works.noPrice, w.size && `${w.size} ${t.works.cm}`].filter(Boolean).join(', '))}</p>
              <Switch checked={shownFlag(w, 'available')} onChange={(v) => toggle(w, 'available', v)} label={tx.works.available} />
              <Switch checked={visible} onChange={(v) => toggle(w, 'visible', v)} label={tx.works.visible} />
              <div className="wtools">
                <button type="button" className="icon" aria-label={`${t.common.earlier}: ${name}`} disabled={i === 0 || !!q} onClick={() => run(() => moveWork(w.id, -1), { success: false })}>
                  <Icon name="left" />
                </button>
                <button type="button" className="icon" aria-label={`${t.common.later}: ${name}`} disabled={i === shown.length - 1 || !!q} onClick={() => run(() => moveWork(w.id, 1), { success: false })}>
                  <Icon name="right" />
                </button>
                <button type="button" className="b alt small" aria-label={`${t.common.edit}: ${name}`} aria-busy={opening === w.id} onClick={() => edit(w)}>
                  {both((t) => t.common.edit, 'edit')}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      {editing && <WorkEditor key={editing === 'new' ? 'new' : editing.work.id} {...(editing === 'new' ? { work: null } : editing)} works={works} topics={topics} onTopics={setTopics} onClose={() => setEditing(null)} />}
    </>
  )
}
