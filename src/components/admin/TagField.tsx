'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { pick, tpl } from '@/lib/format'
import { knownTags, type Localized, type Topic, type Work } from '@/lib/schema'
import { deleteTag, deleteTopic, saveTag, saveTopic } from '@/lib/server/actions/admin'
import { Select } from './Select'
import { BiField, Icon, Problem, both, tx, useAdmin, useRunAction } from './ui'

/** The small form under the tags: a tag or a topic, new when it has no id. `topic` is where the tag goes. */
type Form = { kind: 'tag' | 'topic'; id?: string; name: Localized; topic: string }

const say = (name: Localized) => both((_, l) => pick(name, l))

/**
 * The tags of one work. Closed, it is one field with the chosen tags. Open, it shows the topics in a row and the tags of
 * one topic at a time, so it stays small however many there are. New tags and topics are added right there, and "Edit"
 * turns the same buttons into a way to rename, move and delete them.
 */
export function TagField({
  topics,
  onTopics,
  picked,
  onPick,
  works,
  unfinished,
}: {
  topics: Topic[]
  onTopics: (topics: Topic[]) => void
  picked: string[]
  onPick: (change: (ids: string[]) => string[]) => void
  works: Work[]
  /** Set while a name is typed here but not saved yet, so saving the work doesn't lose it. */
  unfinished: RefObject<boolean>
}) {
  const { t, lang, confirm } = useAdmin()
  const run = useRunAction()
  const router = useRouter()
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [topicId, setTopicId] = useState<string>()
  const [form, setForm] = useState<Form | null>(null)
  const [error, setError] = useState<ReactNode>(null)
  const [busy, setBusy] = useState(false)

  const topic = topics.find((x) => x.id === topicId) ?? topics[0]
  const tags = topics.flatMap((x) => x.tags)
  const chosen = tags.filter((x) => picked.includes(x.id))
  const stored = form?.id ? (form.kind === 'tag' ? tags : topics).find((x) => x.id === form.id) : undefined

  useEffect(() => {
    unfinished.current = !!form && (form.name.ka !== (stored?.name.ka ?? '') || form.name.en !== (stored?.name.en ?? ''))
  })
  // A new tag starts with typing its name. An existing one may only be moved or deleted, so no keyboard jumps up there.
  const isNew = !!form && !form.id
  useEffect(() => {
    if (isNew) document.getElementById('f-tag-ka')?.focus()
  }, [isNew])

  const show = (next: Form | null) => {
    setForm(next)
    setError(null)
  }
  const add = (kind: Form['kind']) => show({ kind, name: { ka: '', en: '' }, topic: topic?.id ?? '' })
  const finish = (next: Topic[]) => {
    onTopics(next)
    show(null)
    box.current?.querySelector<HTMLElement>(form?.kind === 'topic' ? '.newtopic' : '.newtag')?.focus()
  }

  const save = async () => {
    if (!form || busy) return
    if (!form.name.ka.trim()) return setError(t.form.errors.name)
    setBusy(true)
    const { kind, id, name } = form
    const result = await run(() => (kind === 'tag' ? saveTag({ id, name, topic: form.topic }) : saveTopic({ id, name })), { quiet: true, success: false })
    setBusy(false)
    if (!result.ok) {
      // Deleted in another window: say so, and get the list as it is now.
      if (result.error === 'missing') router.refresh()
      return setError(result.error === 'exists' ? t.form.errors.tagExists : result.error === 'missing' ? t.form.errors.tagGone : <Problem error={result.error} />)
    }
    const { id: made, topics: next } = result.data
    setTopicId(kind === 'topic' ? made : form.topic)
    // A tag added here is meant for this work.
    if (kind === 'tag' && !id) onPick((ids) => knownTags(next, [...ids, made]))
    finish(next)
  }

  const remove = async () => {
    if (!form?.id || !stored || busy) return
    const { kind, id } = form
    const n = kind === 'tag' ? works.filter((w) => w.tags.includes(id)).length : topic.tags.length
    if (!(await confirm(tpl(kind === 'tag' ? t.form.tagDelete : t.form.topicDelete, { name: pick(stored.name, lang), n })))) return
    setBusy(true)
    const result = await run(() => (kind === 'tag' ? deleteTag(id) : deleteTopic(id)), { quiet: true, success: false })
    setBusy(false)
    if (!result.ok) return setError(<Problem error={result.error} />)
    onPick((ids) => knownTags(result.data.topics, ids))
    finish(result.data.topics)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented) return
    if (e.key === 'Escape') show(null)
    else if (e.key === 'Enter' && e.target instanceof HTMLInputElement) save()
    else return
    e.preventDefault() // Here Enter saves the tag, not the work, and Escape closes this form, not the editor.
  }

  const title = () =>
    both((d, l) => {
      if (form!.kind === 'topic') return stored ? tpl(d.form.topicOne, { name: pick(stored.name, l) }) : d.form.topicNew
      if (stored) return tpl(d.form.tagOne, { name: pick(stored.name, l) })
      return topic ? tpl(d.form.tagNewIn, { topic: pick(topic.name, l) }) : d.form.tagNew
    })

  return (
    <div className={`tagfield${open ? ' open' : ''}`} ref={box}>
      <button
        type="button"
        className="tagsum"
        aria-expanded={open}
        aria-describedby="we-tags-hint"
        onClick={() => {
          setOpen(!open)
          setEditing(false)
          show(null)
        }}
      >
        <span className="vh">{tx.form.sectionTags}: </span>
        {both((d, l) => chosen.map((x) => pick(x.name, l)).join(', ') || d.form.tagsNone)}
        <Icon name="down" />
      </button>
      {open && (
        <div className="tagpanel">
          <div className="topics" role="group" aria-label={t.form.topic}>
            {topics.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={x === topic}
                onClick={() => {
                  setTopicId(x.id)
                  show(null)
                }}
              >
                {say(x.name)}
                <small>{x.tags.filter((tag) => picked.includes(tag.id)).length || ''}</small>
              </button>
            ))}
          </div>
          {editing && <p className="hint">{tx.form.tagsEditHint}</p>}
          <div className="tagset" role="group" aria-label={topic && pick(topic.name, lang)}>
            {topic && editing && (
              <button type="button" className="topicname" aria-pressed={form?.id === topic.id} onClick={() => show({ kind: 'topic', id: topic.id, name: topic.name, topic: topic.id })}>
                {both((d, l) => tpl(d.form.topicOne, { name: pick(topic.name, l) }), 'edit')}
              </button>
            )}
            {topic?.tags.map((x) =>
              editing ? (
                <button key={x.id} type="button" aria-pressed={form?.id === x.id && form.kind === 'tag'} onClick={() => show({ kind: 'tag', id: x.id, name: x.name, topic: topic.id })}>
                  {both((_, l) => pick(x.name, l), 'edit')}
                </button>
              ) : (
                <button key={x.id} type="button" aria-pressed={picked.includes(x.id)} onClick={() => onPick((ids) => knownTags(topics, ids.includes(x.id) ? ids.filter((id) => id !== x.id) : [...ids, x.id]))}>
                  {say(x.name)}
                </button>
              ),
            )}
            {topic && (
              <button type="button" className="newtag" onClick={() => add('tag')}>
                {both((d) => d.form.tagNew, 'plus')}
              </button>
            )}
          </div>
          {form && (
            <div className="tagform" onKeyDown={onKeyDown}>
              <BiField name="tag" label={title()} value={form.name} onChange={(name) => setForm({ ...form, name })} errors={error ? { 'tag.ka': error } : undefined} maxLength={40} required />
              {form.kind === 'tag' && stored && topics.length > 1 && (
                <div className="field">
                  <label htmlFor="f-tag-topic">{tx.form.topic}</label>
                  <Select id="f-tag-topic" value={form.topic} options={topics.map((x) => ({ value: x.id, label: say(x.name) }))} onChange={(to) => setForm({ ...form, topic: to })} />
                </div>
              )}
              <div className="btns">
                {stored && (
                  <button type="button" className="b danger alt small grow" aria-disabled={busy} onClick={remove}>
                    {tx.common.delete}
                  </button>
                )}
                <button type="button" className="b alt small" onClick={() => show(null)}>
                  {tx.common.cancel}
                </button>
                <button type="button" className="b small" aria-disabled={busy} onClick={save}>
                  {busy ? tx.common.saving : stored ? tx.common.save : tx.works.add}
                </button>
              </div>
            </div>
          )}
          <div className="tagfoot">
            <button type="button" className="newtopic" onClick={() => add('topic')}>
              {both((d) => d.form.topicNew, 'plus')}
            </button>
            {topics.length > 0 && (
              <button
                type="button"
                aria-pressed={editing}
                onClick={() => {
                  setEditing(!editing)
                  show(null)
                }}
              >
                {editing ? tx.form.tagsDone : both((d) => d.form.tagsEdit, 'edit')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
