import { existsSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import depth from '@/data/depth.json'
import photos from '@/data/photos.json'
import seed from '@/data/seed.json'
import { adminDict } from '@/lib/i18n/admin'
import imageLoader from '@/lib/image-loader'
import { photo, SIZES, srcSet, THUMB } from '@/lib/images'
import { changesBetween, settingsSchema, TEXT_KEYS, topicsSchema, withChanges, workSchema } from '@/lib/schema'
import { cross, places } from '@/site/places'
import { filters, hero, more, parts, renderPage, wall } from '@/site/render'

vi.mock('server-only', () => ({}))
const site = () => settingsSchema.parse(structuredClone(seed.settings))
const works = () => seed.works.map((w) => workSchema.parse(w))
const topics = () => topicsSchema.parse(structuredClone(seed.topics))
const render = (s = site(), w = works(), lang?: 'ka' | 'en') => renderPage({ site: s, works: w, topics: topics(), year: 2026 }, lang)
// Vercel sets the site's address while it runs these tests; each test starts without one.
beforeEach(() => vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', ''))
afterEach(() => vi.unstubAllEnvs())

describe('public page', () => {
  it('fills every mark and shows every work', () => {
    const html = render()
    expect(html.match(/\{\{(t|ka|en)?:?\w+\}\}/g)).toBeNull()
    expect(html.match(/class="work"/g)).toHaveLength(seed.works.length)
    expect(html.match(/class="rb"/g)).toHaveLength(3)
    expect(html).toContain('42 × 33 სმ, 120 ₾')
  })
  it('uses every editable text', () => {
    const s = site()
    for (const k of TEXT_KEYS) s.texts[k] = { ka: `KA-${k}`, en: `EN-${k}` }
    const html = render(s)
    for (const k of TEXT_KEYS) expect(html).toContain(`KA-${k}`)
  })
  it('never lets a saved text become code', () => {
    const s = site()
    const w = works()
    s.texts.about.ka = '<img src=x onerror=alert(1)>'
    s.texts.line.ka = '</script><script>alert(2)</script>'
    w[0].name.ka = '"><script>alert(3)</script>{{css}}'
    const html = render(s, w)
    expect(html).not.toContain('<img src=x')
    expect(html).not.toMatch(/<script>alert/)
    expect(html.match(/<\/script>/g)).toHaveLength(2)
  })
  it('describes itself to Google and to apps that preview a link, in both languages', () => {
    expect(render()).not.toContain('og:image')
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'teart.example')
    const s = site()
    s.texts.artist.ka = '</script><script>alert(4)</script>'
    const [ka, en] = [render(s), render(s, works(), 'en')]
    expect(ka).toContain('<html lang="ka"')
    expect(en).toContain('<html lang="en"')
    expect(ka).toContain('<link rel="canonical" href="https://teart.example/">')
    expect(en).toContain('<link rel="canonical" href="https://teart.example/en">')
    for (const html of [ka, en]) {
      expect(html).toContain('<title>TeArt</title>')
      expect(html).toContain('content="https://teart.example/brand/share.jpg"')
      expect(html.match(/<\/script>/g)).toHaveLength(3)
      expect(html).not.toMatch(/<script>alert/)
    }
    expect(existsSync('public/brand/share.jpg')).toBe(true)
  })
  it('shows sold, no price, no size and missing English', () => {
    const [a, b] = works()
    const row = wall([{ ...a, available: false }, { ...b, price: null, size: '', name: { ka: 'ია', en: '' } }])
    expect(row).toContain('42 × 33 სმ, გაყიდულია')
    expect(row).toContain('<b>ია</b><small></small></span><span data-l="en" lang="en"><b>ია</b>')
  })
  it('uses a photo uploaded to Cloudinary, whole, in any shape', () => {
    vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'demo')
    const tall = { ...works()[0], image: { publicId: 'teart/works/x-1', version: 5, width: 1000, height: 2000 } }
    expect(hero([tall, tall, tall])).toContain('https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_1200,h_1200/v5/teart/works/x-1')
    expect(render(site(), [])).toContain('"works":[]')
  })
  it('finds room for one, two or three top pictures of any shape', () => {
    const [tall, wide, strip] = [0.72, 1.33, 2.83]
    for (const shapes of [[tall, wide, 1.2], [tall, tall, tall], [wide, wide, wide], [wide, tall, strip], [strip, tall, tall], [tall, tall], [strip, tall], [tall], [strip]]) {
      const spots = places(shapes)
      expect(spots).toHaveLength(shapes.length)
      for (const a of spots) {
        expect(Math.min(a.x, a.y)).toBeGreaterThanOrEqual(0)
        expect(Math.max(a.x + a.w, (a.y + a.h) / 0.9)).toBeLessThanOrEqual(1.01)
        for (const b of spots) if (a !== b) expect(cross(a, b)).toBeLessThan(0.16)
      }
    }
    expect(places([])).toEqual([])
  })
  it('shows the cut photo in place of the uploaded one, and leaves other photos alone', () => {
    const [uploaded, cut] = Object.entries(photos)[0]
    expect(photo({ publicId: uploaded, width: 1, height: 1 })).toEqual(cut)
    const other = { publicId: 'teart/works/new-1', width: 900, height: 600 }
    expect(photo(other)).toBe(other)
    const w = works()
    const sent = structuredClone(w)
    render(site(), w)
    expect(w).toEqual(sent)
  })
  it('has every size of every cut photo and every raised part as a file', () => {
    const cut = Object.values(photos).map((p) => p.publicId)
    for (const id of [...cut, ...works().map((w) => w.image!.publicId)]) for (const s of [THUMB, ...SIZES]) expect(existsSync(`public${id.replace('-1800', `-${s}`)}`), id).toBe(true)
    for (const [id, d] of Object.entries(depth)) {
      expect(cut).toContain(id)
      for (const part of ['0', ...d.layers.map((l) => l.id)]) for (const s of [640, 1200]) expect(existsSync(`public${d.src}-${part}-${s}.webp`), `${d.src} ${part}`).toBe(true)
    }
  })
  it('offers a photo in sizes up to its own, with true widths', () => {
    vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'demo')
    expect([...srcSet({ publicId: 'a', width: 1500, height: 1000 }).matchAll(/,w_(\d+),\S+ (\d+)w/g)].map((m) => [m[1], m[2]])).toEqual([['720', '720'], ['1200', '1200'], ['1800', '1500']])
    expect(srcSet({ publicId: 'a', width: 300, height: 600 })).toMatch(/w_720,h_720\/a 300w$/)
  })
  it('builds a picture at the top from its parts when they exist', () => {
    const html = render()
    expect(html.match(/class="ly"/g)!.length).toBeGreaterThan(9)
    expect(html).toContain('/img/depth/sunflowers-0-640.webp 640w')
  })
  it('shows filters only for tags in use', () => {
    const w = works().map((x) => ({ ...x, tags: [] as typeof x.tags }))
    expect(filters(w, topics())).toBe('')
    w[0].tags = ['winter']
    expect([...filters(w, topics()).matchAll(/data-f="(\w+)"/g)].map((m) => m[1])).toEqual(['all', 'winter'])
    w[1].available = false
    expect(filters(w, topics())).toContain('data-f="sale"')
    expect(render(site(), w)).toContain('"g":["winter"]')
  })
  it('shows tags and topics the owner made, never as code, and not the ones she deleted', () => {
    const w = works().map((x) => ({ ...x, tags: ['red', 'gone'] }))
    w[1].available = false
    const colour = { id: 'colour', name: { ka: '<b>ფერი</b>', en: '' }, tags: [{ id: 'red', name: { ka: 'წითელი', en: '<i>Red</i>' } }, { id: 'blue', name: { ka: 'ლურჯი', en: 'Blue' } }] }
    const html = filters(w, [...topics().filter((t) => t.id !== 'general'), colour])
    expect([...html.matchAll(/data-f="(\w+)"/g)].map((m) => m[1])).toEqual(['all', 'sale', 'red'])
    expect(html).toContain('&#60;b&#62;ფერი&#60;/b&#62;')
    expect(html).toContain('&#60;i&#62;Red&#60;/i&#62;')
    expect(html).not.toMatch(/<b>|<i>|gone/)
  })
  it('every work has only tags that exist', () => {
    const known = topics().flatMap((t) => t.tags.map((x) => x.id))
    expect(new Set(known).size).toBe(known.length)
    for (const w of works()) for (const id of w.tags) expect(known, w.id).toContain(id)
  })
  it('shows the gallery in parts, and a button only when there is more', () => {
    expect([0, 1, 9, 10, 12, 16, 40].map(parts)).toEqual([[], [1], [9], [10], [12], [12, 4], [12, 9, 9, 10]])
    const w = [...works(), ...works().slice(0, 4)]
    expect(wall(w).match(/class="part later"/g)).toHaveLength(1)
    expect(more(w)).toContain('id="more"')
    expect(more(works())).toBe('')
  })
  it('loads small copies into the admin list', () => {
    vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'demo')
    expect(imageLoader({ src: '/img/works/poppy-1800.webp', width: 128 })).toContain('/img/works/poppy-240.webp')
    expect(imageLoader({ src: '/img/works/poppy-1800.webp', width: 640 })).toContain('/img/works/poppy-720.webp')
    expect(imageLoader({ src: 'v1/teart/works/a', width: 128 })).toContain(',w_128/v1/teart/works/a')
  })
  it('finds and applies changed settings, and ignores names that don’t exist', () => {
    const [a, b] = [site(), site()]
    expect(changesBetween(a, b)).toEqual({})
    b.email = 'new@example.com'
    b.texts.line.en = 'New line'
    const changes = changesBetween(a, b)
    expect(changes).toEqual({ email: 'new@example.com', 'texts.line.en': 'New line' })
    expect(withChanges(a, { ...changes, 'texts.nope.ka': 'x', '__proto__.x': 'y', phone: 5 })).toEqual(b)
  })
  it('hides links left empty', () => {
    const s = site()
    s.email = ''
    s.social.facebook = ''
    const html = render(s)
    expect(html).not.toContain('mailto:')
    expect(html).not.toContain('facebook.com')
  })
})

describe('safety', () => {
  it('the demo admin opens only on previews without a Firebase key', async () => {
    const { demoMode } = await import('@/lib/server/firebase')
    const state = (env: string, key: string) => {
      vi.stubEnv('VERCEL_ENV', env)
      vi.stubEnv('FIREBASE_SERVICE_ACCOUNT', key)
      return demoMode()
    }
    expect(state('preview', '')).toBe(true)
    expect(state('preview', '{}')).toBe(false)
    expect(state('production', '')).toBe(false)
    expect(state('', '')).toBe(false)
  })
  it('every admin text is on the page in both languages, so switching moves nothing', async () => {
    const { both } = await import('@/components/admin/both')
    const spans = both((t) => t.works.add).props.children as { props: { lang: string; children: unknown[] } }[]
    expect(spans.map((s) => s.props.lang)).toEqual(['ka', 'en'])
    expect(spans.map((s) => s.props.children[1])).toEqual([adminDict.ka.works.add, adminDict.en.works.add])
  })
  it('every dropdown is the site’s own, none is the browser’s', async () => {
    const { readFileSync, readdirSync } = await import('node:fs')
    for (const dir of ['src/site', 'src/components/admin']) for (const f of readdirSync(dir)) expect(readFileSync(`${dir}/${f}`, 'utf8'), f).not.toMatch(/<select|<option/)
  })
  it('both admin languages have the same texts', () => {
    const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]))
    expect(keys(adminDict.ka)).toEqual(keys(adminDict.en))
  })
})
