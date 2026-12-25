import 'server-only'
import { FieldValue } from 'firebase-admin/firestore'
import seed from '../../data/seed.json'
import { db } from './firebase'

export const isSetUp = async () => (await db().doc('settings/site').get()).exists

/**
 * Turns an empty database into a working one, the first time the owner signs in: the account whose email
 * is FIRST_ADMIN_EMAIL becomes the first admin, and the starting works and texts are saved.
 * It does nothing once any admin exists; after that, admins are added in the admin page.
 */
export async function firstSetup(user: { uid: string; email?: string }): Promise<boolean> {
  const wanted = process.env.FIRST_ADMIN_EMAIL?.trim().toLowerCase()
  if (!wanted || user.email?.toLowerCase() !== wanted) return false
  if (!(await db().collection('admins').get()).empty) return false
  const batch = db().batch()
  if (!(await isSetUp())) {
    batch.set(db().doc('settings/site'), seed.settings)
    for (const { id, ...work } of seed.works) batch.set(db().doc(`works/${id}`), work)
  }
  batch.set(db().doc(`admins/${user.uid}`), { email: wanted, addedAt: FieldValue.serverTimestamp() })
  await batch.commit()
  return true
}
