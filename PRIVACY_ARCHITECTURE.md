# Privacy architecture

`popup.html` and `index.html` load the same locally bundled React application and observe Chrome local storage changes. Existing `betterme:entry:` and `betterme:settings` keys and mood indexes are compatible with the previous build. Newly introduced setting defaults merge at read time. Entry and preference mutations use a shared Web Lock.

Today and Journal drafts live in component memory. Full reflection constructs a record with explicitly saved fields. Mood-only constructs a record with mood, date, ID, timestamp, and the optional sensitive designation. Let it go and unfinished popup closure write no records. Demo data is generated in memory and can only be exported as a labeled, filtered summary.

Sensitive records are absent from Calendar visibility indicators and Insights aggregation. They are concealed by default in Journal. Full JSON exports can include notes and sensitive records after confirmation. Printable exports contain only summaries for the selected range. Bulk deletion removes the reflection keys in this Chrome profile. Previously downloaded files remain outside that operation.

Manifest V3 uses local storage, alarms, and optional notifications. The notification service worker schedules a local alarm only when enabled, permitted and allowed by pace. Notification text contains no reflection information. The extension has no host permissions, account, remote assets, analytics, browsing history access, external AI, or cloud sync. The Chrome profile is the storage boundary. Users with access to the profile can potentially access saved records.
