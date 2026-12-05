import { dayKey } from './model.ts'

const collection = [
  ['Acceptance', 'There is room for a feeling before there are words for it.'],
  ['Stillness', 'A pause can be a place to stand for a while.'],
  ['Perspective', 'A day can hold more than one honest account of itself.'],
  ['Patience', 'Some thoughts become clearer when they have room to arrive slowly.'],
  ['Uncertainty', 'You can leave a question open and still put it down for tonight.'],
  ['Care', 'There is room to speak to yourself with the care you would offer a friend.'],
  ['Letting go', 'Something can matter even if you choose to leave it unwritten.'],
  ['Meaning', 'Notice which part of the day stays with you when the room goes quiet.'],
  ['Rest', 'A quiet part of the day can belong entirely to you.'],
  ['Attention', 'A small detail may tell you where your attention wants to linger.'],
  ['Acceptance', 'Different feelings can share a moment without having to agree.'],
  ['Change', 'What felt close this morning may feel farther away by evening.'],
  ['Patience', 'You can begin with the part of the story you know how to tell.'],
  ['Care', 'A familiar place can feel different when you arrive with a different day behind you.'],
  ['Stillness', 'Listen for the sounds you usually let pass.'],
  ['Perspective', 'Leave a little room in the margins for what you may notice later.'],
  ['Uncertainty', 'You can be curious about what happened without deciding what it means.'],
  ['Letting go', 'Some words can stop here, on this side of the page.'],
  ['Attention', 'Think of one ordinary thing you saw clearly today.'],
  ['Rest', 'A moment can be quiet even when the rest of the day is full.'],
  ['Meaning', 'Consider what you would remember about today if nobody asked for an account.'],
  ['Acceptance', 'There is time to sit with an answer that comes in pieces.'],
  ['Change', 'You may recognize yourself in several versions of the same day.'],
  ['Stillness', 'Take a moment to feel the weight of your hands as they rest.'],
  ['Perspective', 'A memory can hold both what happened and how it felt at the time.'],
  ['Care', 'You can choose how much of your experience to put into words.'],
  ['Patience', 'A sentence can wait while you decide whether it belongs to you.'],
  ['Attention', 'What did you make time to notice today?'],
  ['Uncertainty', 'There may be more than one way to name the moment you are in.'],
  ['Letting go', 'You can finish writing and leave the thought unfinished.'],
] as const

export function wordsForDate(date = new Date()) {
  const serial = Date.parse(dayKey(date) + 'T00:00:00Z') / 86_400_000
  const index = ((serial % collection.length) + collection.length) % collection.length
  const [theme, text] = collection[index]
  return { id: 'original-' + (index + 1), theme, text, author: 'BetterMe', source: 'Words to Carry',
    verification: 'Original text in the bundled BetterMe collection', rights: 'Original project copy' }
}
