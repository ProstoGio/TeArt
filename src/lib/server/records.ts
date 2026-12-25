import 'server-only'
import type { DocumentSnapshot, Timestamp } from 'firebase-admin/firestore'
import seed from '../../data/seed.json'
import { messageInputSchema, MESSAGE_STATUSES, settingsSchema, workSchema, type Message, type SiteSettings, type Work } from '../schema'
import { db } from './firebase'

/* Reading and normalising Firestore documents. Invalid documents are skipped (and logged)
   instead of breaking the page, e.g. if someone edits a document by hand in the console. */

export const seedSettings = () => settingsSchema.parse(seed.settings)
export const seedWorks = () => seed.works.map((w) => workSchema.parse(w))

export async function readSettings(): Promise<SiteSettings> {
  const data = (await db().doc('settings/site').get()).data()
  if (!data) return seedSettings()
  // A text added to the site later is missing from an older document: use its starting value.
  const parsed = settingsSchema.safeParse({ ...data, texts: { ...seed.settings.texts, ...(data.texts as object | undefined) } })
  if (parsed.success) return parsed.data
  console.warn('[teart] Invalid settings/site, using the starting values:', parsed.error)
  return seedSettings()
}

export async function readWorks(): Promise<Work[]> {
  const snap = await db().collection('works').get()
  const works: Work[] = []
  for (const d of snap.docs) {
    const parsed = workSchema.safeParse({ ...d.data(), id: d.id })
    if (parsed.success) works.push(parsed.data)
    else console.warn(`[teart] Skipping invalid works/${d.id}:`, parsed.error)
  }
  return works.sort((a, b) => a.order - b.order)
}

function toMessage(d: DocumentSnapshot): Message | null {
  const v = d.data()
  const parsed = messageInputSchema.safeParse(v)
  if (!v || !parsed.success) return null
  const created = v.createdAt as Timestamp | undefined
  return {
    ...parsed.data,
    id: d.id,
    status: MESSAGE_STATUSES.includes(v.status) ? v.status : 'new',
    createdAt: (created?.toDate ? created.toDate() : new Date(0)).toISOString(),
  }
}

/** All messages, newest first. */
export async function readMessages(): Promise<Message[]> {
  const snap = await db().collection('messages').get()
  return snap.docs
    .map(toMessage)
    .filter((m): m is Message => m !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
