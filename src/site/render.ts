import { readFileSync } from 'node:fs'
import path from 'node:path'
import depth from '../data/depth.json'
import { formatPrice } from '../lib/format'
import { sizedUrl } from '../lib/images'
import { TAG_GROUPS, TAGS, type Localized, type PublicData, type Tag, type TagGroup, type TextKey, type Work } from '../lib/schema'

/* Builds the public page: page.html is the layout, site.css and site.js go inside it, and the
   {{…}} marks are filled with what the owner saved. Everything from the database is escaped. */

const file = (name: string) => readFileSync(path.join(process.cwd(), 'src', 'site', name), 'utf8')
const page = file('page.html')
const css = file('site.css')
const js = file('site.js')

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const lines = (s: string) => esc(s).replace(/\r?\n/g, '<br>')
const en = (v: Localized) => v.en || v.ka
/** Both languages in one place; the page's lang attribute decides which one shows. */
const both = (ka: string, english: string) => `<span class="tt"><span data-l="ka" lang="ka">${ka}</span><span data-l="en" lang="en">${english}</span></span>`

const ratio = (w: Work) => Math.round((w.image!.width / w.image!.height) * 10_000) / 10_000
const caption = (w: Work, cm: string, sold: string) => esc([w.size && `${w.size} ${cm}`, w.available ? formatPrice(w.price) : sold].filter(Boolean).join(', '))

function card(w: Work) {
  const ar = ratio(w)
  const [width, height] = ar >= 1 ? [760, Math.round(760 / ar)] : [Math.round(760 * ar), 760]
  const text = (name: string, small: string) => `<b>${esc(name)}</b><small>${small}</small>`
  return `<button class="work" type="button" data-w="${w.id}" style="--ar:${ar}"><span class="im"><img src="${esc(sizedUrl(w.image!, 760))}" width="${width}" height="${height}" alt="" loading="lazy"></span>${both(text(w.name.ka, caption(w, 'სმ', 'გაყიდულია')), text(en(w.name), caption(w, 'cm', 'Sold')))}</button>`
}

/** Rows of three. A last row with one or two pictures gets an empty space, so they don't grow huge. */
function rowsOf(works: Work[], all: number) {
  const rows: string[] = []
  for (let i = 0; i < works.length; i += 3) {
    const row = works.slice(i, i + 3)
    const space = row.length < 3 && all > 3 ? Math.max(0, 2.9 - row.reduce((n, w) => n + ratio(w), 0)) : 0
    rows.push(`<div class="row rv">${row.map(card).join('')}${space ? `<i style="flex:${space.toFixed(3)} 1 0"></i>` : ''}</div>`)
  }
  return rows.join('\n')
}
/** How many works each part of the gallery holds: 12, then up to 9 more per press. A few left over join the part before. */
export function parts(count: number) {
  const sizes: number[] = []
  for (let left = count; left > 0; left -= sizes.at(-1)!) {
    const limit = sizes.length ? 9 : 12
    sizes.push(left <= limit + 3 ? left : limit)
  }
  return sizes
}
export function wall(works: Work[]) {
  let from = 0
  return parts(works.length)
    .map((n, i) => `<div class="part${i ? ' later' : ''}">${rowsOf(works.slice(from, (from += n)), works.length)}</div>`)
    .join('\n')
}
export const more = (works: Work[]) => (parts(works.length).length > 1 ? `<button class="fb more" id="more" type="button">${both('მეტის ნახვა', 'Show more')}</button>` : '')

/** Real size in cm. The longest side comes from the size the owner wrote, the other from the photo, so the photo stays whole. */
export function realSize(w: Work): [number, number] | null {
  const sides = (w.size.match(/\d+(?:[.,]\d+)?/g) ?? []).slice(0, 2).map((n) => Number(n.replace(',', '.')))
  if (sides.length < 2 || Math.min(...sides) <= 0) return null
  const long = Math.max(...sides)
  const ar = ratio(w)
  return (ar >= 1 ? [long, long / ar] : [long * ar, long]).map((n) => Math.round(n * 10) / 10) as [number, number]
}
const WALLS: [string, string, string][] = [
  ['#EFE9DF', 'თეთრი', 'White'],
  ['#D6C4A8', 'ბეჟი', 'Beige'],
  ['#A6B096', 'ღია მწვანე', 'Soft green'],
  ['#8C9EAB', 'ლურჯი', 'Blue'],
  ['#3E4A41', 'მუქი მწვანე', 'Dark green'],
]
/** "See it on your wall": a drawn room where the chosen work hangs at its real size. Works without a size are left out. */
export function onWall(works: Work[]) {
  const sized = works.flatMap((w) => { const cm = realSize(w); return cm ? [{ w, cm }] : [] })
  if (!sized.length) return null
  const [{ w: first, cm }] = sized
  const thumbs = sized.map(({ w }, i) =>
    `<button class="th" type="button" data-t="${w.id}" aria-pressed="${!i}" style="--ar:${ratio(w)}"><img src="${esc(sizedUrl(w.image!, 760))}" alt="" loading="lazy"><span class="vh">${both(esc(w.name.ka), esc(en(w.name)))}</span></button>`)
  const names = sized.map(({ w }, i) => {
    const text = (name: string, small: string) => `<b>${esc(name)}</b><small>${small}</small>`
    return `<div data-n="${w.id}"${i ? '' : ' class="on"'}>${both(text(w.name.ka, caption(w, 'სმ', 'გაყიდულია')), text(en(w.name), caption(w, 'cm', 'Sold')))}</div>`
  })
  const swatches = WALLS.map(([c, ka, english], i) => `<button class="sw" type="button" data-c="${c}" aria-pressed="${!i}" style="background:${c}"><span class="vh">${both(ka, english)}</span></button>`)
  return {
    art: `<button class="art" id="art" type="button" style="--w:${cm[0]};--h:${cm[1]};--ar:${ratio(first)}"><img src="${esc(sizedUrl(first.image!, 760))}" alt="" loading="lazy"><span class="vh">${both('ახლოდან ნახვა', 'See it close up')}</span></button>`,
    thumbs: thumbs.join(''), names: names.join(''), swatches: swatches.join(''),
  }
}

const GROUPS: Record<TagGroup, [string, string]> = {
  general: ['ზოგადი', 'General'],
  season: ['სეზონი', 'Season'],
  subject: ['რა ჩანს სურათზე', 'In the picture'],
  occasion: ['დღესასწაული', 'Occasion'],
}
/** One "Filter" button that opens a panel with every tag in use, in groups, so it stays small however many tags there are. */
export function filters(works: Work[]) {
  const option = (key: string, label: readonly [string, string], n: number) =>
    n ? `<button class="fo" type="button" data-f="${key}" aria-pressed="${key === 'all'}">${both(...(label as [string, string]))}<small>${n}</small></button>` : ''
  const available = works.filter((w) => w.available).length
  const groups = (Object.keys(TAG_GROUPS) as TagGroup[]).map((g) => {
    const tags = (Object.keys(TAG_GROUPS[g]) as Tag[]).map((k) => option(k, TAGS[k], works.filter((w) => w.tags.includes(k)).length)).join('')
    return [g, g === 'general' && available < works.length ? tags + option('sale', ['იყიდება', 'For sale'], available) : tags]
  }) as [TagGroup, string][]
  if (!groups.some(([, options]) => options)) return ''
  const panel = groups.map(([g, options]) => {
    const all = g === 'general' ? option('all', ['ყველა', 'All'], works.length) : ''
    return all + options && `<div class="fg" role="group" aria-labelledby="fg-${g}"><h3 id="fg-${g}">${both(...GROUPS[g])}</h3><div>${all}${options}</div></div>`
  })
  return `<div class="fl" id="fl"><button class="fb" id="fb" type="button" aria-expanded="false" aria-controls="fp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span id="fbt">${both('ფილტრი', 'Filter')}</span></button><button class="fb fx" id="fx" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button><div class="fp" id="fp" role="group" hidden>${panel.join('')}</div></div>`
}

/* The three overlapping pictures. Each place has a fixed area, so a photo of any shape fits:
   the first hangs from the left edge, the other two from the right. */
const PLACES = [{ area: 0.28844, left: 0 }, { area: 0.28529, right: 1 }, { area: 0.27348, right: 0.98 }]
type Depth = { src: string; width: number; height: number; layers: { src: string; width: number; height: number; style: string }[] }

export function hero(works: Work[]) {
  return works
    .map((w, i) => {
      const place = PLACES[i]
      const width = Math.min(0.62, Math.sqrt(place.area * ratio(w)))
      const left = place.left ?? place.right! - width
      // The photos that came with the site have flowers cut out as separate raised layers.
      const layered = (depth as Record<string, Depth>)[w.image!.publicId]
      const img = (cls: string, p: { src: string; width: number; height: number }, style = '') =>
        `<img class="${cls}" src="${esc(p.src)}" width="${p.width}" height="${p.height}" alt="" draggable="false"${style && ` style="${style}"`}>`
      const base = layered ?? { src: sizedUrl(w.image!, 1400), width: w.image!.width, height: w.image!.height, layers: [] }
      return `<button class="rb" type="button" style="--i:${i};left:${(left * 100).toFixed(1)}%;width:${(width * 100).toFixed(1)}%"><span class="card">${img('ph', base)}${base.layers.map((l) => img('ly', l, l.style)).join('')}</span></button>`
    })
    .join('')
}

const icon = {
  instagram: '<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.4"/><circle class="fill" cx="17.4" cy="6.6" r="1.2"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  tiktok: '<path d="M14 3v12.2a4.3 4.3 0 1 1-4.3-4.3M14 3c.3 3 2.3 5 5.5 5.2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 6.5l9 6.5 9-6.5"/>',
}
function social({ social: s, email }: PublicData['site']) {
  const item = (href: string, art: string, label: string, out = true) =>
    `<li><a href="${esc(href)}"${out ? ' target="_blank" rel="noopener me"' : ''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${art}</svg>${label}</a></li>`
  return [
    s.instagram && item(s.instagram, icon.instagram, 'Instagram'),
    s.facebook && item(s.facebook, icon.facebook, 'Facebook'),
    s.tiktok && item(s.tiktok, icon.tiktok, 'TikTok'),
    email && item(`mailto:${email}`, icon.mail, `<span>${both('ელფოსტა', 'Email')}</span>`, false),
  ].filter(Boolean).join('')
}

export function renderPage({ site, works, year }: PublicData): string {
  const front = works.filter((w) => w.heroSlot !== null).sort((a, b) => a.heroSlot! - b.heroSlot!).slice(0, 3)
  const data = {
    front: front.map((w) => w.id),
    line: [site.texts.line.ka, en(site.texts.line)],
    works: works.map((w) => ({
      f: w.id, s: w.size, cm: realSize(w), p: formatPrice(w.price), sold: !w.available, g: w.tags, ar: ratio(w), th: sizedUrl(w.image!, 760), im: sizedUrl(w.image!, 1800),
      ka: [w.name.ka, w.desc.ka], en: [en(w.name), en(w.desc)],
    })),
  }
  const scene = onWall(works)
  const fill: Record<string, string> = {
    art: scene?.art ?? '', thumbs: scene?.thumbs ?? '', names: scene?.names ?? '', swatches: scene?.swatches ?? '',
    css, js, hero: hero(front), wall: wall(works), more: more(works), filters: filters(works), social: social(site), year: String(year),
    phone: esc(site.phone), phoneDisplay: esc(site.phoneDisplay), whatsapp: (site.whatsapp || site.phone).replace(/\D/g, ''),
    // "<" is written as \u003c so no text can close the script element.
    data: JSON.stringify(data).replace(/[<\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`),
  }
  // Nothing to hang on the wall: the whole part and its menu link are left out.
  const layout = scene ? page : page.replace(/<!--try-->[\s\S]*?<!--\/try-->/g, '')
  return layout.replace(/\{\{(?:(t|ka|en):)?(\w+)\}\}/g, (_, kind: string | undefined, key: string) => {
    if (!kind) return fill[key]
    const v = site.texts[key as TextKey]
    return kind === 't' ? both(lines(v.ka), lines(en(v))) : lines(kind === 'ka' ? v.ka : en(v))
  })
}
