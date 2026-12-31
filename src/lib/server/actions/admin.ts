'use server'

import { FieldValue, type Timestamp } from 'firebase-admin/firestore'
import { updateTag } from 'next/cache'
import { after } from 'next/server'
import { z } from 'zod'
import { MESSAGE_STATUSES, settingsSchema, withChanges, workInputSchema, workSchema, type ActionResult, type MessageStatus, type SiteSettings, type Work } from '../../schema'
import { uniqueSlug } from '../../slug'
import { destroyImage, signUploadParams } from '../cloudinary'
import { SITE_TAG } from '../data'
import { adminAuth, db } from '../firebase'
import { readSettings, readWorks } from '../records'
import { AdminAuthError, requireAdmin } from '../session'

/* Every admin change goes through these actions. Each one: checks the session, validates the input
   with the same schema the browser uses, writes to Firestore, and refreshes the public page. */

type Result<T = null> = ActionResult<T>

async function guarded<T>(fn: (me: { uid: string }) => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await fn(await requireAdmin())
  } catch (error) {
    if (error instanceof AdminAuthError) return { ok: false, error: 'auth' }
    console.error('[teart] admin action failed', error)
    return { ok: false, error: 'failed' }
  }
}

/** For changes visitors can see: the next visit gets a freshly built page. */
const done = <T>(data: T): Result<T> => {
  updateTag(SITE_TAG)
  return { ok: true, data }
}

const firstIssue = (error: { issues: { path: PropertyKey[] }[] }) => String(error.issues[0]?.path.join('.') ?? 'form')
const badId = (id: unknown): id is never => typeof id !== 'string' || !/^[\w-]{1,128}$/.test(id)

/* ---------- works ---------- */

/** When a work was last changed. The editor sends it back with a save, so a window left open can't undo a newer one. */
const revOf = (data: Record<string, unknown> | undefined) => String((data?.updatedAt as Timestamp | undefined)?.toDate().getTime() ?? '')

/** The work as stored right now. The editor opens from this rather than from the list, which can be
 *  a moment behind after a save; editing that copy would silently undo the previous save. */
export async function getWorkForEdit(id: string): Promise<Result<{ work: Work; rev: string }>> {
  return guarded(async () => {
    if (badId(id)) return { ok: false, error: 'invalid' }
    const snap = await db().doc(`works/${id}`).get()
    if (!snap.exists) return { ok: false, error: 'gone' }
    const parsed = workSchema.safeParse({ ...snap.data(), id: snap.id })
    return parsed.success ? { ok: true, data: { work: parsed.data, rev: revOf(snap.data()) } } : { ok: false, error: 'invalid' }
  })
}

/** Adds a work (no id yet) or saves an edited one. `rev` comes from getWorkForEdit. */
export async function saveWork(input: unknown, rev?: string): Promise<Result<{ id: string }>> {
  return guarded(async () => {
    const raw = { ...(input as Record<string, unknown>) }
    const works = await readWorks()
    let before: Record<string, unknown> | undefined
    if (raw.id !== undefined) {
      before = badId(raw.id) ? undefined : (await db().doc(`works/${raw.id}`).get()).data()
      if (!before) return { ok: false, error: 'gone' }
      if (rev !== undefined && rev !== revOf(before)) return { ok: false, error: 'changed' }
      raw.order = before.order
    } else {
      const name = raw.name as { ka?: string; en?: string } | undefined
      // "comm" and "other" are the form's own topics; page sections use the rest.
      const taken = new Set([...works.map((w) => w.id), 'comm', 'other', 'hero', 'works', 'commission', 'contact'])
      raw.id = uniqueSlug(name?.en || name?.ka || '', taken, 'work')
      raw.order = Math.max(0, ...works.map((w) => w.order)) + 1
    }
    const parsed = workInputSchema.safeParse(raw)
    if (!parsed.success) return { ok: false, error: `invalid:${firstIssue(parsed.error)}` }
    const { id, ...data } = parsed.data

    const batch = db().batch()
    batch.set(db().doc(`works/${id}`), { ...data, updatedAt: FieldValue.serverTimestamp() })
    // Each place at the top of the page holds one work: free it elsewhere.
    if (data.heroSlot !== null) {
      for (const other of works) if (other.id !== id && other.heroSlot === data.heroSlot) batch.update(db().doc(`works/${other.id}`), { heroSlot: null, updatedAt: FieldValue.serverTimestamp() })
    }
    await batch.commit()

    const old = (before?.image as Work['image'] | undefined)?.publicId
    if (old !== data.image?.publicId) dropPhoto(old, id, works)
    return done({ id })
  })
}

/** Deletes a photo no work uses any more. After the response: a slow Cloudinary must not make a save look failed. */
function dropPhoto(photo: string | undefined, workId: string, works: Work[]) {
  if (photo && !works.some((w) => w.id !== workId && w.image?.publicId === photo)) after(() => destroyImage(photo))
}

export async function setWorkFlag(id: string, field: 'available' | 'visible', value: boolean): Promise<Result> {
  return guarded(async () => {
    if (badId(id) || (field !== 'available' && field !== 'visible')) return { ok: false, error: 'invalid' }
    const ref = db().doc(`works/${id}`)
    if (field === 'visible' && value && !(await ref.get()).data()?.image) return { ok: false, error: 'invalid:image' }
    await ref.update({ [field]: Boolean(value), updatedAt: FieldValue.serverTimestamp() })
    return done(null)
  })
}

/** Moves a work one place up (-1) or down (1) in the gallery. */
export async function moveWork(id: string, direction: -1 | 1): Promise<Result> {
  return guarded(async () => {
    if (direction !== -1 && direction !== 1) return { ok: false, error: 'invalid' }
    const works = await readWorks()
    const i = works.findIndex((w) => w.id === id)
    const a = works[i]
    const b = works[i + direction]
    if (!a || !b) return { ok: true, data: null }
    // Swap the two values; if they were equal, nudge `a` past `b` instead.
    const [newA, newB] = a.order === b.order ? [b.order + direction, b.order] : [b.order, a.order]
    const batch = db().batch()
    batch.update(db().doc(`works/${a.id}`), { order: newA })
    batch.update(db().doc(`works/${b.id}`), { order: newB })
    await batch.commit()
    return done(null)
  })
}

export async function deleteWork(id: string): Promise<Result> {
  return guarded(async () => {
    const works = await readWorks()
    const work = works.find((w) => w.id === id)
    if (!work) return { ok: true, data: null }
    await db().doc(`works/${id}`).delete()
    dropPhoto(work.image?.publicId, id, works)
    return done(null)
  })
}

/** A one-time signature for uploading one photo straight from the browser to Cloudinary. */
export async function signUpload(nameHint: string): Promise<Result<NonNullable<ReturnType<typeof signUploadParams>>>> {
  return guarded(async () => {
    const signed = signUploadParams(String(nameHint))
    return signed ? { ok: true, data: signed } : { ok: false, error: 'upload-not-configured' }
  })
}

/* ---------- messages (not on the public page, so nothing to refresh there) ---------- */

export async function setMessageStatus(id: string, status: MessageStatus): Promise<Result> {
  return guarded(async () => {
    if (badId(id) || !MESSAGE_STATUSES.includes(status)) return { ok: false, error: 'invalid' }
    await db().doc(`messages/${id}`).update({ status, handledAt: FieldValue.serverTimestamp() })
    return { ok: true, data: null }
  })
}

export async function deleteMessage(id: string): Promise<Result> {
  return guarded(async () => {
    if (badId(id)) return { ok: false, error: 'invalid' }
    await db().doc(`messages/${id}`).delete()
    return { ok: true, data: null }
  })
}

/* ---------- site info and texts ---------- */

/** Saves only what was changed, on top of what is stored now, so two open windows don't undo each other. */
export async function saveSettings(changes: Record<string, string>): Promise<Result<SiteSettings>> {
  return guarded(async () => {
    const parsed = settingsSchema.safeParse(withChanges(await readSettings(), Object(changes)))
    if (!parsed.success) return { ok: false, error: `invalid:${firstIssue(parsed.error)}` }
    await db().doc('settings/site').set({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() })
    return done(parsed.data)
  })
}

/* ---------- admins ---------- */

/* New admins get a "set your password" link to pass on themselves (e.g. on WhatsApp),
   so adding someone never depends on Firebase's emails arriving. */

/** Creates the login if needed, puts it on the admin list, and returns a link to choose a password. */
export async function inviteAdmin(rawEmail: string): Promise<Result<{ email: string; link: string }>> {
  return guarded(async () => {
    const parsed = z.email().safeParse(String(rawEmail).trim().toLowerCase())
    if (!parsed.success) return { ok: false, error: 'invalid:email' }
    const email = parsed.data
    const auth = await adminAuth()
    const user = (await auth.getUserByEmail(email).catch(() => null)) ?? (await auth.createUser({ email }))
    await db().doc(`admins/${user.uid}`).set({ email, addedAt: FieldValue.serverTimestamp() })
    return { ok: true, data: { email, link: await auth.generatePasswordResetLink(email) } }
  })
}

/** A fresh "choose a password" link for an admin who lost theirs (or forgot their password). */
export async function adminPasswordLink(uid: string): Promise<Result<{ email: string; link: string }>> {
  return guarded(async () => {
    if (badId(uid) || !(await db().doc(`admins/${uid}`).get()).exists) return { ok: false, error: 'not-found' }
    const auth = await adminAuth()
    const email = (await auth.getUser(uid)).email
    if (!email) return { ok: false, error: 'not-found' }
    return { ok: true, data: { email, link: await auth.generatePasswordResetLink(email) } }
  })
}

/** Removes someone's access and their login. You can't remove yourself or the last admin. */
export async function removeAdmin(uid: string): Promise<Result> {
  return guarded(async (me) => {
    if (uid === me.uid) return { ok: false, error: 'self' }
    const all = await db().collection('admins').get()
    if (!all.docs.some((d) => d.id === uid)) return { ok: true, data: null }
    if (all.size <= 1) return { ok: false, error: 'last' }
    const auth = await adminAuth()
    await db().doc(`admins/${uid}`).delete()
    await auth.revokeRefreshTokens(uid).catch(() => null)
    await auth.deleteUser(uid).catch(() => null)
    return { ok: true, data: null }
  })
}
