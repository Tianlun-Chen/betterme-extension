# Proposed Chrome Web Store Privacy Practices answers

This is a draft for the publisher to review against the live Dashboard wording. No certification has been made.

- **Single purpose** — Let users privately reflect on their emotions in Chrome by recording, reviewing, exporting, or deleting their own mood check-ins and journal entries.
- **`storage`** — Save only explicitly retained reflections and user-selected preferences in `chrome.storage.local` for the current Chrome profile.
- **`alarms`** — Schedule a local reminder when reminders are enabled and the selected pace allows delivery.
- **`notifications` (optional)** — Requested only when the user turns on reminders. Displays a generic reminder without any note, mood, or context.
- **Host permissions** — None. Opening the extension dashboard from the notification uses the extension's own URL and does not need the `tabs` permission.
- **Remote code** — Proposed answer: No. Scripts, SVG shapes and assets are bundled in the ZIP. The extension uses the default MV3 extension-page CSP and has no remote script allowance.
- **Data handling** — A user may enter a mood, context tags, a note, and a sensitive designation. Date, timestamp, and record ID accompany saved reflections. Visibility, pace, reminder time and the quote preference remain local. Drafts are in memory. No developer, third party, analytics service or cloud sync receives these records.
- **External sharing** — None by the extension. The user may independently choose to send an ordinary downloaded export. Full JSON includes sensitive entries and notes after confirmation. Summary HTML omits sensitive entries, notes, context, and identifiers.
- **Privacy policy URL** — https://tianlun-chen.github.io/betterme-extension/privacy/

## User data categories to confirm

Google's [User Data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) requires disclosure of local handling. Read the exact live checkbox prompt before selecting categories.

- If the prompt covers data handled, used, stored, or obtained from users, propose disclosing **Health information** conservatively because the product is intended to accept emotional well-being data and notes may mention symptoms. Also consider **Website content** only if the current definition explicitly includes user-generated text entered into the extension itself. BetterMe does not read website contents or scrape page text.
- If the prompt is specifically limited to data transmitted off-device or collected by the publisher, describe the absence of transmission under that narrower definition and still disclose local handling in the policy. The official guide does not settle every free-text category mapping. Confirm the Dashboard definitions or ask Chrome Web Store support if the options remain ambiguous.
- BetterMe does not intentionally request names, contact details, payment data, passwords, communications, location, browsing history, or usage telemetry. Users could voluntarily enter personal or health details in free text. Do not assume such content is harmless or omit the journal from your disclosure.
- The publisher must personally review the current Limited Use certifications, including sale, transfer, use outside the single purpose and creditworthiness. The implementation provides no such transfers or uses. Do not certify statements on the publisher’s behalf.

[Official privacy fields guide](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) · [Limited Use policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use)
