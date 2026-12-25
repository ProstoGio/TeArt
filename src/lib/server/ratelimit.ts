import 'server-only'
import { createHash } from 'node:crypto'
import { Timestamp } from 'firebase-admin/firestore'
import { db } from './firebase'

const MIN_GAP_MS = 30_000
const PER_DAY = 6

/** At most one message every 30 seconds and six a day per visitor. Only a salted hash of the IP is stored, never the IP. */
export async function checkMessageRateLimit(ip: string): Promise<boolean> {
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
    return true
  })
}
