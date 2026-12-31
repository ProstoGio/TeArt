'use client'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon } from './Icon'

/**
 * A dropdown in the admin's own style, because the browser's list can't be styled: a button that shows the choice and a
 * list under it (above it, where there is no room). Focus stays on the button, and the keys work as in any dropdown.
 */
export function Select({ id, value, options, onChange, describedBy }: { id: string; value: string; options: { value: string; label: ReactNode }[]; onChange: (value: string) => void; describedBy?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  /** The option the arrow keys are on; null while the list is closed. */
  const [at, setAt] = useState<number | null>(null)
  const [up, setUp] = useState(false)
  const open = at !== null
  const chosen = Math.max(0, options.findIndex((o) => o.value === value))

  useLayoutEffect(() => {
    if (!open || !box.current || !list.current) return
    const field = box.current.getBoundingClientRect()
    const room = list.current.offsetHeight + 96 // the editor's fixed top and bottom bars
    setUp(field.bottom + room > window.innerHeight && field.top > room)
  }, [open])
  useEffect(() => {
    if (at !== null) list.current?.children[at]?.scrollIntoView({ block: 'nearest' })
  }, [at, up])
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setAt(null)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  const choose = (i: number) => {
    onChange(options[i].value)
    setAt(null)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1
    if (e.key === 'Enter' || e.key === ' ') {
      if (at === null) setAt(chosen)
      else choose(at)
    } else if (e.key === 'ArrowDown') setAt(at === null ? chosen : Math.min(last, at + 1))
    else if (e.key === 'ArrowUp') setAt(at === null ? chosen : Math.max(0, at - 1))
    else if (open && e.key === 'Home') setAt(0)
    else if (open && e.key === 'End') setAt(last)
    else if (open && e.key === 'Escape') setAt(null)
    else return
    e.preventDefault() // Escape must close only the list, not the editor around it.
  }

  return (
    <div className={`select${open ? ' open' : ''}${up ? ' up' : ''}`} ref={box}>
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        aria-describedby={describedBy}
        onClick={(e) => {
          e.currentTarget.focus() // Safari doesn't by itself
          setAt(open ? null : chosen)
        }}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => e.key === ' ' && e.preventDefault()}
      >
        {options[chosen]?.label}
        <Icon name="down" />
      </button>
      {open && (
        <div className="options" role="listbox" id={`${id}-list`} ref={list} onMouseDown={(e) => e.preventDefault()}>
          {options.map((o, i) => (
            <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} className={i === at ? 'at' : undefined} onPointerMove={() => i !== at && setAt(i)} onClick={() => choose(i)}>
              {o.label}
              {i === chosen && <Icon name="check" />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
