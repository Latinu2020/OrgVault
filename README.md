<div align="center">

# OrgVault

**An Obsidian-style notes app for [Org Mode](https://orgmode.org), with modern rendering and Git sync.**

Notițe Org Mode cu interfață tip Obsidian, randare modernă și sincronizare Git.

[![Release](https://img.shields.io/github/v/release/Latinu2020/OrgVault?label=release)](https://github.com/Latinu2020/OrgVault/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Latinu2020/OrgVault/total)](https://github.com/Latinu2020/OrgVault/releases)
![Platform](https://img.shields.io/badge/platform-Windows%20x64-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-47848f)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

[**Download**](https://github.com/Latinu2020/OrgVault/releases/latest) · [Features](#features) · [Getting started](#getting-started) · [Shortcuts](#keyboard-shortcuts) · [Build](#building-from-source) · [Română](#română)

</div>

---

![OrgVault — rendered note, folder tree and calendar](docs/screenshots/main.png)

OrgVault keeps your notes as plain `.org` files in a folder you own, and gives them the interface you know from Obsidian: a file tree, tabs, backlinks, a graph, a calendar, Kanban and a command palette. Notes render in the clean [org-modern](https://github.com/minad/org-modern) style, so headlines, TODO states, tags, tables and code blocks look good without leaving Org syntax.

Everything stays text. Every change — ticking a task, moving a Kanban card, renaming a note — is written back to the `.org` source, so it works with Emacs, diffs cleanly and syncs through Git.

## Screenshots

| Editor and live render | Kanban board |
| --- | --- |
| ![Split view: Org source next to the rendered note](docs/screenshots/split.png) | ![Kanban board with TODO, DOING, NEXT, WAITING and DONE columns](docs/screenshots/kanban.png) |
| **Calendar** | |
| ![Month calendar with daily notes and scheduled tasks](docs/screenshots/calendar.png) | |

## Features

### Writing
- **Live editor and renderer** — Read, Edit and Split modes, plus block-level Live Preview.
- **Slash menu** (`/`) for headings, tasks, tables, code blocks, callouts, dates, Dataview queries and more.
- **Wiki links** — type `[[` to pick a note; heading links `[[note::*Heading]]`, block refs and embeds `![[note]]`.
- **Formatting toolbar** above the editor (headings, bold, italic, lists, tasks, quote, link, table, code).
- **Tables** that realign on <kbd>Tab</kbd>/<kbd>Enter</kbd>, with a toolbar for rows, columns, alignment, sorting and styles (`#+ATTR_TABLE: striped compact accent`).
- **Images** — paste or drop into the editor; captions and widths via `#+CAPTION:` / `#+ATTR_ORG: :width 300`.

### Org Mode rendering
- Headlines with progress cookies, TODO keywords, priorities and tags.
- `SCHEDULED` / `DEADLINE` / `CLOSED`, property and logbook drawers.
- Source blocks with syntax highlighting, quotes, verse, center and callouts (`NOTE`, `TIP`, `WARNING`, …).
- Footnotes, description lists, checkboxes (including `[-]`), entities, sub/superscript and LaTeX-style math.

### Organising
- **Vault folder** on disk, with a file tree, drag-and-drop moves and right-click menus (rename, duplicate, delete, new note/folder).
- **Kanban board** for the current note or the whole vault — drag a card to change its TODO state.
- **Calendar** in the side panel and a full month view, with daily notes, dated notes and scheduled tasks.
- **Agenda** for the next 14 days with overdue items and repeaters (`+1w`, `++1m`, `.+1d`).
- **Dataview-style queries** in `#+BEGIN_DATAVIEW` blocks (`TABLE`, `LIST`, `TASK`, `FROM`, `WHERE`, `SORT`, `LIMIT`).
- **Search** with filters — `tag:work`, `todo:next`, `path:Projects`, `"exact phrase"`.
- Backlinks, outline, tag cloud, link graph and a quick switcher (<kbd>Ctrl</kbd>+<kbd>O</kbd>).

### Sync, safety and export
- **Git panel** — status, pull, commit & push, conflict resolution (keep local, remote or both), optional auto-commit.
- **Trash** for deleted notes and one-click **zip backup** of the vault.
- **Export** to HTML, PDF and Word (`.docx`), with images embedded.

### Desktop extras
- **Sticky notes** on the desktop — always on top, colour themes, rendered Org, global hotkey <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd>.
- **Quick capture** to `Inbox.org` from anywhere with <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>N</kbd>.
- Themes: OrgVault Dark, Tokyo Night, Tokyo Night Storm, Tokyo Night Day and City Lights.
- Resizable side panels and a bilingual interface (Română / English).

## Getting started

1. Download from the [latest release](https://github.com/Latinu2020/OrgVault/releases/latest):
   - **`OrgVault-Setup-x.y.z.exe`** — installer, per user, **no administrator rights needed**.
   - **`OrgVault-Portable.exe`** — runs directly, nothing to install.
2. Start OrgVault and choose **Open vault folder** — any folder with (or for) your `.org` files.
3. Optional: in the Git panel, initialise a repository or point the folder at an existing one to sync.

> [!NOTE]
> The executables are not code-signed yet. On first launch Windows SmartScreen may warn you: choose **More info → Run anyway**.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| <kbd>Ctrl</kbd>+<kbd>E</kbd> | Switch between reading and editing |
| <kbd>Ctrl</kbd>+<kbd>O</kbd> / <kbd>Ctrl</kbd>+<kbd>P</kbd> | Quick switcher |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> | Search the vault |
| <kbd>Ctrl</kbd>+<kbd>S</kbd> | Save |
| <kbd>Ctrl</kbd>+<kbd>B</kbd> / <kbd>Ctrl</kbd>+<kbd>I</kbd> | Bold / italic |
| <kbd>F2</kbd> | Rename or move the current note |
| <kbd>/</kbd> | Slash menu (in the editor) |
| <kbd>[</kbd><kbd>[</kbd> | Link to another note |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Next / previous table cell (realigns the table) |
| <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>N</kbd> | Quick capture (global) |
| <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> | New sticky note (global) |

## Dataview example

```org
#+BEGIN_DATAVIEW
TABLE HEADLINES todo, deadline, file
WHERE todo = "TODO" AND deadline <= today+7
SORT deadline ASC
#+END_DATAVIEW
```

Renders a live table of open tasks due in the next week, across the whole vault.

## Building from source

Requirements: [Node.js](https://nodejs.org) 20+ on Windows.

```powershell
npm install
npm start                 # run the app without packaging
node test/org.test.js     # parser and renderer tests
npm run build:all         # dist/OrgVault-Setup-<version>.exe + dist/OrgVault-Portable.exe
```

`build:win` builds only the portable exe and `build:installer` only the installer.

The renderer also runs in a browser: serve the folder (for example `python -m http.server 8000`) and open `http://localhost:8000`. Notes are then kept in local storage or in a folder opened with the File System Access API; Git, sticky notes and native dialogs need the desktop app.

### Project layout

| File | Purpose |
| --- | --- |
| `org.js` | Org Mode parser and renderer (no dependencies) |
| `dataview.js` | Dataview-style query engine |
| `zip.js` | Minimal ZIP writer used for `.docx` export and backups |
| `app.js`, `index.html`, `styles.css` | Main interface |
| `sticky.*` | Sticky note windows |
| `electron/` | Desktop shell: vault access, Git, tray, hotkeys |
| `test/org.test.js` | Tests |

## License

[MIT](LICENSE) © 2026 Latinu2020

## Changelog

See the [releases page](https://github.com/Latinu2020/OrgVault/releases) and [CHANGELOG.org](CHANGELOG.org).

---

## Română

**OrgVault** este o aplicație de notițe în stilul Obsidian, dar pe fișiere **Org Mode** (`.org`), cu randare modernă și sincronizare Git. Notițele rămân text simplu într-un folder al tău: orice modificare din interfață (bifarea unei sarcini, mutarea unui card Kanban, redenumirea) se scrie înapoi în fișier.

**Ce poate face:** editor cu randare live și meniu `/`, link-uri `[[…]]`, bară de formatare, tabele cu stiluri și sortare, imagini lipite, Kanban, calendar, agendă cu repetări, interogări Dataview, căutare cu filtre, panou Git cu rezolvare de conflicte, coș și backup, export HTML / PDF / Word, sticky notes pe ecran și captură rapidă.

**Instalare:** descarcă din [ultimul release](https://github.com/Latinu2020/OrgVault/releases/latest) fie `OrgVault-Setup-x.y.z.exe` (instalare per utilizator, **fără drepturi de administrator**), fie `OrgVault-Portable.exe` (fără instalare). Pornește aplicația și alege **Deschide folder vault**.

Licență: [MIT](LICENSE).

Executabilele nu sunt încă semnate digital: la prima pornire, Windows SmartScreen poate afișa un avertisment — alege **Mai multe informații → Rulează oricum**.
