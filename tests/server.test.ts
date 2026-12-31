import { beforeEach, describe, expect, it, vi } from 'vitest'
import seed from '@/data/seed.json'
import type { MessageInput } from '@/lib/schema'

/* The admin actions, first sign-in, and contact form, against an in-memory Firestore. */

vi.mock('server-only', () => ({}))
const updateTag = vi.fn()
vi.mock('next/cache', () => ({ updateTag: (t: string) => updateTag(t) }))
const after = vi.fn<(fn: () => unknown) => void>()
vi.mock('next/server', () => ({ after: (fn: () => unknown) => after(fn) }))
vi.mock('@/lib/server/data', () => ({ SITE_TAG: 'site' }))
const destroyImage = vi.fn(async (id: string) => void id)
vi.mock('@/lib/server/cloudinary', () => ({ destroyImage: (id: string) => destroyImage(id), signUploadParams: () => null }))

const { memoryFirestore, seedStore } = await import('@/lib/server/demo-store')
let mem = memoryFirestore()
let configured = true
const auth = {
  getUserByEmail: vi.fn(async () => Promise.reject(new Error('none'))),
  createUser: vi.fn(async () => ({ uid: 'new-uid' })),
  getUser: vi.fn(async () => ({ email: 'x@example.com' })),
  generatePasswordResetLink: vi.fn(async () => 'https://link'),
  revokeRefreshTokens: vi.fn(async () => {}),
  deleteUser: vi.fn(async () => {}),
}
vi.mock('@/lib/server/firebase', () => ({ db: () => mem.db, adminAuth: async () => auth, demoMode: () => false, firebaseConfigured: () => configured }))
class AdminAuthError extends Error {}
const requireAdmin = vi.fn()
vi.mock('@/lib/server/session', () => ({ AdminAuthError, requireAdmin: () => requireAdmin() }))

const actions = await import('@/lib/server/actions/admin')
const { POST } = await import('@/app/api/message/route')
const { firstSetup } = await import('@/lib/server/first-setup')
const { renderPage } = await import('@/site/render')
const { readMessages, readSettings, readTopics, readWorks } = await import('@/lib/server/records')

const work = (id: string) => structuredClone(seed.works.find((w) => w.id === id)!)
const stored = (path: string) => mem.store.get(path) as Record<string, unknown>

beforeEach(() => {
  mem = memoryFirestore()
  seedStore(mem.store)
  configured = true
  vi.clearAllMocks()
  requireAdmin.mockResolvedValue({ uid: 'owner', email: 'o@example.com' })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('without a sign-in', () => {
  const args: Record<string, unknown[]> = {
    getWorkForEdit: ['poppy'], saveWork: [work('poppy')], setWorkFlag: ['poppy', 'available', false], moveWork: ['poppy', 1], deleteWork: ['poppy'], signUpload: ['x'],
    setMessageStatus: ['m1', 'answered'], deleteMessage: ['m1'], saveSettings: [{ email: 'x@example.com' }], inviteAdmin: ['a@example.com'], adminPasswordLink: ['someone'], removeAdmin: ['someone'],
    saveTag: [{ name: { ka: 'წითელი', en: '' }, topic: 'subject' }], saveTopic: [{ name: { ka: 'ფერი', en: '' } }], deleteTag: ['winter'], deleteTopic: ['season'],
  }
  const exported = Object.entries(actions).filter(([, v]) => typeof v === 'function')
  it('every action is covered here', () => expect(exported.map(([n]) => n).sort()).toEqual(Object.keys(args).sort()))
  it.each(exported)('%s is refused and changes nothing', async (name, fn) => {
    requireAdmin.mockRejectedValue(new AdminAuthError())
    const before = JSON.stringify([...mem.store])
    expect(await (fn as (...a: unknown[]) => Promise<unknown>)(...args[name])).toEqual({ ok: false, error: 'auth' })
    expect(JSON.stringify([...mem.store])).toBe(before)
    expect(updateTag).not.toHaveBeenCalled()
    expect(auth.createUser).not.toHaveBeenCalled()
  })
})

describe('works', () => {
  it('adds a work at the end with a readable id, and refreshes the site', async () => {
    const { id: _, order: __, ...input } = work('poppy')
    void _, __
    expect(await actions.saveWork({ ...input, name: { ka: 'ახალი ია', en: '' }, size: '30x40 სმ' })).toEqual({ ok: true, data: { id: 'akhali-ia' } })
    expect(stored('works/akhali-ia')).toMatchObject({ order: seed.works.length + 1, size: '30 × 40' })
    expect(updateTag).toHaveBeenCalledWith('site')
  })
  it('never overwrites a work with the same name, or takes a reserved id', async () => {
    const { id: _, ...input } = work('poppy')
    void _
    expect(await actions.saveWork({ ...input, name: { ka: 'ა', en: 'Hydrangea' } })).toMatchObject({ data: { id: 'hydrangea-2' } })
    expect(await actions.saveWork({ ...input, name: { ka: 'ა', en: 'Contact' } })).toMatchObject({ data: { id: 'contact-2' } })
  })
  it('keeps the place in the gallery when editing', async () => {
    await actions.saveWork({ ...work('poppy'), order: 99, price: 1 })
    expect(stored('works/poppy')).toMatchObject({ order: work('poppy').order, price: 1 })
  })
  it('saves tags, ignores unknown ones, and reads older works without any', async () => {
    const { tags: _, ...older } = work('sunflowers')
    void _
    mem.store.set('works/sunflowers', older)
    expect((await readWorks())[0].tags).toEqual([])
    await actions.saveWork({ ...work('poppy'), tags: ['winter', 'nonsense', 'new', 'new'] })
    expect(stored('works/poppy').tags).toEqual(['new', 'winter'])
  })
  it('gives a hero place to one work only', async () => {
    await actions.saveWork({ ...work('poppy'), heroSlot: 1 })
    expect(stored('works/poppy').heroSlot).toBe(1)
    expect(stored('works/white-blossom').heroSlot).toBeNull()
  })
  it('refuses a visible work without a photo, a bad price and an empty name', async () => {
    expect(await actions.saveWork({ ...work('poppy'), image: null })).toEqual({ ok: false, error: 'invalid:image' })
    expect(await actions.saveWork({ ...work('poppy'), price: -1 })).toEqual({ ok: false, error: 'invalid:price' })
    expect(await actions.saveWork({ ...work('poppy'), name: { ka: ' ', en: 'x' } })).toEqual({ ok: false, error: 'invalid:name.ka' })
    await actions.saveWork({ ...work('poppy'), image: null, visible: false })
    expect(await actions.setWorkFlag('poppy', 'visible', true)).toEqual({ ok: false, error: 'invalid:image' })
  })
  it('moves works past each other, and stops at the ends', async () => {
    await actions.moveWork('white-blossom', -1)
    expect((await readWorks()).slice(0, 2).map((w) => w.id)).toEqual(['white-blossom', 'sunflowers'])
    await actions.moveWork('white-blossom', -1)
    expect((await readWorks())[0].id).toBe('white-blossom')
  })
  it('a saved change is on the public page', async () => {
    await actions.saveWork({ ...work('poppy'), name: { ka: 'ახალი სახელი', en: '' } })
    await actions.setWorkFlag('hydrangea', 'visible', false)
    const html = renderPage({ site: await readSettings(), works: (await readWorks()).filter((w) => w.visible), topics: await readTopics(), year: 2026 })
    expect(html).toContain('ახალი სახელი')
    expect(html).not.toMatch(/\/hydrangea-/)
  })
  it('removes the old photo only after a replacement is saved', async () => {
    await actions.saveWork({ ...work('poppy'), image: { publicId: 'teart/works/a-1', width: 10, height: 10 } })
    await actions.deleteWork('poppy')
    for (const [fn] of after.mock.calls) await fn()
    expect(destroyImage.mock.calls.map((c) => c[0])).toEqual([work('poppy').image.publicId, 'teart/works/a-1'])
    expect(mem.store.has('works/poppy')).toBe(false)
  })
})

describe('tags', () => {
  const red = { ka: 'წითელი', en: 'Red' }
  const ids = async (topic: string) => (await readTopics()).find((t) => t.id === topic)?.tags.map((x) => x.id)
  it('starts with the first tags, and adds one that works can carry and visitors can filter by', async () => {
    expect(await readTopics()).toEqual(seed.topics)
    const made = await actions.saveTag({ name: red, topic: 'subject' })
    expect(made).toMatchObject({ ok: true, data: { id: 'red' } })
    expect(updateTag).toHaveBeenCalledWith('site')
    expect(made.ok && made.data.topics).toEqual(await readTopics())
    expect((await ids('subject'))!.at(-1)).toBe('red')
    await actions.saveWork({ ...work('poppy'), tags: ['red', 'spring'] })
    expect(stored('works/poppy').tags).toEqual(['spring', 'red'])
    const html = renderPage({ site: await readSettings(), works: await readWorks(), topics: await readTopics(), year: 2026 })
    expect(html).toContain('data-f="red"')
  })
  it('renames a tag in its place, and moves it to another topic', async () => {
    const before = await ids('subject')
    expect(await actions.saveTag({ id: 'lilac', name: { ka: 'იასამნები', en: 'Lilacs' }, topic: 'subject' })).toMatchObject({ ok: true, data: { id: 'lilac' } })
    expect(await ids('subject')).toEqual(before)
    await actions.saveTag({ id: 'lilac', name: { ka: 'იასამნები', en: 'Lilacs' }, topic: 'season' })
    expect(await ids('subject')).not.toContain('lilac')
    expect((await ids('season'))!.at(-1)).toBe('lilac')
  })
  it('refuses a name that is already there, an empty one, and a topic or tag that is gone', async () => {
    expect(await actions.saveTag({ name: { ka: ' ვარდები ', en: 'x' }, topic: 'season' })).toEqual({ ok: false, error: 'exists' })
    expect(await actions.saveTopic({ name: { ka: 'სეზონი', en: '' } })).toEqual({ ok: false, error: 'exists' })
    expect(await actions.saveTag({ name: { ka: '', en: 'Red' }, topic: 'subject' })).toEqual({ ok: false, error: 'invalid:name.ka' })
    expect(await actions.saveTag({ name: red, topic: 'nowhere' })).toEqual({ ok: false, error: 'missing' })
    expect(await actions.saveTag({ id: 'gone', name: red, topic: 'subject' })).toEqual({ ok: false, error: 'missing' })
    expect(mem.store.has('settings/tags')).toBe(false)
  })
  it('deletes a tag without touching the works, and never gives its id to a new tag', async () => {
    const works = JSON.stringify(await readWorks())
    await actions.deleteTag('winter')
    expect(await ids('season')).not.toContain('winter')
    expect(JSON.stringify(await readWorks())).toBe(works)
    expect(await actions.saveTag({ name: { ka: 'ზამთარი', en: 'Winter' }, topic: 'season' })).toMatchObject({ data: { id: 'winter-2' } })
    expect(await actions.saveTag({ name: { ka: 'სულ', en: 'All' }, topic: 'season' })).toMatchObject({ data: { id: 'all-2' } })
  })
  it('adds, renames and deletes a topic with its tags', async () => {
    expect(await actions.saveTopic({ name: { ka: 'ფერი', en: 'Colour' } })).toMatchObject({ ok: true, data: { id: 'colour' } })
    await actions.saveTag({ name: red, topic: 'colour' })
    await actions.saveTopic({ id: 'colour', name: { ka: 'ფერები', en: 'Colours' } })
    expect((await readTopics()).at(-1)).toEqual({ id: 'colour', name: { ka: 'ფერები', en: 'Colours' }, tags: [{ id: 'red', name: red }] })
    await actions.deleteTopic('colour')
    expect(await readTopics()).toEqual(seed.topics)
  })
  it('falls back to the first tags if the saved list is broken', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    mem.store.set('settings/tags', { topics: [{ id: 'x' }] })
    expect(await readTopics()).toEqual(seed.topics)
  })
})

describe('two windows open at once', () => {
  const open = async (id: string) => {
    const r = await actions.getWorkForEdit(id)
    if (!r.ok) throw new Error(r.error)
    return r.data
  }
  it('an old window can’t undo a newer save, or bring back a deleted work', async () => {
    vi.useFakeTimers()
    const a = await open('poppy')
    const b = await open('poppy')
    expect((await actions.saveWork({ ...b.work, price: 1 }, b.rev)).ok).toBe(true)
    expect(await actions.saveWork({ ...a.work, price: 2 }, a.rev)).toEqual({ ok: false, error: 'changed' })
    vi.advanceTimersByTime(1000)
    const c = await open('poppy')
    await actions.setWorkFlag('poppy', 'available', false)
    expect(await actions.saveWork(c.work, c.rev)).toEqual({ ok: false, error: 'changed' })
    expect(stored('works/poppy')).toMatchObject({ price: 1, available: false })
    const d = await open('poppy')
    await actions.deleteWork('poppy')
    expect(await actions.saveWork(d.work, d.rev)).toEqual({ ok: false, error: 'gone' })
    expect(await actions.getWorkForEdit('poppy')).toEqual({ ok: false, error: 'gone' })
    expect(mem.store.has('works/poppy')).toBe(false)
    vi.useRealTimers()
  })
  it('keeps a photo another work still uses', async () => {
    const { id: _, ...input } = work('poppy')
    void _
    const image = { publicId: 'teart/works/a-1', width: 10, height: 10 }
    const first = await actions.saveWork({ ...input, image })
    const copy = await actions.saveWork({ ...input, image })
    if (!first.ok || !copy.ok) throw new Error('not saved')
    await actions.deleteWork(copy.data.id)
    expect(after).not.toHaveBeenCalled()
    await actions.deleteWork(first.data.id)
    expect(after).toHaveBeenCalledTimes(1)
  })
  it('reads back a size that grew when its spaces were added', async () => {
    await actions.saveWork({ ...work('poppy'), size: '50x37x2, 62x49x4, 62x49x4, 62x49x4' })
    expect((await readWorks()).find((w) => w.id === 'poppy')?.size).toBe('50 × 37 × 2, 62 × 49 × 4, 62 × 49 × 4, 62 × 49 × 4')
  })
})

describe('settings and admins', () => {
  it('saves only the changed texts, and refuses an unsafe link or a missing Georgian text', async () => {
    const texts = () => stored('settings/site').texts as typeof seed.settings.texts
    expect(await actions.saveSettings({ 'texts.line.ka': 'ახალი' })).toMatchObject({ ok: true, data: { phone: seed.settings.phone } })
    await actions.saveSettings({ 'texts.footer.ka': 'ბოლო' })
    expect(texts().line.ka).toBe('ახალი')
    expect(texts().footer.ka).toBe('ბოლო')
    expect(texts().about).toEqual(seed.settings.texts.about)
    expect(await actions.saveSettings({ 'social.instagram': 'javascript:alert(1)' })).toEqual({ ok: false, error: 'invalid:social.instagram' })
    expect(await actions.saveSettings({ 'texts.line.ka': '' })).toEqual({ ok: false, error: 'invalid:texts.line.ka' })
  })
  it('you can’t remove yourself or someone who isn’t an admin', async () => {
    mem.store.set('admins/owner', {})
    mem.store.set('admins/b', {})
    expect(await actions.removeAdmin('owner')).toEqual({ ok: false, error: 'self' })
    await actions.removeAdmin('stranger')
    expect(auth.deleteUser).not.toHaveBeenCalled()
    await actions.removeAdmin('b')
    expect(mem.store.has('admins/b')).toBe(false)
  })
  it('the first sign-in sets everything up once, and only for the chosen email', async () => {
    mem.store.clear()
    expect(await firstSetup({ uid: 'u', email: 'tea@example.com' })).toBe(false)
    vi.stubEnv('FIRST_ADMIN_EMAIL', 'Tea@example.com')
    expect(await firstSetup({ uid: 'x', email: 'other@example.com' })).toBe(false)
    expect(mem.store.size).toBe(0)
    expect(await firstSetup({ uid: 'u', email: 'tea@example.com' })).toBe(true)
    expect(mem.store.size).toBe(seed.works.length + 2)
    expect(await firstSetup({ uid: 'u2', email: 'tea@example.com' })).toBe(false)
    vi.unstubAllEnvs()
  })
})

describe('contact form', () => {
  const good: Partial<MessageInput> & Record<string, unknown> = { name: 'Nino', phone: '+995555123456', country: 'GE', email: '', social: '', about: 'poppy', message: 'Hello', lang: 'en', website: '', elapsedMs: 9000 }
  let ip = 0
  const send = (body: unknown, headers: Record<string, string> = {}) =>
    POST(new Request('https://teart.test/api/message', { method: 'POST', headers: { origin: 'https://teart.test', host: 'teart.test', 'x-forwarded-for': `1.1.1.${++ip}`, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }))

  it('saves a message for the admin page without extra fields', async () => {
    expect(await (await send(good)).json()).toEqual({ ok: true })
    const [m] = await readMessages()
    expect(m).toMatchObject({ name: 'Nino', phone: '+995555123456', about: 'poppy', status: 'new' })
    expect(m).not.toHaveProperty('website')
  })
  it('needs a name, a message and one contact', async () => {
    for (const bad of [{ name: '' }, { message: ' ' }, { phone: '' }, { email: 'nope' }, { phone: '555' }]) expect((await send({ ...good, ...bad })).status).toBe(400)
    expect((await send('not json')).status).toBe(400)
    expect(await readMessages()).toHaveLength(0)
  })
  it('refuses other sites, drops bots quietly and slows down repeats', async () => {
    expect((await send(good, { origin: 'https://evil.test' })).status).toBe(403)
    expect((await send({ ...good, website: 'x' })).status).toBe(200)
    expect((await send({ ...good, elapsedMs: 200 })).status).toBe(200)
    expect(await readMessages()).toHaveLength(0)
    expect((await send(good, { 'x-forwarded-for': '9.9.9.9' })).status).toBe(200)
    expect((await send(good, { 'x-forwarded-for': '9.9.9.9' })).status).toBe(429)
  })
  it('says so honestly when the database isn’t connected', async () => {
    configured = false
    expect(await (await send(good)).json()).toEqual({ ok: false, error: 'unavailable' })
  })
})
