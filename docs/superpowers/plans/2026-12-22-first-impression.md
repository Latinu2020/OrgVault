# Look and First Impression Implementation Plan

**Goal:** OrgVault looks finished to someone opening it for the first time.
**Spec:** docs/superpowers/specs/2026-12-22-first-impression-design.md
**Constraints:** no new dependencies; desktop and browser; no `.org` format change; no lost function.
**Test:** `test/ui.test.js` (Playwright on index.html, `npm run test:ui`), plus `npm test` and `npm run test:e2e`.
**Review focus:** existing users must not see the welcome screen; cancelling a folder dialog keeps the welcome screen; browsers without folder access see only the example; a vault name with path characters is rejected; creating over an existing folder overwrites nothing.

1. **One path per action.** Remove sidebar Agenda/Graph buttons, the RO/EN switch in the header, ribbon export buttons and the extra edit toggle beside the view switch.
2. **Calmer file panel.** Replace the import/open/download buttons with one "Import / Open" menu.
3. **Text.** Storage hint follows the vault mode; formatting-bar tooltips follow the language; About in one language.
4. **Welcome screen.** First launch only: open folder, create vault (new named subfolder), view example.
