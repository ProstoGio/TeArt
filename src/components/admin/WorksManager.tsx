'use client'
import Image from 'next/image'
import { useState } from 'react'
import { formatPrice, tpl } from '@/lib/format'
import { imageSrc } from '@/lib/images'
import { TAGS, type Work } from '@/lib/schema'
import { getWorkForEdit, moveWork, setWorkFlag } from '@/lib/server/actions/admin'
import { Icon, Switch, both, tx, useAdmin, useRunAction } from './ui'
import { WorkEditor } from './WorkEditor'

type Flag = 'available' | 'visible'

export function WorksManager({ works }: { works: Work[] }) {
  const { t, toast } = useAdmin()
  const run = useRunAction()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Work | 'new' | null>(null)
  /* Optimistic toggles. Each pending value remembers the stored value it was based on, and is shown
     until the refreshed data arrives (the stored value changes), so a switch never flickers back. */
  const [pending, setPending] = useState<Record<string, { value: boolean; base: boolean }>>({})
  const shownFlag = (w: Work, field: Flag) => {
    const entry = pending[`${w.id}:${field}`]
    return entry && entry.base === w[field] ? entry.value : w[field]
  }

  const toggle = async (w: Work, field: Flag, value: boolean) => {
    const key = `${w.id}:${field}`
    setPending((all) => ({ ...all, [key]: { value, base: w[field] } }))
    const result = await run(() => setWorkFlag(w.id, field, value))
    if (result.ok) return
    if (result.error === 'invalid:image') toast(t.form.errors.image, 'err')
    setPending(({ [key]: _, ...rest }) => (void _, rest))
  }

  /* The editor opens from the work as stored right now (the list can be a moment behind after a save),
     plus any switch change still on its way. Otherwise saving the form could undo the previous save. */
  const [opening, setOpening] = useState<string | null>(null)
  const edit = async (w: Work) => {
    if (opening) return
    setOpening(w.id)
    const result = await run(() => getWorkForEdit(w.id), { success: false, refresh: false })
    setOpening(null)
    if (result.ok) setEditing({ ...result.data, available: shownFlag(result.data, 'available'), visible: shownFlag(result.data, 'visible') })
  }

  const q = query.trim().toLowerCase()
  const shown = works.filter((w) => !q || `${w.name.ka} ${w.name.en}`.toLowerCase().includes(q))

  return (
    <>
      <div className="a-head">
        <h1>{tx.works.title}</h1>
        <button type="button" className="b" onClick={() => setEditing('new')}>
          {both((t) => t.works.add, 'plus')}
        </button>
      </div>
      <div className="field search">
        <label htmlFor="wsearch">{tx.works.search}</label>
        <input id="wsearch" type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
      </div>
      {!shown.length && <p className="empty card">{works.length ? tx.works.noMatch : tx.works.empty}</p>}
      <ul className="plist">
        {shown.map((w, i) => {
          const visible = shownFlag(w, 'visible')
          const name = w.name.ka
          return (
            <li key={w.id} className={`prow${visible ? '' : ' off'}`}>
              <div className="thumb">
                {w.image ? <Image src={imageSrc(w.image)} alt="" width={w.image.width} height={w.image.height} sizes="56px" /> : <Icon name="camera" />}
              </div>
              <div className="pmain">
                <h2 className="pname">
                  {name}
                  {w.name.en ? <small lang="en">{w.name.en}</small> : <span className="tag warn">{tx.common.missingEn}</span>}
                </h2>
                <p className="pmeta">
                  {both((t, l) =>
                    [formatPrice(w.price) || t.works.noPrice, w.size && `${w.size} ${t.works.cm}`, w.heroSlot && tpl(t.form.heroTag, { n: w.heroSlot }), ...w.tags.map((k) => TAGS[k][l === 'ka' ? 0 : 1])].filter(Boolean).join(', '),
                  )}
                </p>
                <div className="toggles">
                  <Switch checked={shownFlag(w, 'available')} onChange={(v) => toggle(w, 'available', v)} label={tx.works.available} />
                  <Switch checked={visible} onChange={(v) => toggle(w, 'visible', v)} label={tx.works.visible} />
                </div>
                <div className="tools">
                  <button type="button" className="icon" aria-label={`${t.common.moveUp}: ${name}`} disabled={i === 0 || !!q} onClick={() => run(() => moveWork(w.id, -1), { success: false })}>
                    <Icon name="up" />
                  </button>
                  <button type="button" className="icon" aria-label={`${t.common.moveDown}: ${name}`} disabled={i === shown.length - 1 || !!q} onClick={() => run(() => moveWork(w.id, 1), { success: false })}>
                    <Icon name="down" />
                  </button>
                  <button type="button" className="b alt small" aria-label={`${t.common.edit}: ${name}`} aria-busy={opening === w.id} onClick={() => edit(w)}>
                    {both((t) => (opening === w.id ? t.common.loading : t.common.edit), 'edit')}
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {editing && <WorkEditor key={editing === 'new' ? 'new' : editing.id} work={editing === 'new' ? null : editing} works={works} onClose={() => setEditing(null)} />}
    </>
  )
}
