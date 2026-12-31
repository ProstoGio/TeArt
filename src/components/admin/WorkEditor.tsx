'use client'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { pick, tpl } from '@/lib/format'
import { HERO_SLOTS, TAG_GROUPS, TAG_KEYS, TAGS, workInputSchema, type Localized, type Tag, type TagGroup, type Work, type WorkImage } from '@/lib/schema'
import { deleteWork, saveWork } from '@/lib/server/actions/admin'
import { PhotoField } from './PhotoField'
import { BiField, ErrorSummary, Icon, Problem, both, tx, useAdmin, useRunAction, useUnsavedWarning, type FieldErrors } from './ui'

interface Draft {
  id?: string
  name: Localized
  desc: Localized
  size: string
  price: string
  available: boolean
  visible: boolean
  image: WorkImage | null
  heroSlot: number | null
  tags: Tag[]
}

function toDraft(w: Work | null): Draft {
  if (!w) return { name: { ka: '', en: '' }, desc: { ka: '', en: '' }, size: '', price: '', available: true, visible: true, image: null, heroSlot: null, tags: ['new'] }
  const { order: _order, price, ...rest } = w
  void _order
  return { ...rest, price: price === null ? '' : String(price) }
}

/** "1 200", "1,200", "4,50" or "4.5" → a number; empty → null; anything else → NaN. */
const parsePrice = (s: string) => {
  // A comma or point before exactly three digits separates thousands.
  const v = s.replace(/[\s₾]/g, '').replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.')
  return v === '' ? null : Number(v)
}

export function WorkEditor({ work, rev, works, onClose }: { work: Work | null; rev?: string; works: Work[]; onClose: () => void }) {
  const { t, lang, confirm } = useAdmin()
  const run = useRunAction()
  const dialog = useRef<HTMLDialogElement>(null)
  const initial = useMemo(() => toDraft(work), [work])
  const [draft, setDraft] = useState<Draft>(initial)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [problem, setProblem] = useState('')
  const dirty = uploading || JSON.stringify(draft) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const close = () => {
    if (!dialog.current) return // Closed while a save was still on its way: another editor may be open by now.
    dialog.current.close()
    onClose()
  }
  const requestClose = async () => {
    if (!dirty || (await confirm(t.common.unsaved, t.common.close))) close()
  }

  /* The phone's Back closes the editor instead of changing the page behind it: opening adds a step to the
     history, closing takes it away again. With unsaved changes the step is put back before asking. */
  const back = useRef({ dirty, requestClose })
  useEffect(() => {
    back.current = { dirty, requestClose }
  })
  useEffect(() => {
    dialog.current?.showModal()
    let added = false
    const add = () => {
      window.history.pushState({ editor: true }, '')
      added = true
    }
    add()
    const onBack = () => {
      if (window.history.state?.editor) return
      added = false
      if (back.current.dirty) add()
      back.current.requestClose()
    }
    window.addEventListener('popstate', onBack)
    return () => {
      window.removeEventListener('popstate', onBack)
      if (added) window.history.back()
    }
  }, [])

  const messageFor = (path: string) =>
    path.startsWith('name') ? t.form.errors.name : path === 'price' ? t.form.errors.price : path.startsWith('image') ? t.form.errors.image : t.form.errors.generic
  const keyFor = (path: string) => (path.startsWith('name') ? 'name.ka' : path.startsWith('image') ? 'photo' : path)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving || uploading) return
    setProblem('')
    const price = parsePrice(draft.price)
    const next: FieldErrors = {}
    if (Number.isNaN(price)) next.price = t.form.errors.price
    const candidate = { ...draft, price: Number.isNaN(price) ? null : price }
    const parsed = workInputSchema.safeParse({ ...candidate, id: draft.id ?? 'new-work', order: 0 })
    if (!parsed.success) for (const issue of parsed.error.issues) next[keyFor(issue.path.join('.'))] ??= messageFor(issue.path.join('.'))
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    const result = await run(() => saveWork(candidate, rev), { quiet: true })
    setSaving(false)
    if (result.ok) close()
    else if (result.error.startsWith('invalid:')) {
      const path = result.error.slice('invalid:'.length)
      setErrors({ [keyFor(path)]: messageFor(path) })
    } else setProblem(result.error)
  }

  const remove = async () => {
    if (!draft.id || !(await confirm(tpl(t.works.deleteConfirm, { name: draft.name.ka })))) return
    setProblem('')
    const result = await run(() => deleteWork(draft.id!), { success: t.messages.deleted, quiet: true })
    if (result.ok) close()
    else setProblem(result.error)
  }

  const holder = (slot: number) => works.find((w) => w.heroSlot === slot && w.id !== draft.id)

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="we-title"
      onCancel={(e) => {
        // The photo picker's own "cancel" bubbles up here; only Escape on the dialog closes it.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        requestClose()
      }}
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="sheet-head">
          <h2 id="we-title">{draft.id ? tx.form.titleEdit : tx.form.titleNew}</h2>
          <button type="button" className="icon" onClick={requestClose} aria-label={t.common.close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sheet-body">
          <ErrorSummary errors={errors} title={tx.form.errors.generic} />

          <section className="sect" id="f-photo">
            <h3>{tx.form.photo}</h3>
            <PhotoField image={draft.image} nameHint={draft.id ?? 'work'} onImage={(img) => set('image', img)} onBusy={setUploading} />
            {errors.photo && <p className="ferr">{errors.photo}</p>}
          </section>

          <section className="sect">
            <h3>{tx.form.sectionText}</h3>
            <BiField name="name" label={tx.form.name} value={draft.name} onChange={(v) => set('name', v)} errors={errors} maxLength={80} required />
            <BiField name="desc" label={tx.form.desc} value={draft.desc} onChange={(v) => set('desc', v)} multiline maxLength={400} />
          </section>

          <section className="sect">
            <h3>{tx.form.sectionDetails}</h3>
            <div className="row2">
              <div className="field">
                <label htmlFor="f-size">{tx.form.size}</label>
                <input id="f-size" type="text" autoComplete="off" maxLength={40} placeholder="50 × 37" value={draft.size} onChange={(e) => set('size', e.target.value)} aria-describedby="f-size-hint" />
                <p className="hint" id="f-size-hint">
                  {tx.form.sizeHint}
                </p>
              </div>
              <div className="field">
                <label htmlFor="f-price">{tx.form.price}</label>
                <input id="f-price" type="text" inputMode="decimal" autoComplete="off" value={draft.price} onChange={(e) => set('price', e.target.value)} aria-describedby={errors.price ? 'f-price-err' : 'f-price-hint'} aria-invalid={errors.price ? true : undefined} />
                <p className="hint" id="f-price-hint">
                  {tx.form.priceHint}
                </p>
                {errors.price && (
                  <p className="ferr" id="f-price-err">
                    {errors.price}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="sect" role="group" aria-labelledby="we-tags" aria-describedby="we-tags-hint">
            <h3 id="we-tags">{tx.form.sectionTags}</h3>
            <p className="hint" id="we-tags-hint">
              {tx.form.tagsHint}
            </p>
            {(Object.keys(TAG_GROUPS) as TagGroup[]).map((g) => (
              <div key={g} className="tagset" role="group" aria-labelledby={`we-tags-${g}`}>
                <h4 id={`we-tags-${g}`}>{tx.form.tagGroups[g]}</h4>
                <div className="checks">
                  {(Object.keys(TAG_GROUPS[g]) as Tag[]).map((k) => (
                    <label key={k} className="chk">
                      <input type="checkbox" checked={draft.tags.includes(k)} onChange={(e) => set('tags', TAG_KEYS.filter((x) => (x === k ? e.target.checked : draft.tags.includes(x))))} />
                      {both((_, l) => TAGS[k][l === 'ka' ? 0 : 1])}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="sect">
            <h3>{tx.form.sectionShow}</h3>
            <div className="field">
              <label htmlFor="f-heroSlot">{tx.form.hero}</label>
              <select id="f-heroSlot" value={draft.heroSlot ?? ''} onChange={(e) => set('heroSlot', e.target.value ? Number(e.target.value) : null)} aria-describedby="f-heroSlot-hint">
                <option value="">{t.form.heroNone}</option>
                {HERO_SLOTS.map((n) => {
                  const other = holder(n)
                  return (
                    <option key={n} value={n}>
                      {tpl(t.form.heroSlot, { n }) + (other ? ` (${tpl(t.form.heroReplaces, { name: pick(other.name, lang) })})` : '')}
                    </option>
                  )
                })}
              </select>
              <p className="hint" id="f-heroSlot-hint">
                {tx.form.heroHint}
              </p>
            </div>
            <div className="checks">
              <label className="chk">
                <input type="checkbox" checked={draft.available} onChange={(e) => set('available', e.target.checked)} />
                {tx.works.available}
              </label>
              <label className="chk">
                <input type="checkbox" checked={draft.visible} onChange={(e) => set('visible', e.target.checked)} />
                {tx.works.visible}
              </label>
            </div>
          </section>
        </div>
        <div className="sheet-foot">
          {problem && (
            <p className="ferr" role="alert">
              <Problem error={problem} />
            </p>
          )}
          {draft.id && (
            <button type="button" className="b danger alt grow" onClick={remove}>
              {tx.common.delete}
            </button>
          )}
          <button type="button" className="b alt" onClick={requestClose}>
            {tx.common.cancel}
          </button>
          <button type="submit" className="b" aria-disabled={saving || uploading}>
            {uploading ? tx.form.photoUploading : saving ? tx.common.saving : tx.common.save}
          </button>
        </div>
      </form>
    </dialog>
  )
}
