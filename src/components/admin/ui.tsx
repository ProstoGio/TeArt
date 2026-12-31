'use client'
import { useRouter } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import { ADMIN_LANG_COOKIE, adminDict, type AdminDict } from '@/lib/i18n/admin'
import type { ActionResult, Lang, Localized } from '@/lib/schema'
import { both, tx } from './both'

export { Icon } from './Icon'
export { both, tx }

/* ---------- context: language, toast, confirm ---------- */

interface AdminUi {
  lang: Lang
  setLang: (lang: Lang) => void
  t: AdminDict
  toast: (message: ReactNode, kind?: 'ok' | 'err', ms?: number) => void
  confirm: (message: string, confirmLabel?: string) => Promise<boolean>
}

const Ctx = createContext<AdminUi | null>(null)

export function useAdmin() {
  const ui = useContext(Ctx)
  if (!ui) throw new Error('useAdmin must be used inside <AdminProviders>')
  return ui
}

export function AdminProviders({ lang: initial, children }: { lang: Lang; children: ReactNode }) {
  const [lang, setLang] = useState(initial)
  const t = adminDict[lang]
  const [toastState, setToastState] = useState<{ message: ReactNode; kind: 'ok' | 'err'; ms: number; id: number } | null>(null)
  const [ask, setAsk] = useState<{ message: string; label: string; resolve: (v: boolean) => void } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    if (!toastState) return
    const id = setTimeout(() => setToastState(null), toastState.ms)
    return () => clearTimeout(id)
  }, [toastState])

  useEffect(() => {
    if (ask && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [ask])

  const toast = useCallback((message: ReactNode, kind: 'ok' | 'err' = 'ok', ms = kind === 'err' ? 6000 : 3500) => setToastState({ message, kind, ms, id: Date.now() }), [])
  const confirm = useCallback(
    (message: string, label?: string) => new Promise<boolean>((resolve) => setAsk({ message, label: label ?? t.common.confirmDelete, resolve })),
    [t],
  )
  const answer = (value: boolean) => {
    ask?.resolve(value)
    dialog.current?.close()
    setAsk(null)
  }

  return (
    <Ctx.Provider value={{ lang, setLang, t, toast, confirm }}>
      <div className="lang-root" data-lang={lang}>
        {children}
      </div>
      <div aria-live="polite" role="status">
        {toastState && (
          <p key={toastState.id} className={`toast${toastState.kind === 'err' ? ' err' : ''}`}>
            {toastState.message}
          </p>
        )}
      </div>
      <dialog
        ref={dialog}
        className="confirm"
        aria-labelledby="confirm-text"
        onCancel={(e) => {
          e.preventDefault()
          answer(false)
        }}
      >
        <p id="confirm-text">{ask?.message}</p>
        <div className="btns">
          <button type="button" className="b alt" onClick={() => answer(false)} autoFocus>
            {t.common.cancel}
          </button>
          <button type="button" className="b danger" onClick={() => answer(true)}>
            {ask?.label}
          </button>
        </div>
      </dialog>
    </Ctx.Provider>
  )
}

/** What went wrong, in words. When the session ended, signing in happens in a new tab, so nothing typed here is lost. */
export function Problem({ error }: { error: string }) {
  const { t } = useAdmin()
  if (error !== 'auth') return t.common[error === 'changed' || error === 'gone' ? error : 'failed']
  return (
    <>
      {t.common.authLost}{' '}
      <a href="/admin/login" target="_blank" rel="noopener">
        {t.login.submit}
      </a>
    </>
  )
}

/** Runs a Server Action and shows the right message. `quiet`: the caller shows what went wrong itself,
 *  because a message at the bottom of the page would be hidden behind an open editor. */
export function useRunAction() {
  const { t, toast } = useAdmin()
  const router = useRouter()
  return useCallback(
    async <T,>(call: () => Promise<ActionResult<T>>, opts: { success?: string | false; refresh?: boolean; quiet?: boolean } = {}) => {
      let result: ActionResult<T>
      try {
        result = await call()
      } catch {
        result = { ok: false, error: 'failed' }
      }
      if (result.ok) {
        if (opts.success !== false) toast(opts.success ?? t.common.saved)
        if (opts.refresh !== false) router.refresh()
      } else if (!opts.quiet && !result.error.startsWith('invalid')) {
        toast(<Problem error={result.error} />, 'err', result.error === 'auth' ? 30_000 : undefined)
      }
      return result
    },
    [router, t, toast],
  )
}

/* ---------- small components ---------- */

export function Switch({ checked, onChange, label, onText, offText, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; onText?: string; offText?: string; disabled?: boolean }) {
  return (
    <label className="sw">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="track" aria-hidden="true" />
      <span>{label}</span>
      {(onText || offText) && <span className="state">{checked ? onText : offText}</span>}
    </label>
  )
}

export type FieldErrors = Record<string, ReactNode>

/** Paired Georgian + English inputs. Error keys look like "name.ka". */
export function BiField({
  name,
  label,
  value,
  onChange,
  errors,
  multiline,
  required,
  maxLength,
}: {
  name: string
  label: ReactNode
  value: Localized
  onChange: (v: Localized) => void
  errors?: FieldErrors
  multiline?: boolean
  required?: boolean
  maxLength?: number
}) {
  return (
    <fieldset className="field">
      <legend className="label">{label}</legend>
      <div className="pair">
        {(['ka', 'en'] as const).map((l) => {
          const id = `f-${name}-${l}`
          const err = errors?.[`${name}.${l}`]
          const common = {
            id,
            value: value[l],
            maxLength,
            lang: l,
            autoComplete: 'off',
            'aria-invalid': err ? true : undefined,
            'aria-describedby': err ? `${id}-err` : undefined,
            required: required && l === 'ka',
          }
          return (
            <div key={l}>
              <label className="lang" htmlFor={id}>
                {both((t) => (l === 'ka' ? t.common.ka : `${t.common.en} (${t.common.optional})`))}
              </label>
              {multiline ? (
                <textarea {...common} rows={3} onChange={(e) => onChange({ ...value, [l]: e.target.value })} />
              ) : (
                <input type="text" {...common} onChange={(e) => onChange({ ...value, [l]: e.target.value })} />
              )}
              {err && (
                <p className="ferr" id={`${id}-err`}>
                  {err}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Shows the field a problem is about. Without changing the address: an open editor would take that for the phone's Back. */
function goToField(e: ReactMouseEvent<HTMLAnchorElement>) {
  e.preventDefault()
  const field = document.getElementById(e.currentTarget.hash.slice(1))
  if (!field) return
  field.scrollIntoView({ block: 'center' })
  const control = field.matches('input, textarea, button') ? field : field.querySelector<HTMLElement>('button')
  control?.focus({ preventScroll: true })
}

/** Focusable list of problems at the top of a form, linking to each field. */
export function ErrorSummary({ errors, title }: { errors: FieldErrors; title: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const entries = Object.entries(errors)
  // Every failed save brings a new `errors`, so the list is shown again even when the problems are the same.
  useEffect(() => {
    if (Object.keys(errors).length) ref.current?.focus()
  }, [errors])
  if (!entries.length) return null
  return (
    <div className="summary" role="alert" tabIndex={-1} ref={ref} aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <ul>
        {entries.map(([key, message]) => (
          <li key={key}>
            <a href={`#f-${key.replaceAll('.', '-')}`} onClick={goToField}>
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** While there are unsaved changes: warn before closing the tab, and ask before following a link inside the admin. */
export function useUnsavedWarning(dirty: boolean) {
  const { t } = useAdmin()
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    // Client-side navigation doesn't fire beforeunload, so catch link clicks too.
    // The admin tabs ([data-tab]) are exempt: switching keeps every tab's unsaved edits on screen.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest('a[href]') as HTMLAnchorElement | null
      if (!link || link.target === '_blank' || link.hasAttribute('data-tab') || e.defaultPrevented) return
      // Links that stay on this page: a field in the error list, a phone number, an email address.
      if (!/^https?:$/.test(link.protocol) || link.getAttribute('href')!.startsWith('#')) return
      if (!window.confirm(t.common.unsaved)) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty, t])
}

/* ---------- header controls ---------- */

export function LangSwitch() {
  const { lang, setLang } = useAdmin()
  const next: Lang = lang === 'ka' ? 'en' : 'ka'
  return (
    <button
      type="button"
      onClick={() => {
        // Every text is already on the page in both languages, so this needs no reload.
        document.cookie = `${ADMIN_LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
        setLang(next)
      }}
    >
      {tx.nav.switchTo}
    </button>
  )
}

export function SignOutButton() {
  return (
    <button
      type="button"
      className="linkbtn"
      onClick={async () => {
        await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => null)
        // A full load: otherwise the old sign-in form comes back with the password still in it.
        window.location.replace('/admin/login')
      }}
    >
      {tx.nav.signOut}
    </button>
  )
}
