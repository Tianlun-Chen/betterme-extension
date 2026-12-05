import { nextReminder } from './model.ts'
import { readState, settingsKey } from './store.ts'

const alarm = 'betterme-reflection'
let queue = Promise.resolve()
function reconcile(show = false) {
  queue = queue.catch(() => {}).then(async () => {
    const { settings } = await readState()
    const allowed = await chrome.permissions.contains({ permissions: ['notifications'] })
    if (!settings.reminder || settings.pace === 'quiet' || settings.pace === 'busy' || !allowed) {
      await chrome.alarms.clear(alarm)
      return
    }
    await chrome.alarms.create(alarm, { when: nextReminder(settings.reminderTime) })
    if (show) await chrome.notifications.create(alarm, {
      type: 'basic', iconUrl: 'bloom.png', title: 'BetterMe',
      message: 'A moment for yourself, if you would like one.',
    })
  })
  void queue.catch(error => console.error('BetterMe reminder could not be updated', error))
}
chrome.runtime.onInstalled.addListener(() => reconcile())
chrome.runtime.onStartup.addListener(() => reconcile())
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[settingsKey]) reconcile()
})
chrome.permissions.onRemoved.addListener(() => reconcile())
chrome.alarms.onAlarm.addListener(event => { if (event.name === alarm) reconcile(true) })
chrome.notifications.onClicked.addListener(id => {
  if (id === alarm) void chrome.tabs.create({ url: chrome.runtime.getURL('index.html') })
})
