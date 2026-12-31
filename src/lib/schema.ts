import { z } from 'zod'

/* One set of schemas validates admin forms in the browser, every Server Action on the server,
   and every document read from Firestore (so a hand-edited document can't break the site). */

export const LANGS = ['ka', 'en'] as const
export type Lang = (typeof LANGS)[number]
export const isLang = (v: unknown): v is Lang => v === 'ka' || v === 'en'

const text = (max: number) => z.string().trim().max(max)

/** Text in both languages; English may be empty and falls back to Georgian on the site. */
export const localized = (max: number) => z.object({ ka: text(max).default(''), en: text(max).default('') })
/** Same, but the Georgian version is required. */
export const requiredLocalized = (max: number) => z.object({ ka: text(max).min(1), en: text(max).default('') })
export type Localized = { ka: string; en: string }

const optionalUrl = z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).default('')
export const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,58}[a-z0-9]$/)

/* ---------- site info and texts ---------- */

/** Every text on the public page the owner can change: [longest allowed, required]. */
export const TEXTS = {
  line: [80, true],
  worksTitle: [60, true],
  commissionTitle: [90, true],
  commissionLead: [400, false],
  step1Title: [50, true],
  step1Text: [240, false],
  step2Title: [50, true],
  step2Text: [240, false],
  step3Title: [50, true],
  step3Text: [240, false],
  commissionButton: [40, true],
  contactTitle: [60, true],
  contactLead: [400, false],
  artist: [60, true],
  about: [1500, false],
  technique: [120, true],
  edition: [80, true],
  footer: [160, false],
  searchText: [200, false],
} as const satisfies Record<string, readonly [number, boolean]>
export type TextKey = keyof typeof TEXTS
export const TEXT_KEYS = Object.keys(TEXTS) as TextKey[]

type LocalizedSchema = ReturnType<typeof localized> | ReturnType<typeof requiredLocalized>
const textShape = Object.fromEntries(
  TEXT_KEYS.map((k) => [k, TEXTS[k][1] ? requiredLocalized(TEXTS[k][0]) : localized(TEXTS[k][0])]),
) as Record<TextKey, LocalizedSchema>

export const settingsSchema = z.object({
  phone: z.string().trim().regex(/^\+[0-9]{7,15}$/),
  phoneDisplay: text(30).min(1),
  /** WhatsApp number when it differs from `phone`; empty = use `phone`. */
  whatsapp: z.string().trim().regex(/^(\+[0-9]{7,15})?$/).default(''),
  email: z.union([z.literal(''), z.email()]).default(''),
  social: z
    .object({ instagram: optionalUrl, facebook: optionalUrl, tiktok: optionalUrl })
    .default({ instagram: '', facebook: '', tiktok: '' }),
  texts: z.object(textShape),
})
export type SiteSettings = z.infer<typeof settingsSchema>

/** The settings with some of them changed: { "texts.line.ka": "…" }. Names that don't exist are ignored. */
export function withChanges(settings: SiteSettings, changes: Record<string, unknown>): SiteSettings {
  const walk = (node: object, path: string): object =>
    Object.fromEntries(
      Object.entries(node).map(([k, v]: [string, unknown]) => {
        const name = path + k
        if (typeof v !== 'string') return [k, walk(v as object, `${name}.`)]
        return [k, typeof changes[name] === 'string' ? changes[name] : v]
      }),
    )
  return walk(settings, '') as SiteSettings
}

/** What differs between two versions, in the form withChanges() takes. */
export function changesBetween(from: SiteSettings, to: SiteSettings): Record<string, string> {
  const out: Record<string, string> = {}
  const walk = (a: Record<string, unknown>, b: Record<string, unknown>, path: string) => {
    for (const [k, v] of Object.entries(b)) {
      if (typeof v !== 'string') walk(a[k] as Record<string, unknown>, v as Record<string, unknown>, `${path}${k}.`)
      else if (v !== a[k]) out[path + k] = v
    }
  }
  walk(from, to, '')
  return out
}

/* ---------- works ---------- */

export const imageSchema = z.object({
  /** Cloudinary public ID, or a path starting with "/" for the photos that came with the site. */
  publicId: z.string().regex(/^[\w\-/.]{1,200}$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  version: z.number().int().nonnegative().optional(),
})
export type WorkImage = z.infer<typeof imageSchema>

export const HERO_SLOTS = [1, 2, 3] as const

/** Tags the owner ticks on a work; each one in use becomes a filter in the gallery, in this order. [Georgian, English] */
export const TAG_GROUPS = {
  general: { new: ['ახალი', 'New'], popular: ['პოპულარული', 'Popular'], gift: ['საჩუქრად', 'For a gift'] },
  season: { spring: ['გაზაფხული', 'Spring'], summer: ['ზაფხული', 'Summer'], autumn: ['შემოდგომა', 'Autumn'], winter: ['ზამთარი', 'Winter'] },
  subject: {
    roses: ['ვარდები', 'Roses'],
    lilac: ['იასამანი', 'Lilac'],
    daisies: ['გვირილები', 'Daisies'],
    vase: ['ლარნაკი', 'Vase'],
    basket: ['კალათა', 'Basket'],
    fruit: ['ხილი', 'Fruit'],
    birds: ['ფრინველები', 'Birds'],
    people: ['ადამიანები', 'People'],
  },
  occasion: { birthday: ['დაბადების დღე', 'Birthday'], wedding: ['ქორწილი', 'Wedding'], march8: ['8 მარტი', '8 March'], newyear: ['ახალი წელი', 'New Year'] },
} as const
export type TagGroup = keyof typeof TAG_GROUPS
export const TAGS = { ...TAG_GROUPS.general, ...TAG_GROUPS.season, ...TAG_GROUPS.subject, ...TAG_GROUPS.occasion }
export type Tag = keyof typeof TAGS
export const TAG_KEYS = Object.keys(TAGS) as Tag[]

export const workSchema = z.object({
  id: slug,
  name: requiredLocalized(80),
  desc: localized(400),
  /** "50 × 37", in centimetres; the site adds სმ / cm. */
  size: text(80)
    .transform((s) => s.replace(/(\d)\s*[xXхХ*×]\s*(?=\d)/g, '$1 × ').replace(/\s*(სმ|cm|см)\.?$/i, ''))
    .default(''),
  price: z
    .number()
    .min(0)
    .max(1_000_000)
    .transform((v) => Math.round(v * 100) / 100)
    .nullable(),
  /** false = sold: the work stays on the site with "Sold" instead of a price. */
  available: z.boolean().default(true),
  visible: z.boolean().default(true),
  image: imageSchema.nullable().default(null),
  /** One of the three pictures at the top of the page. */
  heroSlot: z.number().int().min(1).max(3).nullable().default(null),
  /** Works saved before tags existed have none; a tag removed from the list above is ignored. */
  tags: z
    .array(z.string())
    .default([])
    .transform((list) => TAG_KEYS.filter((k) => list.includes(k))),
  order: z.number().int(),
})
export type Work = z.infer<typeof workSchema>

/** A work without a photo can be saved, but not shown. */
export const workInputSchema = workSchema.superRefine((w, ctx) => {
  if (w.visible && !w.image) ctx.addIssue({ code: 'custom', path: ['image'], message: 'Add a photo' })
})

/* ---------- messages from the contact form ---------- */

export const MESSAGE_STATUSES = ['new', 'answered', 'archived'] as const
export type MessageStatus = (typeof MESSAGE_STATUSES)[number]

const oneLine = (max: number) => z.string().transform((s) => s.replace(/\s+/g, ' ').trim()).pipe(z.string().max(max))

/** What a visitor sends. The page checks the same things first and explains what to fix. */
export const messageInputSchema = z
  .object({
    name: oneLine(80).pipe(z.string().min(1)),
    phone: z.string().regex(/^(\+[0-9]{5,16})?$/).default(''),
    country: z.string().regex(/^([A-Z]{2})?$/).default(''),
    email: z.union([z.literal(''), z.email().max(120)]).default(''),
    social: oneLine(120).default(''),
    /** A work's id, "comm" for a new commission, or "other". */
    about: z.string().regex(/^[a-z0-9-]{1,60}$/).catch('other'),
    message: z.string().trim().min(1).max(3000),
    lang: z.enum(LANGS).catch('ka'),
  })
  .refine((m) => m.phone || m.email || m.social, { path: ['contact'] })
export type MessageInput = z.infer<typeof messageInputSchema>

export interface Message extends MessageInput {
  id: string
  status: MessageStatus
  /** ISO timestamp */
  createdAt: string
}

export interface PublicData {
  site: SiteSettings
  /** Visible works with a photo, in gallery order. */
  works: Work[]
  year: number
}

export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string }
