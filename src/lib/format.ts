import type { Lang, Localized } from './schema'

/* Dates and prices are formatted by hand rather than with Intl's Georgian locale: some browsers ship
   without it, and the server and browser would then disagree. */

export const tpl = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''))

/** Text in the page language; English falls back to Georgian when it hasn't been written yet. */
export const pick = (value: Localized | undefined, lang: Lang) => (value ? value[lang] || value.ka || value.en : '')

export const formatPrice = (price: number | null) => (price === null ? '' : `${price % 1 ? price.toFixed(2) : price} ₾`)

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ka: ['იან.', 'თებ.', 'მარ.', 'აპრ.', 'მაი.', 'ივნ.', 'ივლ.', 'აგვ.', 'სექ.', 'ოქტ.', 'ნოე.', 'დეკ.'],
}

/** "28 Nov 2026" / "28 ნოე. 2026", with ", 14:05" when asked, in Georgian time. */
export function formatDate(iso: string, lang: Lang, time = false): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tbilisi', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  )
  return `${p.day} ${MONTHS[lang][Number(p.month) - 1]} ${p.year}${time ? `, ${p.hour}:${p.minute}` : ''}`
}
