import type { ReactNode } from 'react'
import { adminDict, type AdminDict } from '@/lib/i18n/admin'
import type { Lang } from '@/lib/schema'
import { Icon, type IconName } from './Icon'

/* Texts that never move the page. Both languages are always there, one on top of the other, so the
   space fits the longer one; CSS hides the one not in use ([data-lang] in AdminProviders). */

/** One text in both languages, optionally with an icon that stays beside the words. */
export const both = (text: (t: AdminDict, lang: Lang) => string, icon?: IconName) => (
  <span className="tt">
    {(['ka', 'en'] as const).map((l) => (
      <span key={l} data-l={l} lang={l}>
        {icon && <Icon name={icon} />}
        {text(adminDict[l], l)}
      </span>
    ))}
  </span>
)

type Nodes<T> = { [K in keyof T]: T[K] extends string ? ReactNode : Nodes<T[K]> }

const build = (path: string[], node: unknown): unknown => {
  if (typeof node === 'string') return both((t) => path.reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], t) as string)
  return Object.fromEntries(Object.entries(node as object).map(([k, v]) => [k, build([...path, k], v)]))
}

/** The admin dictionary as ready-to-show texts: tx.works.title. For attributes and dialogs, use the plain `t`. */
export const tx = build([], { ...adminDict.ka, help: { title: adminDict.ka.help.title } }) as Nodes<Omit<AdminDict, 'help'>> & { help: { title: ReactNode } }
