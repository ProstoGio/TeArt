import { FieldValue } from 'firebase-admin/firestore'
import { messageInputSchema } from '@/lib/schema'
import { db, demoMode, firebaseConfigured } from '@/lib/server/firebase'
import { json, sameOrigin } from '@/lib/server/origin'
import { checkMessageRateLimit } from '@/lib/server/ratelimit'

/* The contact form on the public page. Messages are kept in Firestore and shown in the admin page. */

const fail = (error: 'invalid' | 'limit' | 'unavailable' | 'failed', status: number) => json({ ok: false, error }, status)

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('invalid', 403)
  const body = await req.text()
  let raw: Record<string, unknown> | null = null
  try {
    raw = body.length < 20_000 ? JSON.parse(body) : null
  } catch {}
  if (!raw || typeof raw !== 'object') return fail('invalid', 400)

  const parsed = messageInputSchema.safeParse(raw)
  if (!parsed.success) return fail('invalid', 400)
  if (!firebaseConfigured() && !demoMode()) return fail('unavailable', 503)
  // Bots fill the hidden field or answer within a moment: pretend it worked.
  if (raw.website || !(typeof raw.elapsedMs === 'number' && raw.elapsedMs >= 3000)) return json({ ok: true })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
  try {
    if (!(await checkMessageRateLimit(ip))) return fail('limit', 429)
    await db().collection('messages').add({ ...parsed.data, status: 'new', createdAt: FieldValue.serverTimestamp() })
    return json({ ok: true })
  } catch (error) {
    console.error('[teart] saving a message failed', error)
    return fail('failed', 500)
  }
}
