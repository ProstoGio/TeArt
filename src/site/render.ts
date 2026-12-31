import { readFileSync } from 'node:fs'
import path from 'node:path'
import depth from '../data/depth.json'
import { formatPrice } from '../lib/format'
import { photo, sizedUrl, srcSet } from '../lib/images'
import { TAG_GROUPS, TAGS, type Lang, type Localized, type PublicData, type Tag, type TagGroup, type TextKey, type Work } from '../lib/schema'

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
  const { width, height } = w.image!
  const text = (name: string, small: string) => `<b>${esc(name)}</b><small>${small}</small>`
  return `<button class="work" type="button" data-w="${w.id}" aria-labelledby="c-${w.id}" style="--ar:${ar}"><span class="im"><img src="${esc(sizedUrl(w.image!, 720))}" srcset="${esc(srcSet(w.image!))}" sizes="(max-width:700px) 46vw, 380px" width="${width}" height="${height}" alt="${esc(w.name.ka)}" loading="lazy" decoding="async"></span>${both(text(w.name.ka, caption(w, 'სმ', 'გაყიდულია')), text(en(w.name), caption(w, 'cm', 'Sold'))).replace('<span', `<span id="c-${w.id}"`)}</button>`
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
/** The gallery. site.js arranges each part in rows that suit the screen; without it the pictures simply wrap. */
export function wall(works: Work[]) {
  let from = 0
  return parts(works.length)
    .map((n, i) => `<div class="part${i ? ' later' : ''}">${works.slice(from, (from += n)).map(card).join('\n')}</div>`)
    .join('\n')
}
export const more = (works: Work[]) => (parts(works.length).length > 1 ? `<button class="fb more" id="more" type="button">${both('მეტის ნახვა', 'Show more')}</button>` : '')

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
/* Heights in depth.json are thousandths of the width of the whole group. The parts were cut out by hand
   (public/img/depth): the canvas with the flowers taken off it, the frame, and the flowers in two to four heights. */
type Layer = { id: string; z: number; width: number; height: number; left: number; top: number; size: number; origin: number[] }
type Depth = { src: string; width: number; height: number; layers: Layer[] }

export function hero(works: Work[]) {
  return works
    .map((w, i) => {
      const place = PLACES[i]
      const width = Math.min(0.62, Math.sqrt(place.area * ratio(w)))
      const left = place.left ?? place.right! - width
      // The same widths as --w in site.css.
      const sizes = (part: number) => `(max-aspect-ratio:1/1) calc(min(92vw, 111vh - 35vw - 283px)*${(width * part).toFixed(3)}), calc(min(44vw, 80vh)*${(width * part).toFixed(3)})`
      const img = (cls: string, src: string, set: string, p: { width: number; height: number }, part: number, style = '') =>
        `<img class="${cls}" src="${esc(src)}" srcset="${esc(set)}" sizes="${sizes(part)}" width="${p.width}" height="${p.height}" alt="" draggable="false"${style && ` style="${style}"`}>`
      const cut = (depth as Record<string, Depth>)[w.image!.publicId]
      const piece = (cls: string, id: string, p: { width: number; height: number }, part: number, style?: string) => {
        const file = (size: number) => `${cut.src}-${id}-${size}.webp`
        return img(cls, file(1200), `${file(640)} ${Math.round((p.width * 640) / 1200)}w, ${file(1200)} ${p.width}w`, p, part, style)
      }
      const layer = (l: Layer) => piece('ly', l.id, l, l.size / 100, `left:${l.left}%;top:${l.top}%;width:${l.size}%;--z:${l.z};transform-origin:${l.origin[0]}% ${l.origin[1]}%`)
      const card = cut ? piece('ph', '0', cut, 1) + cut.layers.map(layer).join('') : img('ph', sizedUrl(w.image!, 1200), srcSet(w.image!), w.image!, 1)
      return `<button class="rb" type="button" style="--i:${i};left:${(left * 100).toFixed(1)}%;width:${(width * 100).toFixed(1)}%"><span class="card">${card}</span></button>`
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

/** The site's address, known on Vercel. Link previews and search engines need full addresses. */
const origin = () => (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
// "<" is written as \u003c so no text can close a script element.
const inScript = (v: unknown) => JSON.stringify(v).replace(/[<\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)

/** What search engines and shared links show. */
function head(site: PublicData['site'], lang: Lang) {
  const say = (v: Localized) => (lang === 'en' ? en(v) : v.ka)
  const about = say(site.texts.searchText).replace(/\s+/g, ' ')
  const url = origin()
  const meta = (property: string, content: string) => `<meta property="${property}" content="${esc(content)}">`
  const tags = [`<meta name="description" content="${esc(about)}">`]
  if (url)
    tags.push(
      `<link rel="canonical" href="${url}${lang === 'en' ? '/en' : '/'}">`,
      `<link rel="alternate" hreflang="ka" href="${url}/"><link rel="alternate" hreflang="en" href="${url}/en"><link rel="alternate" hreflang="x-default" href="${url}/">`,
      meta('og:type', 'website'), meta('og:site_name', 'TeArt'), meta('og:title', `თეart – ${say(site.texts.line)}`), meta('og:description', about),
      meta('og:url', `${url}${lang === 'en' ? '/en' : '/'}`), meta('og:locale', lang === 'en' ? 'en_US' : 'ka_GE'),
      meta('og:image', `${url}/brand/share.jpg`), meta('og:image:width', '1200'), meta('og:image:height', '630'),
      '<meta name="twitter:card" content="summary_large_image">',
      `<script type="application/ld+json">${inScript({
        '@context': 'https://schema.org', '@type': 'Organization', name: 'თეart', alternateName: 'TeArt', url: `${url}/`, logo: `${url}/brand/icon-180.png`, description: about,
        telephone: site.phone, ...(site.email && { email: site.email }), sameAs: Object.values(site.social).filter(Boolean),
      })}</script>`,
    )
  return tags.join('\n')
}

/** The page in Georgian at "/" and in English at "/en"; both hold both languages, so the button on the page switches at once. */
export function renderPage({ site, works: saved, year }: PublicData, lang: Lang = 'ka'): string {
  const works = saved.map((w) => ({ ...w, image: photo(w.image!) }))
  const front = works.filter((w) => w.heroSlot !== null).sort((a, b) => a.heroSlot! - b.heroSlot!).slice(0, 3)
  const data = {
    front: front.map((w) => w.id),
    line: [site.texts.line.ka, en(site.texts.line)],
    works: works.map((w) => ({
      f: w.id, s: w.size, p: formatPrice(w.price), sold: !w.available, g: w.tags, ar: ratio(w), th: sizedUrl(w.image!, 720), im: sizedUrl(w.image!, 1800),
      ka: [w.name.ka, w.desc.ka], en: [en(w.name), en(w.desc)],
    })),
  }
  const fill: Record<string, string> = {
    css, js, hero: hero(front), wall: wall(works), more: more(works), filters: filters(works), social: social(site), year: String(year),
    phone: esc(site.phone), phoneDisplay: esc(site.phoneDisplay), whatsapp: (site.whatsapp || site.phone).replace(/\D/g, ''),
    lang, head: head(site, lang), data: inScript(data),
  }
  return page.replace(/\{\{(?:(t|ka|en):)?(\w+)\}\}/g, (_, kind: string | undefined, key: string) => {
    if (!kind) return fill[key]
    const v = site.texts[key as TextKey]
    return kind === 't' ? both(lines(v.ka), lines(en(v))) : lines(kind === 'ka' ? v.ka : en(v))
  })
}
