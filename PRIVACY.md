# BetterMe privacy notice

BetterMe is a local Chrome extension for personal emotional reflection. Its functionality does not require an account or a BetterMe server.

## Reflections and preferences

A saved reflection contains an internal ID, local calendar date, timestamp, and the fields you chose to keep. Those fields can include a mood, context tags, a note, and a sensitive designation. Settings can include calendar visibility, pace, Words to Carry visibility, and reminder preferences. BetterMe stores saved reflections and preferences in `chrome.storage.local` within the current Chrome profile.

Hover previews and drafts remain in the current page's memory. Save mood only omits note and context. Let it go and Skip for now create no reflection. Chrome can close a toolbar popup when it loses focus, which clears its unsaved draft. The dashboard asks before discarding through supported in-app exits and can request Chrome's standard tab-close prompt.

BetterMe does not transmit reflections, settings, or usage events. The extension uses bundled code and assets, device fonts, and an original local Words to Carry collection. It has no analytics, tracking, remote APIs, browsing-history access, host permissions, accounts, or extension-managed cloud sync.

## Visibility and access

Detailed, Gentle, and Hidden affect Calendar only. Sensitive reflections are excluded from Calendar, its linked Journal date view, Insights, and printable summaries. They can be deliberately revealed in the full Journal. Local storage does not provide a separate BetterMe account, authentication gate, or encryption guarantee. A person with access to the same Chrome profile may be able to access saved records.

## Exports and deletion

**Export all data** requires confirmation and downloads a JSON file with saved reflections and preferences, including sensitive reflections and notes. **Export summary** downloads a printable date-range HTML file of eligible counts. It omits sensitive records, notes, context, and record IDs. A date-range summary can still convey personal information. Exported files are ordinary files under your control.

You can delete individual records or all saved reflections after confirmation. Bulk deletion retains preferences and cannot remove previously downloaded files or outside backups.

## Reminders and permission use

Chrome's `storage` permission supports the local records and preferences. Chrome's `alarms` permission supports reminder scheduling. Notification permission is optional and requested only on explicit opt-in. Reminders are off initially. Notification text is generic and contains no reflection details. Chrome and operating-system settings affect actual delivery.

The extension is distributed for manual installation. This notice does not represent a Chrome Web Store review or approval.

## Retention, demo data, and contact

Saved records remain in the profile until you delete them, clear extension data, or remove the extension. BetterMe does not set an automatic expiration time. Removing local data cannot change copies you already exported.

Explore demo data uses fictional examples held separately from personal records. Demo check-ins do not save personal records, and a printable demo summary is labeled as such.

The extension does not send user data to a third-party service. If you voluntarily use the public support forum, what you post is handled by GitHub and can be publicly visible. For privacy questions, contact Team Evergreen through [BetterMe GitHub Issues](https://github.com/Tianlun-Chen/betterme-extension/issues/new). Please describe the issue without sharing a private reflection, export, or identifying detail.

BetterMe uses reflection data only to provide the features described here. Its use of user data follows the [Chrome Web Store User Data Policy and Limited Use requirements](https://developer.chrome.com/docs/webstore/program-policies/limited-use).
