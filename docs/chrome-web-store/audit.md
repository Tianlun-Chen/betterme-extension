# Chrome Web Store candidate verification

The 2.0.1 upload archive was built from the current BetterMe source. Store packaging updates the manifest name, short name, description, version, and 128 px icon. The existing GitHub 2.0.0 release keeps its own archive.

## Package and privacy

- SHA-256 for `betterme-chrome-web-store-v2.0.1.zip` is `f9336b97337a1fa2ab40f28d508d17f0dc57dbac34e69ef1892208e98241000c`.
- ZIP integrity passed. The manifest is at the root with bundled runtime assets and third-party notices.
- Source and packaged manifest use Manifest V3, bundled executable code, no host permissions, and no content scripts. Runtime permissions are storage and alarms, with notifications optional.
- Reflection and preference storage use Chrome local extension storage. Reminders use alarms and optional notifications with generic content. The browser suite observed no HTTP(S) page requests.
- Screenshots were captured in Chrome using fictional data. The five screenshots are 1280 × 800. The icon is 128 × 128 with transparency. Promotional images are 440 × 280 and 1400 × 560.

## Tests

- All 10 unit tests passed. TypeScript and Vite production build passed.
- The browser regression suite loaded the extracted upload ZIP as an unpacked Chrome extension. It checked fresh-start behavior, mood hover and deselection, save and release paths against Chrome storage, journal and calendar visibility flows, demo isolation, exports, reminders, narrow layouts, and reduced motion. No uncaught client errors were observed.
- The reminder permission flow used a test simulation. OS delivery, screen-reader operation, and Chrome Web Store upload and review remain unverified. The repository has no separate lint script.
- The publisher must review live disclosure definitions and certify the dashboard answers.

[Chrome Web Store user data guidance](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) · [Manifest V3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements) · [Image specifications](https://developer.chrome.com/docs/webstore/images)
