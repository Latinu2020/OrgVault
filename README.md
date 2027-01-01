<div align="center">

# OrgVault

**An Org Mode alternative to Obsidian: your notes stay plain `.org` files, with a modern interface on top.**

[![Release](https://img.shields.io/github/v/release/Latinu2020/OrgVault?label=release)](https://github.com/Latinu2020/OrgVault/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Latinu2020/OrgVault/total)](https://github.com/Latinu2020/OrgVault/releases)
![Platform](https://img.shields.io/badge/platform-Windows%20x64-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-47848f)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-green)](LICENSE)
[![CI](https://github.com/Latinu2020/OrgVault/actions/workflows/ci.yml/badge.svg)](https://github.com/Latinu2020/OrgVault/actions/workflows/ci.yml)

[**Download**](https://github.com/Latinu2020/OrgVault/releases/latest) · [Features](#features) · [Getting started](#getting-started) · [Sync](#sync-between-computers) · [Shortcuts](#keyboard-shortcuts) · [Build](#building-from-source) · [Română](docs/README.ro.md)

</div>

![OrgVault showing a rendered Org note, the file tree and the outline](docs/screenshots/main.png)

## Why OrgVault

[Org Mode](https://orgmode.org) is a superb format for notes and tasks, but outside Emacs there are few comfortable ways to use it. OrgVault gives a folder of `.org` files the experience people like in Obsidian: a file tree, tabs, wiki links, backlinks, a graph, a calendar and a command palette, without converting your notes to another format.

- **Plain text you own.** Ticking a task, moving a card or renaming a note is written back to the `.org` source. No database, no lock-in.
- **Works next to Emacs.** Open the same folder in both.
- **Tasks are first class.** TODO states, schedules, deadlines and reminders, not just checkboxes.
- **Offline, no account.** Sync is optional and goes through your own Git repository or your own Google Drive.

| | OrgVault | Obsidian |
| --- | --- | --- |
| Note format | Org Mode (`.org`) | Markdown (`.md`) |
| Source code | Open (Apache 2.0) | Closed |
| Kanban, planning, agenda | Built in | Mostly through plugins |
| Sync | Your Git repository or Google Drive | Obsidian Sync (paid) or plugins |
| Plugin ecosystem | None | Large |
| Platforms | Windows | Windows, macOS, Linux, Android, iOS |

Pick Obsidian if you need plugins or mobile apps. Pick OrgVault if you want Org Mode.

## Screenshots

| Editor and live render | Kanban board |
| --- | --- |
| ![Org source next to the rendered note](docs/screenshots/split.png) | ![Kanban board across the whole vault](docs/screenshots/kanban.png) |
| **Planning** | **Calendar** |
| ![Planning view with overdue, today, tomorrow and later](docs/screenshots/planning.png) | ![Month calendar with daily notes and scheduled tasks](docs/screenshots/calendar.png) |

## Features

### Writing
- Read, Edit and Split modes, plus block-level Live Preview.
- Slash menu (`/`) for headings, tasks, tables, code blocks, callouts, dates and queries.
- Wiki links with `[[`, heading, `id:` and `file:` links, aliases, block references and embeds (`![[note]]`). <kbd>Ctrl</kbd>+click follows a link while editing.
- Tables that realign on <kbd>Tab</kbd>, with rows, columns, alignment, sorting and styles.
- Paste or drop images; captions and widths through `#+CAPTION:` and `#+ATTR_ORG:`.

### Canvas
- Boards saved as `.canvas` files ([JSON Canvas](https://jsoncanvas.org), the Obsidian format): text, note, picture, video, link and group cards, joined by arrows.
- Bottom bar: click a card type, or drag it where you want it. An arrow dropped on empty space makes a new linked card.
- Selection bar: colours (including custom), labels, arrow direction, align, arrange in rows, columns or a grid, group.
- Cards snap into line with their neighbours (hold **Alt** to skip); copy, paste and duplicate, also between boards. **?** on the board lists the shortcuts.
- Right-click a text card to turn it into a note.
- **Ctrl+F** searches the cards and filters them by colour; the vault search finds text on boards too.
- A small map appears when part of the board is off screen; click it to jump.
- Present a board full screen, group by group. An empty board offers three templates.
- Export the whole board or just the selection: PDF (one page the size of the board, or fitted on A4/A3), PNG picture, or straight to the printer, on white or in the theme colours.
- Double-click empty space for a text card, drag a note from the explorer or a picture from your computer, drag from a card's edge dot to connect.
- <kbd>Ctrl</kbd>+wheel zooms, wheel or <kbd>Space</kbd>+drag pans, drag on empty space selects, <kbd>Delete</kbd> removes, <kbd>Ctrl</kbd>+<kbd>Z</kbd>/<kbd>Y</kbd> undo and redo.
- Obsidian opens the same boards, but it does not read `.org`: cards pointing to your notes show there as unsupported files. Text, picture and link cards work in both.

### Org Mode rendering
- Headlines with TODO keywords, priorities, tags and progress cookies.
- `SCHEDULED`, `DEADLINE`, `CLOSED`, property and logbook drawers.
- Source blocks with highlighting, quotes, verse, center and callouts.
- Footnotes, description lists, checkboxes, entities and LaTeX-style math.

### Tasks and planning
- **Kanban** for one note or the whole vault: drag or use the arrows, search by task, tag or note.
- **Planning**: overdue, today, tomorrow, coming days, later and undated tasks; reschedule by dragging.
- **Calendar** and a 14-day **agenda** with repeaters (`+1w`, `++1m`, `.+1d`).
- **Reminders** for tasks with a time: chime, system notification, snooze 10 minutes or until tomorrow. OrgVault must be running (the tray is enough).
- **Archive and move** headlines between notes; archive all finished tasks in one step.

### Finding and organising
- Folders as in Obsidian, with drag-and-drop, right-click menus and a note and folder count.
- Pictures (insert, paste, drop, click to enlarge) and video previews for YouTube, Vimeo and local files.
- Paste tables straight from Excel or load a CSV file.
- Import an Obsidian folder with its subfolders and attachments; export dated tasks to `.ics` for Outlook and other calendars.
- Search with filters: `tag:work`, `todo:next`, `path:Projects`, `"exact phrase"`.
- Find and replace in a note or the whole vault, with plain text or regular expressions.
- Backlinks, outline, tags, quick switcher and command palette.
- Link graph with drag, zoom, search, neighbours only and folder colours.
- Dataview-style queries (`TABLE`, `LIST`, `TASK`, `GROUP BY`): sort and filter tables, tick tasks in place.
- Import Markdown and Obsidian folders, converted to Org.

### Sync, safety and export
- Optional automatic Git sync, plus a Git panel with conflict resolution.
- Local version history, trash for deleted notes and zip backup of the vault and sticky notes, made automatically once a day in the Windows app (last 7 kept).
- Export to HTML, PDF and Word (`.docx`) with images and page numbers.

### Desktop
- Sticky notes that stay on top, with colours, opacity, task progress and reminders.
- Global quick capture and tray icon.
- Themes: Nord Night, OrgVault Dark, Tokyo Night (three variants), City Lights and Midnight.
- Bundled fonts (Inter, Nunito Sans, JetBrains Mono) and an English / Romanian interface.

## Getting started

1. Download from the [latest release](https://github.com/Latinu2020/OrgVault/releases/latest):
   - `OrgVault-Setup-x.y.z.exe`: per-user installer, no administrator rights needed. Recommended, because Windows may not show notifications from the portable build.
   - `OrgVault-Portable.exe`: runs without installing.
2. Start OrgVault and choose **Open vault folder** (Settings, or the button under the file list).
3. Write. Files are saved automatically.

> [!NOTE]
> The executables are not code-signed. Windows SmartScreen may warn on first launch: choose **More info → Run anyway**.

## Sync between computers

### Git

Use a **private** Git repository for your notes, on GitHub, GitLab or any Git server. In the vault folder:

```bash
git init -b main
git remote add origin https://github.com/<you>/<notes-repo>.git
git add -A
git commit -m "First sync"
git push -u origin main
```

Then enable **Settings → Automatic GitHub / GitLab sync**. OrgVault syncs at start, after a minute without typing and every five minutes. On a conflict it stops and lets you choose a version; it never force-pushes. On phones, any Org app that works with the same repository can read and edit the notes.

### Google Drive

No Google program is needed: OrgVault talks to Drive directly. Once, create a free access key in your own Google account:

1. In [Google Cloud](https://console.cloud.google.com/), create a project and enable the **Google Drive API**.
2. Under **Google Auth Platform → Audience**, choose **External**, then **Publish app**. In "Testing" the sign-in expires after 7 days.
3. Under **Clients**, create a client of type **Desktop app** and copy its Client ID and Client secret.
4. In OrgVault: **Settings → Vault and safety → Google Drive**. Paste the two values, sign in in the browser, then choose or create the folder.

Sync runs by itself: at start, after a minute without typing, every five minutes and when you quit OrgVault (it waits at most 20 seconds). Shutting down Windows without quitting first skips that last sync; it happens at the next start.

On your other computers use the same Client ID and secret, and pick the same folder.

- OrgVault can only see the files it created in Drive. Files added to that folder by other apps are not synced.
- If a note changed on two computers, both versions are kept: the one from Drive is saved next to yours as `name (Drive date).org`.
- Deleted files go to the trash (`.trash` in the vault, the trash in Drive). If more than half of the vault would be deleted, sync stops and asks.
- Files and folders whose name starts with a dot (including `.git`), empty folders and Google Docs are not synced.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| <kbd>F1</kbd> | All shortcuts |
| <kbd>Ctrl</kbd>+<kbd>E</kbd> | Switch between reading and editing |
| <kbd>Ctrl</kbd>+<kbd>O</kbd> | Quick switcher |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> | Command palette |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> | Search the vault |
| <kbd>Ctrl</kbd>+<kbd>H</kbd> / <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>H</kbd> | Replace in note / vault |
| <kbd>Ctrl</kbd>+<kbd>B</kbd> / <kbd>Ctrl</kbd>+<kbd>I</kbd> | Bold / italic |
| <kbd>F2</kbd> | Rename or move the note |
| <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>N</kbd> | Quick capture (global) |
| <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> | New sticky note (global) |

## Building from source

Requires [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm start            # run the app
npm test             # unit tests
npm run test:ui      # interface tests in a headless browser
npm run test:e2e     # Electron end-to-end tests
npm run build:all    # installer and portable build in dist/ (on Windows)
```

The interface also runs in a browser (`python -m http.server 8000`); Git, sticky notes and native dialogs need the desktop app.

| Path | Purpose |
| --- | --- |
| `org.js` | Org Mode parser and renderer, no dependencies |
| `app.js`, `index.html`, `styles.css` | Main interface |
| `dataview.js`, `md.js`, `searchreplace.js`, `zip.js` | Queries, Markdown import, find and replace, archives |
| `sticky.*` | Sticky note windows |
| `electron/` | Desktop shell: files, Git sync, tray, notifications |
| `test/` | Unit, interface and end-to-end tests |

## License

[Apache License 2.0](LICENSE) © 2026 Florin Rotaru. Versions up to and including 3.16.1 were released under MIT. Bundled fonts are under the [SIL Open Font License](fonts/).

See the [releases page](https://github.com/Latinu2020/OrgVault/releases) and [CHANGELOG.org](CHANGELOG.org) for what changed.
