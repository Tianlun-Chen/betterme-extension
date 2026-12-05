import test from 'node:test'
import assert from 'node:assert/strict'
import { calendarMood, dayKey, examples, makeEntry, moodCounts, nextReminder, reviseEntry, summarize } from '../src/model.ts'

const today = new Date(2026, 11, 3, 15)
const draft = { mood: 0, context: ['Classes'], note: '  private thought  ', sensitive: true }

test('mood only excludes sensitive text and context from the stored object', () => {
  const { id, time, ...stored } = makeEntry('mood', draft, today)
  assert.equal(typeof id, 'string')
  assert.equal(time, today.toISOString())
  assert.deepEqual(stored, { date: '2026-12-03', mood: 0, sensitive: true })
})
test('release has no entry and a missing mood cannot produce a mood-only entry', () => {
  assert.equal(makeEntry('release', draft), null)
  assert.equal(makeEntry('mood', { note: 'Draft' }), null)
})
test('save all retains explicitly chosen fields and trims note', () => {
  const entry = makeEntry('all', draft, today)
  assert.equal(entry.note, 'private thought')
  assert.deepEqual(entry.context, ['Classes'])
  assert.notEqual(entry.context, draft.context)
})
test('note deletion preserves mood zero and removes empty standalone journals', () => {
  const entry = makeEntry('all', draft)
  const revised = reviseEntry(entry, '', false)
  assert.equal(revised.mood, 0)
  assert.equal(Object.hasOwn(revised, 'note'), false)
  assert.equal(Object.hasOwn(revised, 'sensitive'), false)
  assert.equal(reviseEntry(makeEntry('all', { note: 'Text' }), '', true), null)
})
test('Calendar only exposes moods for unflagged entries in Detailed', () => {
  const ordinary = makeEntry('all', { mood: 0 })
  const sensitive = makeEntry('all', draft)
  assert.equal(calendarMood(ordinary, 'detailed'), 0)
  assert.equal(calendarMood(ordinary, 'gentle'), undefined)
  assert.equal(calendarMood(ordinary, 'private'), undefined)
  assert.equal(calendarMood(sensitive, 'detailed'), undefined)
})
test('Insights counts only unflagged moods inside the inclusive local date window', () => {
  const entry = (days, fields) => makeEntry('all', fields, new Date(2026, 11, 3 + days, 12))
  assert.deepEqual(moodCounts([
    entry(0, { mood: 0 }), entry(-29, { mood: 1 }), entry(-30, { mood: 2 }),
    entry(1, { mood: 2 }), entry(0, { mood: 3, sensitive: true }), entry(0, { note: 'Reflection' }),
  ], today), [1, 1, 0, 0, 0])
})
test('reminder uses the next occurrence of the selected local time', () => {
  assert.equal(nextReminder('19:00', today), +new Date(2026, 11, 3, 19))
  assert.equal(nextReminder('15:00', today), +new Date(2026, 11, 4, 15))
})
test('example data is labeled internally and stays in the past or today', () => {
  assert.ok(examples(today).every(entry => entry.id.startsWith('example-') && entry.date <= dayKey(today)))
})

test('date summary counts eligible reflections and repeated moods without exposing notes', () => {
  const first = makeEntry('all', { mood: 3, note: 'private' }, today)
  const summary = summarize([
    first, { ...first, id: 'second' },
    { ...first, id: 'journal', date: '2026-12-02', mood: undefined },
    { ...first, id: 'hidden', sensitive: true },
    { ...first, id: 'earlier', date: '2026-12-01' },
  ], '2026-12-02', '2026-12-03')
  assert.equal(summary.reflections, 3)
  assert.equal(summary.recordedDays, 2)
  assert.deepEqual(summary.counts, [0, 0, 0, 2, 0])
  assert.deepEqual([...summary.days], [['2026-12-03', [0, 0, 0, 2, 0]]])
  assert.ok(!JSON.stringify(summary).includes('private'))
})

test('Words to Carry rotates deterministically across local calendar dates', async () => {
  const { wordsForDate } = await import('../src/words.ts')
  const quote = wordsForDate(new Date(2026, 11, 3, 0, 1))
  assert.deepEqual(quote, wordsForDate(new Date(2026, 11, 3, 23, 59)))
  assert.notEqual(quote.id, wordsForDate(new Date(2026, 11, 4, 0, 1)).id)
  assert.equal(new Set(Array.from({ length: 30 }, (_, index) =>
    wordsForDate(new Date(2026, 10, 1 + index)).id)).size, 30)
})
