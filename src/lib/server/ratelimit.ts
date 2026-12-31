import 'server-only'
import { createHash, randomUUID } from 'node:crypto'
import { Timestamp } from 'firebase-admin/firestore'
import { db } from './firebase'

const MIN_GAP_MS = 30_000
const PER_DAY = 6

/** Saves a message, at most one every 30 seconds and six a day per visitor; false when that is used up.
 *  It is counted and saved in one step, so a save that failed never counts against the visitor.
 *  Only a salted hash of the IP is stored, never the IP. */
export async function saveMessage(ip: string, message: object): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10)
  const salt = process.env.IP_HASH_SALT || 'teart'
  const id = createHash('sha256').update(`${ip}|${salt}|${day}`).digest('hex').slice(0, 40)
  const ref = db().collection('ratelimits').doc(id)
  return db().runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const now = Date.now()
    const prev = snap.data() as { count: number; last: number } | undefined
    if (prev && now - prev.last < MIN_GAP_MS) return false
    if (prev && prev.count >= PER_DAY) return false
    // expireAt lets a Firestore TTL policy clean these up automatically (optional, see docs/setup.md).
    tx.set(ref, { count: (prev?.count ?? 0) + 1, last: now, expireAt: Timestamp.fromMillis(now + 2 * 86_400_000) })
    tx.set(db().collection('messages').doc(randomUUID()), message)
    return true
  })
}
