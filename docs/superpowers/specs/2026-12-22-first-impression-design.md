# OrgVault: look and first impression

## Intent
Someone opening OrgVault for the first time should trust it as a finished product.

## Goals
1. First launch shows a simple welcome screen: open folder, create vault, or view the example.
2. One visible path per action; no duplicated buttons (RO/EN, Agenda, Graph).
3. A calmer file panel, with import and download moved into a menu.
4. Correct, consistent Romanian and English text, different for desktop and browser where needed.
5. An About window with version and license.

## Non-goals
New note features, code reorganisation, code signing.

## Anti-goals
Losing any function or shortcut; changing the `.org` format; touching existing users' vaults.

## Constraints
Plain HTML/CSS/JS with no new dependencies. Desktop (Electron) and browser both keep working.

## Approaches
- **Look and first impression (picked):** visible result quickly, low risk.
- Code quality first (split app.js, lint): helps maintenance, users see nothing.
- Distribution first (signing, auto-update): needs a paid certificate.

## Left to the builder
Layout, wording and styling details, following the existing design.

## Added during the work (asked by the user)
- Rearrange the panels as cleanly as possible, leaving the calendar as it is: grouped ribbon, no sidebar header or duplicate tabs, right panel reduced to "Note" and "Calendar".
- Sticky notes render well on their own colour and get more professional editing functions.
