import 'server-only'
import type { Auth } from 'firebase-admin/auth'
import type { Firestore } from 'firebase-admin/firestore'
import seed from '../../data/seed.json'

/* A small in-memory stand-in for the parts of Firebase the app uses, for the demo admin on Vercel's
   preview addresses (see demoMode in firebase.ts) and for the tests. Nothing in it is saved. */

type Data = Record<string, unknown>
type Snap = { id: string; exists: boolean; data: () => Data | undefined }

/** Copies plain data; server timestamps become the current time. */
function clone<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clone) as T
  if (v && typeof v === 'object') {
    if (Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clone(x)])) as T
    if (!('toDate' in v)) {
      const now = new Date()
      return { toDate: () => now } as T
    }
  }
  return v
}

export function memoryFirestore(store = new Map<string, Data>()) {
  let auto = 0
  const snap = (path: string): Snap => {
    const data = store.get(path)
    return { id: path.split('/').pop()!, exists: data !== undefined, data: () => data && clone(data) }
  }
  const doc = (path: string) => ({
    path,
    id: path.split('/').pop()!,
    get: async () => snap(path),
    set: async (d: Data) => void store.set(path, clone(d)),
    update: async (d: Data) => {
      if (!store.has(path)) throw new Error(`No document to update: ${path}`)
      store.set(path, { ...store.get(path), ...clone(d) })
    },
    delete: async () => void store.delete(path),
  })
  type Ref = ReturnType<typeof doc>
  const collection = (name: string) => ({
    get: async () => {
      const docs = [...store.keys()].filter((p) => p.startsWith(`${name}/`)).map(snap)
      return { docs, size: docs.length, empty: !docs.length }
    },
    doc: (id: string) => doc(`${name}/${id}`),
    add: async (d: Data) => {
      const ref = doc(`${name}/m${Date.now()}${++auto}`)
      await ref.set(d)
      return ref
    },
  })
  const db = {
    doc,
    collection,
    batch: () => {
      const ops: (() => Promise<void>)[] = []
      return {
        set: (r: Ref, d: Data) => void ops.push(() => r.set(d)),
        update: (r: Ref, d: Data) => void ops.push(() => r.update(d)),
        delete: (r: Ref) => void ops.push(() => r.delete()),
        commit: async () => {
          for (const op of ops) await op()
        },
      }
    },
    runTransaction: async <T>(fn: (tx: unknown) => Promise<T>) =>
      fn({ get: (r: Ref) => r.get(), set: (r: Ref, d: Data) => void store.set(r.path, clone(d)) }),
  }
  return { db: db as unknown as Firestore, store }
}

export function seedStore(store: Map<string, Data>) {
  store.set('settings/site', seed.settings)
  for (const { id, ...work } of seed.works) store.set(`works/${id}`, work)
}

const ME = { uid: 'demo', email: 'demo@example.com' }
export const DEMO_ADMIN = ME

function demo() {
  // One store per server process, shared by the page, the form and the admin actions.
  const g = globalThis as { __teartDemo?: { db: Firestore; auth: Auth } }
  if (!g.__teartDemo) {
    const { db, store } = memoryFirestore()
    seedStore(store)
    const tagged = { sunflowers: ['popular', 'gift'], poppy: ['new'], hydrangea: ['popular'], 'spring-basket': ['seasonal'], 'winter-bird': ['new', 'seasonal'] }
    for (const [id, tags] of Object.entries(tagged)) store.set(`works/${id}`, { ...store.get(`works/${id}`), tags })
    store.set('works/poppy', { ...store.get('works/poppy'), available: false })
    store.set('admins/demo', { email: ME.email })
    store.set('messages/demo-1', {
      name: 'ნინო (ნიმუში)', phone: '+995555123456', country: 'GE', email: '', social: '', about: 'poppy', lang: 'ka', status: 'new',
      message: 'გამარჯობა! მაინტერესებს, შეიძლება თუ არა მსგავსი ნამუშევრის დამზადება უფრო დიდ ზომაში?', createdAt: { toDate: () => new Date() },
    })
    store.set('messages/demo-2', {
      name: 'Anna (example)', phone: '', country: 'DE', email: 'anna@example.com', social: '@anna.example', about: 'comm', lang: 'en', status: 'answered',
      message: 'Hello, do you ship to Germany?', createdAt: { toDate: () => new Date(Date.now() - 86_400_000) },
    })
    const users = new Map([[ME.uid, ME]])
    const auth = {
      getUser: async (uid: string) => ({ ...users.get(uid), metadata: {}, providerData: uid === ME.uid ? [{ providerId: 'password' }] : [] }),
      getUserByEmail: async (email: string) => [...users.values()].find((u) => u.email === email) ?? Promise.reject(new Error('none')),
      createUser: async ({ email }: { email: string }) => {
        const user = { uid: `demo-${users.size}`, email }
        users.set(user.uid, user)
        return user
      },
      generatePasswordResetLink: async () => 'https://example.com/demo-link',
      revokeRefreshTokens: async () => {},
      deleteUser: async (uid: string) => void users.delete(uid),
    }
    g.__teartDemo = { db, auth: auth as unknown as Auth }
  }
  return g.__teartDemo
}
export const demoDb = () => demo().db
export const demoAuth = () => demo().auth
