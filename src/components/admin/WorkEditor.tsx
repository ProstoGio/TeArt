'use client'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { pick, tpl } from '@/lib/format'
import { HERO_SLOTS, workInputSchema, type Localized, type Work, type WorkImage } from '@/lib/schema'
import { deleteWork, saveWork } from '@/lib/server/actions/admin'
import { PhotoField } from './PhotoField'
import { BiField, ErrorSummary, Icon, useAdmin, useRunAction, useUnsavedWarning, type FieldErrors } from './ui'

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
}

function toDraft(w: Work | null): Draft {
  if (!w) return { name: { ka: '', en: '' }, desc: { ka: '', en: '' }, size: '', price: '', available: true, visible: true, image: null, heroSlot: null }
  const { order: _order, price, ...rest } = w
  void _order
  return { ...rest, price: price === null ? '' : String(price) }
}

/** "1 200", "4,50" or "4.5" → a number; empty → null; anything else → NaN. */
const parsePrice = (s: string) => {
  const v = s.replace(/[\s₾]/g, '').replace(',', '.')
  return v === '' ? null : Number(v)
}

export function WorkEditor({ work, works, onClose }: { work: Work | null; works: Work[]; onClose: () => void }) {
  const { t, lang, confirm } = useAdmin()
  const run = useRunAction()
  const dialog = useRef<HTMLDialogElement>(null)
  const initial = useMemo(() => toDraft(work), [work])
  const [draft, setDraft] = useState<Draft>(initial)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const close = () => {
    dialog.current?.close()
    onClose()
  }
  const requestClose = async () => {
    if (!dirty || (await confirm(t.common.unsaved, t.common.close))) close()
  }

  const messageFor = (path: string) =>
    path.startsWith('name') ? t.form.errors.name : path === 'price' ? t.form.errors.price : path.startsWith('image') ? t.form.errors.image : t.form.errors.generic
  const keyFor = (path: string) => (path.startsWith('name') ? 'name.ka' : path.startsWith('image') ? 'photo' : path)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const price = parsePrice(draft.price)
    const next: FieldErrors = {}
    if (Number.isNaN(price)) next.price = t.form.errors.price
    const candidate = { ...draft, price: Number.isNaN(price) ? null : price }
    const parsed = workInputSchema.safeParse({ ...candidate, id: draft.id ?? 'new-work', order: 0 })
    if (!parsed.success) for (const issue of parsed.error.issues) next[keyFor(issue.path.join('.'))] ??= messageFor(issue.path.join('.'))
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    const result = await run(() => saveWork(candidate))
    setSaving(false)
    if (result.ok) close()
    else if (result.error.startsWith('invalid:')) {
      const path = result.error.slice('invalid:'.length)
      setErrors({ [keyFor(path)]: messageFor(path) })
    }
  }

  const remove = async () => {
    if (!draft.id || !(await confirm(tpl(t.works.deleteConfirm, { name: draft.name.ka })))) return
    if ((await run(() => deleteWork(draft.id!))).ok) close()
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
          <h2 id="we-title">{draft.id ? t.form.titleEdit : t.form.titleNew}</h2>
          <button type="button" className="icon" onClick={requestClose} aria-label={t.common.close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sheet-body">
          <ErrorSummary errors={errors} title={t.form.errors.generic} />

          <section className="sect" id="f-photo">
            <h3>{t.form.photo}</h3>
            <PhotoField image={draft.image} nameHint={draft.id ?? 'work'} onImage={(img) => set('image', img)} />
            {errors.photo && <p className="ferr">{errors.photo}</p>}
          </section>

          <section className="sect">
            <h3>{t.form.sectionText}</h3>
            <BiField name="name" label={t.form.name} value={draft.name} onChange={(v) => set('name', v)} errors={errors} maxLength={80} required />
            <BiField name="desc" label={t.form.desc} value={draft.desc} onChange={(v) => set('desc', v)} multiline maxLength={400} />
          </section>

          <section className="sect">
            <h3>{t.form.sectionDetails}</h3>
            <div className="row2">
              <div className="field">
                <label htmlFor="f-size">{t.form.size}</label>
                <input id="f-size" type="text" autoComplete="off" maxLength={40} placeholder="50 × 37" value={draft.size} onChange={(e) => set('size', e.target.value)} aria-describedby="f-size-hint" />
                <p className="hint" id="f-size-hint">
                  {t.form.sizeHint}
                </p>
              </div>
              <div className="field">
                <label htmlFor="f-price">{t.form.price}</label>
                <input id="f-price" type="text" inputMode="decimal" autoComplete="off" value={draft.price} onChange={(e) => set('price', e.target.value)} aria-describedby={errors.price ? 'f-price-err' : 'f-price-hint'} aria-invalid={errors.price ? true : undefined} />
                <p className="hint" id="f-price-hint">
                  {t.form.priceHint}
                </p>
                {errors.price && (
                  <p className="ferr" id="f-price-err">
                    {errors.price}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="sect">
            <h3>{t.form.sectionShow}</h3>
            <div className="field">
              <label htmlFor="f-heroSlot">{t.form.hero}</label>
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
                {t.form.heroHint}
              </p>
            </div>
            <div className="checks">
              <label className="chk">
                <input type="checkbox" checked={draft.available} onChange={(e) => set('available', e.target.checked)} />
                {t.works.available}
              </label>
              <label className="chk">
                <input type="checkbox" checked={draft.visible} onChange={(e) => set('visible', e.target.checked)} />
                {t.works.visible}
              </label>
            </div>
          </section>
        </div>
        <div className="sheet-foot">
          {draft.id && (
            <button type="button" className="b danger alt grow" onClick={remove}>
              {t.common.delete}
            </button>
          )}
          <button type="button" className="b alt" onClick={requestClose}>
            {t.common.cancel}
          </button>
          <button type="submit" className="b" aria-disabled={saving}>
            {saving ? t.common.saving : t.common.save}
          </button>
        </div>
      </form>
    </dialog>
  )
}
