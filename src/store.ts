import { defaults, type Entry, type Settings } from './model.ts'

export const settingsKey = 'betterme:settings'
export const entryPrefix = 'betterme:entry:'
export const extension = typeof chrome !== 'undefined' && !!chrome.storage?.local

export async function readState() {
  if (!extension) return { settings: defaults, entries: [] as Entry[] }
  const all = await chrome.storage.local.get(null)
  return {
    settings: { ...defaults, ...(all[settingsKey] as Partial<Settings> | undefined) } as Settings,
    entries: Object.entries(all)
      .filter(([key]) => key.startsWith(entryPrefix))
      .map(([, value]) => value as Entry)
      .sort((a, b) => b.time.localeCompare(a.time)),
  }
}
async function changeStorage(change: () => Promise<void>) {
  await navigator.locks.request('betterme:write', change)
}
export async function writeEntry(entry: Entry) {
  await changeStorage(() => chrome.storage.local.set({ [entryPrefix + entry.id]: entry }))
}
export async function updateEntry(id: string, revise: (entry: Entry) => Entry | null) {
  await changeStorage(async () => {
    const key = entryPrefix + id
    const values = await chrome.storage.local.get(key)
    const current = values[key] as Entry | undefined
    if (!current) throw new Error('Reflection no longer exists')
    const updated = revise(current)
    if (updated) await chrome.storage.local.set({ [key]: updated })
    else await chrome.storage.local.remove(key)
  })
}
export async function removeEntry(id: string) {
  await changeStorage(() => chrome.storage.local.remove(entryPrefix + id))
}
export async function deleteEntries() {
  await changeStorage(async () => {
    const keys = await chrome.storage.local.getKeys()
    await chrome.storage.local.remove(keys.filter(key => key.startsWith(entryPrefix)))
  })
}
export async function saveSettings(patch: Partial<Settings>) {
  await changeStorage(async () => {
    const values = await chrome.storage.local.get(settingsKey)
    const saved = values[settingsKey] as Partial<Settings> | undefined
    await chrome.storage.local.set({ [settingsKey]: { ...defaults, ...saved, ...patch } })
  })
}
