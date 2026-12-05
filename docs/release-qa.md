# BetterMe v2.0.0 release verification

## Package and browser tests

TypeScript and Vite build passed. All ten model tests passed. The repository has no lint script. ZIP integrity and extracted layout were verified. The package contains Manifest V3, compiled popup and dashboard pages, the service worker, the local Bloom icon and React runtime licenses. A fresh Chrome for Testing profile loaded the independently extracted final ZIP.

The browser suite passed empty installation, popup and dashboard interaction, five mood previews, gap behavior, selection and deselection, keyboard navigation, reduced motion, draft discard, quick save and full retention, calendar visibility and return focus, Journal editing and deletion, Insights windows, printable and complete exports, reminder preferences, Words to Carry, after-update-compatible storage shape and demo isolation. The browser sweep verified dashboard layout within 320 CSS pixels, and the popup controls fit at 384 pixels. Nine screenshots use fictional fixtures.

Native OS notification delivery, the real browser permission prompt, and complete assistive-technology and cross-platform checks remain outside the automated run. The reminder-enable test simulated the permission grant. Chrome's normal toolbar-popup dismissal can clear an unfinished draft when the panel loses focus. The authoring interfaces also provide direct date input alongside the custom export picker. Keyboard focus transitions between month, year, and day picker panels remain a usability improvement.

## Privacy and dependency audit

- The manifest requests storage and alarms, with notifications optional. It declares no host permissions, content scripts, or browsing-history permission.
- Application storage operations use Chrome local storage. The test inspected actual saved fields and confirmed no mood preview or draft persistence in extension local/sync storage, Web local/session storage, or IndexedDB.
- Sensitive reflections were excluded in Calendar, the Calendar-linked Journal view, Insights and printable exports. Full JSON included the flagged synthetic record after confirmation. Confirmed deletion removed the tested local records.
- No HTTP(S) page requests or uncaught page errors occurred in the regression suite. Source review found no runtime analytics, external APIs, fetch, socket, beacon, hosted fonts, or cloud storage.
- npm's production dependency audit reported zero known vulnerabilities at the time of the check. Bundled React, React DOM and Scheduler use MIT terms, included in the installation ZIP. Bloom graphics, icon and Words to Carry are original project material. No new license has been assigned to BetterMe itself.

## Impeccable evaluation

Impeccable's source detector returned zero flags. Two independent assessments reviewed the interface and browser/privacy evidence. The same ten heuristics used in earlier reviews scored 31/40 (earlier passes 24/40 and 29/40). Status 3, real-world match 3, control 3, consistency 4, prevention 3, recognition 3, flexibility 3, minimalist design 4, recovery 2, and help 3. These are technical and heuristic findings rather than a participant study.

The original and follow-up design evaluations remain in the working project. Remaining issues include the late placement of the toolbar draft-lifetime notice, precise export-picker keyboard focus management, and a clearer explanation of sensitive exclusions in the linked Journal filter.
