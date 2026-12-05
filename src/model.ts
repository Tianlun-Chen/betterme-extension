export const moods = [
  { label: 'Very unpleasant', color: '#8b788a' },
  { label: 'Somewhat unpleasant', color: '#b49780' },
  { label: 'Neutral', color: '#8b9a80' },
  { label: 'Somewhat pleasant', color: '#729670' },
  { label: 'Very pleasant', color: '#ad955d' },
] as const

export type Visibility = 'detailed' | 'gentle' | 'private'
export type Pace = 'my-pace' | 'rhythm' | 'busy' | 'quiet'
export type Retention = 'all' | 'mood' | 'release'
export type Entry = {
  id: string
  date: string
  time: string
  mood?: number
  context?: string[]
  note?: string
  sensitive?: true
}
export type Settings = {
  visibility: Visibility
  pace: Pace
  showWords: boolean
  reminder: boolean
  reminderTime: string
}
export const defaults: Settings = {
  visibility: 'gentle', pace: 'my-pace', showWords: true, reminder: false, reminderTime: '19:00',
}
export function dayKey(date = new Date()) {
  return [String(date.getFullYear()).padStart(4, '0'),
    ...[date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0'))].join('-')
}
export function makeEntry(retention: Retention, draft: Omit<Entry, 'id' | 'date' | 'time'>, now = new Date()): Entry | null {
  if (retention === 'release' || (retention === 'mood' && draft.mood === undefined)) return null
  const base: Entry = { id: crypto.randomUUID(), date: dayKey(now), time: now.toISOString() }
  if (draft.mood !== undefined) base.mood = draft.mood
  if (draft.sensitive) base.sensitive = true
  if (retention === 'all' && draft.context?.length) base.context = [...draft.context]
  if (retention === 'all' && draft.note?.trim()) base.note = draft.note.trim()
  return base
}
export function reviseEntry(entry: Entry, note: string, sensitive: boolean): Entry | null {
  const updated = { ...entry }
  delete updated.note
  delete updated.sensitive
  if (note.trim()) updated.note = note.trim()
  if (sensitive) updated.sensitive = true
  return updated.mood !== undefined || updated.note || updated.context?.length ? updated : null
}
export function calendarMood(entry: Entry, visibility: Visibility) {
  return visibility === 'detailed' && !entry.sensitive ? entry.mood : undefined
}
export function recentDays(today = new Date(), length = 30) {
  return Array.from({ length }, (_, index) =>
    dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - length + 1 + index)))
}
export function summarize(entries: Entry[], from: string, to: string) {
  const days = new Map<string, number[]>()
  const counts = moods.map(() => 0)
  let reflections = 0
  const recorded = new Set<string>()
  const contexts = new Map<string, number>()
  for (const entry of entries) {
    if (entry.sensitive || entry.date < from || entry.date > to) continue
    reflections++
    recorded.add(entry.date)
    for (const context of new Set(entry.context ?? [])) contexts.set(context, (contexts.get(context) ?? 0) + 1)
    if (entry.mood === undefined || counts[entry.mood] === undefined) continue
    const day = days.get(entry.date) ?? moods.map(() => 0)
    day[entry.mood]++
    counts[entry.mood]++
    days.set(entry.date, day)
  }
  return { reflections, recordedDays: recorded.size, counts, days, contexts }
}
export function moodCounts(entries: Entry[], today = new Date()) {
  const days = recentDays(today)
  return summarize(entries, days[0], days[29]).counts
}
export function nextReminder(time: string, now = new Date()) {
  const [hours, minutes] = time.split(':').map(Number)
  const next = new Date(now)
  next.setHours(hours, minutes, 0, 0)
  if (next <= now) next.setDate(next.getDate() + 1)
  return next.getTime()
}
export function examples(now = new Date()): Entry[] {
  const sample = [
    { offset: 0, mood: 3, note: 'Took a walk after class and had time to think.', context: ['Classes', 'Outside'] },
    { offset: 0, mood: 2, context: ['Rest'] },
    { offset: 1, mood: 2, context: ['Classes'] },
    { offset: 3, mood: 4, context: ['Relationships'] },
    { offset: 5, mood: 1, sensitive: true as const, note: 'A fictional sensitive reflection.' },
    { offset: 7, mood: 3, context: ['Outside'] },
    { offset: 9, mood: 0, context: ['Work'] },
    { offset: 12, mood: 2, context: ['Classes'] },
    { offset: 14, note: 'I noticed how differently the afternoon light fell on the library stairs.' },
    { offset: 37, mood: 1, context: ['Rest'] },
  ]
  return sample.map(({ offset, ...fields }, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset, 16 - index)
    return { id: 'example-' + index, date: dayKey(date), time: date.toISOString(), ...fields }
  })
}
