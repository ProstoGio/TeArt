'use client'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { clientAuth, clientFirebaseConfigured } from '@/lib/client/firebase'
import { Logo } from './Logo'
import { tx, useAdmin } from './ui'

export function LoginForm() {
  const { t } = useAdmin()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const configured = clientFirebaseConfigured()

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError('')
    setNote('')
    if (!configured) return setError(t.login.errors.notConfigured)
    setBusy(true)
    try {
      const { signInWithEmailAndPassword, signOut } = await import('firebase/auth')
      const auth = await clientAuth()
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
      const idToken = await cred.user.getIdToken()
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      })
      await signOut(auth)
      if (res.ok) {
        setPassword('')
        // The button stays busy until the admin page replaces this one.
        router.replace('/admin')
        router.refresh()
        return
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      setBusy(false)
      setError(body.error === 'not-admin' ? t.login.errors.notAdmin : body.error === 'not-configured' ? t.login.errors.notConfigured : t.login.errors.generic)
    } catch (err) {
      setBusy(false)
      const code = (err as { code?: string }).code ?? ''
      setError(
        ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email'].includes(code)
          ? t.login.errors.invalid
          : code === 'auth/too-many-requests'
            ? t.login.errors.tooMany
            : t.login.errors.generic,
      )
    }
  }

  const forgot = async () => {
    setError('')
    setNote('')
    if (!email.trim()) return setError(t.login.needEmail)
    if (!configured) return setError(t.login.errors.notConfigured)
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth')
      await sendPasswordResetEmail(await clientAuth(), email.trim())
    } catch {
      /* Same message either way, so the form doesn't reveal which emails have accounts. */
    }
    setNote(t.login.resetSent)
  }

  return (
    <form className="card" onSubmit={onSubmit} noValidate>
      <p className="a-brand" translate="no">
        <Logo />
      </p>
      <h1>{tx.login.title}</h1>
      <p className="lead">{tx.login.lead}</p>
      <div className="field">
        <label htmlFor="email">{tx.login.email}</label>
        <input id="email" type="email" autoComplete="username" inputMode="email" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="password">{tx.login.password}</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <button type="submit" className="b" aria-disabled={busy}>
        {busy ? tx.login.signingIn : tx.login.submit}
      </button>{' '}
      <button type="button" className="linkbtn" onClick={forgot}>
        {tx.login.forgot}
      </button>
      <div aria-live="polite">
        {error && <p className="alert">{error}</p>}
        {note && <p className="note">{note}</p>}
      </div>
    </form>
  )
}
