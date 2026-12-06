# BetterMe

<img src="public/bloom.png" alt="BetterMe flower mark" width="72">

**Designed for well-being, not engagement.**

BetterMe is a local-first Chrome extension for emotional reflection. Noticing how you feel can be enough. Save a mood, keep a fuller reflection, or let the moment pass without a record.

![BetterMe Today dashboard with fictional demo data](screenshots/today.png)

## What you can do

- **Emotional Bloom** gives five moods distinct shapes and labels. Hover to preview; click to select, or click again to clear.
- **Reflect & Release** lets you keep a reflection or discard the draft. A separate shortcut keeps only the mood and prompts you before dropping any note or context.
- **Emotional Herbarium and Emotional Boundaries** offer Detailed, Gentle, and Hidden calendar views. Follow eligible dates into Journal and return to the same day.
- **Journal** holds saved reflections and independent notes. Sensitive entries stay concealed until you deliberately reveal them in the full Journal.
- **Insights** shows descriptive mood counts and a timeline over 7, 30, or 90 days. It excludes sensitive reflections and avoids ratings or scores.
- **Words to Carry** is an optional, local-date-based closing ritual. It is also available on Today.
- **My Space** offers pace choices, optional reminders, a printable summary, full data export, and confirmed deletion.

[Popup](screenshots/popup.png) · [Bloom](screenshots/emotional-bloom.png) · [Retention dialog](screenshots/reflect-and-release.png) · [Closing ritual](screenshots/words-to-carry.png) · [Calendar](screenshots/calendar.png) · [Journal](screenshots/journal.png) · [Insights](screenshots/insights.png) · [My Space](screenshots/my-space.png)

## Install in Chrome

1. Download `betterme-v2.0.0.zip` from the repository’s **Releases** section.
2. Extract the ZIP.
3. In Chrome 130 or later, open `chrome://extensions/` and turn on **Developer mode**.
4. Choose **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Optionally pin **BetterMe · Evergreen** from the Extensions menu. Open the dashboard from the popup.

The installation ZIP includes the compiled extension. Node and npm are only needed to develop or rebuild it. BetterMe is manually installed and is not distributed through the Chrome Web Store.

## Value Sensitive Design

Previewing a mood commits nothing. The user chooses what to keep, and a populated draft is protected before supported in-app exits. Calendar visibility changes what the calendar exposes, and the full Journal keeps sensitive content behind a deliberate reveal. Insights counts only eligible observations. Choosing no retention and skipping still offer the same optional closing reflection. Reminders are opt-in, with pauses controlled by the user.

BetterMe is a personal reflection tool. It does not diagnose conditions or substitute for professional mental-health care. The design notes and internal QA describe our technical and design process, not clinical validation or participant outcomes.

## Privacy

Chrome local storage holds only what you save and configure. The extension has no BetterMe account, analytics, external APIs, browsing-history access, or cloud sync. Anyone with access to the same Chrome profile may be able to access saved data. Full JSON exports include sensitive entries and notes after confirmation. Printable summaries omit sensitive entries, notes, and context. See [Privacy notice](PRIVACY.md).

## Development

Use Node 22.18 or later, and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Vite’s development page shows synthetic examples when extension storage is unavailable. For real extension behavior, load `dist/` as an unpacked extension. `npm run build` runs TypeScript checking and builds the MV3 bundle. The optional browser suite requires Playwright and Chromium. See [Browser verification](docs/verification.md) and [teammate QA checklist](docs/team-qa.md).

## Team

Team Evergreen · INFO 464 · University of Washington · Autumn 2026

[Contributors](CONTRIBUTORS.md) · [Changelog](CHANGELOG.md) · [Design decisions](DESIGN_DECISIONS.md) · [Release notes](docs/release-v2.0.0.md) · [Release verification](docs/release-qa.md)

## Chrome Web Store preparation

The [submission checklist](docs/chrome-web-store/submission.md) includes the [listing copy](docs/chrome-web-store/listing.md), [Privacy Practices draft](docs/chrome-web-store/privacy-practices.md), and store artwork. See the [public privacy notice](https://tianlun-chen.github.io/betterme-extension/privacy/).
