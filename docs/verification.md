# Verification

`npm test` runs model regression tests for retention, note removal, visibility, Insights eligibility, local reminders and demo fixtures. `npm run build` type-checks the source and creates the Manifest V3 bundle.

The opt-in browser check lives in `tests/extension.browser.mjs`. Build first, install Playwright and its Chromium browser separately, and run `node tests/extension.browser.mjs`. If installed outside the project, set `BETTERME_PLAYWRIGHT_MODULE` to the absolute path of Playwright’s `index.mjs`. The check uses a new temporary browser profile.

## Results on December 3, 2026

All eight model tests passed. The production TypeScript/Vite build passed, and the ZIP was verified. Chrome for Testing loaded the unpacked extension, started its MV3 service worker, and opened the built dashboard and popup documents in the same temporary profile. The smoke test checked that unsaved drafts vanish on reload, Release writes nothing, mood-only records omit note and context, and both views share storage. It also exercised Calendar disclosure, Insights eligibility, Journal editing and draft discard, demo isolation, JSON export, the Quiet control with notifications ungranted, and cancelling then confirming bulk deletion. Dashboard and popup screenshots were reviewed.

The test opened the popup document directly at toolbar-panel width. It did not click Chrome’s toolbar or verify native permission dialogs, OS notification delivery, or a full screen-reader pass.

For a presentation rehearsal in regular Chrome, pin BetterMe, click the toolbar action and use its dashboard link. In My Space, enable a reminder, accept Chrome’s optional prompt, and set a time a few minutes ahead. Confirm notification delivery with Chrome running and OS notifications enabled. Repeat in Quiet mode to check that delivery is paused. Also check keyboard focus, screen-reader announcements and text zoom on the actual presentation machine.

Display boundaries are not encryption or authentication. Browser and OS notification settings affect delivery. The build was designed for English and a local Chrome profile. The Figma prototype, participant evaluation and Chrome Web Store publication are outside this build.

## Toolbar popup regression

On December 3, 2026, a screenshot from regular Chrome showed the popup collapsing to a thin strip. The popup now declares a 384-pixel intrinsic width in its initial HTML. The browser suite checked that width with a 25-pixel starting viewport and the app scripts blocked. A separate Chrome for Testing check opened the actual toolbar popup through Chrome's action API and measured a 384-pixel viewport with the Today heading rendered. The production build, model suite and browser smoke test passed after the fix.
