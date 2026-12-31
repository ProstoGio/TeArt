'use client'
import { useState, type FormEvent, type ReactNode } from 'react'
import { changesBetween, settingsSchema, TEXTS, withChanges, type SiteSettings, type TextKey } from '@/lib/schema'
import { saveSettings } from '@/lib/server/actions/admin'
import { BiField, ErrorSummary, tx, useAdmin, useRunAction, useUnsavedWarning, type FieldErrors } from './ui'

/** The texts in the order they appear on the page. */
const SECTIONS: { id: 'top' | 'commission' | 'contactPart' | 'workView' | 'bottom'; keys: TextKey[] }[] = [
  { id: 'top', keys: ['line', 'worksTitle'] },
  { id: 'workView', keys: ['technique', 'edition'] },
  { id: 'commission', keys: ['commissionTitle', 'commissionLead', 'step1Title', 'step1Text', 'step2Title', 'step2Text', 'step3Title', 'step3Text', 'commissionButton'] },
  { id: 'contactPart', keys: ['contactTitle', 'contactLead', 'artist', 'about'] },
  { id: 'bottom', keys: ['footer', 'searchText'] },
]

/** Moves a draft onto a newer version of the texts: what was typed stays, everything else follows the newer one. */
const rebase = (draft: SiteSettings, from: SiteSettings, to: SiteSettings) => withChanges(to, changesBetween(from, draft))

export function InfoForm({ settings }: { settings: SiteSettings }) {
  const { t } = useAdmin()
  const run = useRunAction()
  const [saved, setSaved] = useState(settings)
  const [draft, setDraft] = useState(settings)
  const [seen, setSeen] = useState(settings)
  // Fresh data from the server (after any save, here or in another window).
  if (seen !== settings) {
    setSeen(settings)
    setSaved(settings)
    setDraft(rebase(draft, saved, settings))
  }
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  useUnsavedWarning(JSON.stringify(draft) !== JSON.stringify(saved))

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const messageFor = (path: string) =>
    path.startsWith('texts') ? t.info.errors.text
      : path === 'phone' || path === 'whatsapp' ? t.info.errors.phone
        : path === 'email' ? t.info.errors.email
          : path.startsWith('social') ? t.info.errors.url
            : t.form.errors.generic
  // "texts.line.ka" is the field "line.ka" on the page.
  const keyFor = (path: string) => path.replace(/^texts\./, '')

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const clean = (v: string) => v.replace(/[\s()-]/g, '')
    const candidate = { ...draft, phone: clean(draft.phone), whatsapp: clean(draft.whatsapp) }
    const parsed = settingsSchema.safeParse(candidate)
    const next: FieldErrors = {}
    if (!parsed.success) for (const issue of parsed.error.issues) next[keyFor(issue.path.join('.'))] ??= messageFor(issue.path.join('.'))
    setErrors(next)
    if (!parsed.success) return
    setSaving(true)
    const result = await run(() => saveSettings(changesBetween(saved, parsed.data)))
    setSaving(false)
    if (result.ok) {
      setSaved(result.data)
      // Letters typed while it was being saved stay.
      setDraft((now) => rebase(now, draft, result.data))
    } else if (result.error.startsWith('invalid:')) {
      const path = result.error.slice('invalid:'.length)
      setErrors({ [keyFor(path)]: messageFor(path) })
    }
  }

  const field = (key: string, label: ReactNode, value: string, onChange: (v: string) => void, type: 'text' | 'tel' | 'email' | 'url', hint?: ReactNode) => {
    const id = `f-${key.replace('.', '-')}`
    const err = errors[key]
    return (
      <div className="field" key={key}>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          type={type}
          inputMode={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={type === 'url' ? 'https://…' : undefined}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={err ? true : undefined}
          aria-describedby={[hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined}
        />
        {hint && (
          <p className="hint" id={`${id}-hint`}>
            {hint}
          </p>
        )}
        {err && (
          <p className="ferr" id={`${id}-err`}>
            {err}
          </p>
        )}
      </div>
    )
  }
  const submit = (
    <button type="submit" className="b" aria-disabled={saving}>
      {saving ? tx.common.saving : tx.common.save}
    </button>
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="a-head">
        <h1>{tx.info.title}</h1>
        {submit}
      </div>
      <ErrorSummary errors={errors} title={tx.form.errors.generic} />

      <section className="sect">
        <h3>{tx.info.contact}</h3>
        <div className="row2">
          {field('phone', tx.info.phone, draft.phone, (v) => set('phone', v), 'tel', tx.info.phoneHint)}
          {field('phoneDisplay', tx.info.phoneDisplay, draft.phoneDisplay, (v) => set('phoneDisplay', v), 'text')}
          {field('whatsapp', tx.info.whatsapp, draft.whatsapp, (v) => set('whatsapp', v), 'tel', tx.info.whatsappHint)}
          {field('email', tx.info.email, draft.email, (v) => set('email', v), 'email')}
        </div>
        {(['instagram', 'facebook', 'tiktok'] as const).map((k) =>
          field(`social.${k}`, tx.info[k], draft.social[k], (v) => set('social', { ...draft.social, [k]: v }), 'url'),
        )}
        <p className="hint">{tx.info.emptyHint}</p>
      </section>

      {SECTIONS.map((s) => (
        <section className="sect" key={s.id}>
          <h3>{tx.info.sections[s.id]}</h3>
          {s.keys.map((k) => (
            <BiField
              key={k}
              name={k}
              label={tx.info.texts[k]}
              value={draft.texts[k]}
              onChange={(v) => set('texts', { ...draft.texts, [k]: v })}
              errors={errors}
              maxLength={TEXTS[k][0]}
              multiline={TEXTS[k][0] > 120}
              required={TEXTS[k][1]}
            />
          ))}
        </section>
      ))}
      {submit}
    </form>
  )
}
