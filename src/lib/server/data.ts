import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type { PublicData } from '../schema'
import { demoMode, firebaseConfigured } from './firebase'
import { isSetUp } from './first-setup'
import { readSettings, readTopics, readWorks, seedSettings, seedTopics, seedWorks } from './records'

/** Tag on everything the public page shows. Admin saves call updateTag(SITE_TAG). */
export const SITE_TAG = 'site'

/** Everything the public page needs. Firestore is read only when the page is rebuilt, never per visitor.
 *  Until Firebase is connected the page shows the works and texts in src/data/seed.json. */
export async function getPublicData(): Promise<PublicData> {
  'use cache'
  cacheLife('site')
  cacheTag(SITE_TAG)
  // The first admin's first sign-in copies the starting works and texts into Firestore (see first-setup.ts).
  const live = (firebaseConfigured() || demoMode()) && (await isSetUp())
  const [site, works, topics] = live ? await Promise.all([readSettings(), readWorks(), readTopics()]) : [seedSettings(), seedWorks(), seedTopics()]
  return { site, works: works.filter((w) => w.visible && w.image), topics, year: new Date().getFullYear() }
}
