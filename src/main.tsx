import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { calendarMood, dayKey, defaults, examples, makeEntry, moods, nextReminder, recentDays, reviseEntry, summarize, type Entry, type Retention, type Settings, type Visibility } from './model.ts'
import { deleteEntries, extension, readState, removeEntry, saveSettings, updateEntry, writeEntry } from './store.ts'
import { Bloom, NavIcon } from './bloom.tsx'
import { wordsForDate } from './words.ts'
import './style.css'
import './field-notes.css'

const pages = ['Today', 'Calendar', 'Journal', 'Insights', 'My Space'] as const
type Page = typeof pages[number]
const popup = location.pathname.endsWith('/popup.html')
const contextOptions = ['Classes', 'Work', 'Relationships', 'Family', 'Rest', 'Health', 'Outside', 'Other']
const dateLabel = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en', options).format(date)
const parseDay = (value: string) => new Date(value + 'T12:00:00')
const pageKey = (page: Page) => page.toLowerCase().replace(' ', '-')
const currentPage = () => pages.find(page => '#' + pageKey(page) === location.hash.split('/')[0]) ?? 'Today'
function journalDay() {
  const date = /^#journal\/(\d{4}-\d{2}-\d{2})$/.exec(location.hash)?.[1]
  return date && dayKey(parseDay(date)) === date ? date : undefined
}
const sensitiveScope = 'Hidden in Calendar and Insights. You can reveal it in the full Journal. It is included in full data exports.'
const calendarVisibility = {
  detailed: { label: 'Detailed', description: 'Shows moods and context.' },
  gentle: { label: 'Gentle', description: 'Marks dates with reflections.' },
  private: { label: 'Hidden', description: 'Shows dates only.' },
} satisfies Record<Visibility, { label: string; description: string }>

const ActionState = createContext({ busy: false, error: '' })

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const { busy, error } = useContext(ActionState)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); if (!busy) close() }}>
    <div className="dialog-heading"><h2 id={titleId}>{title}</h2><button type="button" disabled={busy} onClick={close} aria-label="Close dialog">×</button></div>
    {error && <p role="alert" className="error">{error}</p>}
    {children}
  </dialog>
}
function Empty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty"><Bloom small/><h3>{title}</h3><p>{children}</p></div>
}

function WordsToCarry({ closing = false }: { closing?: boolean }) {
  const [words, setWords] = useState(wordsForDate)
  useEffect(() => {
    const timer = window.setInterval(() => setWords(previous => {
      const next = wordsForDate()
      return previous.id === next.id ? previous : next
    }), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  return <aside className={closing ? "words words-closing" : "words"} aria-labelledby="words-heading">
    <h2 id="words-heading">Words to Carry</h2>
    <blockquote>{words.text}</blockquote>
    <p className="hint">Original reflection by {words.author}</p>
  </aside>
}

function Today({ settings, busy, run, onDraft, demo }: {
  settings: Settings; busy: boolean; run: Run; onDraft: (value: boolean) => void; demo: boolean;
}) {
  const [mood, setMood] = useState<number>()
  const [hoveredMood, setHoveredMood] = useState<number>()
  const [context, setContext] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [sensitive, setSensitive] = useState(false)
  const [review, setReview] = useState<'reflect' | 'quick'>()
  const [reflect, setReflect] = useState(false)
  const [confirmSkip, setConfirmSkip] = useState(false)
  const [outcome, setOutcome] = useState<{ kind: Retention | 'skip'; summary: string }>()
  const completion = useRef<HTMLHeadingElement>(null)
  const notice = useRef<HTMLHeadingElement>(null)
  const hasDetails = Boolean(note.trim() || context.length)
  const moodLabel = mood === undefined ? 'Choose a feeling' : moods[mood].label
  const previewing = hoveredMood !== undefined && hoveredMood !== mood
  useEffect(() => { onDraft(hasDetails) }, [hasDetails, onDraft])
  useEffect(() => { if (outcome) completion.current?.focus() }, [outcome])
  function clearMood() {
    setMood(undefined)
    setHoveredMood(undefined)
  }
  function finish(retention: Retention, skipped = false) {
    void run(async () => {
      const entry = makeEntry(retention, { mood, context, note, sensitive: sensitive ? true : undefined })
      if (entry && !demo) await writeEntry(entry)
      clearMood()
      setContext([])
      setNote('')
      setSensitive(false)
      setReview(undefined)
      setConfirmSkip(false)
      setReflect(false)
      const kind = skipped ? 'skip' : retention
      let summary: string
      if (demo) summary = 'Nothing from this demo check-in was saved.'
      else if (retention === 'release') summary = skipped && !hasDetails ? 'Nothing was saved.' : 'Your draft was discarded. Nothing was saved.'
      else {
        const fields = [entry?.mood !== undefined && 'mood', Boolean(entry?.context?.length) && 'context', Boolean(entry?.note) && 'note']
          .flatMap(field => field ? [field] : [])
        const saved = new Intl.ListFormat('en').format(fields)
        summary = retention === 'mood' && hasDetails
          ? 'Your mood was saved. Your added details were discarded.'
          : 'Saved on this device: ' + saved + '.'
        if (entry?.sensitive) summary += ' Your sensitive mark was kept.'
      }
      setOutcome({ kind, summary })
    })
  }
  if (outcome) {
    const heading = {
      all: 'Reflection saved.',
      mood: 'Mood saved.',
      release: 'Some moments don’t need to be kept.',
      skip: 'A moment for yourself.',
    }[outcome.kind]
    return <section className={popup ? 'closing-state' : 'release-state'}>
      {outcome.kind === 'release' && <div className="release-art"><Bloom/></div>}
      <div className="closing-copy"><h1 tabIndex={-1} ref={completion}>{demo && (outcome.kind === 'all' || outcome.kind === 'mood') ? 'Demo check-in complete.' : heading}</h1>
        <p>{outcome.summary}</p></div>
      {settings.showWords && <WordsToCarry closing/>}
      <button type="button" className={popup ? 'primary' : undefined} onClick={() => {
        setOutcome(undefined)
        if (popup) window.close()
        requestAnimationFrame(() => notice.current?.focus())
      }}>{popup ? 'Done' : 'Back to Today'}</button>
    </section>
  }

  return <>
    <div className="today-spread">
    <div className="intro today-intro">
      <p className="today-date">{dateLabel(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      <h1 ref={notice} tabIndex={-1}>How are you, really?</h1>
      <p>There’s no right or wrong way to feel.</p>
      {settings.pace === 'rhythm' && settings.reminder && <p className="hint">Next planned reminder · {dateLabel(new Date(nextReminder(settings.reminderTime)), { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</p>}
    </div>
    <div className="today-composition">
      <section className="bloom-panel" aria-labelledby="bloom-title">
        <h2 id="bloom-title">Emotional Bloom</h2>
        <div className="specimen"><Bloom mood={hoveredMood ?? mood}/></div>
        <p className="bloom-caption"><span aria-hidden="true">
          {previewing ? <><small>Preview</small> {moods[hoveredMood].label}</> : moodLabel}
        </span><span className="visually-hidden" aria-live="polite">{moodLabel}</span></p>
      </section>
      <form className="reflection" onSubmit={event => { event.preventDefault(); setReview('reflect') }} autoComplete="off">
        <fieldset><legend>What feels closest?</legend>
          <div className="moods" onPointerLeave={() => setHoveredMood(undefined)}>{moods.map((item, index) => <label key={item.label} className="choice"
            onPointerEnter={event => { if (event.pointerType === 'mouse') setHoveredMood(index) }}>
            <input type="radio" name="mood" checked={mood === index}
              onClick={() => { if (mood === index) clearMood() }}
              onKeyDown={event => {
                if (event.key === ' ' && mood === index) {
                  event.preventDefault()
                  clearMood()
                }
              }}
              onChange={() => {
                setMood(index)
                setHoveredMood(undefined)
              }}/>
            <span><Bloom mood={index} small/>{item.label}</span>
          </label>)}</div>
        </fieldset>
        <details className="optional" open={reflect} onToggle={event => setReflect(event.currentTarget.open)}>
          <summary>Add context or a note</summary>
          <fieldset><legend>What’s around it? <small>Optional</small></legend>
            <div className="chips">{contextOptions.map(item => <button type="button" key={item} aria-pressed={context.includes(item)}
              onClick={() => setContext(previous => previous.includes(item) ? previous.filter(value => value !== item) : [...previous, item])}>{item}</button>)}</div>
          </fieldset>
          <label className="stack"><strong>A note to yourself <small>Optional</small></strong>
            <textarea spellCheck={false} maxLength={5000} value={note} onChange={event => setNote(event.target.value)} placeholder="Is there anything you would like to put into words?"/>
          </label>
          <label className="check"><input type="checkbox" aria-describedby="check-in-sensitive-scope" checked={sensitive} onChange={event => setSensitive(event.target.checked)}/> Mark as sensitive</label>
          <p className="hint" id="check-in-sensitive-scope">{sensitiveScope}</p>
          {popup && <p className="hint">Closing the popup clears your unsaved draft.</p>}
        </details>
        <div className="actions reflection-actions">
          <button type="button" className={hasDetails ? undefined : 'primary'} disabled={busy || mood === undefined} onClick={() => hasDetails ? setReview('quick') : finish('mood')}>Save mood only</button>
          <button className={hasDetails ? 'primary' : undefined} disabled={busy || (mood === undefined && !hasDetails)}>Review what to keep</button>
          <button type="button" className="text-button" disabled={busy} onClick={() => hasDetails ? setConfirmSkip(true) : finish('release', true)}>Skip for now</button>
        </div>
      </form>
    </div>
    </div>
    {!popup && settings.showWords && <WordsToCarry/>}
    {confirmSkip && <Modal title="Discard this draft?" close={() => setConfirmSkip(false)}>
      <p>Your note and context are only in this window.</p>
      <div className="actions"><button autoFocus onClick={() => setConfirmSkip(false)}>Keep writing</button>
        <button className="danger" onClick={() => finish('release', true)}>Discard draft</button></div>
    </Modal>}
    {review && <Modal title={review === 'quick' ? 'Keep your added details?' : 'Reflect & Release'} close={() => setReview(undefined)}>
      <p>{review === 'quick'
        ? 'Save the note or context with your mood?'
        : demo ? 'Try any option. Demo check-ins never save personal data.' : 'Your draft stays in this window until you choose what to keep.'}</p>
      <div className="retention">
        <button disabled={busy} onClick={() => finish('all')}><strong>Keep this reflection</strong>
          {review === 'reflect' && <span>Save it to your personal history.</span>}
        </button>
        {review === 'quick' && mood !== undefined && <button disabled={busy} onClick={() => finish('mood')}>
          <strong>Discard details and save mood only</strong>
          </button>}
        {review === 'quick'
          ? <button disabled={busy} onClick={() => setReview(undefined)}><strong>Back to draft</strong></button>
          : <button disabled={busy} onClick={() => finish('release')}><strong>Let it go</strong><span>Discard this draft without saving anything.</span></button>}
      </div>
    </Modal>}
  </>
}

function Calendar({ entries, settings, update, busy, demo, selected, setSelected, returning }: {
  entries: Entry[]; settings: Settings; update: (patch: Partial<Settings>) => void; busy: boolean; demo: boolean;
  selected: string; setSelected: (date: string) => void; returning: boolean;
}) {
  const month = parseDay(selected)
  month.setDate(1)
  const calendarRef = useRef<HTMLDivElement>(null)
  const shouldFocus = useRef(returning)
  useEffect(() => {
    if (shouldFocus.current) {
      calendarRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
      shouldFocus.current = false
    }
  }, [selected])
  function selectDate(date: Date) {
    setSelected(dayKey(date))
  }
  const visibility = settings.visibility
  const first = month.getDay()
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const visibleEntries = visibility === 'private' ? [] : entries.filter(entry => !entry.sensitive)
  const dayEntries = visibleEntries.filter(entry => entry.date === selected)
  function moveMonth(offset: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + offset, 1)
    selectDate(next)
  }
  return <>
    <div className="intro"><h1>Emotional Herbarium</h1><p>Revisit what you kept and choose what the calendar shows.</p></div>
    <section className="calendar">
      <fieldset><legend>Calendar visibility</legend>
        <div className="visibility-options">{(Object.keys(calendarVisibility) as Visibility[]).map(value =>
          <button key={value} aria-pressed={visibility === value} disabled={busy || (!extension && !demo)} onClick={() => update({ visibility: value })}>
            <span className="visibility-preview" aria-hidden="true"><span>12</span>
              {value === 'detailed' && <Bloom mood={2} small/>}
              {value === 'gentle' && <i className="dot"/>}
            </span>
            <span><strong>{calendarVisibility[value].label}</strong><small>{calendarVisibility[value].description}</small></span>
          </button>)}</div>
        <p className="hint">Emotional Boundaries control only what Calendar shows. Sensitive reflections stay out of every view here.</p>
      </fieldset>
      <div className="calendar-spread">
      <div className="calendar-month">
      <div className="month"><button onClick={() => moveMonth(-1)} aria-label="Previous month">‹</button><h2 aria-live="polite">{dateLabel(month, { month: 'long', year: 'numeric' })}</h2><button onClick={() => moveMonth(1)} aria-label="Next month">›</button></div>
      <p className="hint calendar-keyboard" id="calendar-keys">Use arrow keys to move by day or week.</p>
      <div className="calendar-grid" ref={calendarRef} role="group" aria-label="Calendar dates" aria-describedby="calendar-keys" onKeyDown={event => {
        const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
        const offset = offsets[event.key]
        if (offset === undefined || !event.target || !(event.target instanceof HTMLButtonElement)) return
        event.preventDefault()
        const date = parseDay(selected)
        date.setDate(date.getDate() + offset)
        shouldFocus.current = true
        selectDate(date)
      }}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <span key={day} className="weekday">{day}</span>)}
        {Array.from({ length: first }, (_, index) => <span key={'blank-' + index}/>)}
        {Array.from({ length: count }, (_, index) => {
          const date = new Date(month.getFullYear(), month.getMonth(), index + 1)
          const key = dayKey(date)
          const records = visibleEntries.filter(entry => entry.date === key)
          const dayMoods = records.flatMap(entry => {
            const mood = calendarMood(entry, visibility)
            return mood === undefined ? [] : [mood]
          })
          return <button key={key} tabIndex={selected === key ? 0 : -1} aria-pressed={selected === key} aria-current={key === dayKey() ? 'date' : undefined}
            aria-label={dateLabel(date, { dateStyle: 'full' }) + (records.length ? ', reflection saved' : '') + (dayMoods.length ? ', ' + dayMoods.map(mood => moods[mood].label).join(', ') : '')}
            onClick={() => setSelected(key)}><span>{index + 1}</span>{dayMoods.length ? <span className="day-blooms">{dayMoods.slice(0, 2).map((mood, index) => <Bloom mood={mood} key={index} small/>)}{dayMoods.length > 2 && <span>+{dayMoods.length - 2}</span>}</span> : records.length > 0 && <i className="dot"/>}</button>
        })}
      </div>
      </div>
      <section className="day-detail" aria-live="polite">
        <h3>{dateLabel(parseDay(selected), { month: 'long', day: 'numeric' })}</h3>
        {visibility === 'private' ? <p>Calendar details are hidden. Saved reflections are still in your full Journal.</p>
          : !dayEntries.length ? <p>No reflections shown for this day.</p>
          : visibility === 'gentle' ? <p>A reflection is available for this day.</p>
          : <ul className="day-reflections" role="list">{dayEntries.map(entry => <li key={entry.id}>
            {entry.mood !== undefined && <Bloom mood={entry.mood} small/>}
            <div><strong>{entry.mood === undefined ? 'Reflection' : moods[entry.mood].label}</strong>
              {!!entry.context?.length && <p className="hint">{entry.context.join(' · ')}</p>}</div>
          </li>)}</ul>}
        {visibility !== 'private' && dayEntries.length > 0 && <a href={'#journal/' + selected}>Open this date in Journal</a>}
      </section>
    </div>
    </section>
  </>
}

type Run = (action: () => Promise<void>) => Promise<void>
function Journal({ entries, busy, run, announce, demo, date, onDraft }: { entries: Entry[]; date?: string; busy: boolean; run: Run; announce: (value: string) => void; demo: boolean; onDraft: (value: boolean) => void }) {
  const [editor, setEditor] = useState<{ entry?: Entry; note: string; sensitive: boolean }>()
  const [reveal, setReveal] = useState<string[]>([])
  const [deleting, setDeleting] = useState<Entry>()
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const journalHeading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (date) journalHeading.current?.focus() }, [date])
  const visible = date ? entries.filter(entry => entry.date === date && !entry.sensitive) : entries
  const byDate = new Map<string, Entry[]>()
  for (const entry of visible) {
    const group = byDate.get(entry.date)
    if (group) group.push(entry)
    else byDate.set(entry.date, [entry])
  }
  const dirty = Boolean(editor && (editor.note.trim() !== (editor.entry?.note ?? '').trim() ||
    editor.sensitive !== Boolean(editor.entry?.sensitive)))
  useEffect(() => { onDraft(dirty) }, [dirty, onDraft])
  function closeEditor() {
    if (!editor) return
    if (dirty) setConfirmDiscard(true)
    else setEditor(undefined)
  }
  const writable = extension && !demo
  function save(event: FormEvent) {
    event.preventDefault()
    if (!editor) return
    const { entry, note, sensitive } = editor
    void run(async () => {
      if (entry) {
        await updateEntry(entry.id, current => reviseEntry(current, note, sensitive))
        setReveal(previous => previous.filter(id => id !== entry.id))
      } else {
        const result = makeEntry('all', { note, sensitive: sensitive ? true : undefined })
        if (result) await writeEntry(result)
      }
      setEditor(undefined)
      announce('Journal changes saved.')
    })
  }
  return <>
    <div className="intro with-action"><div><h1 ref={journalHeading} tabIndex={-1}>Journal</h1><p>A notebook for thoughts you choose to keep.</p><p className="hint">Sensitive reflections are concealed here until you reveal them. Anyone with access to BetterMe in this Chrome profile can access saved records.</p></div>
      {writable && <button className="primary" onClick={() => setEditor({ note: '', sensitive: false })}>New reflection</button>}</div>
    {date && <div className="journal-filter"><span>Showing {dateLabel(parseDay(date), { dateStyle: 'long' })}</span><a href="#journal">Show all dates</a><a href="#calendar">Back to Calendar</a></div>}
    {!visible.length ? <section className="card"><Empty title={date ? 'No visible entries for this date' : 'Your journal is open'}>{date ? 'Show all dates to return to your full journal.' : 'Write a reflection here or save one from Today when you’re ready.'}</Empty></section> :
      <div className="journal-list">{[...byDate].map(([day, group]) => <section className="journal-date-group" key={day}>
        <h2 className="entry-date"><time dateTime={day}>{dateLabel(parseDay(day), { dateStyle: 'long' })}</time></h2>
        <div className="journal-date-entries">{group.map(entry => {
        const hidden = entry.sensitive && !reveal.includes(entry.id)
        return <article className="entry" key={entry.id}>
          <h3>{!hidden && entry.mood !== undefined && <Bloom mood={entry.mood} small/>}{hidden ? 'Sensitive reflection' : entry.mood === undefined ? 'Journal reflection' : moods[entry.mood].label}</h3>
          {!hidden && entry.context?.length ? <p className="hint">{entry.context.join(' · ')}</p> : null}
          {!hidden && entry.note && <p className="journal-note">{entry.note}</p>}
          <div className="actions">
            {entry.sensitive && <button onClick={() => setReveal(previous => hidden ? [...previous, entry.id] : previous.filter(id => id !== entry.id))}>{hidden ? 'Reveal reflection' : 'Hide reflection'}</button>}
            {writable && !hidden && <button onClick={() => setEditor({ entry, note: entry.note ?? '', sensitive: !!entry.sensitive })}>Edit</button>}
            {writable && <button className="danger" onClick={() => setDeleting(entry)}>Delete</button>}
          </div>
        </article>
      })}</div></section>)}</div>}
    {editor && <Modal title={confirmDiscard ? 'Discard this draft?' : editor.entry ? 'Edit reflection' : 'New reflection'} close={() => confirmDiscard ? setConfirmDiscard(false) : closeEditor()}>
      {confirmDiscard ? <>
        <p>Your unsaved changes are only in this window.</p>
        <div className="actions"><button autoFocus onClick={() => setConfirmDiscard(false)}>Keep writing</button>
          <button className="danger" onClick={() => {
            setConfirmDiscard(false)
            setEditor(undefined)
          }}>Discard draft</button></div>
      </> : <form className="stack" onSubmit={save} autoComplete="off">
        <label className="stack">What’s on your mind?<textarea autoFocus spellCheck={false} maxLength={5000} value={editor.note} onChange={event => setEditor({ ...editor, note: event.target.value })}/></label>
        <label className="check"><input type="checkbox" aria-describedby="journal-sensitive-scope" checked={editor.sensitive} onChange={event => setEditor({ ...editor, sensitive: event.target.checked })}/> Mark as sensitive</label>
        <p className="hint" id="journal-sensitive-scope">{sensitiveScope}</p>
        <div className="actions"><button className="primary" disabled={busy || (!editor.entry && !editor.note.trim())}>Save changes</button>
          <button type="button" onClick={closeEditor}>Cancel</button></div>
        {editor.entry?.note && <p className="hint">Clear the note and save to remove the text from your records. An empty reflection is removed.</p>}
      </form>}
    </Modal>}
    {deleting && <Modal title="Delete this reflection?" close={() => setDeleting(undefined)}>
      <p>This removes the saved reflection from BetterMe on this device.</p>
      <div className="actions"><button onClick={() => setDeleting(undefined)}>Cancel</button><button className="danger" disabled={busy} onClick={() => void run(async () => {
        await removeEntry(deleting.id)
        setDeleting(undefined)
        announce('Reflection deleted.')
      })}>Delete reflection</button></div>
    </Modal>}
  </>
}

function Insights({ entries }: { entries: Entry[] }) {
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 700px)').matches)
  const [view, setView] = useState<'chart' | 'dates'>()
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)')
    const change = () => setCompact(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  const timelineView = view ?? (compact ? 'dates' : 'chart')
  const [range, setRange] = useState(30)
  const dates = recentDays(new Date(), range)
  const { counts, days, contexts, reflections } = summarize(entries, dates[0], dates[range - 1])
  const step = range === 90 ? 14 : range === 30 ? 7 : 1
  const dayWidth = range === 90 ? 14 : range === 30 ? 22 : 40
  const total = counts.reduce((sum, count) => sum + count, 0)
  return <>
    <div className="intro"><h1>Insights</h1><p>These patterns reflect what you chose to record, not everything you experienced. Sensitive reflections are excluded.</p></div>
    <fieldset className="insights-range"><legend>Time range</legend><div className="chips">{[7, 30, 90].map(days => <button key={days} aria-pressed={range === days} onClick={() => setRange(days)}>Last {days} days</button>)}</div></fieldset>
    <div className="insights-report">
    <section className="distribution">
      <h2>Moods you recorded</h2><p className="hint">Counts are based on reflections that include a mood.</p>
      {!total ? <Empty title="No moods to summarize yet">There isn’t much recorded in this range. You can return whenever you feel ready.</Empty> :
        <><p>{total} {total === 1 ? 'mood' : 'moods'} included</p>
          <ul>{moods.map((mood, index) => <li key={mood.label}>
            <div><span>{mood.label}</span><strong>{counts[index]}</strong></div>
            <div className="track" aria-hidden="true"><span style={{ width: counts[index] / total * 100 + '%', backgroundColor: mood.color }}/></div>
          </li>)}</ul></>}
    </section>
    <section className="timeline">
      <h2>Mood timeline</h2>
      {!total ? <Empty title="No moods on the timeline yet">Save a mood without marking it sensitive to see it here.</Empty> : <>
        <div className="chips" role="group" aria-label="Timeline display">
          <button aria-pressed={timelineView === 'chart'} onClick={() => setView('chart')}>Chart</button>
          <button aria-pressed={timelineView === 'dates'} onClick={() => setView('dates')}>By date</button>
        </div>
        {timelineView === 'chart' ? <>
        <p className="hint">Each column is a day. Numbers show repeated moods on the same day.</p>
        <div className="timeline-scroll" tabIndex={0} role="region" aria-label="Mood timeline chart. Scroll horizontally to see all dates.">
          <div className="timeline-grid" style={{ minWidth: `calc(var(--timeline-label-width) + ${range * dayWidth}px)` }} data-range={range} aria-hidden="true">
            {moods.map((mood, index) => <div className="timeline-row" key={mood.label}>
              <span>{mood.label}</span>
              {dates.map(date => {
                const count = days.get(date)?.[index] ?? 0
                return <span className="timeline-cell" key={date}>{count > 0 && <b className="timeline-dot"
                  title={dateLabel(parseDay(date), { dateStyle: 'long' }) + ' · ' + mood.label + ' · ' + count}
                  style={{ backgroundColor: mood.color }}>{count > 9 ? '9+' : count > 1 ? count : ''}</b>}</span>
              })}
            </div>)}
            <div className="timeline-row timeline-axis"><span>Date</span>{dates.map((date, index) =>
              <span key={date}>{(index % step === 0 && index < range - (range === 7 ? 1 : 2)) || index === range - 1 ? dateLabel(parseDay(date), { month: 'numeric', day: 'numeric' }) : ''}</span>)}</div>
          </div>
        </div>
        </> : <ol className="timeline-dates">{[...dates].reverse().filter(date => days.has(date)).map(date => <li key={date}>
          <time dateTime={date}>{dateLabel(parseDay(date), { dateStyle: 'long' })}</time>
          <ul>{days.get(date)?.map((count, index) => count > 0 && <li key={moods[index].label}>
            {moods[index].label} <span className="hint">({count})</span>
          </li>)}</ul>
        </li>)}</ol>}
      </>}
    </section>
    {reflections >= 3 && contexts.size > 0 && <section className="context-patterns">
      <h2>Contexts you noted</h2><p className="hint">How often each context was selected across {reflections} reflections.</p>
      <dl>{[...contexts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([label, count]) =>
        <div key={label}><dt>{label}</dt><dd>{count} of {reflections}</dd></div>)}</dl>
    </section>}
    </div>
  </>
}

function downloadFile(filename: string, type: string, contents: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function calendarDate(year: number, month: number, day = 1) {
  const date = new Date(2000, 0, 1, 12)
  date.setFullYear(year, month, day)
  return date
}

function SummaryDate({ label, value, max, onChange }: {
  label: string; value: string; max: string; onChange: (value: string) => void;
}) {
  const [view, setView] = useState<'days' | 'months' | 'years'>()
  const [month, setMonth] = useState(() => parseDay(value || max))
  const [firstYear, setFirstYear] = useState(1)
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const maxYear = parseDay(max).getFullYear()
  const period = dateLabel(month, { month: 'long', year: 'numeric' })
  const shiftMonth = (offset: number) => setMonth(calendarDate(year, monthIndex + offset))
  const pickMonth = (index: number) => {
    setMonth(calendarDate(year, index))
    setView('days')
  }
  return <div className="stack">
    <label className="stack">{label}<input type="date" required value={value} max={max}
      onChange={event => onChange(event.target.value)}/></label>
    <button type="button" className="date-open" aria-label={'Open ' + label.toLowerCase() + ' calendar'} onClick={() => {
      setMonth(parseDay(value && value <= max ? value : max))
      setView('days')
    }}>Choose date</button>
    {view && <Modal title={label} close={() => setView(undefined)}>
      <div className="date-picker">
        {view === 'days' && <>
          <div className="date-picker-nav">
            <button aria-label="Previous month" disabled={year === 1 && monthIndex === 0} onClick={() => shiftMonth(-1)}>‹</button>
            <div className="date-period" aria-label={period}>
              <button aria-label="Choose month" onClick={() => setView('months')}>{dateLabel(month, { month: 'long' })}</button>
              <button aria-label="Choose year" onClick={() => {
                setFirstYear(Math.floor((year - 1) / 12) * 12 + 1)
                setView('years')
              }}>{year}</button>
            </div>
            <button aria-label="Next month" disabled={dayKey(calendarDate(year, monthIndex + 1)) > max} onClick={() => shiftMonth(1)}>›</button>
          </div>
          <div className="date-days">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <span className="weekday" key={day}>{day}</span>)}
            {Array.from({ length: calendarDate(year, monthIndex).getDay() }, (_, index) => <span key={'blank' + index}/>)}
            {Array.from({ length: calendarDate(year, monthIndex + 1, 0).getDate() }, (_, index) => {
              const date = calendarDate(year, monthIndex, index + 1)
              const key = dayKey(date)
              return <button key={key} disabled={key > max} aria-pressed={key === value}
                aria-current={key === max ? 'date' : undefined} aria-label={dateLabel(date, { dateStyle: 'full' })}
                onClick={() => { onChange(key); setView(undefined) }}>{index + 1}</button>
            })}
          </div>
        </>}
        {view === 'years' && <>
          <div className="date-picker-nav">
            <button aria-label="Previous 12 years" disabled={firstYear === 1} onClick={() => setFirstYear(firstYear - 12)}>‹</button>
            <strong aria-live="polite">{firstYear} – {firstYear + 11}</strong>
            <button aria-label="Next 12 years" disabled={firstYear + 12 > maxYear} onClick={() => setFirstYear(firstYear + 12)}>›</button>
          </div>
          <div className="date-options">
            {Array.from({ length: 12 }, (_, index) => firstYear + index).map(option =>
              <button key={option} disabled={option > maxYear} aria-pressed={year === option} onClick={() => {
                const availableMonth = option === maxYear ? Math.min(monthIndex, parseDay(max).getMonth()) : monthIndex
                setMonth(calendarDate(option, availableMonth))
                setView('months')
              }}>{option}</button>)}
          </div>
          <button onClick={() => setView('days')}>Back to days</button>
        </>}
        {view === 'months' && <>
          <p className="hint">Choose a month in {year}.</p>
          <div className="date-options">
            {Array.from({ length: 12 }, (_, index) => {
              const date = calendarDate(year, index)
              return <button key={index} disabled={dayKey(date) > max} aria-pressed={index === monthIndex}
                onClick={() => pickMonth(index)}>{dateLabel(date, { month: 'short' })}</button>
            })}
          </div>
          <button onClick={() => setView('days')}>Back to days</button>
        </>}
      </div>
    </Modal>}
  </div>
}

function SummaryExport({ entries, demo, announce }: { entries: Entry[]; demo: boolean; announce: (text: string) => void }) {
  const dates = recentDays()
  const [from, setFrom] = useState(dates[0])
  const [to, setTo] = useState(dates[29])
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to && to <= dates[29]
  const { reflections, recordedDays, counts } = summarize(valid ? entries : [], from, to)
  const rows = moods.map((mood, index) => ({ label: mood.label, count: counts[index] }))
  const title = demo ? 'BetterMe reflection summary · Demo data' : 'BetterMe reflection summary'
  const period = valid ? dateLabel(parseDay(from), { dateStyle: 'long' }) + ' – ' + dateLabel(parseDay(to), { dateStyle: 'long' }) : ''
  const explanation = 'Includes saved reflections in this date range. Sensitive reflections, notes, and context are excluded.'
  function exportSummary() {
    if (!valid || !reflections) return
    downloadFile('betterme-summary-' + (demo ? 'demo-' : '') + from + '-to-' + to + '.html', 'text/html;charset=utf-8',
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>${title}</title><style>
      body{font:16px system-ui;color:#24382b;max-width:42rem;margin:3rem auto;padding:0 1rem}
      h1,h2{font-family:Georgia,serif} table{width:100%;border-collapse:collapse}
      th,td{text-align:left;padding:.6rem;border-bottom:1px solid #d8ded0} td{text-align:right}
      @media print{body{margin:0;max-width:none}}
      </style><main><h1>${title}</h1><p>${period}</p><p>${explanation}</p>
      <p><strong>${reflections}</strong> reflections · <strong>${recordedDays}</strong> days recorded</p>
      <h2>Mood distribution</h2><table><thead><tr><th>Mood</th><th>Count</th></tr></thead><tbody>
      ${rows.map(row => `<tr><th scope="row">${row.label}</th><td>${row.count}</td></tr>`).join('')}
      </tbody></table></main></html>`)
    announce('Summary download requested.')
  }
  return <section className="stack summary-card">
    <h2>Export summary</h2><p>{explanation}</p>
    {demo && <p className="hint">Demo data will be labeled in the exported summary.</p>}
    <div className="summary-dates">
      <SummaryDate label="Start date" value={from} max={dates[29]} onChange={setFrom}/>
      <SummaryDate label="End date" value={to} max={dates[29]} onChange={setTo}/>
    </div>
    <div className="summary-preview" aria-live="polite">
      {!valid ? <p>Choose a valid start and end date through today. The end date must be on or after the start date.</p> :
        <><p>{period}</p>{!reflections ? <p>No eligible reflections in this date range.</p> :
          <><p><strong>{reflections}</strong> {reflections === 1 ? 'reflection' : 'reflections'} · <strong>{recordedDays}</strong> {recordedDays === 1 ? 'day' : 'days'} recorded</p>
            <dl>{rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.count}</dd></div>)}</dl></>}</>}
    </div>
    <div className="actions"><button className="primary" disabled={!valid || !reflections} onClick={exportSummary}>Download printable summary</button></div>
  </section>
}

function Space({ settings, update, busy, run, announce, entries, demo }: {
  settings: Settings; update: (patch: Partial<Settings>) => void; busy: boolean; run: Run;
  announce: (value: string) => void; entries: Entry[]; demo: boolean;
}) {
  const [confirm, setConfirm] = useState<'delete' | 'export'>()
  const writable = extension && !demo
  const reminderPending = useRef(false)
  const [savingReminder, setSavingReminder] = useState(false)
  const [reminderIntent, setReminderIntent] = useState<boolean>()
  useEffect(() => {
    if (!savingReminder && settings.reminder === reminderIntent) setReminderIntent(undefined)
  }, [savingReminder, settings.reminder, reminderIntent])
  const [reminderMessage, setReminderMessage] = useState('')
  const [reminderError, setReminderError] = useState('')
  async function reminders(enabled: boolean) {
    if (reminderPending.current) return
    reminderPending.current = true
    setSavingReminder(true)
    setReminderIntent(enabled)
    setReminderMessage('')
    setReminderError('')
    try {
      if (enabled && !await chrome.permissions.request({ permissions: ['notifications'] })) {
        setReminderIntent(undefined)
        setReminderError('Chrome notification permission was declined.')
        return
      }
      await saveSettings({ reminder: enabled })
      if (!enabled) await chrome.permissions.remove({ permissions: ['notifications'] })
      setReminderMessage(enabled ? 'Daily reminders enabled.' : 'Daily reminders turned off.')
    } catch {
      setReminderIntent(undefined)
      setReminderError('Couldn’t update reminders. Try again.')
    } finally {
      reminderPending.current = false
      setSavingReminder(false)
    }
  }
  function exportRecords() {
    downloadFile('betterme-' + dayKey() + '.json', 'application/json', JSON.stringify({ version: 2, entries, settings }, null, 2))
    setConfirm(undefined)
    announce('Export requested.')
  }
  return <>
    <div className="intro"><h1>My Space</h1><p>Set your boundaries and return on your own terms.</p></div>
    <div className="settings-sheet">
    <div className="space-grid">
      <section className="space-card"><h2>Privacy Center</h2>
        <div className="settings-row"><label htmlFor="calendar-visibility">Calendar visibility</label><select id="calendar-visibility" disabled={busy || (!writable && !demo)} value={settings.visibility} onChange={event => update({ visibility: event.target.value as Visibility })}>
          {(Object.keys(calendarVisibility) as Visibility[]).map(value =>
            <option key={value} value={value}>{calendarVisibility[value].label}</option>)}
        </select></div>
        <p className="hint">Calendar visibility only applies to Calendar. Full data export includes sensitive reflections. Anyone with access to this Chrome profile can access saved reflections.</p>
        <div className="space-controls"><strong>Saved data</strong><div className="actions"><button disabled={!writable || busy} onClick={() => setConfirm('export')}>Export all data</button>
          <button disabled={!writable || busy || !entries.length} className="danger" onClick={() => setConfirm('delete')}>Delete all reflections</button></div></div>
      </section>
      <section className="space-card"><h2>At Your Own Pace</h2>
        <div className="settings-row"><label htmlFor="pace-mode">Pace</label><select id="pace-mode" disabled={busy || (!writable && !demo)} value={settings.pace} onChange={event => update({ pace: event.target.value as Settings['pace'] })}>
          <option value="my-pace">At my own pace</option><option value="rhythm">Everyday</option><option value="busy">Busy season</option><option value="quiet">I need some space</option>
        </select></div>
        <p className="hint">{settings.pace === 'quiet' ? 'Reminders are paused until you switch pace.' : settings.pace === 'busy' ? 'Reminders are paused until you switch pace.' : settings.pace === 'rhythm' ? 'Choose a time to make space for a daily reflection.' : 'Check in whenever you feel like it. Reminders are optional.'}</p>
        <div className="space-controls"><strong>Reminders</strong><div className="reminder-controls"><label className="check"><input type="checkbox" disabled={busy || savingReminder || !writable || settings.pace === 'quiet' || settings.pace === 'busy'} checked={reminderIntent ?? settings.reminder} onChange={event => void reminders(event.target.checked)}/> Daily reminder</label>
        <label className="reminder-time"><span className="hint">Local time</span><input aria-label="Reminder time" type="time" disabled={busy || savingReminder || !writable || !settings.reminder || settings.pace === 'quiet' || settings.pace === 'busy'} value={settings.reminderTime}
          onChange={event => { if (event.target.value) update({ reminderTime: event.target.value }) }}/></label></div>
          <span className="visually-hidden" role="status">{reminderMessage}</span>
          {reminderError && <p className="hint" role="alert">{reminderError}</p>}</div>
      </section>
    </div>
    <section className="space-preferences">
      <div><h2>Personal Preferences</h2><p className="hint">Words rotate by date and don’t use your reflections.</p></div>
      <label className="check"><input type="checkbox" checked={settings.showWords} disabled={busy} onChange={event => update({ showWords: event.target.checked })}/> Show Words to Carry</label>
    </section>
    <SummaryExport key={String(demo)} entries={entries} demo={demo} announce={announce}/>
    </div>
    {confirm && <Modal title={confirm === 'delete' ? 'Delete all reflections?' : 'Export your BetterMe data?'} close={() => setConfirm(undefined)}>
      <p>{confirm === 'delete' ? 'Every saved reflection in this Chrome profile will be removed. Your preferences will stay.' : 'The JSON file includes sensitive reflections and notes. Keep it somewhere you trust.'}</p>
      <div className="actions"><button onClick={() => setConfirm(undefined)}>Cancel</button>
        {confirm === 'delete' ? <button className="danger" disabled={busy} onClick={() => void run(async () => {
          await deleteEntries()
          setConfirm(undefined)
          announce('All reflections deleted.')
        })}>Delete all reflections</button> : <button className="primary" onClick={exportRecords}>Download JSON</button>}
      </div>
    </Modal>}
  </>
}

function App() {
  const [page, setPage] = useState<Page>(currentPage)
  const [selectedJournalDay, setSelectedJournalDay] = useState(journalDay)
  const [calendarDay, setCalendarDay] = useState(dayKey)
  const [hasDraft, setHasDraft] = useState(false)
  const [destination, setDestination] = useState<string>()
  const [draftRevision, setDraftRevision] = useState(0)
  const renderedHash = useRef(location.hash)
  const returningToCalendar = useRef(false)
  const draftRef = useRef(false)
  useEffect(() => { draftRef.current = hasDraft }, [hasDraft])
  useEffect(() => {
    if (popup || !hasDraft) return
    const preventUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', preventUnload)
    return () => window.removeEventListener('beforeunload', preventUnload)
  }, [hasDraft])
  const [state, setState] = useState<{ settings: Settings; entries: Entry[] }>()
  const [demoSettings, setDemoSettings] = useState(defaults)
  const [demo] = useState(examples)
  const [isDemo, setDemo] = useState(!extension)
  const [status, announce] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  useEffect(() => {
    let active = true
    let version = 0
    const refresh = () => {
      const request = ++version
      void readState().then(next => { if (active && request === version) setState(next) })
        .catch(() => { if (active && request === version) setError('BetterMe could not open local storage. Reopen the extension to try again.') })
    }
    refresh()
    if (extension) chrome.storage.onChanged.addListener(refresh)
    const navigate = () => {
      const requested = location.hash
      if (!popup && draftRef.current && requested !== renderedHash.current) {
        history.replaceState(null, '', renderedHash.current || location.pathname)
        setDestination(requested || '#today')
        return
      }
      returningToCalendar.current = requested === '#calendar' && renderedHash.current.startsWith('#journal/')
      renderedHash.current = requested
      setPage(currentPage())
      setSelectedJournalDay(journalDay())
      announce('')
    }
    window.addEventListener('hashchange', navigate)
    return () => {
      active = false
      if (extension) chrome.storage.onChanged.removeListener(refresh)
      window.removeEventListener('hashchange', navigate)
    }
  }, [])
  const run: Run = async action => {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError('')
    announce('')
    try { await action() }
    catch { setError('BetterMe couldn’t complete that action. Try again.') }
    finally { setBusy(false); pending.current = false }
  }
  const settings = isDemo ? demoSettings : state?.settings ?? defaults
  const entries = isDemo ? demo : state?.entries ?? []
  const update = (patch: Partial<Settings>) => {
    if (isDemo) setDemoSettings(previous => ({ ...previous, ...patch }))
    else void run(() => saveSettings(patch))
  }
  function guardDashboard(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!popup || !hasDraft) return
    event.preventDefault()
    setDestination('dashboard')
  }
  return <ActionState.Provider value={{ busy, error }}><div className={popup ? 'app popup' : 'app dashboard'}>
    {!popup && <a className="skip" href="#content" onClick={event => { event.preventDefault(); document.getElementById('content')?.focus() }}>Skip to content</a>}
    <header className="sidebar">
      <a className="brand" href={popup ? 'index.html' : '#today'} target={popup ? '_blank' : undefined} onClick={guardDashboard}><img src="./bloom.png" alt=""/>BetterMe<span>Evergreen</span></a>
      {popup ? <a className="button" href="index.html" target="_blank" onClick={guardDashboard}>Open dashboard ↗</a> : <>
        <nav aria-label="Dashboard">{pages.map((item, index) => <a key={item} href={'#' + pageKey(item)} aria-current={page === item ? 'page' : undefined}>
          <NavIcon index={index}/>{item}
        </a>)}</nav>
      </>}
    </header>
    <main id="content" data-page={pageKey(page)} tabIndex={-1}>
      {!popup && <div className="topbar"><span><span className="dot"/> On this device</span>{extension && <button disabled={busy} aria-pressed={isDemo} onClick={() => { if (hasDraft) { setDestination('demo'); return } setDemo(!isDemo); announce('') }}>{isDemo ? 'Exit demo' : 'Explore demo data'}</button>}</div>}
      {isDemo && <div className="demo-banner"><strong>Demo data</strong> · Sample reflections are separate from your records.</div>}
      <div className="status" role="status">{status}</div>
      {error && <p className="error" role="alert">{error}</p>}
      {!state && !isDemo ? !error && <p>Opening BetterMe…</p> : (popup || page === 'Today') ?
        <Today key={String(isDemo) + ':' + draftRevision} settings={settings} busy={busy} run={run} onDraft={setHasDraft} demo={isDemo}/>
        : page === 'Calendar' ? <Calendar returning={returningToCalendar.current} selected={calendarDay} setSelected={setCalendarDay} entries={entries} settings={settings} update={update} busy={busy} demo={isDemo}/>
        : page === 'Journal' ? <Journal key={String(isDemo) + ':' + draftRevision} date={selectedJournalDay} onDraft={setHasDraft} entries={entries} busy={busy} run={run} announce={announce} demo={isDemo}/>
        : page === 'Insights' ? <Insights entries={entries}/>
        : <Space settings={settings} update={update} busy={busy} run={run} announce={announce} entries={entries} demo={isDemo}/>}
      {destination && <Modal title="Discard this draft?" close={() => setDestination(undefined)}>
        <p>Your note and context are only in this window.</p>
        <div className="actions"><button onClick={() => setDestination(undefined)}>Keep writing</button>
          <button className="danger" onClick={() => {
            draftRef.current = false
            setHasDraft(false)
            setDraftRevision(value => value + 1)
            if (destination === 'demo') setDemo(!isDemo)
            else if (destination === 'dashboard') {
              window.open('index.html', '_blank', 'noopener')
            } else location.hash = destination
            setDestination(undefined)
          }}>Discard draft</button></div>
      </Modal>}
      {!popup && <footer>
        <p>BetterMe · Team Evergreen · INFO 464 · University of Washington</p>
        <p>Tianlun Chen, Yuhan Ren, Yurun Wang</p>
      </footer>}
    </main>
  </div></ActionState.Provider>
}

createRoot(document.getElementById('root')!).render(<App/>)
