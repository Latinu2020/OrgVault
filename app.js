/* OrgVault — aplicație de notițe Org Mode (RO / EN), randare org-modern. */
(function () {
  'use strict';
  var Org = window.OrgModern;
  var MdImport = window.MdImport;
  var FindReplace = window.FindReplace;
  var APP_VERSION = '3.16.1';
  var STORE_KEY = 'orgvault.v1';
  var LANG_KEY = 'orgvault.lang';

  /* ---------------- i18n: română / english ---------------- */
  var I18N = {
    ro: {
      search: 'Caută în notițe…  ( / )', newNote: 'Notă nouă', agenda: 'Agendă', graph: 'Graf',
      calendarTab: 'Calendar', clearSearch: 'Șterge căutarea', themeTitle: 'Temă',
      collapseFolders: 'Pliază folderele', expandFolders: 'Desfășoară folderele', sidePanel: 'Panou lateral',
      explorer: 'Vault', files: 'Fișiere', importOrg: 'Importă .org / .md', openFolder: 'Importă folder', noteTab: 'Notă', importOpen: 'Importă / Deschide',
      hint: 'Totul se salvează local, în browser. Fișierele `.org` și `.md` pot fi importate, descărcate sau exportate oricând.',
      rename: 'Redenumește', delete: 'Șterge', editor: 'Editor', split: 'Împărțit', render: 'Randare',
      structure: 'Structură', backlinks: 'Backlinkuri', outgoing: 'Linkuri din notă', tags: 'Etichete',
      close: 'Închide', saved: 'salvat',
      newPrompt: 'Numele notei (fără .org):', renamePrompt: 'Noul nume (fără .org):',
      deleteConfirm: 'Ștergi definitiv nota', agendaTitle: 'Agendă', graphTitle: 'Graf de linkuri',
      noAgenda: 'Nimic în agendă. Adaugă titluri * TODO … sau linii SCHEDULED: / DEADLINE:',
      noBacklinks: 'Nicio notiță nu face link aici.', noOutgoing: 'Niciun link spre altă notă.',
      noTags: 'Nicio etichetă încă.', noHeadings: 'Niciun titlu încă.',
      lines: 'linii', words: 'cuvinte', headings: 'titluri', tasks: 'sarcini',
      searchNo: 'Niciun rezultat pentru', untitled: 'Notă fără titlu', exists: 'Există deja o notă cu acest nume.',
      editorPh: '* TODO Scrie ceva…\n- [ ] o sarcină bifată modern\n[[link către altă notă]]',
      templateTask: 'Bifează această sarcină din randare',
      theme: 'Temă', gitHeading: 'GIT — SINCRONIZARE GITHUB / GITLAB', openVaultFolder: 'Deschide folder vault',
      refreshFolder: 'Reîmprospătează', commitMsgPh: 'Mesaj commit (opțional)', gitSyncBtn: 'Commit & Push',
      gitPull: 'Pull', gitInit: 'Inițializează git', gitHub: 'GitHub / GitLab ↗', gitDesktopHint: 'Git sync funcționează în aplicația .exe (Electron).',
      noFolder: 'Niciun folder deschis — notițele sunt doar în aplicație.', gitNotRepo: 'Nu este depozit git încă.',
      gitChangesWord: 'modificări', syncing: 'Se sincronizează…', ok: 'OK', cancel: 'Anulează',
      stickySaveFile: 'Salvează în fișier…', stickyNoFile: 'fără fișier asociat',
      stickySaved: 'salvat în', settingsTitle: 'Setări OrgVault', filesWord: 'fișiere .org',
      splitView: 'Vizualizare împărțită', downloadOrg: 'Descarcă .org', moreActions: 'Mai multe acțiuni',
      saveAs: 'Salvează ca…', livePreview: 'Live Preview (editare blocuri)', captureTitle: 'Captură rapidă',
      captureDest: 'Fișier destinație', capturePh: 'Scrie o idee, o sarcină…', dailyTitle: 'Calendar — notițe și sarcini',
      overdue: 'depășit', tplBlank: 'Notă goală', tplMeeting: 'Ședință',
      tplProject: 'Proiect', tplDaily: 'Jurnal zilnic', tplReading: 'Citire / carte',
      startupStickies: 'Pornește stickies la login (Windows)', saveAsCopied: 'copie salvată în',
      tableAddRow: '+ Rând', tableAddCol: '+ Coloană', tableDelRow: '− Rând', tableDelCol: '− Coloană', tableAlign: 'Aliniere',
      exportHtml: 'Export HTML', exportWord: 'Export Word (.docx)', exportPdf: 'Export PDF', editNote: 'Editează', viewRenderBtn: 'Randare',
      paletteTitle: 'Deschide nota — schimbare rapidă', palettePh: 'Scrie numele unei notițe sau al unui titlu…',
      aboutTitle: 'Despre OrgVault',
      replaceTitle: 'Caută și înlocuiește', replaceAll: 'Înlocuiește tot',
      replaceFind: 'Caută', replaceWith: 'Înlocuiește cu', replaceScope: 'În',
      replaceScopeNote: 'Nota curentă', replaceScopeVault: 'Tot vaultul',
      replaceCase: 'Majuscule', replaceWord: 'Cuvinte întregi', replaceRegex: 'Expresie regulată',
      replacePhFind: 'Text sau expresie…', replacePhWith: 'Înlocuire (poate fi goală)',
      replaceEmpty: 'Scrie ceva de căutat.', replaceNone: 'Nicio potrivire.',
      replaceInvalid: 'Expresie regulată invalidă: ', replaceConfirm: 'Confirmă înlocuirea',
      replaceHint: 'Enter = înlocuiește tot · Esc = închide',
      aboutBody: 'Notițe în fișiere Org Mode, pe care le păstrezi tu. Randare org-modern, linkuri între note, agendă, Kanban, calendar, sticky notes și export HTML, PDF sau Word.\n\nLicența Apache 2.0 · © 2026 Florin Rotaru · github.com/Latinu2020/OrgVault'
    },
    en: {
      search: 'Search notes…  ( / )', newNote: 'New note', agenda: 'Agenda', graph: 'Graph',
      calendarTab: 'Calendar', clearSearch: 'Clear search', themeTitle: 'Theme',
      collapseFolders: 'Collapse folders', expandFolders: 'Expand folders', sidePanel: 'Side panel',
      explorer: 'Vault', files: 'Files', importOrg: 'Import .org / .md', openFolder: 'Import folder', noteTab: 'Note', importOpen: 'Import / Open',
      hint: 'Everything is saved locally in your browser. `.org` and `.md` files can be imported, downloaded or exported at any time.',
      rename: 'Rename', delete: 'Delete', editor: 'Editor', split: 'Split', render: 'Render',
      structure: 'Outline', backlinks: 'Backlinks', outgoing: 'Links from this note', tags: 'Tags',
      close: 'Close', saved: 'saved',
      newPrompt: 'Note name (without .org):', renamePrompt: 'New name (without .org):',
      deleteConfirm: 'Permanently delete note', agendaTitle: 'Agenda', graphTitle: 'Link graph',
      noAgenda: 'Nothing in the agenda. Add * TODO headlines or SCHEDULED: / DEADLINE: lines.',
      noBacklinks: 'No note links here yet.', noOutgoing: 'No links to other notes.',
      noTags: 'No tags yet.', noHeadings: 'No headlines yet.',
      lines: 'lines', words: 'words', headings: 'headings', tasks: 'tasks',
      searchNo: 'No results for', untitled: 'Untitled note', exists: 'A note with this name already exists.',
      editorPh: '* TODO Write something…\n- [ ] a modern checkbox task\n[[link to another note]]',
      templateTask: 'Tick this task from the rendered view',
      theme: 'Theme', gitHeading: 'GIT — GITHUB / GITLAB SYNC', openVaultFolder: 'Open vault folder',
      refreshFolder: 'Refresh', commitMsgPh: 'Commit message (optional)', gitSyncBtn: 'Commit & Push',
      gitPull: 'Pull', gitInit: 'Initialize git', gitHub: 'GitHub / GitLab ↗', gitDesktopHint: 'Git sync works in the .exe app (Electron).',
      noFolder: 'No folder open — notes live only inside the app.', gitNotRepo: 'Not a git repository yet.',
      gitChangesWord: 'changes', syncing: 'Syncing…', ok: 'OK', cancel: 'Cancel',
      stickySaveFile: 'Save to file…', stickyNoFile: 'no linked file',
      stickySaved: 'saved to', settingsTitle: 'OrgVault settings', filesWord: '.org files',
      splitView: 'Split view', downloadOrg: 'Download .org', moreActions: 'More actions',
      saveAs: 'Save as…', livePreview: 'Live Preview (block editing)', captureTitle: 'Quick capture',
      captureDest: 'Destination file', capturePh: 'Write an idea, a task…', dailyTitle: 'Calendar — notes and tasks',
      overdue: 'overdue', tplBlank: 'Blank note', tplMeeting: 'Meeting',
      tplProject: 'Project', tplDaily: 'Daily note', tplReading: 'Reading / book',
      startupStickies: 'Start stickies at login (Windows)', saveAsCopied: 'copy saved to',
      tableAddRow: '+ Row', tableAddCol: '+ Column', tableDelRow: '− Row', tableDelCol: '− Column', tableAlign: 'Align',
      exportHtml: 'Export HTML', exportWord: 'Export Word (.docx)', exportPdf: 'Export PDF', editNote: 'Edit', viewRenderBtn: 'Render',
      paletteTitle: 'Open note — quick switcher', palettePh: 'Type a note name or a headline…',
      aboutTitle: 'About OrgVault',
      replaceTitle: 'Find and replace', replaceAll: 'Replace all',
      replaceFind: 'Find', replaceWith: 'Replace with', replaceScope: 'In',
      replaceScopeNote: 'Current note', replaceScopeVault: 'Whole vault',
      replaceCase: 'Match case', replaceWord: 'Whole word', replaceRegex: 'Regular expression',
      replacePhFind: 'Text or pattern…', replacePhWith: 'Replacement (can be empty)',
      replaceEmpty: 'Type something to find.', replaceNone: 'No matches.',
      replaceInvalid: 'Invalid regular expression: ', replaceConfirm: 'Confirm replace',
      replaceHint: 'Enter = replace all · Esc = close',
      aboutBody: 'Notes in Org Mode files that you keep. org-modern rendering, links between notes, agenda, Kanban, calendar, sticky notes and export to HTML, PDF or Word.\n\nApache License 2.0 · © 2026 Florin Rotaru · github.com/Latinu2020/OrgVault'
    }
  };
  var lang = localStorage.getItem(LANG_KEY);
  if (lang !== 'ro' && lang !== 'en') lang = 'ro';
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.ro[k] || k; }

  /* Pictograme SVG pentru paletă, meniuri și comenzi (în loc de caractere Unicode / emoji) */
  var GLYPH_SVG = {
    '📅': '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    '⚡': '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>', '▦': '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M10 4v16"/>',
    '☰': '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', '▥': '<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="16.5" y="4" width="4" height="6" rx="1.2"/>',
    '◎': '<circle cx="6" cy="7" r="2.3"/><circle cx="18" cy="6" r="2.3"/><circle cx="12" cy="18" r="2.3"/><path d="M8 8l8-1.5M7 9l4 7M17 8l-4 8"/>',
    '🔍': '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', '🕘': '<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5"/><path d="M4 4v4.5h4.5M12 8v4l3 2"/>',
    '◐': '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M12 4.5v15"/>',
    '◉': '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>', '🗒': '<path d="M5 4h14v10l-5 6H5z"/><path d="M14 20v-6h5"/>',
    '◑': '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>', '⚙': '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
    '☑': '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="m8.5 12.2 2.5 2.5 4.5-5"/>', '✓': '<path d="m5 12.5 4.5 4.5L19 7.5"/>', '☐': '<rect x="4.5" y="4.5" width="15" height="15" rx="3.5"/>',
    '◷': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    '▶': '<path d="M8 5.5v13l11-6.5z"/>', '■': '<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
    '⇄': '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    '⇤': '<path d="M20 12H8M12 7l-5 5 5 5M4 5v14"/>', '⇥': '<path d="M4 12h12M12 7l5 5-5 5M20 5v14"/>', '⇧': '<path d="M12 20V6M6 11l6-6 6 6"/>',
    '⌨': '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7 14h10"/>',
    '“': '<path d="M5 18v-5.5A5.5 5.5 0 0 1 10.5 7M13.5 18v-5.5A5.5 5.5 0 0 1 19 7"/>', '•': '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    '</>': '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>', '?': '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.5a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.8M12 16.8h.01"/>',
    '—': '<path d="M4 12h16"/>', '›': '<path d="m9 6 6 6-6 6"/>'
  };
  GLYPH_SVG['1.'] = '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.4-1v5M3.6 14.2c.5-1.1 2.6-.9 2.6.4 0 1-2.2 1.8-2.6 2.9h2.8"/>';
  // Iconițe Lucide (ISC, vezi THIRD-PARTY-NOTICES.txt) pentru meniuri și paletă.
  Object.assign(GLYPH_SVG, {
    '⏰': '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
    '‹': '<path d="m15 18-6-6 6-6" />',
    '↗': '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
    '⧉': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
    '＋': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M9 15h6" /><path d="M12 18v-6" />',
    '⎘': '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" /><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" /><path d="m9 15 6-6" />',
    '⇩': '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
    '✎': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />',
    '🗑': '<path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',
    '▸': '<path d="M12 10v6" /><path d="M9 13h6" /><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />',
    '▤': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />',
    '×': '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
    '⊟': '<path d="M16 5H3" /><path d="M11 12H3" /><path d="M16 19H3" /><path d="m15.5 9.5 5 5" /><path d="m20.5 9.5-5 5" />'
  });
  function icoSpan(cls, g) {
    var s = el('span', cls, ''), p = GLYPH_SVG[g] || (/^<(path|rect|circle)/.test(g) ? g : '');
    if (p) s.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    else s.textContent = g || '';
    return s;
  }


  /* ---------------- notițe de pornire (bilingv) ---------------- */
  var SEED = {
    'Bine ai venit.org': [
      '#+TITLE: Bine ai venit în OrgVault',
      '#+AUTHOR: OrgVault',
      '#+DATE: <2026-12-13>',
      '',
      '* Bun venit în OrgVault',
      'Aceasta este o aplicație de notițe *similară cu Obsidian*, dar nu',
      'folosește Markdown: fiecare notă este un fișier =Org Mode= (.org), randat',
      'în stil ~org-modern~ — titluri fără stele, TODO-uri colorate, sarcini',
      'bifabile direct din randare și tabele curate.',
      '',
      'Versiunea în engleză: [[Welcome.org][Welcome (English)]].',
      '',
      '* TODO Încearcă interfața',
      '- [ ] Apasă pe o casetă de mai jos — bifează sarcina chiar din randare',
      '- [X] Citește [[Proiecte.org]] și [[Agenda.org]]',
      '- [ ] Apasă pe un titlu din randare pentru a-l plia / deplia',
      '- [ ] Folosește căutarea (tasta ~/~), Agenda și Graful de linkuri',
      '',
      '* Ce este diferit față de Markdown?',
      '- Titlurile încep cu ~*~, ~**~, ~***~ — stelele sunt ascunse de randarea org-modern',
      '- Sarcinile sunt titluri cu cuvinte-cheie: *TODO*, *DOING*, *NEXT*, *DONE*',
      '- Metadatele stau în drawere ~:PROPERTIES:~, iar planificarea în ~SCHEDULED:~ / ~DEADLINE:~',
      '- Accentul este *bold*, italic este /italic/, iar codul inline este ~code~',
      '',
      '* DONE Exemplu de cod',
      '#+BEGIN_SRC python',
      'def salut(nume):',
      '    return f"Salut, {nume}!"',
      '',
      'print(salut("OrgVault"))',
      '#+END_SRC',
      '',
      '* Proiecte rapide',
      '| Proiect | Stare |',
      '|---------+-------|',
      '| OrgVault | gata |',
      '| Noile notițe | în lucru |',
      ''
    ].join('\n'),
    'Welcome.org': [
      '#+TITLE: Welcome to OrgVault',
      '#+AUTHOR: OrgVault',
      '#+DATE: <2026-12-13>',
      '',
      '* Welcome to OrgVault',
      'This is a note-taking app *similar to Obsidian*, but it does not use',
      'Markdown: every note is an =Org Mode= file (.org), rendered in',
      '~org-modern~ style — star-free headlines, colourful TODOs, tasks you',
      'can tick right from the rendered view, and clean tables.',
      '',
      'Versiunea în română: [[Bine ai venit.org][Bine ai venit]].',
      '',
      '* TODO Try the interface',
      '- [ ] Click a checkbox below — tick the task right from the render',
      '- [X] Read [[Proiecte.org]] and [[Agenda.org]]',
      '- [ ] Click a headline in the render to fold / unfold it',
      '- [ ] Use search (key ~/~), the Agenda and the Link graph',
      '',
      '* What is different from Markdown?',
      '- Headlines start with ~*~, ~**~, ~***~ — org-modern rendering hides the stars',
      '- Tasks are headlines with keywords: *TODO*, *DOING*, *NEXT*, *DONE*',
      '- Metadata lives in ~:PROPERTIES:~ drawers; planning uses ~SCHEDULED:~ / ~DEADLINE:~',
      '- Bold is *bold*, italic is /italic/, inline code is ~code~',
      '',
      '* DONE Code example',
      '#+BEGIN_SRC python',
      'def greeting(name):',
      '    return f"Hello, {name}!"',
      '',
      'print(greeting("OrgVault"))',
      '#+END_SRC',
      '',
      '* Quick projects',
      '| Project | Status |',
      '|---------+--------|',
      '| OrgVault | done |',
      '| New notes | in progress |',
      ''
    ].join('\n'),
    'Proiecte.org': [
      '#+TITLE: Proiecte / Projects',
      '',
      '* TODO [#A] Lansează OrgVault :release:carte:',
      'SCHEDULED: <2026-12-20>',
      ':PROPERTIES:',
      ':Owner: Eu',
      ':Deadline: 2026-12-20',
      ':Tags: release, carte',
      ':END:',
      '',
      'Notele sunt fișiere .org locale; randarea este org-modern.',
      '',
      '- [ ] Pagina de prezentare',
      '- [ ] Capturi de ecran',
      '- [X] Numele nou: OrgVault',
      '',
      '* DOING Scrie documentația :docs:',
      'DEADLINE: <2026-12-27>',
      '',
      '#+BEGIN_QUOTE',
      'Org Mode este un mod de editare a textului pentru capturarea de notițe,',
      'listele de sarcini, planificarea proiectelor și autorarea de documente.',
      '#+END_QUOTE',
      '',
      '* NEXT Export în alte formate :idee:',
      '- [ ] HTML',
      '- [ ] PDF',
      '',
      '* DONE Alege formatul fișierelor :decizie:',
      'Fișierele sunt =.org=, nu Markdown.',
      ''
    ].join('\n'),
    'Agenda.org': [
      '#+TITLE: Agenda',
      '',
      '* TODO [#A] Termină prototipul OrgVault',
      'SCHEDULED: <2026-12-14> DEADLINE: <2026-12-15>',
      '',
      '- [ ] Testează randarea org-modern',
      '- [X] Adaugă bifarea din randare',
      '',
      '* NEXT Cumpără un caiet nou :personal:',
      'SCHEDULED: <2026-12-18>',
      '',
      '* WAITING Răspuns de la editură :asteptare:',
      '',
      '* DONE Configurează vaultul local',
      'CLOSED: <2026-12-13>',
      ':LOGBOOK:',
      '- S-a creat la 2026-12-13',
      ':END:',
      ''
    ].join('\n'),
    'Retete.org': [
      '#+TITLE: Rețete / Recipes',
      '',
      '* Clătite :gatit:mic-dejun:',
      ':PROPERTIES:',
      ':Timp: 20 min',
      ':Portii: 4',
      ':END:',
      '',
      '| Ingredient | Cantitate |',
      '|------------+-----------|',
      '| Făină | 250 g |',
      '| Lapte | 500 ml |',
      '| Ouă | 2 |',
      '',
      '- Amestecă ~făina~ cu sarea, adaugă *treptat* laptele.',
      '- Prăjește câte ~2 minute~ pe fiecare parte.',
      ''
    ].join('\n')
  };

  /* ---------------- stare ---------------- */
  var files = {}, active = null, modalKind = null, previewTimer = null;
  var tabs = [], currentView = 'preview'; // implicit: nota se deschide randată automat, ca în Obsidian
  var panels = { left: true, right: true }; // interfață curată la pornire: panouri închise, ca în Obsidian
  var stickies = [];
  var canvases = {}, activeCanvas = null;
  var vaultMode = 'memory', vaultRoot = null, vaultHandle = null, noteWriteTimers = {}; // memory | electron | browser
  var lastDiskContent = null; // ultimul conținut cunoscut pe disc (pentru watcher)
  var currentTheme = 'obsidian';
  try { var __th0 = localStorage.getItem('orgvault.theme'); if (__th0) currentTheme = __th0; } catch (e) { /* noop */ }
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      files = parsed.files || {}; active = parsed.active || null;
      canvases = parsed.canvases || {}; activeCanvas = parsed.activeCanvas || null;
      if (Array.isArray(parsed.tabs)) tabs = parsed.tabs;
      if (Array.isArray(parsed.stickies)) stickies = parsed.stickies.filter(function (s) { return s && s.id; });
      if (parsed.panels && typeof parsed.panels === 'object') panels = { left: !!parsed.panels.left, right: !!parsed.panels.right };
      if (parsed.view && ['preview', 'split', 'editor'].indexOf(parsed.view) > -1) currentView = parsed.view;
    }
  } catch (e) { files = {}; }
  if (!files || !Object.keys(files).length) files = JSON.parse(JSON.stringify(SEED));
  if (!active || files[active] == null) active = Object.keys(files)[0];
  if (activeCanvas && canvases[activeCanvas] == null) activeCanvas = null;
  tabs = tabs.filter(isDoc);
  if (tabs.indexOf(active) === -1) tabs.push(active);

  /* ---------------- elemente ---------------- */
  function $(id) { return document.getElementById(id); }
  var editor = $('editor'), preview = $('preview'), fileList = $('fileList'),
      activeFileName = $('activeFileName'), saveStatus = $('saveStatus'), statsEl = $('stats'),
      outlineEl = $('outline'), backlinksEl = $('backlinks'), outgoingEl = $('outgoing'),
      tagCloudEl = $('tagCloud'), searchEl = $('search'), searchResultsEl = $('searchResults'),
      overlay = $('modalOverlay'), modalTitle = $('modalTitle'), modalBody = $('modalBody');

  function isCanvasPath(n) { return /\.canvas$/i.test(n); }
  function isDoc(n) { return files[n] != null || canvases[n] != null; }
  function currentDoc() { return activeCanvas || active; }
  // La tastare: cel mult o salvare pe secundă, ca tot vaultul să nu se rescrie la fiecare literă.
  var saveTimer = 0;
  function saveSoon() { if (!saveTimer) saveTimer = setTimeout(saveStore, 1000); }
  window.addEventListener('pagehide', function () { if (saveTimer) saveStore(); });
  function saveStore() {
    clearTimeout(saveTimer); saveTimer = 0;
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ folders: Object.keys(folders), files: files, canvases: canvases, active: active, activeCanvas: activeCanvas, tabs: tabs, view: currentView, stickies: stickies, panels: panels })); } catch (e) {
      // aceasta e singura copie a sticky notes, iar fără folder și a notelor
      if (vaultMode === 'memory' || stickies.length) { saveStatus.textContent = lang === 'ro' ? 'Nesalvat: spațiul din browser e plin' : 'Not saved: browser storage is full'; return; }
    }
    var now = new Date();
    saveStatus.textContent = t('saved') + ' ' + now.toLocaleTimeString(lang === 'ro' ? 'ro-RO' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function baseName(name) { return String(name || '').replace(/\.org$/i, ''); }
  function displayName(name) { return baseName(String(name || '').split('/').pop()).replace(/\.canvas$/i, ''); }
  function folderOf(name) { return String(name).split('/').slice(0, -1).join(' / '); }
  function normalizeName(raw) {
    // Păstrează subfolderele: "Proiecte/Plan" -> "Proiecte/Plan.org"
    var parts = String(raw || '').trim().replace(/\\/g, '/').split('/')
      .map(function (seg) { return seg.trim().replace(/\.org$/i, '').replace(/[:*?"<>|]/g, '-').trim(); })
      .filter(function (seg) { return seg && seg !== '.' && seg !== '..'; });
    return parts.length ? parts.join('/') + '.org' : null;
  }
  // Documentul care ocupă deja numele: pe Windows „plan.org” și „Plan.org” sunt același fișier.
  function takenName(name) {
    if (isDoc(name)) return name;
    var low = name.toLowerCase();
    return Object.keys(files).concat(Object.keys(canvases)).filter(function (n) { return n.toLowerCase() === low; })[0] || null;
  }
  // Index al numelor, refăcut o dată pe rundă de lucru: altfel fiecare link parcurge tot vaultul.
  var noteIndex = null, foldedNames = new Map();
  function buildNoteIndex() {
    var index = { full: new Map(), short: new Map(), names: Object.keys(files) };
    index.names.forEach(function (name, at) {
      var f = foldedNames.get(name);
      if (!f) foldedNames.set(name, f = [fold(name), fold(displayName(name))]);
      var full = f[0], short = f[1];
      if (!index.full.has(full)) index.full.set(full, at);
      if (!index.short.has(short)) index.short.set(short, at);
    });
    setTimeout(function () { noteIndex = null; }, 0);
    return index;
  }
  function findNote(t1) {
    var cands = [t1, t1 + '.org', baseName(t1) + '.org', t1.split('/').pop(), t1.split('/').pop() + '.org'];
    for (var i = 0; i < cands.length; i++) if (files[cands[i]] != null) return cands[i];
    if (!noteIndex) noteIndex = buildNoteIndex();
    var best = Infinity;
    cands.forEach(function (c) {
      var x = noteIndex.full.get(fold(c)), y = noteIndex.short.get(fold(displayName(c)));
      if (x < best) best = x;
      if (y < best) best = y;
    });
    var name = noteIndex.names[best];
    return name != null && files[name] != null ? name : null;
  }
  function resolveLink(target) {
    if (!target) return null;
    var whole = findNote(String(target).trim());
    if (whole) return whole;
    var link = Org.parseLink(target);
    if (link.id) {
      var re = new RegExp('^\\s*:ID:\\s+' + escRe(link.id) + '\\s*$', 'mi');
      return Object.keys(files).filter(function (n) { return re.test(files[n]); })[0] || null;
    }
    return link.file ? findNote(link.file) : null;
  }
  function linkTargets(text) {
    var out = [], re = /\[\[([^\]]+)\]\[[^\]]+\]\]|\[\[([^\]]+)\]\]/g, m;
    while ((m = re.exec(String(text || ''))) !== null) out.push(m[1] || m[2]);
    // imaginile și atașamentele nu sunt legături între notițe
    return out.filter(function (x) { return !OrgImport.isAsset(x.replace(/^file:/i, '')); });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* încearcă metoda veche */ }
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e2) { return false; }
  }

  /* ---------------- notificări toast ---------------- */
  function showToast(message, kind, opts) {
    var host = $('toasts');
    if (!host || !message) return;
    kind = kind || 'ok';
    opts = opts || {};
    var t = el('div', 'toast' + (kind !== 'ok' ? ' ' + kind : '') + (opts.actionLabel ? ' has-action' : ''));
    t.appendChild(el('span', 'toast-msg', String(message)));
    if (opts.actionLabel && typeof opts.onAction === 'function') {
      var act = el('button', 'toast-action', opts.actionLabel);
      act.type = 'button';
      act.addEventListener('click', function (ev) {
        ev.stopPropagation();
        dismiss();
        setTimeout(function () { try { opts.onAction(); } catch (e) { /* noop */ } }, 0);
      });
      t.appendChild(act);
    }
    (opts.more || []).forEach(function (extra) {
      var b = el('button', 'toast-action', extra.label);
      b.type = 'button';
      b.addEventListener('click', function (ev) { ev.stopPropagation(); dismiss(); extra.fn(); });
      t.appendChild(b);
    });
    if (opts.more) t.classList.add('has-action', 'sticky-toast');
    t.setAttribute('role', kind === 'err' ? 'alert' : 'status');
    t.title = lang === 'ro' ? 'Click pentru închidere' : 'Click to dismiss';
    while (host.children.length >= 4) host.removeChild(host.firstChild);
    host.appendChild(t);
    var timer = setTimeout(dismiss, opts.duration || 3400);
    function dismiss() {
      clearTimeout(timer);
      t.classList.add('out');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 220);
    }
    t.addEventListener('click', dismiss);
  }

  /* ---------------- istoric local (versiuni per notă) ---------------- */
  var HISTORY_KEY = 'orgvault.history.v1';
  var historyMap = null;
  var histBurst = null, histTimer = null, histLastAuto = {};

  function loadHistory() {
    if (historyMap) return historyMap;
    try { historyMap = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}') || {}; }
    catch (e) { historyMap = {}; }
    return historyMap;
  }
  function saveHistory() {
    if (!historyMap) return;
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(historyMap)); }
    catch (e) {
      var all = [];
      Object.keys(historyMap).forEach(function (n) {
        (historyMap[n] || []).forEach(function (h) { all.push({ n: n, t: h.t }); });
      });
      all.sort(function (a, b) { return a.t - b.t; });
      all.slice(0, Math.ceil(all.length / 2)).forEach(function (x) {
        var arr = historyMap[x.n] || [];
        var i = arr.findIndex(function (h) { return h.t === x.t; });
        if (i > -1) arr.splice(i, 1);
        if (!arr.length) delete historyMap[x.n];
      });
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(historyMap)); } catch (e2) { /* spațiu plin */ }
    }
  }
  function historyFor(name) { return (loadHistory()[name] || []).slice(); }
  function pushHistory(name, body, reason) {
    if (!name || body == null) return false;
    body = String(body);
    if (!body || body.length > 400000) return false;
    if (/^data:/.test(body.slice(0, 5))) return false;
    var map = loadHistory();
    var list = map[name] || (map[name] = []);
    if (list.length && list[0].body === body) return false;
    list.unshift({ t: Date.now(), body: body, reason: reason || 'auto' });
    if (list.length > 25) list.length = 25;
    saveHistory();
    return true;
  }
  function renameHistory(from, to) {
    var map = loadHistory();
    if (!map[from]) return;
    map[to] = (map[to] || []).concat(map[from]).sort(function (a, b) { return b.t - a.t; }).slice(0, 25);
    delete map[from];
    saveHistory();
  }
  function historyReasonLabel(r) {
    var ro = lang === 'ro';
    var m = {
      auto: ro ? 'automat' : 'auto',
      manual: ro ? 'manual' : 'manual',
      'before-replace': ro ? 'înainte de înlocuire' : 'before replace',
      'before-delete': ro ? 'înainte de ștergere' : 'before delete',
      'before-restore': ro ? 'înainte de restaurare' : 'before restore',
      'before-rename': ro ? 'înainte de redenumire' : 'before rename'
    };
    return m[r] || String(r || '');
  }

  /* ---------------- capcană de focus pentru dialoguri ---------------- */
  function trapFocus(container, ev) {
    if (!container) return;
    var nodes = Array.prototype.slice.call(container.querySelectorAll(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    )).filter(function (n) { return n.offsetParent !== null || n.getClientRects().length; });
    if (!nodes.length) { ev.preventDefault(); return; }
    var first = nodes[0], last = nodes[nodes.length - 1], cur = document.activeElement;
    if (!container.contains(cur)) { ev.preventDefault(); (ev.shiftKey ? last : first).focus(); return; }
    if (ev.shiftKey && cur === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && cur === last) { ev.preventDefault(); first.focus(); }
  }

  /* ---------------- dialoguri proprii (prompt/confirm) ----------------
     window.prompt() nu este implementat în Electron — de aceea „New note”
     părea mort în .exe. Folosim un dialog HTML, identic în browser și .exe. */
  var promptResolveFn = null, promptMode = 'input', promptReturnFocus = null;
  function showDialog(opts) {
    return new Promise(function (resolve) {
      if ($('promptOverlay').hidden) promptReturnFocus = document.activeElement;
      promptResolveFn = resolve;
      promptMode = opts.input ? 'input' : 'confirm';
      $('promptTitle').textContent = opts.title || 'OrgVault';
      var msg = $('promptMessage');
      msg.hidden = !opts.message;
      msg.textContent = opts.message || '';
      $('promptInputWrap').hidden = !opts.input;
      $('promptLabel').textContent = opts.label || '';
      var inp = $('promptInput');
      inp.type = opts.type || 'text';
      if (opts.list) inp.setAttribute('list', opts.list); else inp.removeAttribute('list');
      inp.value = opts.value || '';
      $('promptOk').textContent = opts.okText || t('ok');
      $('promptCancel').textContent = t('cancel');
      $('promptOverlay').hidden = false;
      setTimeout(function () {
        if (opts.input) { inp.focus(); if (inp.type === 'text') inp.select(); }
        else $('promptOk').focus();
      }, 30);
    });
  }
  function closePromptDialog(value) {
    $('promptOverlay').hidden = true;
    var r = promptResolveFn; promptResolveFn = null;
    var rf = promptReturnFocus; promptReturnFocus = null;
    if (rf && rf.focus && document.contains(rf) && rf !== document.body) { try { rf.focus(); } catch (e) { /* noop */ } }
    if (r) r(value);
  }
  function promptText(title, label, value) {
    return showDialog({ title: title, label: label, value: value || '', input: true });
  }
  function confirmText(title, message, okText) {
    return showDialog({ title: title, message: message, okText: okText, input: false });
  }
  $('promptOk').addEventListener('click', function () {
    closePromptDialog(promptMode === 'input' ? $('promptInput').value : true);
  });
  $('promptCancel').addEventListener('click', function () { closePromptDialog(false); });
  $('promptOverlay').addEventListener('click', function (ev) {
    if (ev.target === $('promptOverlay')) closePromptDialog(false);
  });
  $('promptInput').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); $('promptOk').click(); }
    if (ev.key === 'Escape') { ev.preventDefault(); closePromptDialog(false); }
  });

  /* ---------------- fișiere ---------------- */
  var openFolders = {}; // calea folderului -> deschis/închis, păstrat între reînnoiri
  function refreshFoldAllBtn() {
    var fb = $('foldAllBtn'); if (!fb) return;
    var nodes = Array.prototype.slice.call(fileList.querySelectorAll('details.folder-node'));
    if (!nodes.length) { fb.hidden = true; return; }
    fb.hidden = false;
    var anyClosed = nodes.some(function (d) { return !d.open; });
    var label = anyClosed ? t('expandFolders') : t('collapseFolders');
    fb.title = label; fb.setAttribute('aria-label', label);
    fb.classList.toggle('is-collapsed', !anyClosed);
  }
  var folders = {}; // foldere cunoscute ('a/b/'), inclusiv cele goale
  try { ((JSON.parse(localStorage.getItem('orgvault.v1')) || {}).folders || []).forEach(function (f) { folders[f] = true; }); } catch (e) { /* noop */ }
  function allFolders() {
    var set = {};
    Object.keys(folders).concat(Object.keys(files).filter(function (n) { return n.indexOf('/') > -1; })).forEach(function (p) {
      var parts = p.split('/'); parts.pop();
      for (var i = 1; i <= parts.length; i++) set[parts.slice(0, i).join('/')] = true;
    });
    return Object.keys(set);
  }
  function updateVaultStats() {
    var node = $('vaultStats'); if (!node) return;
    var ro = lang === 'ro', n = Object.keys(files).filter(function (f) { return !/^data:/.test(String(files[f]).slice(0, 5)); }).length, d = allFolders().length;
    node.textContent = n + (ro ? (n === 1 ? ' notiță' : ' notițe') : (n === 1 ? ' note' : ' notes')) + ' · ' + d + (ro ? (d === 1 ? ' folder' : ' foldere') : (d === 1 ? ' folder' : ' folders'));
  }
  async function createFolder(path) {
    folders[path] = true;
    var parts = path.split('/');
    for (var i = 1; i < parts.length; i++) openFolders[parts.slice(0, i).join('/') + '/'] = true;
    try {
      if (vaultMode === 'electron' && bridge()) await bridge().makeFolder(path);
      else if (vaultMode === 'browser' && vaultHandle) {
        var dir = vaultHandle, segs = path.split('/').filter(Boolean);
        for (var s = 0; s < segs.length; s++) dir = await dir.getDirectoryHandle(segs[s], { create: true });
      }
    } catch (e) { showToast(String(e && e.message || e), 'err'); }
    saveStore(); renderFileList(searchEl.value || '');
  }
  // Scoate folderele rămase goale (notițele au fost mutate sau șterse înainte).
  async function removeFolder(path) {
    var gone = allFolders().map(function (d) { return d + '/'; }).filter(function (d) { return d.indexOf(path) === 0 && !filesIn(d).length; });
    gone.sort(function (a, b) { return b.length - a.length; });
    gone.concat(path).forEach(function (d) { delete folders[d]; });
    try {
      if (vaultMode === 'electron' && bridge()) await bridge().removeEmptyFolder(path);
      else if (vaultMode === 'browser' && vaultHandle) {
        for (var i = 0; i < gone.length; i++) {
          var segs = gone[i].split('/').filter(Boolean), dir = vaultHandle;
          for (var s = 0; s < segs.length - 1; s++) dir = await dir.getDirectoryHandle(segs[s]);
          await dir.removeEntry(segs[segs.length - 1]);
        }
      }
    } catch (e) { /* folderul mai conține alte fișiere: rămâne pe disc */ }
    saveStore(); renderFileList(searchEl.value || '');
  }
  function updateExplorerMeta(count) {
    updateVaultStats();
    var ce = $('explorerCount');
    if (ce) { ce.textContent = String(count); ce.hidden = false; }
    refreshFoldAllBtn();
  }
  function renderFileList(filter) {
    fileList.innerHTML = '';
    var q = fold(filter || '');
    var names = Object.keys(files).filter(function (n) { return !/^data:/.test(String(files[n]).slice(0, 5)); }).concat(Object.keys(canvases)).sort(function (a, b) { return a.localeCompare(b, lang === 'ro' ? 'ro' : 'en'); });
    function fileButton(name, depth) {
      var row = el('div', 'file-row');
      var b = el('button', 'file-item' + (name === currentDoc() ? ' active' : ''));
      b.type = 'button';
      if (depth) b.style.paddingLeft = (9 + depth * 13) + 'px';
      b.appendChild(el('span', 'file-name', displayName(name)));
      if (canvases[name] != null) { b.classList.add('is-canvas'); b.appendChild(el('span', 'file-badge', 'canvas')); }
      b.title = name; b.draggable = true;
      b.addEventListener('click', function () { openFile(name); });
      row.appendChild(b);
      var acts = el('span', 'file-hover-actions', '');
      var rn = el('button', 'file-act', '');
      rn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z"/><path d="m14.5 6.5 3 3"/></svg>';
      rn.type = 'button'; rn.title = t('rename'); rn.setAttribute('aria-label', t('rename') + ': ' + displayName(name));
      rn.addEventListener('click', function (ev) { ev.stopPropagation(); askRename(name); });
      var dl = el('button', 'file-act danger', '');
      dl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
      dl.type = 'button'; dl.title = t('delete'); dl.setAttribute('aria-label', t('delete') + ': ' + displayName(name));
      dl.addEventListener('click', function (ev) { ev.stopPropagation(); deleteNote(name); });
      acts.appendChild(rn); acts.appendChild(dl);
      row.appendChild(acts);
      return row;
    }
    if (q) { // căutare: listă plată cu rezultate
      var matched = names.filter(function (name) { return fold(name).indexOf(q) > -1; });
      matched.forEach(function (name) { fileList.appendChild(fileButton(name, 0)); });
      updateExplorerMeta(matched.length);
      return;
    }
    // Arbore de foldere, ca exploratorul din VS Code / Obsidian
    var tree = { folders: {}, files: [] };
    // și folderele goale apar în arbore
    Object.keys(folders).sort().forEach(function (dir) {
      var node = tree;
      dir.split('/').filter(Boolean).forEach(function (part) { node = node.folders[part] || (node.folders[part] = { folders: {}, files: [] }); });
    });
    names.forEach(function (name) {
      var parts = name.split('/');
      var node = tree;
      for (var i = 0; i < parts.length - 1; i++) {
        if (!node.folders[parts[i]]) node.folders[parts[i]] = { folders: {}, files: [] };
        node = node.folders[parts[i]];
      }
      node.files.push(name);
    });
    function countFiles(n) { return n.files.length + Object.keys(n.folders).reduce(function (s, k) { return s + countFiles(n.folders[k]); }, 0); }
    function renderNode(node, depth, container, path) {
      Object.keys(node.folders).sort().forEach(function (fname) {
        var fpath = path + fname + '/';
        var det = el('details', 'folder-node'); det.open = fpath in openFolders ? openFolders[fpath] : depth < 1;
        det.addEventListener('toggle', function () { openFolders[fpath] = det.open; refreshFoldAllBtn(); });
        var sum = el('summary', '', ''); sum.setAttribute('data-path', fpath);
        sum.style.paddingLeft = (6 + depth * 13) + 'px';
        sum.appendChild(el('span', 'folder-name', fname));
        sum.appendChild(el('span', 'folder-count', String(countFiles(node.folders[fname]))));
        det.appendChild(sum);
        var kids = el('div', 'folder-children', '');
        renderNode(node.folders[fname], depth + 1, kids, fpath);
        det.appendChild(kids);
        container.appendChild(det);
      });
      node.files.forEach(function (name) { container.appendChild(fileButton(name, depth)); });
    }
    renderNode(tree, 0, fileList, '');
    updateExplorerMeta(names.length);
  }

  function lineOffset(text, lineNo) {
    var lines = String(text).split('\n'), off = 0;
    for (var i = 0; i < Math.min(lineNo, lines.length); i++) off += lines[i].length + 1;
    return off;
  }
  function focusLine(lineNo) {
    var text = editor.value.split('\n'), line = text[lineNo] || '';
    var start = lineOffset(editor.value, lineNo);
    editor.focus();
    try { editor.setSelectionRange(start, start + line.length); } catch (e) { /* noop */ }
    editor.scrollTop = Math.max(0, lineNo * 22 - 80);
    updateCursorPos();
  }

  function updateCursorPos() {
    var ind = $('cursorPos'); if (!ind) return;
    var s = editor.selectionStart || 0, e = editor.selectionEnd || 0;
    var lines = editor.value.slice(0, s).split('\n');
    var txt = 'Ln ' + lines.length + ', Col ' + (lines[lines.length - 1].length + 1);
    if (e > s) txt += ' · ' + (e - s) + (lang === 'ro' ? ' selectate' : ' selected');
    ind.textContent = txt;
  }

  function openFile(name, lineNo) {
    if (canvases[name] != null) { openCanvas(name); return; }
    if (files[name] == null) return;
    closeCanvasView();
    active = name;
    if (tabs.indexOf(name) === -1) tabs.push(name);
    lastDiskContent = files[name];
    editor.value = files[name];
    activeFileName.textContent = displayName(name); activeFileName.title = name;
    var cf = $('crumbFolder');
    if (cf) {
      var slash = name.lastIndexOf('/');
      cf.textContent = slash > -1 ? folderOf(name) : 'vault';
    }
    document.title = 'OrgVault — ' + displayName(name);
    renderFileList(searchEl.value || '');
    renderTabs();
    updatePreview(); // randare automată, ca în Obsidian
    if (!navGuard) pushNavHistory(name);
    saveStore();
    updateCursorPos();
    if (typeof lineNo === 'number') setTimeout(function () { focusLine(lineNo); updateCursorPos(); }, 30);
  }

  /* ---------------- canvas (.canvas, JSON Canvas) ---------------- */
  var canvasWriteTimers = {}, canvasView = null, canvasViewPath = null;
  function dropCanvasView() { if (canvasView) { canvasView.destroy(); canvasView = null; } }
  // După o redenumire, ștergere sau reîncărcare: rămânem pe tablă, cu nota din spate la zi.
  function stayOnCanvas() {
    if (files[active] != null) { editor.value = files[active]; lastDiskContent = files[active]; updatePreview(); }
    if (!canvasView || !canvasView.isEditing()) renderCanvas(activeCanvas);
    renderFileList(searchEl.value || '');
    renderTabs();
    saveStore();
  }
  // Cardurile care arată fișierul redenumit îl urmează.
  async function updateCanvasRefs(from, to) {
    for (var path in canvases) {
      var doc;
      try { doc = window.CanvasModel.parse(canvases[path]); } catch (e) { continue; }
      if (!window.CanvasModel.renameRefs(doc, from, to)) continue;
      clearTimeout(canvasWriteTimers[path]); delete canvasWriteTimers[path];
      canvases[path] = window.CanvasModel.serialize(doc);
      await writeVaultFile(path, canvases[path]);
    }
  }
  var NOTE_COMMANDS = ['Find and replace', 'Version history', 'Insert image or video', 'Insert table from CSV', 'Align tables',
    'Split: editor + render', 'Edit / Render', 'Live preview', 'Save as…', 'Export HTML', 'Export Word (.docx)', 'Export PDF'];
  function showNote() { if (activeCanvas) openFile(active); }
  function closeCanvasView() {
    dropCanvasView();
    activeCanvas = null;
    $('main').classList.remove('canvas-mode');
    var host = $('canvasHost'); host.hidden = true; host.innerHTML = '';
  }
  function openCanvas(path) {
    if (canvases[path] == null) return;
    activeCanvas = path;
    if (tabs.indexOf(path) === -1) tabs.push(path);
    $('main').classList.add('canvas-mode');
    document.title = 'OrgVault — ' + displayName(path);
    renderCanvas(path);
    renderFileList(searchEl.value || '');
    renderTabs();
    if (!navGuard) pushNavHistory(path);
    saveStore();
  }
  function renderCanvas(path) {
    var host = $('canvasHost'), doc;
    $('main').classList.add('canvas-mode');
    host.hidden = false;
    // aceeași tablă: păstrăm poziția și zoom-ul
    if (canvasView && canvasViewPath === path) {
      try { canvasView.load(window.CanvasModel.parse(canvases[path]), true); return; } catch (e) { /* invalid: mesajul de mai jos */ }
    }
    dropCanvasView();
    host.innerHTML = '';
    try { doc = window.CanvasModel.parse(canvases[path]); }
    catch (e) {
      host.appendChild(el('p', 'canvas-error', (lang === 'ro' ? 'Fișierul nu este un canvas valid. Nu l-am modificat: ' : 'This is not a valid canvas file. It was left unchanged: ') + path));
      return;
    }
    canvasView = window.CanvasView.mount(host, {
      lang: lang,
      renderText: canvasText,
      resolveFile: canvasFile,
      openLink: function (target) { var n = resolveLink(String(target).split('::')[0]); if (n) openFile(n); },
      openFile: async function (name) {
        var note = noteFor(name);
        if (note || isDoc(name)) openFile(note || name);
        else if (/\.(png|jpe?g|gif|svg|webp|bmp)$/i.test(name)) { var url = await assetDataUrl(name); if (url) showImage({ src: url, alt: name }); }
        else if (vaultMode === 'electron' && bridge() && bridge().openAttachment) bridge().openAttachment(name);
      },
      prompt: promptText,
      menu: showCtx,
      videoHtml: Org.videoHtml,
      playVideo: playVideo,
      listFiles: listVaultFiles,
      exportBoard: function (part) { openModal('boardexport', part); },
      createNote: async function (raw, md) {
        var name = normalizeName(raw), base = name.replace(/\.org$/i, ''), k = 2;
        if (!name) return null;
        while (takenName(name)) name = base + ' ' + (k++) + '.org';
        files[name] = md == null ? templateFor(displayName(name)) : MdImport.toOrg(md, displayName(name));
        await writeVaultFile(name, files[name]);
        renderFileList(searchEl.value || ''); saveStore();
        return name;
      },
      onInfo: function (i) {
        var ro = lang === 'ro';
        function many(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
        statsEl.textContent = [many(i.cards, 'card', ro ? 'carduri' : 'cards'), many(i.groups, ro ? 'grup' : 'group', ro ? 'grupuri' : 'groups'),
          many(i.edges, ro ? 'săgeată' : 'arrow', ro ? 'săgeți' : 'arrows')].concat(i.selected ? [many(i.selected, ro ? 'selectat' : 'selected', ro ? 'selectate' : 'selected')] : []).join(' · ');
      },
      attach: async function (file) {
        if (!isMedia(file)) return null;
        try { return await attachImageFile(file); }
        catch (e) { if (e.message !== 'too large') showToast(String(e && e.message || e), 'err'); return null; }
      },
      blocked: function () { return !$('modalOverlay').hidden || !$('promptOverlay').hidden; },
      onChange: function (next, typing) { saveCanvas(path, window.CanvasModel.serialize(next), typing); }
    });
    canvasViewPath = path;
    canvasView.load(doc);
  }
  // Textul cardurilor este Markdown (JSON Canvas); îl randăm ca pe o notă importată.
  function canvasText(md) {
    var org = MdImport.toOrg(md, '');
    if (!/^\s*(#\s|---)/.test(md)) org = org.replace(/^#\+TITLE: .*\n+/, '');
    return Org.render(org, { breaks: true });
  }
  // Cardurile din Obsidian arată spre .md; la noi nota poate fi importată ca .org.
  function noteFor(path) {
    if (!/\.(org|md)$/i.test(path)) return null;
    var org = path.replace(/\.md$/i, '.org');
    return files[path] != null ? path : files[org] != null ? org : null;
  }
  function isStoredAsset(name) { return /^data:/.test(String(files[name]).slice(0, 5)); }
  async function listVaultFiles(kind) {
    var paths;
    if (kind === 'note') paths = Object.keys(files).filter(function (n) { return !isStoredAsset(n); });
    else {
      paths = Object.keys(files).filter(isStoredAsset);
      try {
        if (vaultMode === 'electron' && bridge() && bridge().listMedia) paths = await bridge().listMedia();
        else if (vaultMode === 'browser' && vaultHandle) paths = await browserMedia(vaultHandle, '');
      } catch (e) { /* folder indisponibil: lista rămâne goală */ }
    }
    return paths.map(function (p) { return { path: p, name: kind === 'note' ? displayName(p) : p.split('/').pop() }; });
  }
  async function browserMedia(dir, prefix) {
    var out = [];
    for await (const entry of dir.values()) {
      if (entry.name.charAt(0) === '.' || entry.name === 'node_modules') continue;
      if (entry.kind === 'directory') out = out.concat(await browserMedia(entry, prefix + entry.name + '/'));
      else if (isMedia(entry)) out.push(prefix + entry.name);
    }
    return out;
  }
  function canvasFile(path) {
    if (/\.(png|jpe?g|gif|svg|webp|bmp)$/i.test(path)) return { kind: 'image', url: assetDataUrl(path) };
    if (/\.(mp4|webm|mov|m4v|ogv)$/i.test(path)) return { kind: 'video', url: vaultMode === 'electron' ? fileUrl(path) : assetDataUrl(path) };
    if (canvases[path] != null) return { kind: 'other' };
    if (/\.(org|md)$/i.test(path)) {
      var note = noteFor(path);
      return note ? { kind: 'note', html: Org.render(files[note]) } : { kind: 'missing' };
    }
    var seek = vaultMode === 'electron' && bridge() && bridge().findAsset;
    return { kind: 'other', exists: seek ? bridge().findAsset([path]).then(Boolean, function () { return null; }) : null };
  }
  function saveCanvas(path, text, typing) {
    canvases[path] = text; if (typing) saveSoon(); else saveStore();
    clearTimeout(canvasWriteTimers[path]);
    if (vaultMode === 'memory') return;
    canvasWriteTimers[path] = setTimeout(async function write() {
      if (syncing) { canvasWriteTimers[path] = setTimeout(write, 500); return; }
      delete canvasWriteTimers[path];
      if (canvases[path] == null) return;
      if (await writeVaultFile(path, canvases[path])) refreshGitStatus();
    }, 500);
  }
  // Numele unui canvas din ce scrie utilizatorul: fără extensie dublă, fără caractere interzise.
  function canvasName(raw) {
    var n = normalizeName(String(raw || '').replace(/\.canvas\s*$/i, ''));
    return n ? n.replace(/\.org$/i, '.canvas') : '';
  }
  async function newCanvas(folder) {
    var k = 1, path;
    do { path = (folder || '') + 'Canvas' + (k > 1 ? ' ' + k : '') + '.canvas'; k++; } while (takenName(path));
    canvases[path] = '{}';
    await writeVaultFile(path, '{}');
    openCanvas(path);
  }
  async function renameCanvas(from, raw, quiet) {
    var to = canvasName(raw);
    if (!to || to === from) return false;
    var hit = takenName(to);
    if (hit && hit !== from) { if (!quiet) await confirmText(t('exists'), hit, t('ok')); return false; }
    clearTimeout(canvasWriteTimers[from]); delete canvasWriteTimers[from];
    var text = canvases[from];
    if (await renameVaultFile(from, to)) await writeVaultFile(to, text);
    canvases[to] = text; delete canvases[from];
    await updateCanvasRefs(from, to);
    tabs = tabs.map(function (x) { return x === from ? to : x; });
    if (activeCanvas === from) openCanvas(to);
    else { renderFileList(searchEl.value || ''); renderTabs(); saveStore(); }
    return true;
  }
  async function deleteCanvas(victim, quiet) {
    var ro = lang === 'ro';
    if (!quiet && !(await confirmText(displayName(victim), t('deleteConfirm') + ' „' + victim + '”?', t('delete')))) return false;
    clearTimeout(canvasWriteTimers[victim]); delete canvasWriteTimers[victim];
    var body = canvases[victim], wasOpen = activeCanvas === victim;
    delete canvases[victim];
    tabs = tabs.filter(function (x) { return x !== victim; });
    await deleteVaultFile(victim);
    if (wasOpen) openFile(tabs[tabs.length - 1] || active);
    else { renderFileList(searchEl.value || ''); renderTabs(); saveStore(); }
    if (!quiet) showToast((ro ? 'Șters: ' : 'Deleted: ') + victim, 'ok', { actionLabel: ro ? 'Anulează' : 'Undo', duration: 8000, onAction: async function () {
      if (canvases[victim] != null) return;
      canvases[victim] = body;
      await writeVaultFile(victim, body);
      openCanvas(victim);
    } });
    return true;
  }

  /* Panouri laterale (implicit închise) + istoric navigare Înapoi/Înainte */
  var navHistory = [], navIndex = -1, navGuard = false;
  function applyPanels() {
    var a = $('app'); if (!a) return;
    a.classList.toggle('left-collapsed', !!panels.left);
    a.classList.toggle('right-collapsed', !!panels.right);
  }
  function syncPanels() {
    var a = $('app'); if (!a) return;
    panels.left = a.classList.contains('left-collapsed');
    panels.right = a.classList.contains('right-collapsed');
    saveStore();
  }
  function updateNavButtons() {
    var b = $('navBack'), f = $('navForward');
    if (b) b.disabled = navIndex <= 0;
    if (f) f.disabled = navIndex >= navHistory.length - 1;
  }
  function pushNavHistory(name) {
    if (navHistory[navIndex] === name) { updateNavButtons(); return; }
    navHistory = navHistory.slice(0, navIndex + 1);
    navHistory.push(name);
    navIndex = navHistory.length - 1;
    updateNavButtons();
  }
  function navGo(delta) {
    var idx = navIndex + delta;
    if (idx < 0 || idx >= navHistory.length) return;
    navIndex = idx;
    navGuard = true;
    openFile(navHistory[idx]);
    navGuard = false;
    updateNavButtons();
  }

  function renderTabs() {
    var wrap = $('tabs'); if (!wrap) return;
    wrap.innerHTML = '';
    var activeTab = null;
    tabs.forEach(function (name) {
      if (!isDoc(name)) return;
      var current = currentDoc();
      var tab = el('div', 'tab' + (name === current ? ' active' : '') + (canvases[name] != null ? ' is-canvas' : ''));
      tab.setAttribute('role', 'tab'); tab.setAttribute('data-name', name);
      tab.setAttribute('aria-selected', name === current ? 'true' : 'false');
      tab.title = name;
      tab.appendChild(el('span', 'tab-title', displayName(name)));
      var x = el('button', 'tab-close', '×');
      x.type = 'button';
      x.title = lang === 'ro' ? 'Închide tabul' : 'Close tab';
      x.setAttribute('aria-label', x.title + ': ' + displayName(name));
      x.addEventListener('click', function (ev) { ev.stopPropagation(); closeTab(name); });
      tab.appendChild(x);
      var gotoTab = function () { if (currentDoc() !== name) openFile(name); };
      tab.tabIndex = name === current ? 0 : -1;
      tab.addEventListener('click', gotoTab);
      tab.addEventListener('keydown', function (ev) {
        if (ev.target !== tab) return;
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); gotoTab(); }
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          var i = tabs.indexOf(name), n = tabs[i + (ev.key === 'ArrowRight' ? 1 : -1)];
          if (n && isDoc(n)) { ev.preventDefault(); openFile(n); var nt = document.querySelector('#tabs .tab.active'); if (nt) nt.focus(); }
        }
      });
      tab.addEventListener('mousedown', function (ev) { if (ev.button === 1) ev.preventDefault(); });
      tab.addEventListener('auxclick', function (ev) { if (ev.button === 1) { ev.preventDefault(); closeTab(name); } });
      if (current === name) activeTab = tab;
      wrap.appendChild(tab);
    });
    if (activeTab && activeTab.scrollIntoView) {
      try { activeTab.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) { /* noop */ }
    }
  }

  function closeTab(name) {
    var idx = tabs.indexOf(name);
    if (idx === -1) return;
    var wasCurrent = name === currentDoc();
    tabs.splice(idx, 1);
    if (!wasCurrent) { renderTabs(); saveStore(); return; }
    var next = tabs[idx] || tabs[idx - 1] || Object.keys(files)[0];
    if (!next) return;
    openFile(next);
  }

  function onContentChanged(typing) {
    if (active) {
      var oldVal = files[active];
      var newVal = editor.value;
      if (oldVal !== undefined && oldVal !== newVal && oldVal) {
        if (!histBurst || histBurst.name !== active) histBurst = { name: active, body: oldVal };
        clearTimeout(histTimer);
        histTimer = setTimeout(function () {
          if (!histBurst) return;
          var stamp = Date.now();
          if (!histLastAuto[histBurst.name] || stamp - histLastAuto[histBurst.name] > 15000) {
            if (pushHistory(histBurst.name, histBurst.body, 'auto')) histLastAuto[histBurst.name] = stamp;
          }
          histBurst = null;
        }, 1200);
      }
      files[active] = newVal;
    }
    updateCursorPos();
    if (typing === true) saveSoon(); else saveStore();
    scheduleVaultWrite();
    clearTimeout(previewTimer);
    // Debounce adaptiv: notele mari se re-randează mai rar, ca să nu blocheze tastarea.
    previewTimer = setTimeout(updatePreview, Math.min(700, 120 + (editor.value.length >> 7)));
  }

  function dataviewRunner(src) { return OrgDataview.run(src, files, isoOfDate(new Date()), lang); }
  function embedResolver(target) {
    var r = resolveLink(String(target).split('::')[0]);
    return r ? files[r] : null;
  }
  var MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp' };
  function blobToDataUrl(b) {
    return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { res(null); }; r.readAsDataURL(b); });
  }
  async function browserReadBlob(rel) {
    var parts = rel.split('/'), dir = vaultHandle;
    for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i]);
    return (await dir.getFileHandle(parts[parts.length - 1])).getFile();
  }
  // Conținutul unui atașament de imagine ca data: URL (din memorie, folder desktop sau folder browser).
  function noteRelative(rel) {
    if (!active || active.indexOf('/') === -1 || /^[a-z][a-z0-9+.-]+:/i.test(rel)) return '';
    var out = active.split('/').slice(0, -1);
    rel.split('/').forEach(function (p) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); });
    return out.join('/');
  }
  async function assetDataUrl(rel) {
    if (/^data:/.test(rel)) return rel;
    return (await readAssetUrl(rel)) || (noteRelative(rel) ? readAssetUrl(noteRelative(rel)) : null);
  }
  async function readAssetUrl(rel) {
    if (files[rel] && String(files[rel]).indexOf('data:') === 0) return files[rel];
    try {
      if (vaultMode === 'electron' && bridge() && bridge().readBinary) {
        var b64 = await bridge().readBinary(rel);
        return b64 ? 'data:' + (MIME[(rel.split('.').pop() || '').toLowerCase()] || 'application/octet-stream') + ';base64,' + b64 : null;
      }
      if (vaultMode === 'browser' && vaultHandle) return await blobToDataUrl(await browserReadBlob(rel));
    } catch (e) { /* lipsește de pe disc */ }
    return null;
  }
  // Înlocuiește src-urile relative cu data: URL, ca exportul HTML/PDF să fie autonom.
  async function inlineImages(html) {
    var map = {}, re = /<img [^>]*data-asset="([^"]+)"/g, m;
    while ((m = re.exec(html)) !== null) map[m[1]] = null;
    for (var key in map) map[key] = await assetDataUrl(new DOMParser().parseFromString(key, 'text/html').documentElement.textContent);
    return html.replace(/<img [^>]*>/g, function (tag) {
      var mm = /data-asset="([^"]+)"/.exec(tag), d = mm && map[mm[1]];
      return d ? tag.replace(/ src="[^"]*"/, ' src="' + d + '"') : tag;
    });
  }
  function fileUrl(rel) { return 'file:///' + encodeURI(vaultRoot.replace(/\\/g, '/').replace(/^\//, '') + '/' + rel).replace(/#/g, '%23').replace(/\?/g, '%3F'); }
  function resolvePreviewImages() {
    preview.querySelectorAll('img[data-asset],video[data-asset]').forEach(function (node) {
      var rel = node.getAttribute('data-asset');
      if (/^(https?:|data:|file:)/i.test(rel)) return;
      var other = noteRelative(rel);
      var stored = files[rel] || (other && files[other]);
      if (stored && String(stored).indexOf('data:') === 0) { node.src = stored; return; }
      if (vaultMode === 'browser' && vaultHandle) { assetDataUrl(rel).then(function (d) { if (d) node.src = d; }); return; }
      if (vaultMode === 'electron' && vaultRoot) {
        if (other && bridge() && bridge().findAsset) bridge().findAsset([rel, other]).then(function (found) { node.src = fileUrl(found || rel); });
        else node.src = fileUrl(rel);
      }
    });
  }
  function updateAlignButton(text) { $('alignTablesBtn').hidden = currentView === 'preview' || !/^\s*\|/m.test(text); }
  function updatePreview() {
    clearTimeout(previewTimer); // o randare programată ar repeta-o pe aceasta și ar opri un videoclip abia pornit
    var text = editor.value;
    var wrap = /^\s*\|.{100,}/m.test(text) ? 'off' : 'soft';
    updateAlignButton(text);
    if (editor.getAttribute('wrap') !== wrap) editor.setAttribute('wrap', wrap);
    // fără src relativ până știm unde e fișierul, altfel se caută lângă aplicație
    preview.innerHTML = Org.render(text, { embed: embedResolver, dataview: dataviewRunner, untitled: lang === 'ro' ? 'Fără titlu' : 'Untitled' })
      .replace(/(<(?:img|video)\b[^>]*?data-asset="[^"]*"[^>]*?) src="(?!https?:|data:)[^"]*"/g, '$1');
    resolvePreviewImages();
    renderOutline(text);
    renderLinkPanels(text);
    renderTags();
    renderStats(text);
    scheduleRightCal();
  }

  function renderStats(text) {
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    var tasks = Org.parseTasks(text);
    var done = tasks.filter(function (x) { return x.done; }).length;
    statsEl.textContent = text.split('\n').length + ' ' + t('lines') + ' · ' + words + ' ' + t('words') +
      ' · ' + Org.parseHeadings(text).length + ' ' + t('headings') + ' · ' + done + '/' + tasks.length + ' ' + t('tasks');
  }

  var outlineHeadings = [], outlineActiveLine = -1, outlineRaf = 0;
  function setActiveOutline(line) {
    if (outlineActiveLine === line && outlineEl.querySelector('button.active')) return;
    outlineActiveLine = line;
    outlineEl.querySelectorAll('button').forEach(function (b) {
      var on = Number(b.getAttribute('data-line')) === line;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current');
    });
  }
  function updateActiveOutline() {
    if (!outlineHeadings.length) return;
    if (!preview.getClientRects().length) return;
    var top = preview.getBoundingClientRect().top;
    var current = outlineHeadings[0].line;
    for (var i = 0; i < outlineHeadings.length; i++) {
      var h = outlineHeadings[i], node = preview.querySelector('#line-' + h.line);
      if (!node) continue;
      if (node.getBoundingClientRect().top - top <= 120) current = h.line; else break;
    }
    setActiveOutline(current);
  }
  function renderOutline(text) {
    outlineEl.innerHTML = '';
    var hs = Org.parseHeadings(text);
    outlineHeadings = hs;
    outlineActiveLine = -1;
    var count = $('outlineCount');
    if (count) { count.textContent = String(hs.length); count.hidden = !hs.length; }
    if (!hs.length) {
      outlineEl.style.backgroundImage = '';
      outlineEl.appendChild(el('div', 'empty rp-empty empty-outline', t('noHeadings')));
      return;
    }
    // Ghidaje verticale de indentare, doar până la nivelul maxim prezent în notă.
    var maxLvl = hs.reduce(function (m, h) { return Math.max(m, h.level); }, 1);
    var guides = [];
    for (var lv = 2; lv <= Math.min(maxLvl, 4); lv++) guides.push('linear-gradient(90deg, var(--border-soft) 1px, transparent 1px)');
    outlineEl.style.backgroundImage = guides.join(',');
    outlineEl.style.backgroundPosition = ['9px 0', '20px 0', '31px 0'].slice(0, guides.length).join(',');
    outlineEl.style.backgroundSize = guides.map(function () { return '1px 100%'; }).join(',');
    outlineEl.style.backgroundRepeat = 'no-repeat';
    hs.forEach(function (h) {
      var b = el('button', 'lvl-' + h.level);
      b.type = 'button';
      b.setAttribute('data-line', String(h.line));
      if (h.keyword) {
        var kw = el('span', 'kw org-todo org-todo-' + h.keyword.toLowerCase(), h.keyword);
        b.appendChild(kw);
      }
      b.appendChild(el('span', 'outline-title', h.plainTitle || t('untitled')));
      b.title = h.plainTitle || t('untitled');
      b.addEventListener('click', function () {
        var target = preview.querySelector('#line-' + h.line);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        focusLine(h.line);
        setActiveOutline(h.line);
      });
      outlineEl.appendChild(b);
    });
    updateActiveOutline();
  }

  function setCounter(id, n) {
    var e = $(id); if (!e) return;
    e.textContent = String(n); e.hidden = !n;
  }

  function renderLinkPanels(text) {
    // Backlinkuri
    backlinksEl.innerHTML = '';
    var mine = baseName(active).toLowerCase();
    var found = 0;
    Object.keys(files).forEach(function (name) {
      if (name === active) return;
      files[name].split('\n').forEach(function (line, i) {
        var hit = linkTargets(line).some(function (tg) {
          var r = resolveLink(tg);
          return r === active || baseName(tg).toLowerCase() === mine;
        });
        if (hit && found < 20) {
          found++;
          var b = el('button', '', '');
          b.type = 'button';
          b.appendChild(el('span', '', displayName(name))); b.title = name;
          var sn = el('small', '', Org.plainText(line).slice(0, 90));
          b.appendChild(sn);
          b.addEventListener('click', function () { openFile(name, i); });
          backlinksEl.appendChild(b);
        }
      });
    });
    if (!found) backlinksEl.appendChild(el('div', 'empty rp-empty empty-backlinks', t('noBacklinks')));
    setCounter('backlinksCount', found);

    // Linkuri din nota curentă
    outgoingEl.innerHTML = '';
    var seen = {}, targets = linkTargets(text), outCount = 0;
    if (!targets.length) outgoingEl.appendChild(el('div', 'empty rp-empty empty-outgoing', t('noOutgoing')));
    targets.forEach(function (tg) {
      var resolved = resolveLink(tg);
      var label = resolved ? displayName(resolved) : tg + '  ＋';
      var key = resolved || label; if (seen[key]) return; seen[key] = true;
      var b = el('button', '', label);
      b.type = 'button';
      b.title = resolved || tg;
      b.addEventListener('click', function () { openOrCreate(tg); });
      outgoingEl.appendChild(b);
      outCount++;
    });
    setCounter('outgoingCount', outCount);
    setCounter('rtabLinksCount', found + outCount);
  }

  function renderTags() {
    tagCloudEl.innerHTML = '';
    var counts = {};
    Object.keys(files).forEach(function (name) {
      Org.parseHeadings(files[name]).forEach(function (h) {
        (h.tags || []).forEach(function (tg) { counts[tg] = (counts[tg] || 0) + 1; });
      });
    });
    var tags = Object.keys(counts).sort();
    setCounter('tagsCount', tags.length);
    setCounter('rtabTagsCount', tags.length);
    if (!tags.length) { tagCloudEl.appendChild(el('div', 'empty rp-empty empty-tags', t('noTags'))); return; }
    tags.forEach(function (tg) {
      var b = el('button', 'tag-chip', '#' + tg + ' · ' + counts[tg]);
      b.type = 'button';
      b.addEventListener('click', function () { searchEl.value = tg; onSearch(); searchEl.focus(); });
      tagCloudEl.appendChild(b);
    });
  }

  preview.addEventListener('scroll', function () {
    if (outlineRaf) return;
    outlineRaf = requestAnimationFrame(function () { outlineRaf = 0; updateActiveOutline(); });
  }, { passive: true });

  function findHeadingLine(fileName, headPart) {
    if (!headPart || !files[fileName]) return -1;
    var lines = files[fileName].split('\n');
    var want = headPart.trim();
    if (want.charAt(0) === '^') { // referință la bloc: ^id
      var idRe = new RegExp('(^|\\s)\\^' + escRe(want.slice(1)) + '(\\s|$)');
      for (var i = 0; i < lines.length; i++) if (idRe.test(lines[i])) return i;
      return -1;
    }
    var wantPlain = fold(Org.plainText(want.replace(/^\*+\s*/, '')));
    var hs = Org.parseHeadings(files[fileName]);
    for (var j = 0; j < hs.length; j++) if (fold(hs[j].plainTitle) === wantPlain) return hs[j].line;
    return -1;
  }
  async function openOrCreate(target) {
    if (OrgImport.isAsset(String(target).replace(/^file:/i, ''))) { openAttachment(String(target).replace(/^file:/i, '')); return; }
    var link = Org.parseLink(target), filePart = link.file;
    var resolved = !filePart && !link.id ? active : resolveLink(target);
    if (resolved) {
      if (resolved !== active) openFile(resolved);
      var ln = -1;
      if (link.id) {
        var lines = files[resolved].split('\n');
        for (var i = 0; i < lines.length && ln < 0; i++) if (lines[i].trim().toLowerCase() === ':id: ' + link.id.toLowerCase()) {
          for (var h = i; h >= 0; h--) if (/^\*+\s/.test(lines[h])) { ln = h; break; }
        }
      } else if (link.heading) ln = findHeadingLine(resolved, link.heading);
      if (ln > -1) setTimeout(function () {
        var elx = preview.querySelector('#line-' + ln);
        if (elx) elx.scrollIntoView({ behavior: 'smooth', block: 'start' });
        focusLine(ln);
      }, 60);
      return;
    }
    if (link.id) { showToast((lang === 'ro' ? 'Nu am găsit nicio notă cu ID ' : 'No note has the ID ') + link.id, 'err'); return; }
    var name = normalizeName(filePart);
    if (!name) return;
    if (takenName(name)) { openFile(takenName(name)); return; }
    var ok = await confirmText(
      displayName(name),
      target + '\n' + (lang === 'ro' ? 'Nota nu există încă. O creezi acum?' : 'This note does not exist yet. Create it now?'),
      lang === 'ro' ? 'Creează nota' : 'Create note');
    if (ok) {
      files[name] = templateFor(displayName(name));
      await writeVaultFile(name, files[name]);
      openFile(name);
    }
  }

  function templateFor(base) {
    // Notiță goală = doar titlul; fără dată, TODO sau sarcini adăugate automat.
    return '#+TITLE: ' + base + '\n';
  }

  /* ---------------- căutare ---------------- */
  // Index per notă (linii + forma "fold"), reconstruit doar când textul notei s-a schimbat.
  var searchIndex = {}, searchTimer = null;
  function indexOfNote(name) {
    var tx = files[name], e = searchIndex[name];
    if (!e || e.text !== tx) {
      var lines = String(tx).split('\n');
      e = searchIndex[name] = { text: tx, lines: lines, folded: lines.map(fold), name: fold(name) };
    }
    return e;
  }
  // Filtre: tag:x  todo:  todo:next  path:folder  "frază exactă"  cuvinte (toate trebuie să apară)
  function parseSearch(q) {
    var f = { terms: [], tags: [], todo: null, path: [], raw: [] }, re = /(\w+):("[^"]*"|\S*)|"([^"]+)"|(\S+)/g, m;
    while ((m = re.exec(q)) !== null) {
      if (m[1]) {
        var k = m[1].toLowerCase(), v = fold(m[2].replace(/^"|"$/g, ''));
        if (k === 'tag') { if (v) f.tags.push(v); }
        else if (k === 'todo') f.todo = v || '*';
        else if (k === 'path' || k === 'file') { if (v) f.path.push(v); }
        else { f.terms.push(fold(m[0])); f.raw.push(m[0]); }
      } else {
        var rawTerm = m[3] !== undefined ? m[3] : m[4];
        f.terms.push(fold(rawTerm)); f.raw.push(rawTerm);
      }
    }
    return f;
  }
  function buildHighlightRe(rawTerms) {
    var seen = {}, parts = [];
    (rawTerms || []).forEach(function (tm) {
      tm = String(tm || '').trim();
      if (!tm) return;
      var k = tm.toLowerCase();
      if (seen[k]) return; seen[k] = true; parts.push(escRe(tm));
    });
    if (!parts.length) return null;
    parts.sort(function (a, b) { return b.length - a.length; });
    try { return new RegExp('(' + parts.join('|') + ')', 'gi'); } catch (e) { return null; }
  }
  function appendHighlighted(parent, text, re) {
    text = String(text || '');
    if (!re) { parent.appendChild(document.createTextNode(text)); return; }
    re.lastIndex = 0;
    var last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      parent.appendChild(el('mark', '', m[0]));
      last = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function onSearch() {
    var q = searchEl.value.trim();
    var sc = $('searchClear'); if (sc) sc.hidden = !q;
    searchResultsEl.innerHTML = '';
    if (!q) { searchResultsEl.hidden = true; renderFileList(''); return; }
    searchResultsEl.hidden = false;
    var f = parseSearch(q), hits = 0, LIMIT = 80;
    var hlRe = buildHighlightRe(f.raw);
    Object.keys(files).forEach(function (name) {
      if (hits >= LIMIT) return;
      var e = indexOfNote(name);
      if (f.path.some(function (p) { return e.name.indexOf(p) === -1; })) return;
      for (var i = 0; i < e.lines.length && hits < LIMIT; i++) {
        var line = e.lines[i], fl = e.folded[i], head = /^\*+\s/.test(line);
        if (f.tags.length && !(head && f.tags.every(function (tg) { return fl.indexOf(':' + tg + ':') > -1; }))) continue;
        if (f.todo) {
          var km = /^\*+\s+([A-Z]+)\b/.exec(line);
          if (!km || Org.TODO_KEYWORDS.indexOf(km[1]) === -1) continue;
          if (f.todo !== '*' && km[1].toLowerCase() !== f.todo) continue;
        }
        if (f.terms.some(function (tm) { return fl.indexOf(tm) === -1 && e.name.indexOf(tm) === -1; })) continue;
        if (!f.terms.length && !f.tags.length && !f.todo && !f.path.length) continue;
        hits++;
        (function (ln) {
          var b = el('button', 'search-hit', '');
          b.type = 'button';
          b.appendChild(el('strong', '', name + ':' + (ln + 1)));
          var sm = el('small', '', '');
          appendHighlighted(sm, Org.plainText(e.lines[ln]).slice(0, 120), hlRe);
          b.appendChild(sm);
          b.addEventListener('click', function () { openFile(name, ln); });
          searchResultsEl.appendChild(b);
        })(i);
      }
    });
    // și textul de pe table: deschide tabla direct la card
    if (f.terms.length && !f.tags.length && !f.todo) Object.keys(canvases).forEach(function (path) {
      var board, inName = fold(path);
      if (f.path.some(function (p) { return inName.indexOf(p) === -1; })) return;
      try { board = window.CanvasModel.parse(canvases[path]); } catch (e) { return; }
      board.nodes.forEach(function (n) {
        var text = String(n.text || n.label || n.url || ''), line = text.split('\n').filter(function (l) { return fold(l).indexOf(f.terms[0]) > -1; })[0];
        if (hits >= LIMIT || line == null || f.terms.some(function (tm) { return fold(text).indexOf(tm) === -1; })) return;
        hits++;
        var b = el('button', 'search-hit', ''), sm = el('small', '', '');
        b.type = 'button'; b.appendChild(el('strong', '', path));
        appendHighlighted(sm, line.slice(0, 120), hlRe); b.appendChild(sm);
        b.addEventListener('click', function () { openCanvas(path); if (canvasView) canvasView.find(fold(text).indexOf(fold(q)) > -1 ? q : f.raw[0], n.id); });
        searchResultsEl.appendChild(b);
      });
    });
    if (hits) {
      var head = el('div', 'search-head', '');
      head.appendChild(el('span', '', (hits >= LIMIT ? LIMIT + '+' : String(hits)) + (lang === 'ro' ? ' rezultate' : ' results')));
      head.appendChild(el('span', '', 'tag: · todo: · path:'));
      searchResultsEl.insertBefore(head, searchResultsEl.firstChild);
    }
    if (!hits) searchResultsEl.appendChild(el('div', 'empty', t('searchNo') + ' „' + q + '”'));
    else if (hits >= LIMIT) searchResultsEl.appendChild(el('div', 'empty', lang === 'ro' ? 'Primele ' + LIMIT + ' rezultate — restrânge căutarea (tag: todo: path:)' : 'First ' + LIMIT + ' results — narrow the search (tag: todo: path:)'));
  }

  /* ---------------- randare interactivă: TODO, proprietăți, tabele, Live Preview ---------------- */
  function p2(n) { return String(n).padStart(2, '0'); }
  function stampNow() {
    var n = new Date();
    return isoOfDate(n) + ' ' + Org.dowOf([n.getFullYear(), n.getMonth() + 1, n.getDate()]) + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes());
  }
  function planningIndex(lines, h) { return (lines[h + 1] != null && /^\s*(SCHEDULED|DEADLINE|CLOSED):/.test(lines[h + 1])) ? h + 1 : -1; }
  // Mută SCHEDULED/DEADLINE repetitive (+1w, ++1m, .+1d); true dacă a existat vreo repetare.
  function shiftRepeaters(lines, h) {
    var j = planningIndex(lines, h), changed = false, today = isoOfDate(new Date());
    if (j < 0) return false;
    lines[j] = lines[j].replace(/(SCHEDULED|DEADLINE):\s*<([^>]+)>/g, function (all, k, ts) {
      var n = Org.shiftTimestamp(ts, today);
      if (n !== ts) changed = true;
      return k + ': <' + n + '>';
    });
    return changed;
  }
  function setClosed(lines, h, stamp) {
    var j = planningIndex(lines, h);
    if (j < 0) lines.splice(h + 1, 0, 'CLOSED: [' + stamp + ']');
    else if (/CLOSED:/.test(lines[j])) lines[j] = lines[j].replace(/CLOSED:\s*\[[^\]]*\]/, 'CLOSED: [' + stamp + ']');
    else lines[j] = lines[j].replace(/\s*$/, '') + ' CLOSED: [' + stamp + ']';
  }
  function removeClosed(lines, h) {
    var j = planningIndex(lines, h);
    if (j < 0) return;
    lines[j] = lines[j].replace(/\s*CLOSED:\s*\[[^\]]*\]/, '').replace(/\s+$/, '');
    if (!lines[j].trim()) lines.splice(j, 1);
  }
  function addLogbook(lines, h, to, from, stamp) {
    var idx = h + 1;
    if (planningIndex(lines, h) > -1) idx++;
    if (lines[idx] != null && /^\s*:PROPERTIES:\s*$/.test(lines[idx])) {
      while (idx < lines.length && !/^\s*:END:\s*$/.test(lines[idx])) idx++;
      idx++;
    }
    var entry = '- State "' + to + '"       from "' + (from || '') + '"       [' + stamp + ']';
    if (lines[idx] != null && /^\s*:LOGBOOK:\s*$/.test(lines[idx])) lines.splice(idx + 1, 0, entry);
    else lines.splice(idx, 0, ':LOGBOOK:', entry, ':END:');
  }
  var KW_RE = /^(\*+\s+)(?:(TODO|DOING|NEXT|WAITING|WAIT|MAYBE|DONE|CANCELLED|CANCELED)\b\s*)?/;
  function isDoneKw(k) { return !!k && Org.DONE_KEYWORDS.indexOf(k) > -1; }
  // Pune starea next (sau o scoate, dacă e null) pe titlul de la lineNo; CLOSED + LOGBOOK + repetări ca în Emacs.
  function setTodoInLines(lines, lineNo, next) {
    var line = lines[lineNo], m = KW_RE.exec(line || '');
    if (!m) return false;
    var from = m[2] || '', stamp = stampNow();
    var repeating = next === 'DONE' && shiftRepeaters(lines, lineNo);
    var kw = repeating ? 'TODO' : next; // sarcina repetitivă rămâne TODO, cu data mutată
    lines[lineNo] = m[1] + (kw ? kw + ' ' : '') + line.slice(m[0].length);
    if (isDoneKw(next) && !isDoneKw(from)) {
      if (!repeating) setClosed(lines, lineNo, stamp);
      addLogbook(lines, lineNo, next, from, stamp);
    } else if (isDoneKw(from) && !isDoneKw(next)) removeClosed(lines, lineNo);
    return true;
  }
  function cycleTodoAtLine(lineNo) {
    var lines = editor.value.split('\n'), m = KW_RE.exec(lines[lineNo] || '');
    if (!m || !m[2]) return;
    var order = ['TODO', 'DOING', 'NEXT', 'WAITING', 'DONE'];
    var idx = order.indexOf(m[2]);
    setTodoInLines(lines, lineNo, idx === -1 ? 'TODO' : (idx >= order.length - 1 ? null : order[idx + 1]));
    editor.value = lines.join('\n');
    onContentChanged();
  }
  async function editPropertyCell(td) {
    var tr = td.closest('tr');
    if (!tr) return;
    var lineNo = parseInt(tr.getAttribute('data-line'), 10);
    var keyEl = tr.querySelector('th');
    var key = keyEl ? keyEl.textContent.trim() : '';
    if (!key || isNaN(lineNo)) return;
    var raw = await promptText(key, ':' + key + ':', td.textContent.trim());
    if (raw === false) return;
    var lines = editor.value.split('\n');
    if (!lines[lineNo]) return;
    lines[lineNo] = lines[lineNo].replace(/^(\s*:[^:]+:\s*)(.*)$/, function (all, head) { return head + raw; });
    editor.value = lines.join('\n');
    onContentChanged();
  }

  /* Live Preview: editare pe blocuri direct în randare */
  var liveEnabled = false;
  try { liveEnabled = localStorage.getItem('orgvault.live') === '1'; } catch (e) { /* noop */ }
  function syncLiveUI() {
    document.body.classList.toggle('live-enabled', liveEnabled);
    var b = $('menuLiveBtn');
    if (b) b.textContent = (liveEnabled ? '✓ ' : '') + t('livePreview');
    var ms = $('menuSplitBtn');
    if (ms) ms.textContent = (currentView === 'split' ? '✓ ' : '') + t('splitView');
  }
  function setLiveEnabled(on) {
    var changed = liveEnabled !== !!on;
    liveEnabled = !!on;
    try { localStorage.setItem('orgvault.live', liveEnabled ? '1' : '0'); } catch (e) { /* noop */ }
    closeLiveEditor();
    if (liveEnabled && currentView === 'editor') setView('split');
    syncLiveUI();
    if (modalKind === 'settings' && !overlay.hidden) renderSettings();
    if (changed) showToast(liveEnabled
      ? (lang === 'ro' ? 'Live Preview activat — click pe un bloc din randare pentru a-l edita' : 'Live Preview on — click a rendered block to edit it')
      : (lang === 'ro' ? 'Live Preview dezactivat' : 'Live Preview off'));
  }
  function closeLiveEditor() {
    var e = preview.querySelector('.live-block-editor');
    if (e) e.remove();
  }
  function openLiveBlockEditor(blockEl) {
    closeLiveEditor();
    var s = parseInt(blockEl.getAttribute('data-start-line'), 10);
    var e = parseInt(blockEl.getAttribute('data-end-line'), 10);
    if (isNaN(s) || isNaN(e)) return;
    var lines = editor.value.split('\n');
    if (s < 0 || e > lines.length || e <= s) return;
    var wrap = el('div', 'live-block-editor', '');
    var ta = el('textarea', '', lines.slice(s, e).join('\n'));
    var actions = el('div', 'live-actions', '');
    var cancelBtn = el('button', 'btn small', t('cancel'));
    var saveBtn = el('button', 'btn small primary', lang === 'ro' ? 'Salvează blocul' : 'Save block');
    cancelBtn.type = 'button'; saveBtn.type = 'button';
    cancelBtn.addEventListener('click', function () { wrap.remove(); });
    saveBtn.addEventListener('click', function () {
      var cur = editor.value.split('\n');
      var newLines = ta.value.split('\n');
      cur.splice(s, e - s, ...newLines);
      editor.value = cur.join('\n');
      wrap.remove();
      onContentChanged();
    });
    ta.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); wrap.remove(); }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); saveBtn.click(); }
      ev.stopPropagation();
    });
    actions.appendChild(cancelBtn); actions.appendChild(saveBtn);
    wrap.appendChild(ta); wrap.appendChild(actions);
    blockEl.after(wrap);
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }

  /* Toolbar tabele în randare */
  var tableCtx = null;
  function tableSourceRows(lines, start, end) {
    var out = [];
    for (var i = start; i < end; i++) if (!isTableSeparator(splitTableCells(lines[i]))) out.push(i);
    return out;
  }
  function closeTableToolbar() {
    var tb = preview.querySelector('.table-toolbar');
    if (tb) tb.remove();
  }
  // Stilul tabelului stă în sursă, într-o linie #+ATTR_TABLE: deasupra lui (păstrată de git, vizibilă în editor).
  function tableAttrIndex(lines, start) {
    for (var k = start - 1; k >= Math.max(0, start - 3); k--) {
      if (/^#\+ATTR_TABLE:/i.test(lines[k])) return k;
      if (!/^#\+/.test(lines[k])) break;
    }
    return -1;
  }
  function tableStyleFlags(lines, start) {
    var ai = tableAttrIndex(lines, start);
    return ai < 0 ? [] : lines[ai].replace(/^#\+ATTR_TABLE:\s*/i, '').split(/\s+/).filter(Boolean);
  }
  function toggleTableStyle(flag) {
    if (!tableCtx) return;
    var lines = editor.value.split('\n'), start = tableCtx.start, ai = tableAttrIndex(lines, start), toks = tableStyleFlags(lines, start);
    var i = toks.indexOf(flag);
    if (i > -1) toks.splice(i, 1); else toks.push(flag);
    if (toks.length) { var line = '#+ATTR_TABLE: ' + toks.join(' '); if (ai > -1) lines[ai] = line; else lines.splice(start, 0, line); }
    else if (ai > -1) lines.splice(ai, 1);
    editor.value = lines.join('\n');
    closeTableToolbar();
    onContentChanged();
  }
  function showTableToolbar(wrap, cell) {
    closeTableToolbar(); closeLiveEditor();
    var s = parseInt(wrap.getAttribute('data-start-line'), 10);
    var lines = editor.value.split('\n');
    var block = tableBlock(lines, s);
    if (!block) return;
    var tr = cell.closest('tr');
    var rendered = Array.from(wrap.querySelectorAll('tr'));
    var ord = rendered.indexOf(tr);
    var srcRows = tableSourceRows(lines, block.start, block.end);
    tableCtx = { start: block.start, end: block.end, row: srcRows[ord], rowOrd: ord, col: cell.cellIndex };
    var bar = el('div', 'table-toolbar', '');
    var ro4 = lang === 'ro', flags = tableStyleFlags(lines, block.start);
    [['addRow', t('tableAddRow')], ['addCol', t('tableAddCol')], ['delRow', t('tableDelRow')], ['delCol', t('tableDelCol')], ['align', t('tableAlign')],
     ['sortAsc', '⇅ A→Z'], ['sortDesc', '⇅ Z→A'],
     ['style:striped', ro4 ? 'Dungi' : 'Striped'], ['style:compact', 'Compact'], ['style:borderless', ro4 ? 'Fără borduri' : 'Borderless'], ['style:accent', ro4 ? 'Antet colorat' : 'Accent header']]
      .forEach(function (def) {
        var isStyle = def[0].indexOf('style:') === 0;
        var b = el('button', 'btn small' + (isStyle && flags.indexOf(def[0].slice(6)) > -1 ? ' primary' : ''), def[1]); b.type = 'button';
        b.addEventListener('click', function (ev) { ev.stopPropagation(); if (isStyle) toggleTableStyle(def[0].slice(6)); else tableAction(def[0]); });
        bar.appendChild(b);
      });
    wrap.before(bar);
  }
  function tableAction(action) {
    if (!tableCtx) return;
    var lines = editor.value.split('\n');
    var block = tableBlock(lines, tableCtx.start);
    if (!block) return;
    var start = block.start, end = block.end;
    var col = tableCtx.col;
    var rowsOrd = tableSourceRows(lines, start, end);
    var row = rowsOrd[tableCtx.rowOrd];
    if (row == null) return;
    var targetOrd = tableCtx.rowOrd, targetCol = col, targetAbs = row;

    if (action === 'addRow') {
      var insertAt = end;
      if (isTableSeparator(splitTableCells(lines[end - 1]))) insertAt = end - 1;
      lines.splice(insertAt, 0, blankTableRow(cellRanges(lines[row]).length));
      end++;
      var rowsAfter = tableSourceRows(lines, start, end);
      targetOrd = rowsAfter.indexOf(insertAt);
      targetAbs = insertAt;
    } else if (action === 'addCol') {
      for (var i = start; i < end; i++) {
        var cells = splitTableCells(lines[i]);
        if (isTableSeparator(cells)) { cells.splice(col + 1, 0, '---'); lines[i] = '|' + cells.join('|') + '|'; }
        else { cells.splice(col + 1, 0, ''); lines[i] = '| ' + cells.join(' | ') + ' |'; }
      }
      targetCol = col + 1;
    } else if (action === 'delRow') {
      if (rowsOrd.length <= 1) return;
      lines.splice(row, 1); end--;
      var rowsAfter2 = tableSourceRows(lines, start, end);
      targetOrd = Math.min(tableCtx.rowOrd, rowsAfter2.length - 1);
      targetAbs = rowsAfter2[targetOrd];
    } else if (action === 'delCol') {
      var colCount = cellRanges(lines[row]).length;
      if (colCount <= 1) return;
      for (var j = start; j < end; j++) {
        var wasSep = isTableSeparator(splitTableCells(lines[j]));
        var cells2 = splitTableCells(lines[j]); cells2.splice(col, 1);
        lines[j] = wasSep ? '|' + cells2.join('|') + '|' : '| ' + cells2.join(' | ') + ' |';
      }
      targetCol = Math.min(col, colCount - 2);
    } else if (action === 'sortAsc' || action === 'sortDesc') {
      var sepAt = -1;
      for (var s0 = start; s0 < end; s0++) if (isTableSeparator(splitTableCells(lines[s0]))) { sepAt = s0; break; }
      var dataRows = rowsOrd.filter(function (r) { return sepAt === -1 || r > sepAt; });
      var keyed = dataRows.map(function (r) { return { line: lines[r], key: (splitTableCells(lines[r])[col] || '').trim() }; });
      var isNum = function (s) { return /^[-+]?\d+([.,]\d+)?%?$/.test(s); };
      keyed.sort(function (a, b) {
        var c = isNum(a.key) && isNum(b.key) ? parseFloat(a.key.replace(',', '.')) - parseFloat(b.key.replace(',', '.')) : fold(a.key).localeCompare(fold(b.key), undefined, { numeric: true });
        return action === 'sortDesc' ? -c : c;
      });
      dataRows.forEach(function (r, i) { lines[r] = keyed[i].line; });
    } else if (action === 'align') {
      var sepIdx = -1;
      for (var k = start; k < end; k++) if (isTableSeparator(splitTableCells(lines[k]))) { sepIdx = k; break; }
      if (sepIdx === -1) {
        var cc = cellRanges(lines[row]).length;
        var segs = []; for (var q = 0; q < cc; q++) segs.push('---');
        lines.splice(start + 1, 0, '|' + segs.join('|') + '|');
        end++; sepIdx = start + 1; targetAbs = row >= sepIdx ? row + 1 : row;
      }
      var sepCells = splitTableCells(lines[sepIdx]);
      var cur = sepCells[col] || '---';
      var a0 = cur.charAt(0) === ':', a1 = cur.charAt(cur.length - 1) === ':';
      var curAlign = (a0 && a1) ? 'center' : (a1 ? 'right' : 'left');
      var nextSeg = curAlign === 'left' ? ':---:' : (curAlign === 'center' ? '---:' : '---');
      sepCells[col] = nextSeg;
      lines[sepIdx] = '|' + sepCells.join('|') + '|';
    }
    var formatted = formatTableRange(lines, start, end);
    lines.splice.apply(lines, [start, end - start].concat(formatted));
    tableCtx = { start: start, end: start + formatted.length, row: targetAbs, rowOrd: targetOrd, col: targetCol };
    applyTableEdit(lines, targetAbs, targetCol);
    setTimeout(function () {
      var w = preview.querySelector('.org-table-wrap[data-start-line="' + start + '"]');
      if (!w) return;
      var rows = w.querySelectorAll('tr');
      var cell = rows[targetOrd] ? rows[targetOrd].cells[targetCol] : null;
      if (cell) showTableToolbar(w, cell);
    }, 300);
  }

  /* ---------------- previzualizare: checkbox, linkuri, pliere ---------------- */
  preview.addEventListener('change', function (ev) {
    var cb = ev.target;
    if (!cb.classList || !cb.classList.contains('org-checkbox')) return;
    var lineNo = parseInt(cb.getAttribute('data-line'), 10);
    var lines = editor.value.split('\n');
    if (!lines[lineNo]) return;
    lines[lineNo] = lines[lineNo].replace(/\[(?: |x|X|-)\]/, cb.checked ? '[X]' : '[ ]');
    editor.value = lines.join('\n');
    onContentChanged();
  });
  function toggleQueryTask(box) {
    var name = box.getAttribute('data-file'), line = Number(box.getAttribute('data-line'));
    if (files[name] == null) return;
    var isAct = name === active, lines = String(isAct ? editor.value : files[name]).split('\n');
    if (box.getAttribute('data-kind') === 'checkbox') lines[line] = lines[line].replace(/\[([ xX-])\]/, box.checked ? '[X]' : '[ ]');
    else if (!setTodoInLines(lines, line, box.checked ? 'DONE' : 'TODO')) return;
    var text = lines.join('\n');
    if (isAct) { editor.value = text; onContentChanged(); }
    else { files[name] = text; writeVaultFile(name, text); saveStore(); updatePreview(); }
  }
  function sortQueryTable(th) {
    var table = th.closest('table'), body = table.tBodies[0], at = th.cellIndex, desc = th.getAttribute('data-sort') === 'asc';
    Array.prototype.forEach.call(th.parentNode.cells, function (c) { c.removeAttribute('data-sort'); });
    th.setAttribute('data-sort', desc ? 'desc' : 'asc');
    Array.prototype.slice.call(body.rows).sort(function (a, b) {
      var c = a.cells[at].textContent.localeCompare(b.cells[at].textContent, lang, { numeric: true });
      return desc ? -c : c;
    }).forEach(function (row) { body.appendChild(row); });
  }
  preview.addEventListener('input', function (ev) {
    if (!ev.target.classList.contains('dv-filter')) return;
    var q = fold(ev.target.value), wrap = ev.target.nextElementSibling;
    if (wrap) Array.prototype.forEach.call(wrap.querySelectorAll('tbody tr'), function (row) { row.hidden = fold(row.textContent).indexOf(q) === -1; });
  });
  preview.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a.org-link.internal') : null;
    if (a) { ev.preventDefault(); openOrCreate(a.getAttribute('data-target')); return; }
    var play = ev.target.closest ? ev.target.closest('.org-video-play') : null;
    if (play) { ev.preventDefault(); playVideo(play); return; }
    if (ev.target.tagName === 'IMG' && ev.target.classList.contains('org-image')) { ev.preventDefault(); showImage(ev.target); return; }
    if (ev.target.tagName === 'VIDEO' || (ev.target.closest && ev.target.closest('.org-video'))) return;
    if (ev.target.classList && ev.target.classList.contains('dv-check')) { toggleQueryTask(ev.target); return; }
    // tabelele generate de interogări se sortează, nu se editează
    if (ev.target.closest && ev.target.closest('.dv-table,.dv-filter')) { var th = ev.target.closest('.dv-table th'); if (th) sortQueryTable(th); return; }
    var todoEl = ev.target.closest ? ev.target.closest('.org-todo[data-line]') : null;
    if (todoEl) { ev.preventDefault(); cycleTodoAtLine(parseInt(todoEl.getAttribute('data-line'), 10)); return; }
    if (ev.target.closest && ev.target.closest('.live-block-editor,.table-toolbar')) return;
    var propTd = ev.target.closest ? ev.target.closest('.org-properties td') : null;
    if (propTd) { editPropertyCell(propTd); return; }
    var tableWrap = ev.target.closest ? ev.target.closest('.org-table-wrap') : null;
    if (tableWrap) {
      var cell = ev.target.closest('th,td');
      if (cell) { showTableToolbar(tableWrap, cell); return; }
    } else {
      closeTableToolbar();
    }
    if (liveEnabled && ev.target.closest && !ev.target.closest('input,button')) {
      var blk = ev.target.closest('[data-start-line]');
      if (blk && blk !== preview) { openLiveBlockEditor(blk); return; }
    }
    var h = ev.target.closest ? ev.target.closest('.org-headline') : null;
    if (h && !ev.target.closest('a,input,button')) {
      var level = parseInt(h.getAttribute('data-level'), 10);
      var n = h.nextElementSibling;
      while (n) {
        var isHead = n.classList && n.classList.contains('org-headline');
        var lvl = isHead ? parseInt(n.getAttribute('data-level'), 10) : 99;
        if (isHead && lvl <= level) break;
        n.classList.toggle('folded-hide');
        n = n.nextElementSibling;
      }
    }
  });

  /* ---------------- modal: agendă & graf ---------------- */
  var modalReturnFocus = null, paletteQuery = '';
  function openModal(kind, arg) {
    if (overlay.hidden) modalReturnFocus = document.activeElement;
    modalKind = kind;
    overlay.hidden = false;
    $('modal').setAttribute('data-kind', kind);
    if (kind === 'agenda') { modalTitle.textContent = t('agendaTitle'); renderAgenda(); }
    if (kind === 'graph') { modalTitle.textContent = t('graphTitle'); renderGraph(); }
    if (kind === 'palette') { paletteQuery = typeof arg === 'string' ? arg : ''; modalTitle.textContent = t('paletteTitle'); renderPalette(paletteQuery); }
    if (kind === 'about') { modalTitle.textContent = t('aboutTitle'); renderAbout(); }
    if (kind === 'settings') { modalTitle.textContent = t('settingsTitle'); renderSettings(); }
    if (kind === 'drive') { modalTitle.textContent = 'Google Drive'; renderDrive(); }
    if (kind === 'newnote') { modalTitle.textContent = t('newNote').replace('＋ ', ''); renderNewNote(); }
    if (kind === 'capture') { modalTitle.textContent = t('captureTitle'); renderCapture(); }
    if (kind === 'calendar') { modalTitle.textContent = t('dailyTitle'); renderCalendar(); }
    if (kind === 'kanban') { modalTitle.textContent = 'Kanban'; renderKanban(); }
    if (kind === 'plan') { modalTitle.textContent = lang === 'ro' ? 'Planificare' : 'Planning'; renderPlan(); }
    if (kind === 'shortcuts') { modalTitle.textContent = lang === 'ro' ? 'Comenzi rapide' : 'Keyboard shortcuts'; renderShortcuts(); }
    if (kind === 'history') { modalTitle.textContent = lang === 'ro' ? 'Istoric versiuni' : 'Version history'; renderHistory(); }
    if (kind === 'boardexport') { modalTitle.textContent = lang === 'ro' ? 'Exportă tabla' : 'Export the board'; renderBoardExport(arg); }
    if (kind === 'replace') {
      if (arg === 'vault' || arg === 'note') replaceState.scope = arg;
      if (!replaceState.query && searchEl && searchEl.value.trim() && !/[:"]/.test(searchEl.value)) replaceState.query = searchEl.value.trim();
      modalTitle.textContent = t('replaceTitle');
      renderReplace();
    }
    setTimeout(function () {
      if (overlay.hidden || modalKind !== kind) return;
      if (!modal.contains(document.activeElement)) {
        try { $('modalClose').focus(); } catch (e) { /* noop */ }
      }
    }, 0);
  }

  function showSidebarView(which) {
    var explorer = $('explorerView'), scm = $('scmView');
    if (explorer) explorer.hidden = which !== 'explorer';
    if (scm) scm.hidden = which !== 'scm';
    $('app').classList.remove('left-collapsed');
    syncPanels();
  }

  function isoOfDate(d) {
    function p(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function templateForKind(base, kind) {
    var ro = lang === 'ro';
    var iso = isoOfDate(new Date());
    var head = '#+TITLE: ' + base + '\n#+DATE: <' + iso + '>\n\n';
    if (kind === 'meeting') {
      return head + '* ' + (ro ? 'Scop' : 'Purpose') + '\n\n* ' + (ro ? 'Discuții' : 'Discussion') + '\n- \n\n* ' +
        (ro ? 'Decizii' : 'Decisions') + '\n\n* TODO ' + (ro ? 'Acțiuni' : 'Actions') + '\n- [ ] \n';
    }
    if (kind === 'project') {
      return head + '* TODO ' + (ro ? 'Primul pas al proiectului' : 'Project first step') + '\nSCHEDULED: <' + iso + '>\n' +
        ':PROPERTIES:\n:Owner:\n:Deadline:\n:END:\n\n* ' + (ro ? 'Note' : 'Notes') + '\n- [ ] \n';
    }
    if (kind === 'daily') {
      return head + '* TODO ' + (ro ? 'Planul zilei' : 'Plan for today') + '\n- [ ] ' + t('templateTask') +
        '\n\n* ' + (ro ? 'Jurnal' : 'Journal') + '\n';
    }
    if (kind === 'reading') {
      return head + ':PROPERTIES:\n:Author:\n:Pages:\n:END:\n\n* ' + (ro ? 'Idei' : 'Ideas') + '\n- \n\n* ' +
        (ro ? 'Citate' : 'Quotes') + '\n#+BEGIN_QUOTE\n\n#+END_QUOTE\n';
    }
    return templateFor(base);
  }

  function renderNewNote() {
    modalBody.innerHTML = '';
    var lbl = el('label', '', t('newPrompt') + (lang === 'ro' ? ' Poți scrie și „Folder/Notă”.' : ' You can also write “Folder/Note”.'));
    lbl.style.cssText = 'display:block;color:var(--muted);font-size:13px;margin-bottom:6px';
    var inp = el('input', 'capture-text', '');
    inp.type = 'text'; inp.value = lang === 'ro' ? 'Nota nouă' : 'New note';
    inp.style.minHeight = 'auto'; inp.style.padding = '9px 11px';
    var tplLbl = el('label', '', t('tplBlank') ? (lang === 'ro' ? 'Șablon' : 'Template') : 'Template');
    tplLbl.style.cssText = 'display:block;color:var(--muted);font-size:13px;margin:12px 0 6px';
    var sel = el('select', 'capture-text', '');
    sel.style.minHeight = 'auto'; sel.style.padding = '8px 10px';
    [['blank', t('tplBlank')], ['meeting', t('tplMeeting')], ['project', t('tplProject')], ['daily', t('tplDaily')], ['reading', t('tplReading')]]
      .forEach(function (kv) { var o = el('option', '', kv[1]); o.value = kv[0]; sel.appendChild(o); });
    var actions = el('div', 'live-actions', '');
    actions.style.cssText = 'display:flex;justify-content:flex-end;margin-top:14px';
    var createBtn = el('button', 'btn small primary', t('newNote').replace('＋ ', ''));
    createBtn.type = 'button';
    createBtn.addEventListener('click', async function () {
      var name = normalizeName(inp.value);
      if (!name) { inp.focus(); return; }
      var hit = takenName(name);
      if (hit) { closeModal(); openFile(hit); return; }
      files[name] = templateForKind(displayName(name), sel.value);
      await writeVaultFile(name, files[name]);
      closeModal();
      openFile(name);
      if (sel.value === 'daily' || sel.value === 'meeting') { setView('editor'); editor.focus(); }
    });
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') createBtn.click(); });
    actions.appendChild(createBtn);
    modalBody.appendChild(lbl); modalBody.appendChild(inp);
    modalBody.appendChild(tplLbl); modalBody.appendChild(sel); modalBody.appendChild(actions);
    setTimeout(function () { inp.focus(); inp.select(); }, 40);
  }

  function renderCapture() {
    modalBody.innerHTML = '';
    var ta = el('textarea', 'capture-text', '');
    ta.placeholder = t('capturePh');
    var row = el('div', 'capture-row', '');
    row.appendChild(el('span', '', t('captureDest')));
    var dest = el('input', '', '');
    dest.type = 'text'; dest.value = 'Inbox.org';
    var saveBtn = el('button', 'btn small primary', lang === 'ro' ? 'Capturează' : 'Capture');
    saveBtn.type = 'button';
    row.appendChild(dest); row.appendChild(saveBtn);
    modalBody.appendChild(ta); modalBody.appendChild(row);
    saveBtn.addEventListener('click', async function () {
      var text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      var rel = normalizeName(dest.value) || 'Inbox.org';
      rel = takenName(rel) || rel;
      if (files[rel] == null) files[rel] = templateFor(displayName(rel));
      var lines = text.split('\n');
      var entry;
      if (/^\s*(\*+\s|- \[)/.test(lines[0])) entry = text;
      else entry = '* TODO ' + lines[0] + (lines.length > 1 ? '\n' + lines.slice(1).join('\n') : '');
      files[rel] = files[rel].replace(/\n?$/, '\n') + entry.replace(/\n?$/, '') + '\n';
      await writeVaultFile(rel, files[rel]);
      saveStore(); renderFileList(searchEl.value || '');
      closeModal();
      saveStatus.textContent = '✓ ' + rel;
      showToast((lang === 'ro' ? 'Capturat în ' : 'Captured in ') + rel);
      if (active === rel) { editor.value = files[rel]; updatePreview(); }
    });
    setTimeout(function () { ta.focus(); }, 40);
  }

  async function openDailyNote(dateObj) {
    var iso = isoOfDate(dateObj);
    var dest = takenName('Daily/' + iso + '.org') || 'Daily/' + iso + '.org';
    if (files[dest] == null) {
      files[dest] = templateForKind(iso, 'daily');
      await writeVaultFile(dest, files[dest]);
      saveStore(); renderFileList(searchEl.value || '');
    }
    openFile(dest);
    setView('editor');
    editor.focus();
  }
  // Tot ce are dată în [fromIso, toIso]: notițe zilnice, notițe cu #+DATE:, SCHEDULED/DEADLINE (cu repetări).
  function collectDayItems(fromIso, toIso) {
    var out = {};
    function add(iso, it) { (out[iso] = out[iso] || []).push(it); }
    Object.keys(files).forEach(function (name) {
      var dm = /(\d{4}-\d{2}-\d{2})\.org$/i.exec(name), tx = files[name];
      if (dm && dm[1] >= fromIso && dm[1] <= toIso) add(dm[1], { kind: 'daily', name: name, line: 0, title: displayName(name) });
      var dd = !dm && /^#\+DATE:\s*[<\[](\d{4}-\d{2}-\d{2})/mi.exec(tx);
      if (dd && dd[1] >= fromIso && dd[1] <= toIso) add(dd[1], { kind: 'dated', name: name, line: 0, title: displayName(name) });
      Org.parseAgendaItems(tx).forEach(function (it) {
        if (it.keyword && Org.DONE_KEYWORDS.indexOf(it.keyword) > -1) return;
        ['scheduled', 'deadline'].forEach(function (k) {
          if (!it[k]) return;
          Org.expandRepeats(it[k], fromIso, toIso).forEach(function (iso) {
            add(iso, { kind: k, name: name, line: it.line, title: it.title, keyword: it.keyword, priority: it.priority });
          });
        });
      });
    });
    return out;
  }
  // „28 dec.” în loc de 2026-12-28; anul apare doar când e altul
  function dateChip(cls, deadline, iso) {
    var s = icoSpan(cls, deadline ? '⏰' : '📅'), d = new Date(iso + 'T00:00'), far = d.getFullYear() !== new Date().getFullYear();
    s.appendChild(document.createTextNode(isNaN(d) ? iso : d.toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', { day: 'numeric', month: 'short', year: far ? 'numeric' : undefined })));
    s.title = iso;
    return s;
  }
  function dayItemButton(it) {
    var b = el('button', 'agenda-item day-' + it.kind, '');
    var icon = { daily: '▤', dated: '▤', scheduled: '📅', deadline: '⏰' }[it.kind] || '';
    b.appendChild(icoSpan('day-icon', icon));
    if (it.keyword) b.appendChild(el('span', 'org-todo org-todo-' + it.keyword.toLowerCase(), it.keyword));
    b.appendChild(el('span', '', it.title || t('untitled')));
    if (displayName(it.name) !== it.title) b.appendChild(el('small', '', displayName(it.name)));
    b.title = (it.title || '') + ' — ' + it.name;
    b.addEventListener('click', function () { if (modalKind) closeModal(); openFile(it.name, it.line); });
    return b;
  }
  function calOpts() {
    var o = { weekStart: 1, weekNums: false };
    try { var s = JSON.parse(localStorage.getItem('orgvault.cal') || '{}'); if (s.weekStart === 0) o.weekStart = 0; o.weekNums = !!s.weekNums; } catch (e) { /* noop */ }
    return o;
  }
  function isoWeek(d) {
    var x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = x.getUTCDay() || 7;
    x.setUTCDate(x.getUTCDate() + 4 - n);
    return Math.ceil(((x - Date.UTC(x.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  }
  var rightCalTimer = 0;
  function scheduleRightCal() { clearTimeout(rightCalTimer); rightCalTimer = setTimeout(function () { renderCalendar($('rightCal'), true); }, 500); }
  function renderCalendar(target, compact) {
    var host = target && target.nodeType === 1 ? target : modalBody;
    host.innerHTML = '';
    var opts = calOpts();
    var now = new Date();
    var view = { y: now.getFullYear(), m: now.getMonth() }, selected = isoOfDate(now);
    var box = el('div', compact ? 'cal-compact-box' : '', '');
    host.appendChild(box);
    function draw() {
      box.innerHTML = '';
      var locale = lang === 'ro' ? 'ro-RO' : 'en-GB';
      var head = el('div', 'cal-head', '');
      var prev = el('button', 'btn small', '‹'); prev.type = 'button';
      var title = el('strong', 'cal-title', '');
      title.appendChild(document.createTextNode(new Date(view.y, view.m, 1).toLocaleDateString(locale, { month: 'long' }) + ' '));
      title.appendChild(el('span', 'cal-year', String(view.y)));
      var next = el('button', 'btn small', '›'); next.type = 'button';
      var todayBtn = el('button', 'btn small cal-today-btn', lang === 'ro' ? 'AZI' : 'TODAY'); todayBtn.type = 'button';
      prev.addEventListener('click', function () { view.m--; if (view.m < 0) { view.m = 11; view.y--; } draw(); });
      next.addEventListener('click', function () { view.m++; if (view.m > 11) { view.m = 0; view.y++; } draw(); });
      todayBtn.addEventListener('click', function () { view.y = now.getFullYear(); view.m = now.getMonth(); selected = isoOfDate(now); draw(); });
      var nav = el('span', 'cal-nav', ''); nav.appendChild(prev); nav.appendChild(todayBtn); nav.appendChild(next);
      head.appendChild(title); head.appendChild(nav);
      box.appendChild(head);
      var days = new Date(view.y, view.m + 1, 0).getDate();
      var items = collectDayItems(isoOfDate(new Date(view.y, view.m, 1)), isoOfDate(new Date(view.y, view.m, days)));
      var grid = el('div', 'cal-grid' + (opts.weekNums ? ' wk' : ''), '');
      function focusDay(iso) {
        var b = box.querySelector('.cal-day[data-iso="' + iso + '"]');
        if (b) { try { b.focus(); } catch (e) { /* noop */ } }
      }
      grid.addEventListener('keydown', function (ev) {
        var cell = ev.target && ev.target.closest ? ev.target.closest('.cal-day') : null;
        if (!cell) return;
        var delta = ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowUp' ? -7 : ev.key === 'ArrowDown' ? 7 : 0;
        if (!delta) return;
        ev.preventDefault();
        var cur = new Date(selected + 'T00:00:00');
        var nxt = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + delta);
        selected = isoOfDate(nxt);
        if (nxt.getMonth() !== view.m || nxt.getFullYear() !== view.y) { view.y = nxt.getFullYear(); view.m = nxt.getMonth(); }
        draw();
        focusDay(selected);
      });
      var dn = lang === 'ro' ? ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
      if (opts.weekStart === 0) dn.unshift(dn.pop());
      if (opts.weekNums) grid.appendChild(el('div', 'cal-dow', ''));
      dn.forEach(function (d) { grid.appendChild(el('div', 'cal-dow', d)); });
      var offset = (new Date(view.y, view.m, 1).getDay() - opts.weekStart + 7) % 7;
      var cells = Math.ceil((offset + days) / 7) * 7;
      var outItems = collectDayItems(isoOfDate(new Date(view.y, view.m, 1 - offset)), isoOfDate(new Date(view.y, view.m, cells - offset)));
      for (var d = 1 - offset; d < cells - offset + 1; d++) {
        (function (dayNum) {
          var dt = new Date(view.y, view.m, dayNum), outside = dayNum < 1 || dayNum > days;
          if (opts.weekNums && (dayNum - 1 + offset) % 7 === 0) grid.appendChild(el('div', 'cal-wk', String(isoWeek(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + (opts.weekStart === 1 ? 3 : 4))))));
          var iso = isoOfDate(dt), list = (outside ? outItems : items)[iso] || [];
          var b = el('button', 'cal-day' + (outside ? ' out' : '') + (iso === isoOfDate(now) ? ' today' : '') + (iso === selected ? ' selected' : ''), '');
          b.type = 'button';
          b.setAttribute('data-iso', iso);
          b.setAttribute('aria-pressed', iso === selected ? 'true' : 'false');
          if (iso === isoOfDate(now)) b.setAttribute('aria-current', 'date');
          var aria = dt.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
            (list.length ? ' — ' + list.length + (lang === 'ro' ? ' elemente' : ' items') : '');
          b.setAttribute('aria-label', aria); b.title = aria;
          b.appendChild(el('span', '', String(dt.getDate())));
          if (list.length) {
            var dots = el('span', 'cal-dots', '');
            var kinds = {};
            list.forEach(function (x) { kinds[x.kind] = 1; });
            Object.keys(kinds).forEach(function (k) { dots.appendChild(el('i', 'dot-' + k, '')); });
            b.appendChild(dots);
          }
          b.addEventListener('click', function () { selected = iso; if (outside) { view.y = dt.getFullYear(); view.m = dt.getMonth(); } draw(); focusDay(selected); });
          grid.appendChild(b);
        })(d);
      }
      box.appendChild(grid);
      var panel = el('div', 'cal-panel', '');
      var sd = new Date(selected + 'T00:00:00');
      var ph = el('div', 'cal-panel-head', '');
      ph.appendChild(el('strong', '', sd.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })));
      var hasDaily = !!takenName('Daily/' + selected + '.org');
      var dailyBtn = el('button', 'btn small primary', hasDaily ? (lang === 'ro' ? 'Deschide jurnalul zilei' : 'Open daily note') : (lang === 'ro' ? '＋ Jurnal pentru această zi' : '＋ Daily note for this day'));
      dailyBtn.type = 'button';
      dailyBtn.addEventListener('click', function () { if (!compact) closeModal(); openDailyNote(sd); });
      ph.appendChild(dailyBtn);
      panel.appendChild(ph);
      var dayList = collectDayItems(selected, selected)[selected] || [];
      if (!dayList.length) panel.appendChild(el('p', 'empty', lang === 'ro' ? 'Nimic planificat și nicio notiță pentru această zi.' : 'Nothing planned and no notes for this day.'));
      dayList.forEach(function (it) { panel.appendChild(dayItemButton(it)); });
      var legend = el('div', 'cal-legend', '');
      legend.innerHTML = '<span><i class="dot-daily"></i>' + (lang === 'ro' ? 'jurnal' : 'daily') + '</span><span><i class="dot-dated"></i>' + (lang === 'ro' ? 'notiță cu dată' : 'dated note') +
        '</span><span><i class="dot-scheduled"></i>SCHEDULED</span><span><i class="dot-deadline"></i>DEADLINE</span>';
      if (!compact) panel.appendChild(legend);
      box.appendChild(panel);
    }
    draw();
    if (host && host.id === 'rightCal') {
      var todayIso = isoOfDate(new Date());
      var todayN = (collectDayItems(todayIso, todayIso)[todayIso] || []).length;
      setCounter('rtabCalCount', todayN);
    }
  }

  var kanbanScope = 'note';
  try { kanbanScope = localStorage.getItem('orgvault.kanban') || 'note'; } catch (e) { /* noop */ }
  // Kanban = titluri cu stare TODO/DOING/…; mutarea unui card schimbă starea în fișier (rămâne text Org, intră în git).
  function kanbanCards() {
    var names = kanbanScope === 'note' ? [active] : taskNames().sort(), cards = [];
    names.forEach(function (name) {
      var lines = String(name === active ? editor.value : files[name] || '').split('\n');
      lines.forEach(function (line, i) {
        var m = /^(\*+)\s+(TODO|DOING|NEXT|WAITING|WAIT|MAYBE|DONE|CANCELLED|CANCELED)\s+(.*)$/.exec(line);
        if (!m) return;
        var rest = m[3], tags = [], pri = '';
        var tm = /\s+(:[\w@#%:]+:)\s*$/.exec(rest);
        if (tm) { tags = tm[1].split(':').filter(Boolean); rest = rest.slice(0, tm.index); }
        var pm = /^\[#([A-Z])\]\s*/.exec(rest); if (pm) { pri = pm[1]; rest = rest.slice(pm[0].length); }
        var plan = /(DEADLINE|SCHEDULED):\s*<(\d{4}-\d{2}-\d{2})/.exec(lines[i + 1] || '');
        var done = 0, total = 0;
        for (var k = i + 1; k < lines.length && !/^\*+\s/.test(lines[k]); k++) {
          var box = /^\s*[-+]\s+\[([ xX-])\]/.exec(lines[k]);
          if (box) { total++; if (/x/i.test(box[1])) done++; }
        }
        cards.push({ progress: total ? done + '/' + total : '', name: name, line: i, kw: m[2], title: Org.plainText(rest.replace(/\[\d*\/\d*\]|\[\d*%\]/g, '')).trim(), tags: tags, pri: pri, plan: plan ? { k: plan[1], d: plan[2] } : null });
      });
    });
    return cards;
  }
  function moveKanbanCard(c, kw) {
    if (c.kw === kw) return;
    var isAct = c.name === active, lines = String(isAct ? editor.value : files[c.name]).split('\n');
    if (!setTodoInLines(lines, c.line, kw)) return;
    var txt = lines.join('\n');
    if (isAct) { editor.value = txt; onContentChanged(); }
    else { files[c.name] = txt; writeVaultFile(c.name, txt); saveStore(); }
    renderKanban();
  }
  var kanbanQuery = '';
  function cardMatches(c) {
    var q = fold(kanbanQuery.trim());
    return !q || fold([c.title, c.tags.join(' '), displayName(c.name), c.pri].join(' ')).indexOf(q) > -1;
  }
  // întâi cele cu dată (cea mai apropiată), apoi după prioritate
  function cardOrder(a, b) {
    var da = a.plan ? a.plan.d : '9999', db = b.plan ? b.plan.d : '9999';
    if (da !== db) return da < db ? -1 : 1;
    return (a.pri || 'Z').localeCompare(b.pri || 'Z');
  }
  function renderKanban() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro', cards = kanbanCards(), today = isoOfDate(new Date());
    var bar = el('div', 'kb-bar', ''), seg = el('div', 'seg', '');
    [['note', ro ? 'Notița curentă' : 'Current note'], ['vault', ro ? 'Tot vault-ul' : 'Whole vault']].forEach(function (d) {
      var b = el('button', d[0] === kanbanScope ? 'active' : '', d[1]); b.type = 'button';
      b.addEventListener('click', function () { kanbanScope = d[0]; try { localStorage.setItem('orgvault.kanban', d[0]); } catch (e) { /* noop */ } renderKanban(); });
      seg.appendChild(b);
    });
    bar.appendChild(seg);
    var find = el('input', 'kb-search', ''); find.type = 'search'; find.id = 'kbSearch'; find.value = kanbanQuery;
    find.placeholder = ro ? 'Caută sarcină, etichetă, notiță…' : 'Search task, tag, note…';
    find.addEventListener('input', function () {
      kanbanQuery = find.value; renderKanban();
      var again = $('kbSearch'); again.focus(); again.setSelectionRange(again.value.length, again.value.length);
    });
    bar.appendChild(find);
    bar.appendChild(el('span', 'kb-hint', ro ? 'Trage cardurile între coloane · click deschide sarcina' : 'Drag cards between columns · click opens the task'));
    modalBody.appendChild(bar);
    var cols = ['TODO', 'DOING', 'DONE'];
    ['NEXT', 'WAITING', 'WAIT', 'MAYBE', 'CANCELLED', 'CANCELED'].forEach(function (k) { if (cards.some(function (c) { return c.kw === k; })) cols.splice(isDoneKw(k) ? cols.length : cols.length - 1, 0, k); });
    var board = el('div', 'kb-board', ''), dragged = null;
    cols.forEach(function (kw) {
      var mine = cards.filter(function (c) { return c.kw === kw && cardMatches(c); }).sort(cardOrder);
      var col = el('section', 'kb-col kb-' + kw.toLowerCase(), '');
      var head = el('header', '', '');
      head.appendChild(el('span', 'org-todo org-todo-' + kw.toLowerCase(), kw));
      head.appendChild(el('span', 'kb-count', String(mine.length)));
      var add = el('button', 'kb-add', '＋'); add.type = 'button'; add.title = ro ? 'Sarcină nouă în notița curentă' : 'New task in the current note';
      add.addEventListener('click', async function () {
        var title = await promptText(kw, ro ? 'Titlul sarcinii (se adaugă în notița curentă)' : 'Task title (added to the current note)', '');
        if (!title) return;
        editor.value = editor.value.replace(/\n*$/, '\n') + '* ' + kw + ' ' + String(title).trim() + '\n';
        onContentChanged(); renderKanban();
      });
      head.appendChild(add);
      col.appendChild(head);
      var list = el('div', 'kb-list', '');
      mine.forEach(function (c) {
        var card = el('article', 'kb-card' + (c.pri ? ' pri-' + c.pri.toLowerCase() : ''), '');
        card.draggable = true; card.tabIndex = 0;
        if (c.pri) card.appendChild(el('span', 'kb-pri', c.pri));
        card.appendChild(el('div', 'kb-title', c.title || t('untitled')));
        var meta = el('div', 'kb-meta', '');
        if (c.plan) meta.appendChild(dateChip('kb-date' + (c.plan.d < today && !isDoneKw(c.kw) ? ' overdue' : ''), c.plan.k === 'DEADLINE', c.plan.d));
        c.tags.forEach(function (tg) { meta.appendChild(el('span', 'org-tag', tg)); });
        if (c.progress) meta.appendChild(el('span', 'kb-progress', '☑ ' + c.progress));
        if (kanbanScope === 'vault') meta.appendChild(el('small', 'kb-file', displayName(c.name)));
        if (meta.childNodes.length) card.appendChild(meta);
        var acts = el('div', 'kb-acts', ''), at = cols.indexOf(kw);
        [[-1, '‹', ro ? 'Mută la stânga' : 'Move left'], [1, '›', ro ? 'Mută la dreapta' : 'Move right']].forEach(function (d) {
          var to = cols[at + d[0]];
          if (to) acts.appendChild(cardButton(d[1], d[2], function () { moveKanbanCard(c, to); }));
        });
        card.appendChild(acts);
        card.addEventListener('click', function () { closeModal(); openFile(c.name, c.line); });
        card.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') card.click(); });
        card.addEventListener('dragstart', function (ev) { dragged = c; card.classList.add('dragging'); ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', c.title); });
        card.addEventListener('dragend', function () { card.classList.remove('dragging'); });
        list.appendChild(card);
      });
      if (!mine.length) list.appendChild(el('div', 'kb-empty', ro ? 'Trage aici' : 'Drop here'));
      col.appendChild(list);
      col.addEventListener('dragover', function (ev) { if (dragged) { ev.preventDefault(); col.classList.add('over'); } });
      col.addEventListener('dragleave', function (ev) { if (!col.contains(ev.relatedTarget)) col.classList.remove('over'); });
      col.addEventListener('drop', function (ev) { ev.preventDefault(); col.classList.remove('over'); if (dragged) { var c = dragged; dragged = null; moveKanbanCard(c, kw); } });
      board.appendChild(col);
    });
    modalBody.appendChild(board);
    if (!cards.length) modalBody.appendChild(el('p', 'empty', ro ? 'Nicio sarcină. Scrie „* TODO …” într-o notiță sau folosește ＋.' : 'No tasks. Write "* TODO …" in a note or use ＋.'));
  }

  /* ---------------- planificare ---------------- */
  function cardButton(text, label, fn) {
    var b = el('button', 'kb-act', ''); b.type = 'button'; b.appendChild(icoSpan('', text));
    b.title = label; b.setAttribute('aria-label', label);
    b.addEventListener('click', function (ev) { ev.stopPropagation(); fn(); });
    b.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
    return b;
  }
  function planItems() {
    var out = [];
    taskNames().sort().forEach(function (name) {
      var tx = name === active ? editor.value : files[name];
      Org.parseAgendaItems(tx).forEach(function (it) {
        if (!it.keyword || isDoneKw(it.keyword)) return;
        var d = /\d{4}-\d{2}-\d{2}/.exec(it.scheduled || it.deadline || '');
        out.push({ name: name, line: it.line, title: it.title, kw: it.keyword, pri: it.priority || '', tags: it.tags || [], date: d ? d[0] : '', deadline: !it.scheduled && !!it.deadline });
      });
    });
    return out;
  }
  function hashText(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); }
  function calendarItems() {
    var out = [];
    taskNames().sort().forEach(function (name) {
      var tx = name === active ? editor.value : files[name];
      if (String(tx).indexOf('data:') === 0) return;
      Org.parseAgendaItems(tx).forEach(function (it) {
        if (it.keyword && isDoneKw(it.keyword)) return;
        [['scheduled', false], ['deadline', true]].forEach(function (kind) {
          var stamp = it[kind[0]], d = /(\d{4}-\d{2}-\d{2})/.exec(stamp || '');
          if (!d) return;
          var time = /\s(\d{1,2}:\d{2})/.exec(stamp), rep = /[.+]?\+(\d+)([dwmy])/.exec(stamp);
          out.push({ uid: hashText(name + '|' + it.title + '|' + kind[0]), title: it.title, date: d[1], time: time ? time[1] : '', deadline: kind[1], note: displayName(name), repeat: rep ? { n: +rep[1], unit: rep[2] } : null });
        });
      });
    });
    return out;
  }
  function exportCalendar() {
    var items = calendarItems();
    if (!items.length) { showToast(lang === 'ro' ? 'Nicio sarcină cu dată de exportat.' : 'No dated tasks to export.', 'err'); return; }
    downloadText('orgvault-calendar.ics', OrgIcs.build(items, null, lang), 'text/calendar;charset=utf-8');
    showToast((lang === 'ro' ? 'Sarcini exportate în calendar: ' : 'Tasks exported to calendar: ') + items.length);
  }
  function dayFromNow(n) { var d = new Date(); d.setDate(d.getDate() + n); return isoOfDate(d); }
  function planTo(item, iso) {
    var isAct = item.name === active, before = isAct ? editor.value : files[item.name];
    var after = Org.planTask(before, item.line, iso);
    if (after === before) return;
    if (isAct) { editor.value = after; onContentChanged(); }
    else { files[item.name] = after; writeVaultFile(item.name, after); saveStore(); }
    renderPlan();
  }
  function renderPlan() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro', today = dayFromNow(0), tomorrow = dayFromNow(1), week = dayFromNow(6), items = planItems(), dragged = null;
    var icsBtn = el('button', 'btn small plan-ics', ro ? 'Trimite în calendar (.ics)' : 'Send to calendar (.ics)');
    icsBtn.type = 'button'; icsBtn.addEventListener('click', exportCalendar); modalBody.appendChild(icsBtn);
    var buckets = [
      { id: 'late', label: ro ? 'Restante' : 'Overdue', has: function (d) { return d && d < today; } },
      { id: 'today', label: ro ? 'Azi' : 'Today', set: today, has: function (d) { return d === today; } },
      { id: 'tomorrow', label: ro ? 'Mâine' : 'Tomorrow', set: tomorrow, has: function (d) { return d === tomorrow; } },
      { id: 'week', label: ro ? 'Zilele următoare' : 'Coming days', set: dayFromNow(2), has: function (d) { return d > tomorrow && d <= week; } },
      { id: 'later', label: ro ? 'Mai târziu' : 'Later', set: dayFromNow(7), has: function (d) { return d > week; } },
      { id: 'none', label: ro ? 'Fără dată' : 'No date', set: null, has: function (d) { return !d; } }
    ];
    var todayCount = items.filter(function (i) { return i.date && i.date <= today; }).length;
    modalBody.appendChild(el('p', 'kb-hint', ro ? 'De făcut azi (cu restanțe): ' + todayCount + ' · Trage o sarcină sau folosește butoanele de pe card.' : 'Due today (incl. overdue): ' + todayCount + ' · Drag a task or use the card buttons.'));
    var board = el('div', 'kb-board plan-board', '');
    buckets.forEach(function (b) {
      var mine = items.filter(function (i) { return b.has(i.date); }).sort(function (x, y) { return (x.date || '9999').localeCompare(y.date || '9999') || (x.pri || 'Z').localeCompare(y.pri || 'Z'); });
      var col = el('section', 'kb-col plan-col', ''); col.setAttribute('data-bucket', b.id);
      var head = el('header', '', ''); head.appendChild(el('strong', '', b.label)); head.appendChild(el('span', 'kb-count', String(mine.length))); col.appendChild(head);
      var list = el('div', 'kb-list', '');
      mine.forEach(function (i) {
        var card = el('article', 'kb-card' + (i.pri ? ' pri-' + i.pri.toLowerCase() : ''), ''); card.draggable = true; card.tabIndex = 0;
        card.appendChild(el('div', 'kb-title', i.title || t('untitled')));
        var meta = el('div', 'kb-meta', '');
        if (i.date) meta.appendChild(dateChip('kb-date' + (i.date < today ? ' overdue' : ''), i.deadline, i.date));
        i.tags.forEach(function (tg) { meta.appendChild(el('span', 'org-tag', tg)); });
        meta.appendChild(el('small', 'kb-file', displayName(i.name)));
        card.appendChild(meta);
        var acts = el('div', 'kb-acts', '');
        [[ro ? 'Azi' : 'Today', today], [ro ? 'Mâine' : 'Tomorrow', tomorrow], ['+7', dayFromNow(7)]].forEach(function (d) {
          if (i.date !== d[1]) acts.appendChild(cardButton(d[0], d[0], function () { planTo(i, d[1]); }));
        });
        if (i.date && !i.deadline) acts.appendChild(cardButton('✕', ro ? 'Scoate data' : 'Remove date', function () { planTo(i, null); }));
        card.appendChild(acts);
        card.addEventListener('click', function () { closeModal(); openFile(i.name, i.line); });
        card.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') card.click(); });
        card.addEventListener('dragstart', function (ev) { dragged = i; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', i.title); });
        list.appendChild(card);
      });
      col.appendChild(list);
      if (b.set !== undefined) {
        col.addEventListener('dragover', function (ev) { if (dragged) { ev.preventDefault(); col.classList.add('over'); } });
        col.addEventListener('dragleave', function (ev) { if (!col.contains(ev.relatedTarget)) col.classList.remove('over'); });
        col.addEventListener('drop', function (ev) { ev.preventDefault(); if (dragged) { var i = dragged; dragged = null; planTo(i, b.set); } });
      }
      board.appendChild(col);
    });
    modalBody.appendChild(board);
    if (!items.length) modalBody.appendChild(el('p', 'empty', ro ? 'Nicio sarcină deschisă. Scrie „* TODO …” într-o notiță.' : 'No open tasks. Write "* TODO …" in a note.'));
  }

  function renderAbout() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro';
    var hero = el('div', 'about-hero', '');
    var logo = el('div', 'about-logo', '');
    var logoImg = el('img', '', ''); logoImg.src = 'electron/icon.svg'; logoImg.alt = '';
    logo.appendChild(logoImg);
    hero.appendChild(logo);
    var meta = el('div', '', '');
    meta.appendChild(el('h3', 'about-title', 'OrgVault'));
    meta.appendChild(el('div', 'about-ver', (ro ? 'Versiunea ' : 'Version ') + APP_VERSION + ''));
    hero.appendChild(meta);
    modalBody.appendChild(hero);
    String(t('aboutBody')).split('\n\n').forEach(function (para) {
      modalBody.appendChild(el('p', 'about-body', para));
    });
    var acts = el('div', 'about-actions', '');
    var bKeys = el('button', 'btn small primary', ro ? 'Comenzi rapide (F1)' : 'Keyboard shortcuts (F1)'); bKeys.type = 'button';
    bKeys.addEventListener('click', function () { openModal('shortcuts'); });
    var bSet = el('button', 'btn small', ro ? 'Setări' : 'Settings'); bSet.type = 'button';
    bSet.addEventListener('click', function () { openModal('settings'); });
    acts.appendChild(bKeys); acts.appendChild(bSet);
    modalBody.appendChild(acts);
  }

  function renderShortcuts() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro';
    var groups = [
      { title: ro ? 'Navigare' : 'Navigation', items: [
        [['Ctrl', 'O'], ro ? 'Paletă rapidă — deschide o notă' : 'Quick switcher — open a note'],
        [['Ctrl', 'Shift', 'P'], ro ? 'Paletă de comenzi (scrie ›)' : 'Command palette (type >)'],
        [['Ctrl', 'Shift', 'F'], ro ? 'Caută în tot vaultul' : 'Search the whole vault'],
        [['Ctrl', 'H'], ro ? 'Caută și înlocuiește în nota curentă' : 'Find and replace in the current note'],
        [['Ctrl', 'Shift', 'H'], ro ? 'Caută și înlocuiește în tot vaultul' : 'Find and replace in the whole vault'],
        [['/'], ro ? 'Sari la căutare' : 'Jump to search'],
        [['Ctrl', 'E'], ro ? 'Comută Randare ↔ Editor' : 'Toggle Render ↔ Edit'],
        [['F1'], ro ? 'Această listă de scurtături' : 'This shortcut list']
      ] },
      { title: ro ? 'Editare' : 'Editing', items: [
        [['Ctrl', 'B'], ro ? 'Aldin' : 'Bold'],
        [['Ctrl', 'I'], ro ? 'Cursiv' : 'Italic'],
        [['F2'], ro ? 'Redenumește / mută nota curentă' : 'Rename / move the current note'],
        [['Ctrl', 'S'], ro ? 'Salvează acum' : 'Save now'],
        [['Tab'], ro ? 'Celula următoare în tabel (realiniază)' : 'Next table cell (realigns)'],
        [['Shift', 'Tab'], ro ? 'Celula anterioară în tabel' : 'Previous table cell'],
        [['Enter'], ro ? 'Continuă lista sau caseta bifată' : 'Continue list or checkbox'],
        [['[', '['], ro ? 'Alege o notă din listă' : 'Pick a note from a list'],
        [['/'], ro ? 'Meniu slash în editor' : 'Slash menu in the editor']
      ] },
      { title: ro ? 'Instrumente' : 'Tools', items: [
        [['Ctrl', 'Alt', 'N'], ro ? 'Captură rapidă (global)' : 'Quick capture (global)'],
        [stickyHotkey().split('+'), ro ? 'Sticky nou (global, .exe)' : 'New sticky (global, .exe)'],
        [[ro ? 'Click-dreapta' : 'Right-click'], ro ? 'Meniu contextual pentru notițe, foldere, taburi' : 'Context menu for notes, folders, tabs'],
        [['Esc'], ro ? 'Închide dialogul / meniul' : 'Close dialog / menu']
      ] }
    ];
    var grid = el('div', 'shortcut-grid', '');
    groups.forEach(function (g) {
      var sec = el('section', 'shortcut-group', '');
      sec.appendChild(el('h3', '', g.title));
      g.items.forEach(function (it) {
        var row = el('div', 'shortcut-row', '');
        row.appendChild(el('span', 'shortcut-label', it[1]));
        var keys = el('span', 'shortcut-keys', '');
        it[0].forEach(function (k) { keys.appendChild(el('kbd', '', k)); });
        row.appendChild(keys);
        sec.appendChild(row);
      });
      grid.appendChild(sec);
    });
    modalBody.appendChild(grid);
  }

  function paletteCommands() {
    var ro = lang === 'ro';
    function c(icon, roL, enL, roH, enH, keys, run) {
      // comenzile care lucrează pe nota curentă o aduc întâi pe ecran, dacă e deschisă o tablă
      var go = NOTE_COMMANDS.indexOf(enL) === -1 ? run : function () { showNote(); run(); };
      return { icon: icon, label: ro ? roL : enL, hint: ro ? roH : enH, keys: keys || '', run: go };
    }
    var themes = ['obsidian', 'nord-night', 'default', 'tokyo-night', 'tokyo-storm', 'tokyo-day', 'city-lights', 'midnight'];
    var themeNames = { 'obsidian': 'Obsidian', 'nord-night': 'Nord Night', 'default': 'OrgVault Dark', 'tokyo-night': 'Tokyo Night', 'tokyo-storm': 'Tokyo Night Storm', 'tokyo-day': 'Tokyo Night Day', 'city-lights': 'City Lights', 'midnight': 'Midnight' };
    return [
      c('＋', 'Notă nouă', 'New note', 'Creează o notiță (cu șablon)', 'Create a note (with template)', '', function () { openModal('newnote'); }),
      c('⚡', 'Captură rapidă', 'Quick capture', 'Adaugă o idee în Inbox', 'Add an idea to Inbox', 'Ctrl+Alt+N', function () { openModal('capture'); }),
      c('📅', 'Jurnalul zilei', 'Today daily note', 'Deschide sau creează notița de azi', 'Open or create today note', '', function () { openDailyNote(new Date()); }),
      c('▦', 'Calendar', 'Calendar', 'Notițe și sarcini pe zile', 'Notes and tasks by day', '', function () { openModal('calendar'); }),
      c('☰', 'Agendă', 'Agenda', 'Următoarele 14 zile și restanțe', 'Next 14 days and overdue', '', function () { openModal('agenda'); }),
      c('◎', 'Planificare', 'Planning', 'Restanțe, azi, mâine, săptămâna', 'Overdue, today, tomorrow, week', '', function () { openModal('plan'); }),
      c('▥', 'Kanban', 'Kanban', 'Sarcini pe coloane', 'Tasks by column', '', function () { openModal('kanban'); }),
      c('◎', 'Graf de linkuri', 'Link graph', 'Relațiile dintre notițe', 'Connections between notes', '', function () { openModal('graph'); }),
      c('🔍', 'Caută în vault', 'Search vault', 'Filtre: tag: · todo: · path:', 'Filters: tag: · todo: · path:', 'Ctrl+Shift+F', focusSearch),
      c('⇄', 'Caută și înlocuiește', 'Find and replace', 'Nota curentă sau tot vaultul; text sau expresie regulată', 'Current note or whole vault; text or regex', 'Ctrl+H', function () { openModal('replace', 'note'); }),
      c('🕘', 'Istoric versiuni', 'Version history', 'Versiuni anterioare ale notei curente; previzualizare și restaurare', 'Earlier versions of the current note; preview and restore', '', function () { openModal('history'); }),
      c('⇧', 'Importă fișiere (.org / .md)', 'Import files (.org / .md)', 'Org Mode, Markdown sau Obsidian', 'Org Mode, Markdown or Obsidian', '', function () { $('importFiles').click(); }),
      c('▣', 'Inserează imagine sau video', 'Insert image or video', 'Din calculator; se copiază în vault', 'From your computer; copied into the vault', '', function () { $('insertImage').click(); }),
      c('▦', 'Inserează tabel din CSV', 'Insert table from CSV', 'Sau copiază celulele din Excel și apasă Ctrl+V', 'Or copy cells in Excel and press Ctrl+V', '', function () { $('insertImage').click(); }),
      c('▦', 'Aliniază tabelele', 'Align tables', 'Toate tabelele din nota curentă', 'Every table in the current note', '', function () { $('alignTablesBtn').click(); }),
      c('⇩', 'Export calendar (.ics)', 'Export calendar (.ics)', 'Sarcinile cu dată, pentru Outlook', 'Dated tasks, for Outlook', '', function () { exportCalendar(); }),
      c('▦', 'Canvas nou', 'New canvas', 'Tablă cu carduri și săgeți (.canvas)', 'Board with cards and arrows (.canvas)', '', function () { newCanvas(''); }),
      c('✎', 'Redenumește / mută nota', 'Rename / move note', 'Schimbă numele sau folderul', 'Change name or folder', 'F2', function () { askRename(currentDoc()); }),
      c('◐', 'Împărțit: editor + randare', 'Split: editor + render', 'Arată ambele panouri', 'Show both panes', '', function () { setView(currentView === 'split' ? 'preview' : 'split'); }),
      c('✎', 'Editează / Randare', 'Edit / Render', 'Comută modul de vizualizare', 'Toggle view mode', 'Ctrl+E', toggleEditRead),
      c('◉', 'Live Preview', 'Live preview', 'Editare pe blocuri în randare', 'Block editing in the rendered view', '', function () { setLiveEnabled(!liveEnabled); }),
      c('⇤', 'Arată / ascunde panoul stâng', 'Toggle left panel', 'Exploratorul de fișiere', 'File explorer', '', function () { $('app').classList.toggle('left-collapsed'); syncPanels(); }),
      c('⇥', 'Arată / ascunde panoul drept', 'Toggle right panel', 'Structură, backlinkuri, calendar', 'Outline, backlinks, calendar', '', function () { $('app').classList.toggle('right-collapsed'); syncPanels(); }),
      c('🗒', 'Sticky nou', 'New sticky note', 'Notiță plutitoare pe ecran', 'Floating note on screen', stickyHotkey(), function () { createSticky(); }),
      c('⇩', 'Salvează ca…', 'Save as…', 'Copiază nota curentă într-un fișier', 'Save a copy of the current note', '', function () { saveAsCurrentNote(); }),
      c('⇩', 'Export HTML', 'Export HTML', 'Fișier autonom cu imagini', 'Standalone file with images', '', function () { exportHTML(); }),
      c('⇩', 'Export Word (.docx)', 'Export Word (.docx)', 'Document Word editabil', 'Editable Word document', '', function () { exportWord(); }),
      c('⇩', 'Export PDF', 'Export PDF', 'Prin dialogul sistemului (.exe)', 'Via system dialog (.exe)', '', function () { exportPDF(); }),
      c('◑', 'Temă următoare', 'Next theme', 'Ciclu între temele aplicației', 'Cycle through app themes', '', function () {
        var next = themes[(themes.indexOf(currentTheme) + 1) % themes.length];
        applyTheme(next);
        showToast((ro ? 'Temă: ' : 'Theme: ') + themeNames[next]);
      }),
      c('☁', 'Google Drive', 'Google Drive', 'Conectare, folder și sincronizare', 'Connection, folder and sync', '', function () { openModal('drive'); }),
      c('⚙', 'Setări', 'Settings', 'Temă, vault, calendar, backup, sticky', 'Theme, vault, calendar, backup, stickies', '', function () { openModal('settings'); }),
      c('⌨', 'Comenzi rapide', 'Keyboard shortcuts', 'Toate scurtăturile aplicației', 'All app shortcuts', 'F1', function () { openModal('shortcuts'); }),
      c('?', 'Despre OrgVault', 'About OrgVault', 'Versiune și detalii', 'Version and details', '', function () { openModal('about'); })
    ];
  }

  function renderPalette(initial) {
    modalBody.innerHTML = '';
    var input = el('input', ''); input.id = 'paletteInput';
    input.type = 'text'; input.placeholder = t('palettePh'); input.setAttribute('autocomplete', 'off');
    input.value = initial || '';
    modalBody.appendChild(input);
    var hint = el('div', 'palette-hint', '');
    hint.innerHTML = lang === 'ro'
      ? '<span><kbd>&gt;</kbd> comenzi</span><span><kbd>↑</kbd><kbd>↓</kbd> alege</span><span><kbd>Enter</kbd> deschide</span><span><kbd>Esc</kbd> închide</span>'
      : '<span><kbd>&gt;</kbd> commands</span><span><kbd>↑</kbd><kbd>↓</kbd> select</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span>';
    modalBody.appendChild(hint);
    var list = el('div', 'palette-list', '');
    modalBody.appendChild(list);
    var items = [], sel = 0;
    function runItem(i) {
      var it = items[i]; if (!it) return;
      try { closeModal(); it.run(); } catch (e) { showToast(String(e && e.message || e), 'err'); }
    }
    function paint() {
      list.innerHTML = '';
      if (!items.length) {
        list.appendChild(el('div', 'empty palette-empty', lang === 'ro' ? 'Nicio potrivire. Încearcă alt nume sau scrie › pentru comenzi.' : 'No match. Try another name or type > for commands.'));
        return;
      }
      items.forEach(function (it, i) {
        var b = el('button', 'palette-hit' + (i === sel ? ' selected' : ''), '');
        b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', i === sel ? 'true' : 'false');
        b.appendChild(icoSpan('palette-ico', it.icon || (it.type === 'cmd' ? '›' : (it.type === 'heading' ? '#' : '▤'))));
        var main = el('span', 'palette-main', '');
        main.appendChild(el('span', 'palette-label', it.label));
        if (it.hint) main.appendChild(el('span', 'palette-sub', it.hint));
        b.appendChild(main);
        if (it.keys) b.appendChild(el('kbd', '', it.keys));
        else if (it.kind) b.appendChild(el('span', 'palette-kind', it.kind));
        b.addEventListener('mouseenter', function () { if (sel !== i) { sel = i; updateSel(); } });
        b.addEventListener('click', function () { runItem(i); });
        list.appendChild(b);
      });
    }
    function updateSel() {
      var rows = list.querySelectorAll('.palette-hit');
      Array.prototype.forEach.call(rows, function (r, i) {
        r.classList.toggle('selected', i === sel);
        r.setAttribute('aria-selected', i === sel ? 'true' : 'false');
        if (i === sel && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
      });
    }
    function fill() {
      var q = input.value;
      paletteQuery = q;
      var qf = fold(q.trim());
      items = [];
      if (/^\s*>/.test(q)) {
        var cq = fold(q.replace(/^\s*>\s*/, ''));
        paletteCommands().forEach(function (cmd) {
          if (!cq || fold(cmd.label + ' ' + cmd.hint + ' ' + cmd.keys).indexOf(cq) > -1) {
            items.push({ type: 'cmd', icon: cmd.icon, label: cmd.label, hint: cmd.hint, keys: cmd.keys, kind: '›', run: cmd.run });
          }
        });
      } else {
        var names = Object.keys(files).sort(function (a, b) { return a.localeCompare(b, lang === 'ro' ? 'ro' : 'en'); });
        if (!qf) {
          var ordered = tabs.filter(function (n) { return files[n]; });
          names.forEach(function (n) { if (ordered.indexOf(n) === -1) ordered.push(n); });
          ordered.slice(0, 30).forEach(function (name) {
            var isTab = tabs.indexOf(name) > -1;
            items.push({
              type: 'note', label: displayName(name), hint: folderOf(name), kind: isTab ? (lang === 'ro' ? 'deschisă' : 'open') : '',
              run: (function (nm) { return function () { openFile(nm); }; })(name)
            });
          });
        } else {
          var scored = [];
          names.forEach(function (name) {
            var disp = fold(displayName(name)), nm = fold(name), score = -1;
            if (disp.indexOf(qf) === 0) score = 0;
            else if (disp.indexOf(qf) > -1) score = 1;
            else if (nm.indexOf(qf) > -1) score = 2;
            if (score > -1) {
              scored.push({ score: score, type: 'note', label: displayName(name), hint: folderOf(name), run: (function (nm2) { return function () { openFile(nm2); }; })(name) });
            }
            var found = 0;
            Org.parseHeadings(files[name]).forEach(function (h) {
              if (found >= 4) return;
              if (fold(h.plainTitle).indexOf(qf) > -1) {
                found++;
                scored.push({
                  score: (disp.indexOf(qf) === 0 ? 0 : 2) + 0.5, type: 'heading', label: h.plainTitle || t('untitled'),
                  hint: baseName(name) + (h.keyword ? ' · ' + h.keyword : ''), kind: 'H' + h.level,
                  run: (function (nm3, ln) { return function () { openFile(nm3, ln); }; })(name, h.line)
                });
              }
            });
          });
          scored.sort(function (a, b) { return (a.score - b.score) || a.label.localeCompare(b.label, lang === 'ro' ? 'ro' : 'en'); });
          items = scored.slice(0, 40);
        }
      }
      sel = 0;
      paint();
    }
    input.addEventListener('input', fill);
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); if (items.length) { sel = (sel + 1) % items.length; updateSel(); } }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); if (items.length) { sel = (sel - 1 + items.length) % items.length; updateSel(); } }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (items[sel]) runItem(sel); else if (items[0]) runItem(0); }
    });
    fill();
    setTimeout(function () {
      input.focus();
      try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) { /* noop */ }
    }, 40);
  }
  function closeModal() {
    overlay.hidden = true; modalKind = null; modalBody.innerHTML = '';
    var rf = modalReturnFocus; modalReturnFocus = null;
    if (rf && rf.focus && document.contains(rf) && rf !== document.body) {
      try { rf.focus(); } catch (e) { /* noop */ }
    }
  }
  $('modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (ev) { if (ev.target === overlay) closeModal(); });

  /* ---------------- căutare și înlocuire (nota curentă / tot vaultul) ---------------- */
  var REPLACE_PREVIEW_LIMIT = 60;
  var replaceState = { query: '', replacement: '', scope: 'note', caseSensitive: false, wholeWord: false, regex: false };

  function replaceOptions() {
    return { regex: replaceState.regex, caseSensitive: replaceState.caseSensitive, wholeWord: replaceState.wholeWord };
  }
  function replaceableFiles() {
    return Object.keys(files).sort(function (a, b) { return a.localeCompare(b, lang === 'ro' ? 'ro' : 'en'); })
      .filter(function (n) { return /\.org$/i.test(n) && !/^data:/.test(String(files[n]).slice(0, 5)); });
  }
  function computeReplacePreview() {
    if (!replaceState.query) return { empty: true, total: 0, fileCount: 0, matches: [], truncated: false };
    var built = FindReplace.buildRegExp(replaceState.query, replaceOptions());
    if (built.error || !built.re) return { error: built.error || '', total: 0, fileCount: 0, matches: [], truncated: false };
    var total = 0, fileCount = 0, matches = [];
    if (replaceState.scope === 'vault') {
      replaceableFiles().forEach(function (name) {
        var text = name === active ? editor.value : files[name];
        var count = FindReplace.countMatches(text, built.re);
        if (!count) return;
        total += count; fileCount++;
        if (matches.length < REPLACE_PREVIEW_LIMIT) {
          FindReplace.collectMatches(text, built.re, REPLACE_PREVIEW_LIMIT - matches.length).forEach(function (m) {
            m.file = name; matches.push(m);
          });
        }
      });
    } else if (active && files[active] != null) {
      var cur = editor.value;
      var c = FindReplace.countMatches(cur, built.re);
      if (c) {
        total = c; fileCount = 1;
        FindReplace.collectMatches(cur, built.re, REPLACE_PREVIEW_LIMIT).forEach(function (m) { m.file = active; matches.push(m); });
      }
    }
    return { total: total, fileCount: fileCount, matches: matches, truncated: total > matches.length };
  }
  function updateReplacePreview() {
    var list = $('replacePreviewList'), countEl = $('replaceCount'), btn = $('replaceApplyBtn'), errEl = $('replaceError');
    if (!list || !countEl || !btn) return;
    var ro = lang === 'ro';
    var data = computeReplacePreview();
    list.innerHTML = ''; list.hidden = true;
    if (errEl) { errEl.hidden = !data.error; errEl.textContent = data.error ? t('replaceInvalid') + data.error : ''; }
    btn.textContent = t('replaceAll');
    if (data.error) {
      countEl.textContent = ro ? 'Expresie invalidă' : 'Invalid pattern';
      btn.disabled = true; return;
    }
    if (!replaceState.query) {
      countEl.textContent = t('replaceEmpty');
      btn.disabled = true; return;
    }
    if (!data.total) {
      countEl.textContent = t('replaceNone');
      btn.disabled = true; return;
    }
    btn.disabled = false;
    btn.textContent = t('replaceAll') + ' (' + data.total + ')';
    var scopeTxt;
    if (replaceState.scope === 'vault') {
      scopeTxt = ro
        ? data.fileCount + ' ' + (data.fileCount === 1 ? 'fișier' : 'fișiere')
        : data.fileCount + (data.fileCount === 1 ? ' file' : ' files');
    } else scopeTxt = ro ? 'nota curentă' : 'current note';
    countEl.textContent = ro
      ? data.total + (data.total === 1 ? ' potrivire în ' : ' potriviri în ') + scopeTxt
      : data.total + (data.total === 1 ? ' match in ' : ' matches in ') + scopeTxt;

    data.matches.forEach(function (m) {
      var row = el('button', 'replace-hit', '');
      row.type = 'button';
      row.title = ro ? 'Deschide la potrivire' : 'Open at match';
      row.appendChild(el('span', 'replace-hit-file', m.file + ':' + m.line + (m.column ? ':' + m.column : '')));
      var code = el('code', 'replace-hit-code', '');
      var line = String(m.lineText || '');
      var start = Math.max(0, m.colStart - 48);
      var end = Math.min(line.length, Math.max(m.colEnd, m.colStart) + 64);
      if (start > 0) code.appendChild(document.createTextNode('…'));
      code.appendChild(document.createTextNode(line.slice(start, m.colStart)));
      var mark = el('mark', '', line.slice(m.colStart, m.colEnd));
      if (!mark.textContent) mark.textContent = '\u200b';
      code.appendChild(mark);
      code.appendChild(document.createTextNode(line.slice(m.colEnd, end)));
      if (end < line.length) code.appendChild(document.createTextNode('…'));
      row.appendChild(code);
      row.addEventListener('click', function () {
        closeModal();
        openFile(m.file, Math.max(0, m.line - 1));
      });
      list.appendChild(row);
    });
    if (data.truncated) {
      var more = data.total - data.matches.length;
      list.appendChild(el('div', 'replace-more', ro ? '… și încă ' + more + ' potriviri' : '… and ' + more + ' more matches'));
    }
    list.hidden = !data.matches.length;
  }
  function renderReplace() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro';
    var wrap = el('div', 'replace-wrap', '');
    var fields = el('div', 'replace-fields', '');

    function addField(id, labelText, value, placeholder) {
      var lbl = el('label', 'replace-field', '');
      lbl.setAttribute('for', id);
      lbl.appendChild(el('span', 'replace-label', labelText));
      var inp = el('input', '', '');
      inp.id = id; inp.type = 'text'; inp.value = value; inp.placeholder = placeholder;
      inp.autocomplete = 'off'; inp.spellcheck = false;
      lbl.appendChild(inp);
      fields.appendChild(lbl);
      return inp;
    }
    var findInp = addField('replaceFind', t('replaceFind'), replaceState.query, t('replacePhFind'));
    var withInp = addField('replaceWith', t('replaceWith'), replaceState.replacement, t('replacePhWith'));
    wrap.appendChild(fields);

    var opts = el('div', 'replace-options', '');
    var scopeLbl = el('label', 'replace-scope', '');
    scopeLbl.appendChild(el('span', '', t('replaceScope') + ':'));
    var sel = el('select', '', '');
    sel.id = 'replaceScope';
    [['note', t('replaceScopeNote')], ['vault', t('replaceScopeVault')]].forEach(function (kv) {
      var o = el('option', '', kv[1]); o.value = kv[0]; if (replaceState.scope === kv[0]) o.selected = true; sel.appendChild(o);
    });
    scopeLbl.appendChild(sel);
    opts.appendChild(scopeLbl);

    function addCheck(id, key, label) {
      var lbl = el('label', 'replace-check', '');
      var cb = el('input', '', '');
      cb.type = 'checkbox'; cb.id = id; cb.checked = !!replaceState[key];
      cb.addEventListener('change', function () { replaceState[key] = cb.checked; updateReplacePreview(); });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', '', label));
      opts.appendChild(lbl);
      return cb;
    }
    addCheck('replaceCase', 'caseSensitive', t('replaceCase'));
    addCheck('replaceWord', 'wholeWord', t('replaceWord'));
    addCheck('replaceRegex', 'regex', t('replaceRegex'));
    wrap.appendChild(opts);

    var status = el('div', 'replace-status', '');
    var countEl = el('div', 'replace-count', ''); countEl.id = 'replaceCount'; countEl.setAttribute('aria-live', 'polite');
    var errEl = el('div', 'replace-error', ''); errEl.id = 'replaceError'; errEl.hidden = true; errEl.setAttribute('role', 'alert');
    status.appendChild(countEl); status.appendChild(errEl);
    wrap.appendChild(status);

    var list = el('div', 'replace-matches', ''); list.id = 'replacePreviewList'; list.hidden = true;
    wrap.appendChild(list);

    var actions = el('div', 'replace-actions', '');
    actions.appendChild(el('span', 'replace-hint', t('replaceHint')));
    actions.appendChild(el('span', 'replace-spacer', ''));
    var cancelBtn = el('button', 'btn small', t('cancel')); cancelBtn.type = 'button'; cancelBtn.id = 'replaceCancelBtn';
    cancelBtn.addEventListener('click', closeModal);
    var applyBtn = el('button', 'btn small primary', t('replaceAll')); applyBtn.type = 'button'; applyBtn.id = 'replaceApplyBtn';
    applyBtn.addEventListener('click', function () { applyReplaceAll(); });
    actions.appendChild(cancelBtn); actions.appendChild(applyBtn);
    wrap.appendChild(actions);

    wrap.appendChild(el('p', 'replace-footnote', ro
      ? 'Expresiile regulate folosesc sintaxa JavaScript ($1, $&, $$). Înlocuirea în tot vaultul cere confirmare și se scrie pe disc.'
      : 'Regular expressions use JavaScript syntax ($1, $&, $$). Replacing in the whole vault asks for confirmation and is written to disk.'));

    findInp.addEventListener('input', function () { replaceState.query = findInp.value; updateReplacePreview(); });
    withInp.addEventListener('input', function () { replaceState.replacement = withInp.value; updateReplacePreview(); });
    sel.addEventListener('change', function () { replaceState.scope = sel.value; updateReplacePreview(); });
    findInp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); withInp.focus(); withInp.select(); }
    });
    withInp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        var b = $('replaceApplyBtn');
        if (b && !b.disabled) b.click();
      }
    });

    modalBody.appendChild(wrap);
    updateReplacePreview();
    findInp.focus(); findInp.select(); // imediat: mai târziu ar muta cursorul în timp ce scrii
  }
  async function applyReplaceAll() {
    var ro = lang === 'ro';
    var built = FindReplace.buildRegExp(replaceState.query, replaceOptions());
    if (!built.re) return;
    if (replaceState.scope === 'vault') {
      var targets = [];
      replaceableFiles().forEach(function (name) {
        var text = name === active ? editor.value : files[name];
        var res = FindReplace.replaceAll(text, built.re, replaceState.replacement, replaceState.regex);
        if (res.count > 0) targets.push({ name: name, text: res.text, count: res.count });
      });
      if (!targets.length) { updateReplacePreview(); return; }
      var total = 0; targets.forEach(function (x) { total += x.count; });
      var lines = targets.slice(0, 8).map(function (x) {
        return '• ' + x.name + ' — ' + x.count + (ro ? (x.count === 1 ? ' potrivire' : ' potriviri') : (x.count === 1 ? ' match' : ' matches'));
      });
      if (targets.length > 8) lines.push('…');
      var ok = await confirmText(
        t('replaceConfirm'),
        (ro
          ? 'Înlocuiești ' + total + (total === 1 ? ' potrivire' : ' potriviri') + ' în ' + targets.length + (targets.length === 1 ? ' fișier' : ' fișiere') + '?'
          : 'Replace ' + total + (total === 1 ? ' match' : ' matches') + ' in ' + targets.length + (targets.length === 1 ? ' file' : ' files') + '?')
        + '\n' + lines.join('\n'),
        t('replaceAll')
      );
      if (!ok) return;
      var prevVault = {};
      targets.forEach(function (x) {
        var oldText = x.name === active ? editor.value : files[x.name];
        prevVault[x.name] = oldText;
        pushHistory(x.name, oldText, 'before-replace');
      });
      targets.forEach(function (x) { files[x.name] = x.text; });
      var activeChanged = !!(active && targets.some(function (x) { return x.name === active; }));
      if (activeChanged) {
        editor.value = files[active];
        updatePreview();
        updateCursorPos();
      }
      if (searchEl.value.trim()) onSearch();
      var activeWritten = false;
      for (var ti = 0; ti < targets.length; ti++) {
        var tgt = targets[ti];
        var okWrite = await writeVaultFile(tgt.name, tgt.text);
        if (okWrite && tgt.name === active) activeWritten = true;
      }
      if (activeWritten) lastDiskContent = files[active];
      saveStore();
      refreshGitStatus();
      closeModal();
      showToast(ro
        ? 'Înlocuite ' + total + (total === 1 ? ' potrivire' : ' potriviri') + ' în ' + targets.length + (targets.length === 1 ? ' fișier' : ' fișiere')
        : 'Replaced ' + total + (total === 1 ? ' match' : ' matches') + ' in ' + targets.length + (targets.length === 1 ? ' file' : ' files'), 'ok', {
        actionLabel: ro ? 'Anulează' : 'Undo',
        duration: 10000,
        onAction: async function () {
          await Promise.all(Object.keys(prevVault).map(async function (name) {
            files[name] = prevVault[name];
            await writeVaultFile(name, prevVault[name]);
          }));
          if (active && prevVault[active] != null) {
            editor.value = prevVault[active];
            lastDiskContent = prevVault[active];
            updatePreview();
            updateCursorPos();
          }
          saveStore();
          renderFileList(searchEl.value || '');
          if (searchEl.value.trim()) onSearch();
          refreshGitStatus();
          showToast(ro ? 'Înlocuire anulată' : 'Replace undone');
        }
      });
      return;
    }
    if (!active) return;
    var res2 = FindReplace.replaceAll(editor.value, built.re, replaceState.replacement, replaceState.regex);
    if (!res2.count) { updateReplacePreview(); return; }
    var prevNote = editor.value, noteName = active;
    pushHistory(noteName, prevNote, 'before-replace');
    editor.value = res2.text;
    files[noteName] = res2.text;
    updatePreview();
    updateCursorPos();
    if (searchEl.value.trim()) onSearch();
    var wrote = await writeVaultFile(noteName, res2.text);
    if (wrote) lastDiskContent = res2.text;
    saveStore();
    refreshGitStatus();
    closeModal();
    showToast(ro
      ? 'Înlocuite ' + res2.count + (res2.count === 1 ? ' potrivire' : ' potriviri') + ' în nota curentă'
      : 'Replaced ' + res2.count + (res2.count === 1 ? ' match' : ' matches') + ' in the current note', 'ok', {
      actionLabel: ro ? 'Anulează' : 'Undo',
      duration: 10000,
      onAction: async function () {
        if (files[noteName] == null) return;
        files[noteName] = prevNote;
        if (noteName === active) {
          editor.value = prevNote;
          updatePreview();
          updateCursorPos();
        }
        await writeVaultFile(noteName, prevNote);
        if (noteName === active) lastDiskContent = prevNote;
        saveStore();
        renderFileList(searchEl.value || '');
        if (searchEl.value.trim()) onSearch();
        refreshGitStatus();
        showToast(ro ? 'Înlocuire anulată' : 'Replace undone');
      }
    });
  }

  function renderAgendaDays() {
    var today = new Date(), todayIso = isoOfDate(today), end = new Date(today.getTime() + 13 * 86400000);
    var wrap = el('div', '', ''), items = collectDayItems(todayIso, isoOfDate(end));
    var overdue = [];
    taskNames().forEach(function (name) {
      Org.parseAgendaItems(files[name]).forEach(function (it) {
        if (it.keyword && Org.DONE_KEYWORDS.indexOf(it.keyword) > -1) return;
        ['deadline', 'scheduled'].forEach(function (k) {
          var p = it[k] && Org.parseTimestamp(it[k]);
          if (p && !p.repeater && Org.isoOf(p.y, p.m, p.d) < todayIso) overdue.push({ kind: k, name: name, line: it.line, title: it.title, keyword: it.keyword, priority: it.priority });
        });
      });
    });
    if (overdue.length) {
      var og = el('div', 'agenda-group', ''); og.appendChild(el('h3', '', '⏰ ' + t('overdue')));
      overdue.forEach(function (it) { og.appendChild(dayItemButton(it)); }); wrap.appendChild(og);
    }
    for (var i = 0; i < 14; i++) {
      var iso = isoOfDate(new Date(today.getTime() + i * 86400000)), list = items[iso];
      if (!list) continue;
      var g = el('div', 'agenda-group', '');
      g.appendChild(el('h3', '', new Date(iso + 'T00:00:00').toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (i === 0 ? ' — ' + (lang === 'ro' ? 'azi' : 'today') : '')));
      list.forEach(function (it) { g.appendChild(dayItemButton(it)); });
      wrap.appendChild(g);
    }
    if (!wrap.childNodes.length) wrap.appendChild(el('p', 'empty', lang === 'ro' ? 'Nimic planificat în următoarele 14 zile.' : 'Nothing planned for the next 14 days.'));
    return wrap;
  }
  var agendaMode = 'days';
  function renderAgenda() {
    modalBody.innerHTML = '';
    var tabs = el('div', 'agenda-tabs', '');
    [['days', lang === 'ro' ? 'Următoarele 14 zile' : 'Next 14 days'], ['files', lang === 'ro' ? 'Pe fișiere' : 'By file']].forEach(function (kv) {
      var b = el('button', 'btn small' + (agendaMode === kv[0] ? ' primary' : ''), kv[1]); b.type = 'button';
      b.addEventListener('click', function () { agendaMode = kv[0]; renderAgenda(); });
      tabs.appendChild(b);
    });
    modalBody.appendChild(tabs);
    if (agendaMode === 'days') { modalBody.appendChild(renderAgendaDays()); return; }
    var byFile = {};
    taskNames().sort().forEach(function (name) {
      var items = Org.parseAgendaItems(files[name]).slice();
      if (items.length) byFile[name] = items;
    });
    if (!Object.keys(byFile).length) { modalBody.appendChild(el('p', 'empty', t('noAgenda'))); return; }
    var order = { TODO: 0, DOING: 1, NEXT: 2, WAITING: 3, WAIT: 3, MAYBE: 4, DONE: 5, CANCELLED: 6, CANCELED: 6 };
    Object.keys(byFile).forEach(function (name) {
      var wrap = el('div', 'agenda-group', '');
      wrap.appendChild(el('h3', '', name));
      byFile[name].sort(function (x, y) {
        var dx = x.deadline || x.scheduled || '9999', dy = y.deadline || y.scheduled || '9999';
        if (dx !== dy) return dx < dy ? -1 : 1;
        return (order[x.keyword] != null ? order[x.keyword] : 7) - (order[y.keyword] != null ? order[y.keyword] : 7);
      }).forEach(function (it) {
        var dateStr = it.deadline || it.scheduled;
        var dm = dateStr ? /(\d{4}-\d{2}-\d{2})/.exec(dateStr) : null;
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var overdue = !!(dm && it.keyword !== 'DONE' && new Date(dm[1] + 'T00:00:00') < today);
        var b = el('button', 'agenda-item' + (overdue ? ' overdue' : ''), '');
        if (it.keyword) b.appendChild(el('span', 'org-todo org-todo-' + it.keyword.toLowerCase(), it.keyword));
        if (it.priority) b.appendChild(el('span', 'org-priority priority-' + it.priority.toLowerCase(), '#' + it.priority));
        b.appendChild(el('span', '', it.title || t('untitled')));
        var bits = [];
        if (overdue) bits.push('⏰ ' + t('overdue'));
        if (it.scheduled) bits.push('SCHEDULED ' + it.scheduled);
        if (it.deadline) bits.push('DEADLINE ' + it.deadline);
        if (it.tags && it.tags.length) bits.push(it.tags.map(function (x) { return ':' + x + ':'; }).join(' '));
        if (bits.length) b.appendChild(el('small', '', bits.join(' · ')));
        b.addEventListener('click', function () { closeModal(); openFile(name, it.line); });
        wrap.appendChild(b);
      });
      modalBody.appendChild(wrap);
    });
  }

  var graphOpts = { local: false, orphans: true };
  function renderGraph() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro';
    var names = Object.keys(files).filter(function (n) { return !/^data:/.test(String(files[n]).slice(0, 5)); }).sort();
    var idx = {}; names.forEach(function (n, i) { idx[n] = i; });
    var edges = [], seenEdge = {}, near = names.map(function () { return {}; });
    names.forEach(function (src) {
      linkTargets(files[src]).forEach(function (tg) {
        var dst = resolveLink(tg);
        if (!dst || dst === src || idx[dst] == null) return;
        var s = idx[src], d = idx[dst], k = Math.min(s, d) + '>' + Math.max(s, d);
        near[s][d] = near[d][s] = true;
        if (!seenEdge[k]) { seenEdge[k] = true; edges.push([s, d]); }
      });
    });
    var n = names.length, W = 1200, H = 720;
    var deg = near.map(function (o) { return Object.keys(o).length; });
    // culoare după folderul de la primul nivel
    var folderList = [];
    names.forEach(function (nm) { var f = nm.indexOf('/') > -1 ? nm.split('/')[0] : ''; if (folderList.indexOf(f) === -1) folderList.push(f); });
    folderList.sort(); // aceeași ordine pentru noduri și legendă
    var palette = ['var(--c3)', 'var(--c2)', 'var(--c5)', 'var(--c4)', 'var(--c6)', 'var(--c1)'];
    function colorOf(nm) { return palette[folderList.indexOf(nm.indexOf('/') > -1 ? nm.split('/')[0] : '') % palette.length]; }
    var pos = names.map(function (_, i) {
      var a = (i / Math.max(1, n)) * Math.PI * 2;
      return { x: W / 2 + Math.cos(a) * H * 0.36, y: H / 2 + Math.sin(a) * H * 0.36 };
    });
    for (var iter = 0; iter < 220 && n < 600; iter++) {
      var cool = 1 - iter / 260;
      for (var i2 = 0; i2 < n; i2++) for (var j2 = i2 + 1; j2 < n; j2++) {
        var dx = pos[i2].x - pos[j2].x, dy = pos[i2].y - pos[j2].y;
        var d2 = dx * dx + dy * dy + 1, d = Math.sqrt(d2), f = Math.min(30, 5200 / d2) * cool;
        pos[i2].x += dx / d * f; pos[i2].y += dy / d * f;
        pos[j2].x -= dx / d * f; pos[j2].y -= dy / d * f;
      }
      edges.forEach(function (e) {
        var aP = pos[e[0]], bP = pos[e[1]];
        var dx = bP.x - aP.x, dy = bP.y - aP.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var f = (d - 150) * 0.02 * cool;
        aP.x += dx / d * f; aP.y += dy / d * f; bP.x -= dx / d * f; bP.y -= dy / d * f;
      });
      pos.forEach(function (p) { p.x += (W / 2 - p.x) * 0.012; p.y += (H / 2 - p.y) * 0.016; });
    }

    var bar = el('div', 'kb-bar graph-bar', '');
    var find = el('input', 'kb-search', ''); find.type = 'search'; find.id = 'graphSearch'; find.placeholder = ro ? 'Caută o notă în graf…' : 'Find a note in the graph…';
    bar.appendChild(find);
    [['local', 'graphLocal', ro ? 'Doar nota curentă și vecinii' : 'Current note and neighbours'], ['orphans', 'graphOrphans', ro ? 'Arată notele fără linkuri' : 'Show unlinked notes']].forEach(function (o) {
      var lab = el('label', 'graph-opt', ''), box = el('input', '', ''); box.type = 'checkbox'; box.id = o[1]; box.checked = graphOpts[o[0]];
      box.addEventListener('change', function () { graphOpts[o[0]] = box.checked; paint(); });
      lab.appendChild(box); lab.appendChild(document.createTextNode(' ' + o[2])); bar.appendChild(lab);
    });
    var fit = el('button', 'btn small', ro ? 'Încadrează' : 'Fit'); fit.type = 'button'; bar.appendChild(fit);
    bar.appendChild(el('span', 'kb-hint', n + (ro ? ' note · ' : ' notes · ') + edges.length + (ro ? ' legături · trage, rotița = zoom' : ' links · drag, wheel to zoom')));
    modalBody.appendChild(bar);

    var svgNs = 'http://www.w3.org/2000/svg';
    function make(tag, attrs) { var e = document.createElementNS(svgNs, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
    var svg = make('svg', { 'class': 'graph-svg' }), view = { x: 0, y: 0, w: W, h: H };
    function applyView() { svg.setAttribute('viewBox', view.x + ' ' + view.y + ' ' + view.w + ' ' + view.h); }
    var lines = edges.map(function () { var ln = make('line', { 'class': 'graph-edge' }); svg.appendChild(ln); return ln; });
    var groups = names.map(function (name, i) {
      var g = make('g', { 'class': 'graph-node' + (name === active ? ' active' : ''), 'data-name': name, tabindex: '0', role: 'button', 'aria-label': displayName(name) });
      var title = make('title'); title.textContent = name + ' · ' + deg[i] + (ro ? ' legături' : ' links'); g.appendChild(title);
      var c = make('circle', { r: Math.min(22, 7 + deg[i] * 2.5) }); c.style.fill = name === active ? 'var(--accent)' : colorOf(name); g.appendChild(c);
      var tx = make('text'); tx.textContent = baseName(name).split('/').pop().slice(0, 28); g.appendChild(tx);
      g.addEventListener('mouseenter', function () { focusOn(function (k) { return k === i || near[i][k]; }, i); });
      g.addEventListener('mouseleave', function () { search(); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { closeModal(); openFile(name); } });
      g.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); startDrag(ev, i); });
      svg.appendChild(g); return g;
    });
    function place(i) {
      var p = pos[i], c = groups[i].querySelector('circle'), tx = groups[i].querySelector('text');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y);
      tx.setAttribute('x', p.x); tx.setAttribute('y', p.y + Number(c.getAttribute('r')) + 14);
      edges.forEach(function (e, k) {
        if (e[0] !== i && e[1] !== i) return;
        lines[k].setAttribute('x1', pos[e[0]].x); lines[k].setAttribute('y1', pos[e[0]].y);
        lines[k].setAttribute('x2', pos[e[1]].x); lines[k].setAttribute('y2', pos[e[1]].y);
      });
    }
    function visible(i) {
      var at = idx[active];
      if (graphOpts.local && at != null && i !== at && !near[at][i]) return false;
      return graphOpts.orphans || deg[i] > 0;
    }
    function fitView() {
      var shown = pos.filter(function (_, i) { return visible(i); });
      if (!shown.length) { view = { x: 0, y: 0, w: W, h: H }; return applyView(); }
      var xs = shown.map(function (p) { return p.x; }), ys = shown.map(function (p) { return p.y; });
      var x0 = Math.min.apply(null, xs) - 90, x1 = Math.max.apply(null, xs) + 90, y0 = Math.min.apply(null, ys) - 60, y1 = Math.max.apply(null, ys) + 70;
      var w = Math.max(x1 - x0, 500), h = Math.max(y1 - y0, 320);
      view = { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, w: w, h: h }; applyView();
    }
    function focusOn(keep, hot) {
      groups.forEach(function (g, i) { g.classList.toggle('dim', !keep(i)); });
      lines.forEach(function (ln, k) {
        var e = edges[k], on = hot == null ? keep(e[0]) && keep(e[1]) : e[0] === hot || e[1] === hot;
        ln.classList.toggle('dim', !on); ln.classList.toggle('hot', hot != null && on);
      });
    }
    function search() {
      var q = fold(find.value.trim());
      focusOn(function (i) { return !q || fold(names[i]).indexOf(q) > -1; });
    }
    function paint() {
      groups.forEach(function (g, i) { g.style.display = visible(i) ? '' : 'none'; });
      lines.forEach(function (ln, k) { ln.style.display = visible(edges[k][0]) && visible(edges[k][1]) ? '' : 'none'; });
      fitView(); search();
    }
    // coordonate în graf pentru o poziție a mouse-ului
    function at(ev) {
      var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    function startDrag(ev, i) {
      var from = { x: ev.clientX, y: ev.clientY }, moved = false;
      var move = function (e) {
        if (!moved && Math.abs(e.clientX - from.x) + Math.abs(e.clientY - from.y) < 4) return;
        moved = true;
        if (i == null) {
          var k = view.w / svg.clientWidth; view.x -= (e.clientX - from.x) * k; view.y -= (e.clientY - from.y) * k; from = { x: e.clientX, y: e.clientY }; applyView();
        } else { var p = at(e); pos[i] = { x: p.x, y: p.y }; place(i); }
      };
      var up = function () {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
        if (!moved && i != null) { closeModal(); openFile(names[i]); }
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    }
    svg.addEventListener('pointerdown', function (ev) { startDrag(ev, null); });
    svg.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var p = at(ev), k = ev.deltaY > 0 ? 1.12 : 1 / 1.12;
      if (view.w * k < 200 || view.w * k > 8000) return;
      view = { x: p.x - (p.x - view.x) * k, y: p.y - (p.y - view.y) * k, w: view.w * k, h: view.h * k }; applyView();
    }, { passive: false });
    fit.addEventListener('click', fitView);
    find.addEventListener('input', search);
    modalBody.appendChild(svg);
    if (folderList.length > 1) {
      var legend = el('div', 'graph-legend', '');
      folderList.forEach(function (f) {
        var item = el('span', '', f || (ro ? 'rădăcină' : 'root')), dot = el('i', '', '');
        dot.style.background = palette[folderList.indexOf(f) % palette.length]; item.insertBefore(dot, item.firstChild); legend.appendChild(item);
      });
      modalBody.appendChild(legend);
    }
    names.forEach(function (_, i) { place(i); });
    paint();
  }


  /* ---------------- export HTML / PDF ---------------- */
  var EXPORT_CSS = [
    'body{margin:0;background:#fff;color:#222;font-family:"Segoe UI",system-ui,Arial,sans-serif}',
    '.org-preview.export{max-width:800px;margin:0 auto;padding:44px 28px 70px;line-height:1.7}',
    '.org-title{font-size:30px;line-height:1.25;border-bottom:2px solid #ddd;padding-bottom:12px}',
    '.org-meta-line{color:#777}.org-keyword{color:#777;font-family:Consolas,monospace;font-size:13px}',
    '.org-headline{line-height:1.3;margin:26px 0 10px;padding:7px 12px 7px 16px;border-radius:0 9px 9px 0;color:#222}',
    '.org-headline.level-1{font-size:23px;border-left:5px solid #e06c75;background:#fdf1f2}',
    '.org-headline.level-2{font-size:20px;border-left:5px solid #61afef;background:#eef6fe}',
    '.org-headline.level-3{font-size:17px;border-left:4px solid #98c379;background:#f2f8ee}',
    '.org-headline.level-4{font-size:16px;border-left:4px solid #e5c07b;background:#fdf6e7}',
    '.org-headline.level-5{font-size:15px;border-left:3px solid #c678dd}',
    '.org-headline.level-6{font-size:14px;border-left:3px solid #56b6c2}',
    '.org-headline.done .org-heading-title{color:#888;text-decoration:line-through}',
    '.org-todo{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:2px 8px;margin-right:9px;vertical-align:2px}',
    '.org-todo-todo,.org-todo-waiting,.org-todo-wait{background:#fbe4e6;color:#b03a43}',
    '.org-todo-doing{background:#e2effd;color:#2b6cb0}.org-todo-next{background:#fdf0d7;color:#9a6a12}',
    '.org-todo-maybe{background:#efe9fd;color:#6d4aff}.org-todo-done,.org-todo-cancelled,.org-todo-canceled{background:#e4f2df;color:#3d7a2e}',
    '.org-tags{float:right}.org-tag{font-family:Consolas,monospace;font-size:11px;background:#f0f0f0;border:1px solid #ddd;border-radius:999px;padding:1px 8px;margin-left:5px;color:#666}',
    '.org-planning{font-family:Consolas,monospace;font-size:13px;color:#777}.org-planning-label{color:#2b6cb0;font-weight:800}',
    '.org-timestamp{background:#ece7ff;color:#5b3df0;border-radius:999px;padding:1px 8px;font-family:Consolas,monospace;font-size:.85em}',
    'a{color:#6d4aff}code.org-verbatim{background:#f4f4f4;border:1px solid #ddd;border-radius:5px;padding:0 5px;font-family:Consolas,monospace;color:#2e7d32}',
    '.org-underline{text-decoration:underline}.org-list li{margin:4px 0}.org-task{list-style:none}',
    '.org-task.done span{text-decoration:line-through;color:#888}.org-checkbox{accent-color:#98c379;width:16px;height:16px;vertical-align:-3px}',
    '.org-src-block{border:1px solid #ddd;border-radius:10px;overflow:hidden;background:#fafafa;margin:14px 0}',
    '.org-src-header{background:#f0f0f0;color:#9a6a12;font-family:Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:.08em;padding:6px 12px;border-bottom:1px solid #e5e5e5}',
    '.org-src-block pre,.org-example{margin:0;padding:13px 15px;overflow:auto}.org-src-block code,.org-example code{font-family:Consolas,monospace;font-size:13px;color:#333}',
    '.org-example{background:#fafafa;border:1px solid #e5e5e5;border-radius:10px;padding:13px 15px}',
    '.org-quote{border-left:4px solid #c678dd;background:#faf1fc;margin:14px 0;padding:6px 18px;border-radius:0 9px 9px 0;font-style:italic}',
    '.org-properties table{border-collapse:collapse;width:100%}.org-properties th{width:170px;text-align:left;background:#f7f7f7;color:#9a6a12;font-family:Consolas,monospace;padding:6px 11px}.org-properties td{padding:6px 11px}',
    '.org-table-wrap{overflow:auto;border:1px solid #ddd;border-radius:10px;margin:14px 0}.org-table{border-collapse:collapse;width:100%}',
    '.org-table th{background:#f0f0f0;text-align:left;padding:8px 12px}.org-table td{padding:7px 12px;border-top:1px solid #eee}',
    '.org-drawer{border:1px dashed #ccc;border-radius:9px;padding:8px 12px;color:#777;margin:10px 0}.org-drawer summary{cursor:pointer;font-family:Consolas,monospace;font-size:12px}',
    '.org-hr{border:0;border-top:1px solid #ddd;margin:24px 0}.org-image{max-width:100%}',
    '.tok-str{color:#2e7d32}.tok-com{color:#888;font-style:italic}.tok-num{color:#9a6a12}.tok-kw{color:#8a3ea0;font-weight:600}',
    '.org-callout{border-left:4px solid #2b6cb0;background:#eef5fd;border-radius:0 9px 9px 0;margin:14px 0;padding:4px 16px 8px}.org-callout-title{font-weight:800;font-size:12px;text-transform:uppercase;color:#2b6cb0}',
    '.org-center{text-align:center}.org-verse{padding-left:18px;border-left:2px solid #ccc;font-style:italic}.org-caption{font-size:12.5px;color:#777;font-style:italic;margin:12px 0 4px}',
    '.org-dt{font-weight:700}.org-cookie{font:600 11px Consolas,monospace;background:#eee;border-radius:999px;padding:1px 8px;margin-left:8px}.org-progress{display:inline-block;width:64px;height:5px;background:#ddd;border-radius:3px;margin-left:10px;overflow:hidden}.org-progress>span{display:block;height:100%;background:#98c379}',
    '.org-math{font-family:Cambria,Georgia,serif;font-style:italic}.org-math-block{display:block;text-align:center;margin:14px 0}.org-footnotes{margin-top:34px;font-size:.9em;color:#777}',
    '@media print{body{margin:0}.org-preview.export{padding:0}}'
  ].join('\n');

  var PRINT_CSS = [
    'body{font-family:"Inter Variable","Segoe UI",system-ui,sans-serif;line-height:1.65;color:#232834}',
    'code,pre,.org-src-block code,.org-example code,.org-tag,.org-timestamp,.org-planning,.org-src-header,.org-cookie{font-family:"JetBrains Mono Variable",Consolas,monospace!important}',
    '.org-title{color:#1f2a44;letter-spacing:-.01em}.org-headline{color:#2b3a5c}a{color:#3f5f94}',
    '.org-priority{margin-right:8px;font-size:.75em;color:#b03a43}',
    '@page{size:A4}',
    '@media print{.org-headline,.org-title{break-after:avoid}.org-src-block,.org-table-wrap,.org-example,.org-quote,.org-callout,img,tr{break-inside:avoid}p{orphans:3;widows:3}.org-preview.export{max-width:none;margin:0}}'
  ].join('\n');
  // Fonturile incluse în aplicație intră în fișier, ca exportul să arate la fel peste tot.
  function fontDataUrl(path) {
    return new Promise(function (res) {
      try {
        var x = new XMLHttpRequest(); x.open('GET', path); x.responseType = 'blob';
        x.onload = function () { var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = function () { res(''); }; r.readAsDataURL(x.response); };
        x.onerror = function () { res(''); };
        x.send();
      } catch (e) { res(''); }
    });
  }
  async function exportFontCss(withNunito) {
    var out = '', faces = [['Inter Variable', 'inter'], ['JetBrains Mono Variable', 'jetbrains-mono']], ranges = [['latin', 'U+0000-00FF,U+2000-206F,U+20AC,U+2122'], ['latin-ext', 'U+0100-02FF,U+1E00-1EFF']];
    if (withNunito) faces.push(['Nunito Sans Variable', 'nunito-sans']);
    for (var i = 0; i < faces.length; i++) for (var k = 0; k < ranges.length; k++) {
      var url = await fontDataUrl('fonts/' + faces[i][1] + '-' + ranges[k][0] + '-wght-normal.woff2');
      if (url) out += '@font-face{font-family:"' + faces[i][0] + '";font-weight:100 900;src:url(' + url + ') format("woff2");unicode-range:' + ranges[k][1] + '}\n';
    }
    return out;
  }
  async function buildExportHTML() {
    var bodyHtml = (await inlineImages(Org.render(editor.value, { embed: embedResolver, dataview: dataviewRunner })))
      .replace(/<input type="checkbox" class="org-checkbox"([^>]*)>/g, '<input type="checkbox" disabled$1>')
      .replace(/href="#" class="org-link internal" data-target="([^"]+)"/g, function (m, tg) {
        return 'href="' + tg.replace(/\.org$/i, '.html') + '" class="org-link internal"';
      })
      .replace(/ data-target="[^"]+"/g, '')
      .replace(/<input type="search" class="dv-filter"[^>]*>/g, '').replace(/<input type="checkbox" class="dv-check"/g, '<input type="checkbox" disabled class="dv-check"');
    return '<!doctype html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' +
      Org.escapeHtml(baseName(active)) + '</title>\n<style>\n' + (await exportFontCss()) + EXPORT_CSS + '\n' + PRINT_CSS + '\n</style>\n</head>\n<body>\n<article class="org-preview export">\n' +
      bodyHtml + '\n</article>\n</body>\n</html>\n';
  }
  function downloadText(filename, content, type) {
    downloadBytes(filename, content, type || 'text/plain;charset=utf-8');
  }
  async function exportHTML() {
    var name = baseName(active) + '.html';
    downloadText(name, await buildExportHTML(), 'text/html;charset=utf-8');
    saveStatus.textContent = 'HTML ✓ ' + name;
    showToast((lang === 'ro' ? 'Exportat: ' : 'Exported: ') + name);
  }
  /* ---- Export Word (.docx): DOM-ul randat → WordprocessingML, împachetat cu zip.js ---- */
  function xmlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  var docImgs = [];
  function dataUrlBytes(u) { var b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  // Word nu citește webp/svg: JPEG și PNG rămân neschimbate, restul trece prin canvas ca PNG.
  function imageToDocx(url) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth || 300, h = im.naturalHeight || 200, keep = /^data:image\/(jpeg|png)/.exec(url), bytes, ext;
        if (keep) { bytes = dataUrlBytes(url); ext = keep[1]; }
        else { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); bytes = dataUrlBytes(c.toDataURL('image/png')); ext = 'png'; }
        res({ bytes: bytes, ext: ext, w: w, h: h });
      };
      im.onerror = function () { res(null); };
      im.src = url;
    });
  }
  async function prepareDocImages() {
    docImgs = [];
    var list = Array.prototype.slice.call(preview.querySelectorAll('img[data-asset]'));
    for (var i = 0; i < list.length; i++) {
      list[i].removeAttribute('data-docx');
      var url = await assetDataUrl(list[i].getAttribute('data-asset'));
      var info = url ? await imageToDocx(url) : null;
      if (info) { docImgs.push(info); list[i].setAttribute('data-docx', String(docImgs.length)); }
    }
  }
  function docDrawing(info, id, wantPx) {
    var w = wantPx > 0 ? wantPx : info.w, h = info.h * (w / info.w);
    if (w > 620) { h = h * 620 / w; w = 620; }
    var cx = Math.round(w * 9525), cy = Math.round(h * 9525);
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="Imagine ' + id + '"/>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' + id + '" name="image' + id + '.' + info.ext + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="rIdImg' + id + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  function docRun(text, st) {
    if (!text) return '';
    var pr = '';
    if (st.code) pr += '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>';
    if (st.b) pr += '<w:b/>';
    if (st.i) pr += '<w:i/>';
    if (st.strike) pr += '<w:strike/>';
    if (st.color) pr += '<w:color w:val="' + st.color + '"/>';
    if (st.sz) pr += '<w:sz w:val="' + st.sz + '"/>';
    if (st.u) pr += '<w:u w:val="single"/>';
    if (st.code) pr += '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>';
    if (st.va) pr += '<w:vertAlign w:val="' + st.va + '"/>';
    return '<w:r>' + (pr ? '<w:rPr>' + pr + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r>';
  }
  function docInline(node, st) {
    var out = '';
    Array.prototype.forEach.call(node.childNodes, function (c) {
      if (c.nodeType === 3) { out += docRun(c.nodeValue.replace(/\s+/g, ' '), st); return; }
      if (c.nodeType !== 1) return;
      var tag = c.tagName.toLowerCase(), cls = c.className || '', s2 = Object.assign({}, st);
      if (tag === 'br') { out += '<w:r><w:br/></w:r>'; return; }
      if (tag === 'input') { out += docRun(c.checked ? '☑ ' : '☐ ', st); return; }
      if (tag === 'img' && c.getAttribute('data-docx')) { var di = parseInt(c.getAttribute('data-docx'), 10); out += docDrawing(docImgs[di - 1], di, parseFloat(c.style.width) || 0); return; }
      if (tag === 'img') { out += docRun('[' + (c.getAttribute('alt') || 'imagine') + ']', Object.assign({}, st, { i: true, color: '7F7F7F' })); return; }
      if (tag === 'strong') s2.b = true;
      else if (tag === 'em') s2.i = true;
      else if (tag === 'del') s2.strike = true;
      else if (tag === 'sup') s2.va = 'superscript';
      else if (tag === 'sub') s2.va = 'subscript';
      else if (tag === 'code') s2.code = true;
      else if (tag === 'a') { s2.color = '0563C1'; s2.u = true; }
      else if (/org-underline/.test(cls)) s2.u = true;
      else if (/org-math/.test(cls)) s2.i = true;
      else if (/org-timestamp/.test(cls)) { s2.code = true; s2.color = '5B3DF0'; }
      else if (/org-todo/.test(cls)) { s2.b = true; s2.color = /done|cancel/.test(cls) ? '3D7A2E' : 'B03A43'; out += docInline(c, s2) + docRun(' ', st); return; }
      else if (/org-tag/.test(cls)) { s2.color = '7F7F7F'; s2.sz = 18; out += docRun(' :', s2) + docInline(c, s2) + docRun(':', s2); return; }
      else if (/org-progress/.test(cls)) return;
      out += docInline(c, s2);
    });
    return out;
  }
  function docPara(inner, o) {
    o = o || {};
    var pr = '';
    if (o.style) pr += '<w:pStyle w:val="' + o.style + '"/>';
    if (o.keepNext) pr += '<w:keepNext/>';
    if (o.bdrBottom) pr += '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="BFBFBF"/></w:pBdr>';
    else if (o.bdrLeft) pr += '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="' + o.bdrLeft + '"/></w:pBdr>';
    if (o.shd) pr += '<w:shd w:val="clear" w:color="auto" w:fill="' + o.shd + '"/>';
    if (o.before != null || o.after != null) pr += '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after || 0) + '"' + (o.line ? ' w:line="' + o.line + '" w:lineRule="auto"' : '') + '/>';
    if (o.ind) pr += '<w:ind w:left="' + o.ind + '"' + (o.hang ? ' w:hanging="' + o.hang + '"' : '') + '/>';
    if (o.jc) pr += '<w:jc w:val="' + o.jc + '"/>';
    return '<w:p>' + (pr ? '<w:pPr>' + pr + '</w:pPr>' : '') + inner + '</w:p>';
  }
  function docTable(rows, headerFirst) {
    var n = 0;
    rows.forEach(function (r) { n = Math.max(n, r.length); });
    if (!n) return '';
    var w = Math.floor(9500 / n), xml = '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>';
    ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].forEach(function (b) { xml += '<w:' + b + ' w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>'; });
    xml += '</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>';
    for (var g = 0; g < n; g++) xml += '<w:gridCol w:w="' + w + '"/>';
    xml += '</w:tblGrid>';
    rows.forEach(function (r, ri) {
      xml += '<w:tr>';
      for (var ci = 0; ci < n; ci++) {
        var cell = r[ci] || { xml: '', align: 'left' }, head = headerFirst && ri === 0;
        xml += '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (head ? '<w:shd w:val="clear" w:color="auto" w:fill="F0F0F0"/>' : '') + '</w:tcPr>' +
          docPara(cell.xml, { before: 40, after: 40, jc: cell.align === 'center' ? 'center' : cell.align === 'right' ? 'right' : null }) + '</w:tc>';
      }
      xml += '</w:tr>';
    });
    return xml + '</w:tbl>' + docPara('', { after: 80 });
  }
  function docBlocks(parent, ctx) {
    var out = '';
    Array.prototype.forEach.call(parent.children, function (n) { out += docBlock(n, ctx); });
    return out;
  }
  function docMono(l) {
    return '<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">' + xmlEsc(l || ' ') + '</w:t></w:r>';
  }
  function docBlock(n, ctx) {
    ctx = ctx || {};
    var tag = n.tagName.toLowerCase(), cls = n.className || '', base = { ind: ctx.ind, bdrLeft: ctx.bdrLeft, shd: ctx.shd };
    var st = ctx.i ? { i: true } : {};
    if (/org-title/.test(cls)) return docPara(docInline(n, {}), { style: 'Title' });
    if (/^h[1-6]$/.test(tag)) return docPara(docInline(n, {}), { style: 'Heading' + tag.charAt(1) });
    if (tag === 'p') return docPara(docInline(n, st), Object.assign({ after: 120, line: 276 }, base));
    if (tag === 'hr') return docPara('', { bdrBottom: true, after: 120 });
    if (tag === 'figure') {
      var fcap = n.querySelector('figcaption'), fimg = n.querySelector('img');
      return docPara(fimg ? docInline({ childNodes: [fimg] }, {}) : '', { jc: 'center', before: 60, after: 40 }) + (fcap ? docPara(docInline(fcap, { i: true, color: '7F7F7F', sz: 18 }), { jc: 'center', after: 120 }) : '');
    }
    if (/org-caption/.test(cls)) return docPara(docInline(n, { i: true, color: '7F7F7F', sz: 18 }), { jc: 'center', after: 60 });
    if (/org-meta-line|org-keyword|org-planning|org-results-label/.test(cls)) return docPara(docInline(n, { color: '7F7F7F', sz: 18 }), { after: 60 });
    if (/org-math-block/.test(cls)) return docPara(docInline(n, { i: true }), { jc: 'center', before: 60, after: 120 });
    if (tag === 'ul' || tag === 'ol') {
      var k = 0, outL = '';
      Array.prototype.forEach.call(n.children, function (li) {
        k++;
        var depth = parseInt((/--depth:\s*(\d+)/.exec(li.getAttribute('style') || '') || [0, 0])[1], 10) || 0;
        var task = li.querySelector('input.org-checkbox');
        var prefix = task ? '' : (tag === 'ol' ? k + '. ' : '• ');
        outL += docPara(docRun(prefix, {}) + docInline(li, st), Object.assign({ after: 40, line: 264 }, base, { ind: (ctx.ind || 0) + 360 + depth * 360, hang: 260 }));
      });
      return outL + docPara('', { after: 40 });
    }
    if (/org-table-wrap/.test(cls)) {
      var tb = n.querySelector('table'), rows = [], hasHead = !!(tb && tb.querySelector('thead'));
      if (tb) Array.prototype.forEach.call(tb.querySelectorAll('tr'), function (tr) {
        rows.push(Array.prototype.map.call(tr.children, function (c) {
          var isH = c.tagName.toLowerCase() === 'th';
          return { xml: docInline(c, isH ? { b: true } : {}), align: c.style.textAlign || 'left' };
        }));
      });
      return docTable(rows, hasHead);
    }
    if (/org-properties/.test(cls)) {
      var prow = Array.prototype.map.call(n.querySelectorAll('tr'), function (tr) {
        return [{ xml: docRun(tr.children[0].textContent, { b: true, color: '9A6A12' }) }, { xml: docInline(tr.children[1], {}) }];
      });
      return docTable(prow, false);
    }
    if (/org-src-block/.test(cls) || /org-example/.test(cls)) {
      var head = n.querySelector('.org-src-header'), code = n.querySelector('code'), res = '';
      if (head) res += docPara(docRun(head.textContent.toUpperCase(), { color: '9A6A12', sz: 16, b: true }), { shd: 'EDEDED', before: 80, after: 0 });
      String(code ? code.textContent : n.textContent).split('\n').forEach(function (l) {
        res += docPara(docMono(l), { shd: 'F7F7F7', before: 0, after: 0 });
      });
      return res + docPara('', { after: 80 });
    }
    if (tag === 'blockquote') return docBlocks(n, { ind: (ctx.ind || 0) + 360, bdrLeft: 'C678DD', i: true });
    if (/org-callout/.test(cls)) {
      var t0 = n.querySelector('.org-callout-title'), body = '';
      if (t0) body += docPara(docRun(t0.textContent, { b: true, color: '2B6CB0', sz: 18 }), { bdrLeft: '61AFEF', shd: 'EEF5FD', ind: 200, after: 0 });
      Array.prototype.forEach.call(n.children, function (c) { if (c !== t0) body += docBlock(c, { ind: 200, bdrLeft: '61AFEF', shd: 'EEF5FD' }); });
      return body;
    }
    if (/org-center/.test(cls)) return Array.prototype.map.call(n.children, function (c) { return /^p$/i.test(c.tagName) ? docPara(docInline(c, {}), { jc: 'center', after: 120 }) : docBlock(c, ctx); }).join('');
    if (/org-verse/.test(cls)) return docPara(docInline(n, { i: true }), { ind: 360, after: 120 });
    if (/org-footnotes/.test(cls)) return docBlocks(n, ctx);
    if (tag === 'details' || /org-drawer/.test(cls)) return '';
    if (n.children.length && /^(div|section|article)$/.test(tag)) return docBlocks(n, ctx);
    var txt = docInline(n, st);
    return txt ? docPara(txt, base) : '';
  }
  var DOCX_STYLES = (function () {
    var sizes = [36, 30, 26, 24, 22, 22], colors = ['1F3864', '2F5496', '2F5496', '404040', '404040', '595959'];
    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="ro-RO"/></w:rPr></w:rPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="BFBFBF"/></w:pBdr><w:spacing w:after="240"/></w:pPr><w:rPr><w:b/><w:color w:val="1F3864"/><w:sz w:val="52"/></w:rPr></w:style>';
    for (var i = 0; i < 6; i++) {
      x += '<w:style w:type="paragraph" w:styleId="Heading' + (i + 1) + '"><w:name w:val="heading ' + (i + 1) + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="' + (i === 0 ? 360 : 240) + '" w:after="80"/><w:outlineLvl w:val="' + i + '"/></w:pPr><w:rPr><w:b/><w:color w:val="' + colors[i] + '"/><w:sz w:val="' + sizes[i] + '"/></w:rPr></w:style>';
    }
    return x + '</w:styles>';
  })();
  async function exportWord() {
    var name = baseName(active) + '.docx';
    await prepareDocImages();
    var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    var field = function (name) { return '<w:fldSimple w:instr=" ' + name + ' "><w:r><w:t>1</w:t></w:r></w:fldSimple>'; };
    var footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + W + '>' +
      docPara(docRun(baseName(active) + '  ·  ', { color: '8A90A0', sz: 16 }) + field('PAGE') + docRun(' / ', { color: '8A90A0', sz: 16 }) + field('NUMPAGES'), { jc: 'right' }) + '</w:ftr>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + W + '><w:body>' + docBlocks(preview, {}) +
      '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    var imgRels = docImgs.map(function (im, i) { return '<Relationship Id="rIdImg' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image' + (i + 1) + '.' + im.ext + '"/>'; }).join('');
    var mediaParts = docImgs.map(function (im, i) { return { name: 'word/media/image' + (i + 1) + '.' + im.ext, data: im.bytes }; });
    var bytes = OrgZip.zip([
      { name: '[Content_Types].xml', data: H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>' },
      { name: '_rels/.rels', data: H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: 'word/_rels/document.xml.rels', data: H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' + imgRels + '</Relationships>' },
      { name: 'word/document.xml', data: doc },
      { name: 'word/styles.xml', data: DOCX_STYLES },
      { name: 'word/footer1.xml', data: footer }
    ].concat(mediaParts));
    try {
      if (bridge() && bridge().saveBinary) {
        var r = await bridge().saveBinary(bytes, name, [{ name: 'Word (.docx)', extensions: ['docx'] }]);
        if (!r) return;
        saveStatus.textContent = 'Word ✓ ' + r.path;
        showToast('Word ✓ ' + r.path);
      } else {
        downloadBytes(name, bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        saveStatus.textContent = 'Word ✓ ' + name;
        showToast('Word ✓ ' + name);
      }
    } catch (e) { saveStatus.textContent = '✕ ' + String(e && e.message || e).slice(0, 80); }
  }
  function downloadBytes(filename, bytes, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: type }));
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 600);
  }
  function vaultRelativeOf(absPath) {
    if (!vaultRoot || !absPath) return null;
    var rootN = vaultRoot.replace(/\\/g, '/').replace(/\/$/, '');
    var pN = String(absPath).replace(/\\/g, '/');
    if (pN.toLowerCase().slice(0, rootN.length) === rootN.toLowerCase() && pN.charAt(rootN.length) === '/') {
      return pN.slice(rootN.length + 1);
    }
    return null;
  }
  async function saveAsCurrentNote() {
    var content = editor.value;
    var suggested = displayName(active) + '.org';
    if (bridge() && bridge().saveAsFile) {
      try {
        var res = await bridge().saveAsFile(content, suggested);
        if (!res || !res.path) return;
        saveStatus.textContent = t('saveAsCopied') + ' ' + res.path;
        var rel = vaultRelativeOf(res.path);
        if (rel && /\.org$/i.test(rel)) {
          if (files[rel] == null) files[rel] = content;
          openFile(rel);
        }
        return;
      } catch (e) {
        saveStatus.textContent = '✕ ' + String(e && e.message || e).slice(0, 80);
        return;
      }
    }
    if (window.showSaveFilePicker) {
      try {
        var handle = await window.showSaveFilePicker({
          suggestedName: suggested,
          types: [{ description: 'Org Mode (.org)', accept: { 'text/plain': ['.org'] } }]
        });
        var w = await handle.createWritable();
        await w.write(content); await w.close();
        saveStatus.textContent = t('saveAsCopied') + ' ' + handle.name;
        return;
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    downloadText(suggested, content, 'text/plain;charset=utf-8');
    saveStatus.textContent = t('saveAsCopied') + ' ' + suggested;
  }

  async function exportPDF() {
    if (canvases[currentDoc()] != null) { if (canvasView) openModal('boardexport'); return; }
    var name = baseName(active);
    if (window.orgvaultElectron && window.orgvaultElectron.exportPDF) {
      try {
        var ok = await window.orgvaultElectron.exportPDF(await buildExportHTML(), name);
        if (ok) { saveStatus.textContent = 'PDF ✓ ' + name + '.pdf'; showToast('PDF ✓ ' + name + '.pdf'); }
      } catch (e) { saveStatus.textContent = 'PDF ✕ ' + String(e && e.message || e).slice(0, 60); }
      return;
    }
    window.print(); // browser: foaia de tipărire arată doar nota randată
  }

  /* ---- Export canvas: PDF, PNG, tipărire ---- */
  var boardChoice = { format: 'pdf', paper: 'board', look: 'white' };
  function renderBoardExport(part) {
    modalBody.innerHTML = '';
    var ro = lang === 'ro', what = part ? 'selection' : 'all', wrap = el('div', 'board-export', ''), paperRow, note, go;
    function row(id, name, label, value, options, pick) {
      var box = el('fieldset', 'be-row', ''); if (id) box.id = id;
      box.appendChild(el('legend', '', label));
      options.forEach(function (o) {
        var lab = el('label', 'be-opt', ''), inp = el('input', '', '');
        inp.type = 'radio'; inp.name = name; inp.value = o[0]; inp.checked = o[0] === value;
        inp.addEventListener('change', function () { pick(o[0]); refresh(); });
        lab.appendChild(inp); lab.appendChild(el('span', '', o[1])); box.appendChild(lab);
      });
      wrap.appendChild(box);
      return box;
    }
    if (canvasView.hasSelection()) row('boardExportWhat', 'boardWhat', ro ? 'Ce' : 'What', what, [['all', ro ? 'Toată tabla' : 'Whole board'], ['selection', ro ? 'Doar selecția' : 'Selection only']], function (v) { what = v; });
    row('', 'boardFormat', 'Format', boardChoice.format, [['pdf', 'PDF'], ['png', ro ? 'Imagine PNG' : 'PNG picture'], ['print', ro ? 'Imprimantă' : 'Printer']], function (v) { boardChoice.format = v; });
    paperRow = row('boardExportPaper', 'boardPaper', ro ? 'Pagina' : 'Page', boardChoice.paper, [['board', ro ? 'Cât tabla' : 'Size of the board'], ['A4', 'A4'], ['A3', 'A3']], function (v) { boardChoice.paper = v; });
    row('', 'boardLook', ro ? 'Fundal' : 'Background', boardChoice.look, [['white', ro ? 'Alb' : 'White'], ['theme', ro ? 'Culorile temei' : 'Theme colours']], function (v) { boardChoice.look = v; });
    note = el('p', 'be-note', ''); wrap.appendChild(note);
    go = el('button', 'btn primary', ''); go.id = 'boardExportGo'; go.type = 'button'; wrap.appendChild(go);
    function refresh() {
      var f = boardChoice.format, own = paperRow.querySelector('input[value="board"]');
      paperRow.hidden = f === 'png';
      own.parentNode.hidden = f === 'print';
      if (f === 'print' && boardChoice.paper === 'board') { boardChoice.paper = 'A4'; paperRow.querySelector('input[value="A4"]').checked = true; }
      note.textContent = f === 'pdf' && !(bridge() && bridge().exportPDF) ? (ro ? 'În fereastra care se deschide alege „Salvează ca PDF”.' : 'In the window that opens, choose “Save as PDF”.') : '';
      go.textContent = f === 'print' ? (ro ? 'Printează' : 'Print') : (ro ? 'Exportă' : 'Export');
    }
    go.addEventListener('click', async function () {
      go.disabled = true;
      try { await exportBoard(what === 'selection'); }
      catch (e) {
        var why = String(e && e.message || e).replace(/^Error invoking remote method '[^']*': (Error: )?/, '').slice(0, 120);
        showToast((boardChoice.format === 'print' ? (ro ? 'Printarea nu a pornit. Exportă ca PDF și printează-l de acolo. ' : 'Printing did not start. Export to PDF and print that. ') : (ro ? 'Exportul nu a reușit: ' : 'Export failed: ')) + why, 'err');
      }
      go.disabled = false;
    });
    refresh();
    modalBody.appendChild(wrap);
  }
  function readText(path) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest(); x.open('GET', path);
      x.onload = function () { if (x.responseText) res(x.responseText); else rej(new Error(path)); };
      x.onerror = function () { rej(new Error(path)); };
      x.send();
    });
  }
  async function exportBoard(part) {
    var shot = canvasView.snapshot(part), choice = Object.assign({}, boardChoice), name = currentDoc().split('/').pop().replace(/\.canvas$/i, ''), lost = 0;
    if (!shot) return;
    var pics = Array.prototype.slice.call(shot.node.querySelectorAll('img'));
    for (var i = 0; i < pics.length; i++) {
      var im = pics[i], src = im.getAttribute('src') || '', data = /^data:/.test(src) ? src : null;
      if (!data && im.dataset.asset && !/^https?:/i.test(im.dataset.asset)) data = await assetDataUrl(im.dataset.asset);
      if (!data && /^https?:/i.test(src)) { try { data = await blobToDataUrl(await (await fetch(src)).blob()); } catch (e) { /* site-ul nu permite copierea */ } }
      if (data) im.setAttribute('src', data);
      else if (choice.format === 'png' || !/^https?:/i.test(src)) { im.removeAttribute('src'); lost++; }
    }
    var html = document.documentElement, ui = html.style.getPropertyValue('--ui-font');
    var o = { css: (await readText('styles.css')) + (await readText('canvas.css')), fonts: await exportFontCss(/Nunito/.test(ui)), title: name, paper: choice.paper,
      theme: currentTheme, white: choice.look === 'white', vars: choice.look === 'white' ? (ui ? '--ui-font:' + ui : '') : html.getAttribute('style') || '' };
    var done = '';
    if (choice.format === 'png') {
      var bytes = await window.CanvasExport.png(shot, o);
      if (bridge() && bridge().saveBinary) { if (await bridge().saveBinary(bytes, name + '.png', [{ name: 'PNG', extensions: ['png'] }])) done = 'PNG ✓ ' + name; else return; }
      else { downloadBytes(name + '.png', bytes, 'image/png'); done = 'PNG ✓ ' + name + '.png'; }
    } else {
      var page = window.CanvasExport.page(shot, o), size = { width: page.width / 96, height: page.height / 96 };
      if (bridge() && bridge().exportPDF) {
        if (choice.format === 'pdf') { if (await bridge().exportPDF(page.html, name, size)) done = 'PDF ✓ ' + name; else return; }
        else if (!(await bridge().printPage(page.html, size, choice.paper))) return;
      } else await printInFrame(page.html);
    }
    if (modalKind === 'boardexport') closeModal();
    if (lost) showToast((lang === 'ro' ? 'Imagini care nu au putut fi incluse: ' : 'Pictures that could not be included: ') + lost, 'err');
    else if (done) showToast(done);
  }
  // Pagina se tipărește dintr-un cadru ascuns, fără drept de a rula scripturi.
  function printInFrame(html) {
    return new Promise(function (res) {
      var frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-same-origin allow-modals');
      frame.style.cssText = 'position:fixed;left:-20000px;top:0;width:1600px;height:1200px;border:0';
      frame.onload = async function () {
        try { await frame.contentDocument.fonts.ready; } catch (e) { /* noop */ }
        frame.contentWindow.print();
        setTimeout(function () { frame.remove(); }, 60000);
        res();
      };
      frame.srcdoc = html;
      document.body.appendChild(frame);
    });
  }

  /* ---------------- acțiuni sidebar / topbar / ribbon ---------------- */
  function promptNewNote() { openModal('newnote'); }
  $('newNoteBtn').addEventListener('click', promptNewNote);
  $('ribbonAgenda').addEventListener('click', function () { openModal('agenda'); });
  $('ribbonGraph').addEventListener('click', function () { openModal('graph'); });
  $('ribbonPalette').addEventListener('click', function () { openModal('palette'); });
  $('ribbonAbout').addEventListener('click', function () { openModal('about'); });
  $('ribbonSettings').addEventListener('click', function () { openModal('settings'); });
  $('ribbonLang').addEventListener('click', function () { setLang(lang === 'ro' ? 'en' : 'ro'); });
  $('ribbonFiles').addEventListener('click', function () {
    if ($('app').classList.contains('left-collapsed') || !$('scmView').hidden) showSidebarView('explorer');
    else { $('app').classList.add('left-collapsed'); syncPanels(); }
  });
  $('ribbonScm').addEventListener('click', function () { showSidebarView('scm'); refreshGitStatus(); });
  $('ribbonCapture').addEventListener('click', function () { openModal('capture'); });
  $('ribbonDaily').addEventListener('click', function () { openModal('calendar'); });
  $('ribbonPlan').addEventListener('click', function () { openModal('plan'); });
  $('ribbonKanban').addEventListener('click', function () { openModal('kanban'); });
  $('foldAllBtn').addEventListener('click', function () {
    var nodes = Array.prototype.slice.call(fileList.querySelectorAll('details.folder-node'));
    if (!nodes.length) return;
    var shouldOpen = nodes.some(function (d) { return !d.open; });
    nodes.forEach(function (d) {
      d.open = shouldOpen;
      var s = d.querySelector('summary[data-path]');
      if (s) openFolders[s.getAttribute('data-path')] = shouldOpen;
    });
    refreshFoldAllBtn();
  });
  $('searchClear').addEventListener('click', function () {
    searchEl.value = ''; onSearch(); searchEl.focus();
  });
  $('menuSaveAsBtn').addEventListener('click', function () { closeNoteMenu(); saveAsCurrentNote(); });
  $('menuLiveBtn').addEventListener('click', function () { closeNoteMenu(); setLiveEnabled(!liveEnabled); });
  $('menuHistoryBtn').addEventListener('click', function () { closeNoteMenu(); openModal('history'); });
  $('ribbonSearch').addEventListener('click', function () { focusSearch(); });
  $('rightToggleBtn').addEventListener('click', function () { $('app').classList.toggle('right-collapsed'); syncPanels(); });
  $('viewSwitchBtn').addEventListener('click', toggleEditRead);
  $('menuEditBtn').addEventListener('click', function () { closeNoteMenu(); toggleEditRead(); });
  $('menuSplitBtn').addEventListener('click', function () {
    closeNoteMenu();
    setView(currentView === 'split' ? 'preview' : 'split');
  });
  $('menuExportHtmlBtn').addEventListener('click', function () { closeNoteMenu(); exportHTML(); });
  $('menuExportWordBtn').addEventListener('click', function () { closeNoteMenu(); exportWord(); });
  $('menuExportPdfBtn').addEventListener('click', function () { closeNoteMenu(); exportPDF(); });
  $('menuDownloadBtn').addEventListener('click', function () { closeNoteMenu(); downloadCurrentNote(); });
  $('noteMenuBtn').addEventListener('click', function (ev) {
    ev.stopPropagation();
    $('noteMenu').hidden = !$('noteMenu').hidden;
  });
  document.addEventListener('click', function (ev) {
    var m = $('noteMenu');
    if (m && !m.hidden && !(ev.target.closest && ev.target.closest('.menu-wrap'))) m.hidden = true;
  });
  function closeNoteMenu() { var m = $('noteMenu'); if (m) m.hidden = true; }
  $('navBack').addEventListener('click', function () { navGo(-1); });
  $('navForward').addEventListener('click', function () { navGo(1); });
  $('menuRenameBtn').addEventListener('click', function () { closeNoteMenu(); askRename(active); });
  async function askRename(oldName) {
    var raw = await promptText(t('rename'), t('renamePrompt'), baseName(oldName).replace(/\.canvas$/i, ''));
    if (!raw) return;
    var ok = await renameNote(oldName, raw);
    if (ok) showToast((lang === 'ro' ? 'Redenumit: ' : 'Renamed: ') + (normalizeName(raw) || raw));
  }
  async function renameNote(oldActive, raw, quiet) {
    if (canvases[oldActive] != null) return renameCanvas(oldActive, raw, quiet);
    var name = normalizeName(raw);
    if (!name || name === oldActive || files[oldActive] == null) return false;
    var hit = takenName(name);
    if (hit && hit !== oldActive) {
      if (!quiet) await confirmText(t('exists'), hit, t('ok'));
      return false;
    }
    if (active) files[active] = editor.value;
    await flushWrites(); // altfel ultimele taste rămân legate de numele vechi
    var before = {};
    Object.keys(files).forEach(function (fn) { before[fn] = files[fn]; });
    var oldBase = baseName(oldActive), newBase = baseName(name);
    var oldDisp = displayName(oldActive), newDisp = displayName(name);
    var renamedOnDisk = await renameVaultFile(oldActive, name);
    var oldContent = files[oldActive];
    renameHistory(oldActive, name);
    files[name] = files[oldActive]; delete files[oldActive];
    tabs = tabs.map(function (x) { return x === oldActive ? name : x; });
    Object.keys(files).forEach(function (fn) {
      var txt = files[fn]
        .split('[[' + oldActive + ']]').join('[[' + name + ']]')
        .split('[[' + oldBase + ']]').join('[[' + (name.indexOf('/') > -1 ? newDisp : newBase) + ']]')
        .split('[[' + oldDisp + ']]').join('[[' + newDisp + ']]')
        .split('[[' + oldActive + '][').join('[[' + name + '][')
        .split('[[' + oldBase + '][').join('[[' + (name.indexOf('/') > -1 ? newDisp : newBase) + '][')
        .split('[[' + oldDisp + '][').join('[[' + newDisp + '][');
      txt = txt.replace(new RegExp('\\[\\[(file:(?:\\./)?)?(' + [oldActive, oldBase, oldDisp].map(escRe).join('|') + ')(?=(::|\\||#)|\\])', 'g'), function (all, prefix, old, suffix) {
        if (!prefix && !suffix) return all;
        return '[[' + (prefix || '') + (old === oldActive ? name : old === oldBase ? newBase : newDisp);
      });
      files[fn] = txt;
    });
    Object.keys(files).forEach(function (fn) {
      if (fn === name && oldContent !== undefined) {
        if (oldContent !== files[fn]) pushHistory(fn, oldContent, 'before-rename');
      } else if (before[fn] !== undefined && before[fn] !== files[fn]) {
        pushHistory(fn, before[fn], 'before-rename');
      }
    });
    if (renamedOnDisk) {
      // rescrie pe disc doar fișierele în care s-au schimbat linkurile
      await Promise.all(Object.keys(files).filter(function (fn) { return fn !== name && before[fn] !== files[fn]; })
        .map(function (fn) { return writeVaultFile(fn, files[fn]); }));
    }
    await updateCanvasRefs(oldActive, name);
    if (active === oldActive && activeCanvas) { active = name; stayOnCanvas(); }
    else if (active === oldActive) openFile(name);
    else if (activeCanvas) stayOnCanvas();
    else { navGuard = true; openFile(active); navGuard = false; }
    return true;
  }
  $('menuDeleteBtn').addEventListener('click', function () { closeNoteMenu(); deleteNote(active); });
  async function deleteNote(victim, quiet) {
    if (canvases[victim] != null) return deleteCanvas(victim, quiet);
    if (files[victim] == null) return false;
    var ok = quiet || await confirmText(
      displayName(victim),
      t('deleteConfirm') + ' „' + victim + '”?\n' + (vaultMode === 'electron' ? (lang === 'ro' ? 'Va fi mutată în coș (Setări → Coș); poți anula imediat din notificare.' : 'It will be moved to the trash (Settings → Trash); you can undo right away from the toast.') : (lang === 'ro' ? 'Poți anula imediat din notificare.' : 'You can undo right away from the toast.')),
      t('delete'));
    if (!ok) return false;
    if (active && active !== victim) files[active] = editor.value;
    var deletedBody = files[victim];
    pushHistory(victim, deletedBody, 'before-delete');
    tabs = tabs.filter(function (x) { return x !== victim; });
    delete files[victim];
    await deleteVaultFile(victim);
    var rest = Object.keys(files);
    if (!rest.length) { files['Welcome.org'] = SEED['Welcome.org']; rest = ['Welcome.org']; await writeVaultFile('Welcome.org', files['Welcome.org']); }
    if (victim === active && activeCanvas) { active = rest[0]; stayOnCanvas(); }
    else if (victim === active) openFile(tabs[0] || rest[0]);
    else { renderFileList(searchEl.value || ''); renderTabs(); saveStore(); }
    var roDel = lang === 'ro';
    if (!quiet) {
      showToast((roDel ? 'Șters: ' : 'Deleted: ') + victim, 'ok', {
        actionLabel: roDel ? 'Anulează' : 'Undo',
        duration: 8000,
        onAction: async function () {
          if (files[victim] != null) return;
          files[victim] = deletedBody;
          await writeVaultFile(victim, deletedBody);
          renderFileList(searchEl.value || '');
          openFile(victim);
          saveStore();
          refreshGitStatus();
          showToast((roDel ? 'Restaurat: ' : 'Restored: ') + victim);
        }
      });
    }
    return true;
  }
  async function createNoteAt(rel) {
    if (!rel) return;
    rel = takenName(rel) || rel;
    if (files[rel] == null) { files[rel] = templateFor(displayName(rel)); await writeVaultFile(rel, files[rel]); }
    openFile(rel); setView('editor'); editor.focus();
  }
  function filesIn(prefix) { return Object.keys(files).concat(Object.keys(canvases)).filter(function (n) { return n.indexOf(prefix) === 0; }); }
  async function moveNote(name, folder) { // folder: '' = rădăcină, altfel 'A/B/'
    var target = folder + name.split('/').pop().replace(/\.org$/i, '');
    if (folder + name.split('/').pop() === name) return;
    if (!(await renameNote(name, target, true))) await confirmText(t('exists'), normalizeName(target) || target, t('ok'));
  }

  /* ---- meniu contextual (click-dreapta) pentru notițe, foldere, taburi ---- */
  var ctxMenu = el('div', 'ctx-menu', ''); ctxMenu.hidden = true; ctxMenu.setAttribute('role', 'menu');
  document.body.appendChild(ctxMenu);
  function hideCtx() { ctxMenu.hidden = true; }
  function showCtx(ev, items) {
    ev.preventDefault(); ev.stopPropagation();
    ctxMenu.innerHTML = '';
    items.forEach(function (it) {
      if (it === '-') { ctxMenu.appendChild(el('div', 'ctx-sep', '')); return; }
      var b = el('button', 'ctx-item' + (it.danger ? ' danger' : ''), ''); b.type = 'button'; b.setAttribute('role', 'menuitem');
      b.appendChild(icoSpan('ctx-ico', it.icon || ''));
      b.appendChild(el('span', '', it.label));
      if (it.key) b.appendChild(el('kbd', '', it.key));
      b.addEventListener('click', function () { hideCtx(); it.fn(); });
      ctxMenu.appendChild(b);
    });
    ctxMenu.hidden = false;
    var r = ctxMenu.getBoundingClientRect();
    ctxMenu.style.left = Math.min(ev.clientX, innerWidth - r.width - 6) + 'px';
    ctxMenu.style.top = Math.min(ev.clientY, innerHeight - r.height - 6) + 'px';
    var first = ctxMenu.querySelector('button'); if (first) first.focus();
  }
  document.addEventListener('mousedown', function (ev) { if (!ctxMenu.hidden && !ctxMenu.contains(ev.target)) hideCtx(); });
  window.addEventListener('blur', hideCtx);
  ctxMenu.addEventListener('keydown', function (ev) {
    var bs = Array.prototype.slice.call(ctxMenu.querySelectorAll('button')), i = bs.indexOf(document.activeElement);
    if (ev.key === 'Escape') { hideCtx(); editor.focus(); }
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); bs[(i + (ev.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus(); }
  });
  function noteCtxItems(name) {
    var ro = lang === 'ro', folder = name.indexOf('/') > -1 ? name.slice(0, name.lastIndexOf('/') + 1) : '';
    if (canvases[name] != null) return [
      { icon: '↗', label: ro ? 'Deschide' : 'Open', fn: function () { openFile(name); } },
      { icon: '⇩', label: ro ? 'Exportă / printează…' : 'Export / print…', fn: function () { openFile(name); exportPDF(); } },
      { icon: '✎', label: ro ? 'Redenumește / mută…' : 'Rename / move…', key: 'F2', fn: function () { askRename(name); } },
      { icon: '🗑', label: ro ? 'Șterge' : 'Delete', danger: true, fn: function () { deleteNote(name); } }
    ];
    return [
      { icon: '↗', label: ro ? 'Deschide' : 'Open', fn: function () { openFile(name); } },
      { icon: '⧉', label: ro ? 'Duplică' : 'Duplicate', fn: async function () {
        var base = baseName(name), k = 2, rel;
        do { rel = normalizeName(base + ' ' + k++); } while (takenName(rel));
        files[rel] = name === active ? editor.value : files[name];
        await writeVaultFile(rel, files[rel]); openFile(rel);
      } },
      { icon: '＋', label: ro ? 'Notiță nouă alături' : 'New note next to it', fn: function () { askNewNote(folder); } },
      { icon: '⎘', label: ro ? 'Copiază linkul [[…]]' : 'Copy [[link]]', fn: async function () {
        var txt = '[[' + name.replace(/\.org$/i, '') + ']]';
        var ok = await copyText(txt);
        showToast((ok ? (ro ? 'Link copiat: ' : 'Link copied: ') : (ro ? 'Nu am putut copia: ' : 'Could not copy: ')) + txt, ok ? 'ok' : 'err');
      } },
      '-',
      { icon: '⇩', label: 'Export HTML', fn: function () { openFile(name); exportHTML(); } },
      { icon: '⇩', label: 'Export Word (.docx)', fn: function () { openFile(name); exportWord(); } },
      { icon: '⇩', label: 'Export PDF', fn: function () { openFile(name); exportPDF(); } },
      '-',
      { icon: '✎', label: ro ? 'Redenumește / mută…' : 'Rename / move…', key: 'F2', fn: function () { askRename(name); } },
      { icon: '🗑', label: ro ? 'Șterge' : 'Delete', danger: true, fn: function () { deleteNote(name); } }
    ];
  }
  async function askNewNote(folder) {
    var raw = await promptText(t('newNote').replace('＋ ', ''), (lang === 'ro' ? 'Nume (folder: ' : 'Name (folder: ') + (folder || '/') + ')', '');
    if (raw) createNoteAt(normalizeName(folder + raw));
  }
  async function askNewFolder(parent) {
    var ro = lang === 'ro';
    var raw = await promptText(ro ? 'Folder nou' : 'New folder', ro ? 'Numele folderului (ex. Proiecte/2027)' : 'Folder name (e.g. Projects/2027)', '');
    if (!raw) return;
    var probe = normalizeName(parent + String(raw).replace(/[\\/]+$/, '') + '/x');
    if (probe && probe.indexOf('/') > -1) createFolder(probe.slice(0, probe.lastIndexOf('/') + 1));
  }
  function folderCtxItems(path) {
    var ro = lang === 'ro';
    return [
      { icon: '＋', label: ro ? 'Notiță nouă aici' : 'New note here', fn: function () { askNewNote(path); } },
      { icon: '▸', label: ro ? 'Subfolder nou' : 'New subfolder', fn: function () { askNewFolder(path); } },
      { icon: '▦', label: ro ? 'Canvas nou aici' : 'New canvas here', fn: function () { newCanvas(path); } },
      '-',
      { icon: '✎', label: ro ? 'Redenumește folderul…' : 'Rename folder…', fn: async function () {
        var raw = await promptText(ro ? 'Redenumește folderul' : 'Rename folder', ro ? 'Cale nouă (ex. Proiecte/2027)' : 'New path (e.g. Projects/2027)', path.replace(/\/$/, ''));
        var np = raw && String(raw).trim().replace(/\\/g, '/').replace(/\/+$/, '');
        if (!np || np + '/' === path || (np + '/').indexOf(path) === 0) return;
        var fail = 0, list = filesIn(path);
        var subfolders = Object.keys(folders).filter(function (d) { return d.indexOf(path) === 0; });
        for (var i = 0; i < list.length; i++) if (!(await renameNote(list[i], np + '/' + list[i].slice(path.length).replace(/\.org$/i, ''), true))) fail++;
        await createFolder(np + '/');
        for (var s = 0; s < subfolders.length; s++) await createFolder(np + '/' + subfolders[s].slice(path.length));
        delete openFolders[path]; openFolders[np + '/'] = true;
        if (!fail) await removeFolder(path);
        renderFileList(searchEl.value || '');
        if (fail) await confirmText(t('exists'), (ro ? 'Nu s-au mutat ' : 'Not moved: ') + fail, t('ok'));
      } },
      { icon: '🗑', label: ro ? 'Șterge folderul' : 'Delete folder', danger: true, fn: async function () {
        var list = filesIn(path);
        var ok = await confirmText(path, (ro ? 'Ștergi folderul cu ' : 'Delete the folder with ') + list.length + (ro ? ' notițe?' : ' notes?') +
          (vaultMode === 'electron' ? (ro ? '\nVor fi mutate în coș.' : '\nThey will be moved to the trash.') : ''), t('delete'));
        if (!ok) return;
        for (var i = 0; i < list.length; i++) await deleteNote(list[i], true);
        await removeFolder(path);
      } }
    ];
  }
  $('newFolderBtn').addEventListener('click', function () { askNewFolder(''); });
  fileList.addEventListener('contextmenu', function (ev) {
    var f = ev.target.closest('.file-item'), s = ev.target.closest('summary[data-path]');
    var ro = lang === 'ro';
    if (f && f.title) showCtx(ev, noteCtxItems(f.title));
    else if (s) showCtx(ev, folderCtxItems(s.getAttribute('data-path')));
    else showCtx(ev, [
      { icon: '＋', label: ro ? 'Notiță nouă' : 'New note', fn: function () { askNewNote(''); } },
      { icon: '▸', label: ro ? 'Folder nou' : 'New folder', fn: function () { askNewFolder(''); } },
      { icon: '▦', label: ro ? 'Canvas nou' : 'New canvas', fn: function () { newCanvas(''); } }
    ]);
  });
  $('tabs').addEventListener('contextmenu', function (ev) {
    var tb = ev.target.closest('.tab'); if (!tb) return;
    var name = tb.getAttribute('data-name'), ro = lang === 'ro';
    showCtx(ev, [
      { icon: '×', label: ro ? 'Închide' : 'Close', fn: function () { closeTab(name); } },
      { icon: '⊟', label: ro ? 'Închide celelalte' : 'Close others', fn: function () { tabs = [name]; if (currentDoc() !== name) openFile(name); else { renderTabs(); saveStore(); } } },
      '-'
    ].concat(noteCtxItems(name).slice(-2)));
  });
  // Tragere cu mouse-ul: notiță -> folder (mută), notiță -> editor (inserează link)
  fileList.addEventListener('dragstart', function (ev) {
    var f = ev.target.closest && ev.target.closest('.file-item'); if (!f) return;
    ev.dataTransfer.setData('text/orgvault-note', f.title);
    ev.dataTransfer.setData('text/plain', canvases[f.title] != null ? f.title : '[[' + f.title.replace(/\.org$/i, '') + ']]');
    ev.dataTransfer.effectAllowed = 'copyMove';
  });
  function dropFolderOf(ev) {
    var s = ev.target.closest && ev.target.closest('summary[data-path]');
    if (s) return s.getAttribute('data-path');
    var kids = ev.target.closest && ev.target.closest('.folder-children');
    if (kids && kids.previousElementSibling) return kids.previousElementSibling.getAttribute('data-path');
    return '';
  }
  fileList.addEventListener('dragover', function (ev) {
    if (Array.prototype.indexOf.call(ev.dataTransfer.types, 'text/orgvault-note') === -1) return;
    ev.preventDefault(); ev.dataTransfer.dropEffect = 'move';
    var p = dropFolderOf(ev);
    fileList.querySelectorAll('.drop-target').forEach(function (x) { x.classList.remove('drop-target'); });
    var s = p && fileList.querySelector('summary[data-path="' + p.replace(/"/g, '\\"') + '"]');
    (s || fileList).classList.add('drop-target');
  });
  fileList.addEventListener('dragleave', function (ev) { if (!fileList.contains(ev.relatedTarget)) fileList.querySelectorAll('.drop-target').forEach(function (x) { x.classList.remove('drop-target'); }); fileList.classList.remove('drop-target'); });
  fileList.addEventListener('drop', function (ev) {
    var name = ev.dataTransfer.getData('text/orgvault-note');
    fileList.querySelectorAll('.drop-target').forEach(function (x) { x.classList.remove('drop-target'); }); fileList.classList.remove('drop-target');
    if (!name) return;
    ev.preventDefault();
    moveNote(name, dropFolderOf(ev));
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'F2' || !active || (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName) && ev.target !== editor)) return;
    ev.preventDefault(); askRename(currentDoc());
  });

  /* ---- panouri laterale redimensionabile cu mouse-ul ---- */
  (function () {
    var root = document.documentElement, shell = $('shell'), W = {};
    try { W = JSON.parse(localStorage.getItem('orgvault.widths') || '{}'); } catch (e) { /* noop */ }
    if (W.left) root.style.setProperty('--left-w', W.left + 'px');
    if (W.right) root.style.setProperty('--right-w', W.right + 'px');
    ['left', 'right'].forEach(function (side) {
      var h = el('div', 'resizer resizer-' + side, ''); h.title = lang === 'ro' ? 'Trage pentru lățime · dublu-click: implicit' : 'Drag to resize · double-click: default';
      shell.appendChild(h);
      h.addEventListener('dblclick', function () { root.style.removeProperty('--' + side + '-w'); delete W[side]; try { localStorage.setItem('orgvault.widths', JSON.stringify(W)); } catch (e) { /* noop */ } });
      h.addEventListener('mousedown', function (ev) {
        ev.preventDefault();
        var r = shell.getBoundingClientRect();
        document.body.classList.add('resizing');
        function mv(e) {
          var w = side === 'left' ? e.clientX - r.left - 48 : r.right - e.clientX;
          w = Math.round(Math.max(200, Math.min(side === 'left' ? 520 : 720, w)));
          root.style.setProperty('--' + side + '-w', w + 'px'); W[side] = w;
        }
        function up() {
          document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
          document.body.classList.remove('resizing');
          try { localStorage.setItem('orgvault.widths', JSON.stringify(W)); } catch (e) { /* noop */ }
        }
        document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
      });
    });
  })();
  function downloadCurrentNote() {
    downloadText(active.split('/').pop(), editor.value);
  }

  function importTexts(pairs) {
    if (!pairs.length) {
      showToast(lang === 'ro' ? 'Niciun fișier .org sau .md găsit.' : 'No .org or .md files found.', 'err');
      return;
    }
    var first = null, converted = 0, added = [];
    pairs.forEach(function (p) {
      var rawName = String(p.name || '');
      var isMd = /\.(md|markdown|mkd)$/i.test(rawName);
      var text = lf(p.text);
      if (isMd && MdImport) { text = MdImport.toOrg(text, rawName); converted++; }
      var name = normalizeName(isMd ? rawName.replace(/\.(md|markdown|mkd)$/i, '') : rawName) || ('Nota-' + Date.now() + '.org');
      var base = name, k = 2;
      while (takenName(name)) { name = baseName(base) + '-' + (k++) + '.org'; }
      files[name] = text; added.push(name); if (!first) first = name;
    });
    if (first) {
      saveStore(); openFile(first);
      if (vaultMode !== 'memory') {
        Promise.all(added.map(function (n) { return writeVaultFile(n, files[n]); })).then(function () { refreshGitStatus(); });
      }
      var msg = lang === 'ro'
        ? 'Importate ' + pairs.length + (pairs.length === 1 ? ' fișier' : ' fișiere') + (converted ? ' (' + converted + (converted === 1 ? ' convertit din Markdown' : ' convertite din Markdown') + ')' : '')
        : 'Imported ' + pairs.length + (pairs.length === 1 ? ' file' : ' files') + (converted ? ' (' + converted + ' converted from Markdown)' : '');
      showToast(msg);
    }
  }
  function readFiles(fileListNow) {
    var all = Array.prototype.slice.call(fileListNow);
    if (all.some(function (f) { return f.webkitRelativePath; })) { importFolder(all); return; }
    var arr = all.filter(function (f) { return /\.(org|txt|md|markdown|mkd)$/i.test(f.name); });
    Promise.all(arr.map(function (f) {
      return f.text().then(function (text) { return { name: f.name, text: text }; })
        .catch(function () { return null; });
    })).then(function (pairs) { importTexts(pairs.filter(Boolean)); });
  }
  async function writeAttachment(rel, file) {
    if (vaultMode === 'electron' && bridge() && bridge().writeBinary) await bridge().writeBinary(rel, arrayBufferToBase64(await file.arrayBuffer()));
    else if (vaultMode === 'browser' && vaultHandle) await browserWriteBinary(rel, file);
    else files[rel] = 'data:' + (file.type || MIME[(rel.split('.').pop() || '').toLowerCase()] || 'application/octet-stream') + ';base64,' + arrayBufferToBase64(await file.arrayBuffer());
  }
  // Folder întreg (ex. vault Obsidian): subfoldere, note și atașamente.
  async function importFolder(list) {
    var ro = lang === 'ro';
    var items = OrgImport.plan(list.map(function (f) { return f.webkitRelativePath || f.name; }), Object.keys(files).concat(Object.keys(folders)));
    var notes = 0, assets = 0, skipped = 0, budget = 3 * 1024 * 1024, first = null;
    if (!items.length) { showToast(ro ? 'Folderul nu conține notițe sau atașamente.' : 'The folder has no notes or attachments.', 'err'); return; }
    showToast(ro ? 'Se importă…' : 'Importing…');
    var copied = items.filter(function (i) { return i.kind === 'note'; });
    for (var a = 0; a < items.length; a++) {
      var it = items[a];
      if (it.kind !== 'asset') continue;
      var file = list[it.index];
      // fără folder vault, atașamentele stau în memoria browserului, care e mică
      if (vaultMode === 'memory' && (budget -= file.size) < 0) { skipped++; continue; }
      try { await writeAttachment(it.dest, file); assets++; copied.push(it); } catch (e) { skipped++; }
    }
    for (var n = 0; n < items.length; n++) {
      var note = items[n];
      if (note.kind !== 'note') continue;
      try {
        var src = list[note.index], text = await src.text();
        if (/\.(md|markdown|mkd)$/i.test(src.name)) text = MdImport.toOrg(text, src.name);
        files[note.dest] = OrgImport.relink(text, note.src, copied);
        await writeVaultFile(note.dest, files[note.dest]);
        notes++; if (!first) first = note.dest;
      } catch (e) { skipped++; }
    }
    if (first) { openFolders[first.split('/')[0] + '/'] = true; openFile(first); }
    saveStore(); renderFileList(searchEl.value || '');
    if (vaultMode !== 'memory') refreshGitStatus();
    showToast((ro ? 'Importate: ' + notes + ' notițe, ' + assets + ' atașamente' : 'Imported: ' + notes + ' notes, ' + assets + ' attachments') +
      (skipped ? (ro ? ' · sărite: ' : ' · skipped: ') + skipped : ''), skipped ? 'err' : undefined);
  }
  async function openAttachment(rel) {
    try {
      if (vaultMode === 'electron' && bridge() && bridge().openAttachment) {
        if (await bridge().openAttachment(rel)) return;
      } else {
        var url = await assetDataUrl(rel);
        if (url) { downloadBytes(rel.split('/').pop(), dataUrlBytes(url), url.slice(5, url.indexOf(';'))); return; }
      }
    } catch (e) { /* mesajul de mai jos */ }
    showToast((lang === 'ro' ? 'Nu pot deschide atașamentul: ' : 'Cannot open the attachment: ') + rel, 'err');
  }
  $('importFiles').addEventListener('change', function (ev) { readFiles(ev.target.files); ev.target.value = ''; });
  $('importFolder').addEventListener('change', function (ev) { readFiles(ev.target.files); ev.target.value = ''; });

  /* ---------------- editor / vizualizare ---------------- */
  /* ---------------- tabele Org: Tab = celula următoare + realiniere ---------------- */
  function splitTableCells(line) {
    var t = String(line).trim();
    if (t.charAt(0) === '|') t = t.slice(1);
    if (t.charAt(t.length - 1) === '|' && t.charAt(t.length - 2) !== '\\') t = t.slice(0, -1);
    return t.split('|').map(function (c) {
      return c.replace(/\\\|/g, '|').trim();
    });
  }
  function isTableSeparator(cells) {
    return cells.length > 0 && cells.every(function (c) { return /^[-+: ]+$/.test(c) && /-/.test(c); });
  }
  function tableBlock(lines, lineNo) {
    if (!/^\s*\|/.test(lines[lineNo] || '')) return null;
    var start = lineNo, end = lineNo + 1;
    while (start > 0 && /^\s*\|/.test(lines[start - 1])) start--;
    while (end < lines.length && /^\s*\|/.test(lines[end])) end++;
    return { start: start, end: end };
  }
  function formatTableRange(lines, start, end) {
    var rows = [], colCount = 0;
    for (var i = start; i < end; i++) {
      var cells = splitTableCells(lines[i]);
      var sep = isTableSeparator(cells);
      rows.push({ cells: cells, sep: sep });
      if (!sep) colCount = Math.max(colCount, cells.length);
    }
    if (!colCount) colCount = 1;
    var widths = [];
    for (var c = 0; c < colCount; c++) widths.push(3);
    rows.forEach(function (r) {
      if (r.sep) return;
      r.cells.forEach(function (cell, ci) { widths[ci] = Math.max(widths[ci], cell.length); });
    });
    var aligns = widths.map(function () { return 'left'; });
    rows.forEach(function (r) {
      if (!r.sep) return;
      r.cells.forEach(function (c, ci) {
        var s0 = c.charAt(0) === ':', s1 = c.charAt(c.length - 1) === ':';
        aligns[ci] = (s0 && s1) ? 'center' : (s1 ? 'right' : 'left');
      });
    });
    return rows.map(function (r) {
      if (r.sep) return '|' + widths.map(function (w, ci) {
        if (aligns[ci] === 'center') return ':' + new Array(w + 1).join('-') + ':';
        if (aligns[ci] === 'right') return new Array(w + 2).join('-') + ':';
        return new Array(w + 3).join('-');
      }).join('+') + '|';
      var cells = r.cells.slice();
      while (cells.length < colCount) cells.push('');
      return '| ' + cells.map(function (cell, ci) {
        return cell.replace(/\|/g, '\\|') + new Array(Math.max(0, widths[ci] - cell.length + 1)).join(' ');
      }).join(' | ') + ' |';
    });
  }
  function cellRanges(line) {
    var pipes = [];
    for (var i = 0; i < line.length; i++) if (line[i] === '|' && line[i - 1] !== '\\') pipes.push(i);
    var ranges = [];
    for (var k = 0; k < pipes.length - 1; k++) {
      var segStart = pipes[k] + 1, segEnd = pipes[k + 1];
      var cs = segStart, ce = segEnd;
      while (cs < ce && line[cs] === ' ') cs++;
      while (ce > cs && line[ce - 1] === ' ') ce--;
      ranges.push({ segStart: segStart, segEnd: segEnd, start: cs, end: ce });
    }
    return ranges;
  }
  function caretLineCol() {
    var caret = editor.selectionStart || 0;
    var upto = editor.value.slice(0, caret);
    var line = upto.split('\n').length - 1;
    return { line: line, col: caret - (upto.lastIndexOf('\n') + 1), caret: caret };
  }
  function applyTableEdit(lines, targetRow, targetCol) {
    editor.value = lines.join('\n');
    closeSlashMenu();
    onContentChanged();
    var ranges = cellRanges(lines[targetRow] || '');
    var r = ranges[Math.max(0, Math.min(targetCol, ranges.length - 1))];
    var pos = lineOffset(editor.value, targetRow) + (r ? r.start : 0);
    editor.focus();
    editor.setSelectionRange(pos, pos);
    editor.scrollTop = Math.max(0, targetRow * 22 - 80);
  }
  function blankTableRow(colCount) {
    var segs = [];
    for (var i = 0; i < colCount; i++) segs.push('  ');
    return '|' + segs.join('|') + '|';
  }
  function handleTableTab(shift) {
    var lc = caretLineCol();
    var lines = editor.value.split('\n');
    var block = tableBlock(lines, lc.line);
    if (!block) return false;
    var rangesBefore = cellRanges(lines[lc.line]);
    if (!rangesBefore.length) return false;
    var col = 0;
    for (var k = 0; k < rangesBefore.length; k++) {
      if (lc.col >= rangesBefore[k].segStart && lc.col <= rangesBefore[k].segEnd) { col = k; break; }
      if (lc.col > rangesBefore[k].segEnd) col = k;
    }
    // 1) realiniază tabelul (separatorul se recalculează după lățimea coloanelor)
    var formatted = formatTableRange(lines, block.start, block.end);
    lines.splice.apply(lines, [block.start, block.end - block.start].concat(formatted));
    block.end = block.start + formatted.length;
    var targetRow = lc.line, targetCol = col;
    var isSep = function (idx) { return isTableSeparator(splitTableCells(lines[idx] || '')); };
    if (!shift) {
      var ranges = cellRanges(lines[lc.line]);
      if (col < ranges.length - 1) {
        targetCol = col + 1;
      } else {
        var nextRow = -1;
        for (var i = lc.line + 1; i < block.end; i++) if (!isSep(i)) { nextRow = i; break; }
        if (nextRow > -1) { targetRow = nextRow; targetCol = 0; }
        else {
          // ultimul rând: Tab creează un rând nou și aliniază tot tabelul
          lines.splice(lc.line + 1, 0, blankTableRow(ranges.length));
          block.end++;
          var formatted2 = formatTableRange(lines, block.start, block.end);
          lines.splice.apply(lines, [block.start, block.end - block.start].concat(formatted2));
          targetRow = lc.line + 1; targetCol = 0;
        }
      }
    } else {
      if (col > 0) targetCol = col - 1;
      else {
        var prevRow = -1;
        for (var j = lc.line - 1; j >= block.start; j--) if (!isSep(j)) { prevRow = j; break; }
        if (prevRow > -1) { targetRow = prevRow; targetCol = Math.max(0, cellRanges(lines[prevRow]).length - 1); }
      }
    }
    applyTableEdit(lines, targetRow, targetCol);
    return true;
  }
  function handleTableEnter() {
    var lc = caretLineCol();
    var lines = editor.value.split('\n');
    var block = tableBlock(lines, lc.line);
    if (!block) return false;
    if (isTableSeparator(splitTableCells(lines[lc.line]))) return false;
    var formatted = formatTableRange(lines, block.start, block.end);
    lines.splice.apply(lines, [block.start, block.end - block.start].concat(formatted));
    block.end = block.start + formatted.length;
    var insertAt = lc.line + 1;
    if (insertAt < block.end && isTableSeparator(splitTableCells(lines[insertAt]))) insertAt++; // nu sparge antetul
    var colCount = cellRanges(lines[lc.line]).length || 1;
    lines.splice(insertAt, 0, blankTableRow(colCount));
    block.end++;
    var formatted2 = formatTableRange(lines, block.start, block.end);
    lines.splice.apply(lines, [block.start, block.end - block.start].concat(formatted2));
    applyTableEdit(lines, insertAt, 0);
    return true;
  }
  // Enter într-o listă: continuă bulletul / numerotarea / caseta; pe element gol încheie lista.
  function handleListEnter() {
    var s = editor.selectionStart;
    if (s !== editor.selectionEnd) return false;
    var v = editor.value;
    var lineStart = v.lastIndexOf('\n', s - 1) + 1;
    var lineEnd = v.indexOf('\n', s); if (lineEnd < 0) lineEnd = v.length;
    var head = v.slice(lineStart, s), tail = v.slice(s, lineEnd), nextPrefix = '';
    var bullet = /^(\s*)([-+])(\s+)(?:\[([ Xx-])\]\s+)?/.exec(head);
    if (bullet) {
      var restHead = head.slice(bullet[0].length);
      if (!restHead.trim() && !tail.trim()) {
        editor.setRangeText('', lineStart, s, 'end');
        onContentChanged();
        return true;
      }
      nextPrefix = bullet[1] + bullet[2] + ' ' + (bullet[4] !== undefined ? '[ ] ' : '');
    } else {
      var num = /^(\s*)(\d+)([.)])(\s+)/.exec(head);
      if (!num) return false;
      if (!head.slice(num[0].length).trim() && !tail.trim()) {
        editor.setRangeText('', lineStart, s, 'end');
        onContentChanged();
        return true;
      }
      nextPrefix = num[1] + (parseInt(num[2], 10) + 1) + num[3] + ' ';
    }
    editor.setRangeText('\n' + nextPrefix, s, s, 'end');
    onContentChanged();
    return true;
  }

  /* ---------------- atașamente: paste / drag-drop imagini și fișiere ---------------- */
  function arrayBufferToBase64(buf) {
    var bytes = new Uint8Array(buf), bin = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(bin);
  }
  async function browserWriteBinary(rel, blob) {
    var parts = rel.split('/'), dir = vaultHandle;
    for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i], { create: true });
    var fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
    var w = await fh.createWritable();
    await w.write(blob); await w.close();
  }
  async function attachImageFile(file) {
    if (vaultMode === 'memory' && file.size > 3 * 1024 * 1024) {
      showToast(lang === 'ro' ? 'Fișier prea mare: deschideți un folder vault pentru atașamente mari.' : 'File too large: open a vault folder for large attachments.', 'err');
      throw new Error('too large');
    }
    var ext = (String(file.name || '').split('.').pop() || '').toLowerCase();
    if (!/^[a-z0-9]+$/.test(ext)) ext = (file.type || 'image/png').split('/')[1] || 'png';
    var stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    var safe = String(file.name || 'imagine').replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'imagine';
    var rel = 'assets/' + stamp + '-' + safe + '.' + ext;
    if (vaultMode === 'electron' && bridge() && bridge().writeBinary) {
      var buf = await file.arrayBuffer();
      await bridge().writeBinary(rel, arrayBufferToBase64(buf));
    } else if (vaultMode === 'browser' && vaultHandle) {
      await browserWriteBinary(rel, file);
    } else {
      var buf2 = await file.arrayBuffer();
      files[rel] = 'data:' + (file.type || 'image/png') + ';base64,' + arrayBufferToBase64(buf2);
      saveStore();
    }
    return rel;
  }
  function insertAtCaret(text) {
    var s = editor.selectionStart || 0, e = editor.selectionEnd || 0;
    editor.setRangeText(text, s, e, 'end');
    onContentChanged();
  }
  function isMedia(f) { return /^(image|video)\//.test(f.type || '') || /\.(png|jpe?g|gif|svg|webp|mp4|webm|mov|m4v)$/i.test(f.name || ''); }
  // În modul de citire nu există cursor vizibil: adăugăm după blocul indicat sau la final.
  function insertMedia(rel, afterLine) {
    if (currentView !== 'preview' && afterLine == null) { insertAtCaret('[[' + rel + ']]\n'); return; }
    var lines = editor.value.replace(/\n+$/, '').split('\n');
    var at = afterLine != null && afterLine >= 0 && afterLine <= lines.length ? afterLine : lines.length;
    lines.splice(at, 0, '', '[[' + rel + ']]');
    editor.value = lines.join('\n') + '\n';
    onContentChanged();
  }
  async function handleDroppedFiles(list, afterLine) {
    var arr = Array.prototype.slice.call(list || []);
    if (!arr.length || !active) return;
    var media = arr.filter(isMedia);
    for (var i = 0; i < media.length; i++) {
      try {
        var rel = await attachImageFile(media[i]);
        insertMedia(rel, afterLine);
        if (afterLine != null) afterLine += 2;
      } catch (e) { if (e.message !== 'too large') showToast(String(e && e.message || e), 'err'); }
    }
    updatePreview();
    var sheets = arr.filter(function (f) { return /\.(csv|tsv)$/i.test(f.name || ''); });
    for (var s = 0; s < sheets.length; s++) await tableFromFile(sheets[s]);
    var orgs = arr.filter(function (f) { return /\.(org|md|markdown|mkd)$/i.test(f.name || ''); });
    if (orgs.length) readFiles(orgs);
  }
  function playVideo(button) {
    var frame = document.createElement('iframe');
    frame.src = button.getAttribute('data-embed');
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups');
    frame.title = 'Video';
    button.replaceWith(frame);
  }
  function showImage(img) {
    var box = el('div', 'lightbox', ''); box.tabIndex = -1;
    var big = el('img', '', ''); big.src = img.src; big.alt = img.alt; box.appendChild(big);
    function close() { box.remove(); document.removeEventListener('keydown', onKey, true); }
    function onKey(ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } }
    box.addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(box); box.focus();
  }
  $('insertImageBtn').addEventListener('click', function () { $('insertImage').click(); });
  $('insertImage').addEventListener('change', function (ev) {
    var list = Array.prototype.slice.call(ev.target.files); ev.target.value = '';
    handleDroppedFiles(list);
  });
  // Lipire (Ctrl+V) și în modul de citire
  document.addEventListener('paste', function (ev) {
    var target = ev.target;
    if (activeCanvas || currentView !== 'preview' || (target.closest && target.closest('input,textarea,[contenteditable="true"],.overlay,#modalOverlay'))) return;
    if (!$('modalOverlay').hidden || !$('promptOverlay').hidden) return;
    var rows = pastedTable(ev);
    if (rows) { ev.preventDefault(); insertTable(rows); return; }
    var media = Array.prototype.slice.call((ev.clipboardData && ev.clipboardData.files) || []).filter(isMedia);
    if (!media.length) return;
    ev.preventDefault();
    handleDroppedFiles(media);
  });
  function orgTable(rows) {
    var lines = OrgTables.toOrg(rows);
    return formatTableRange(lines, 0, lines.length).join('\n');
  }
  function insertTable(rows) {
    if (!rows.length) return;
    var block = orgTable(rows);
    if (currentView === 'preview') { editor.value = editor.value.replace(/\n+$/, '') + '\n\n' + block + '\n'; onContentChanged(); updatePreview(); return; }
    var before = editor.value.slice(0, editor.selectionStart);
    insertAtCaret((before && !/\n$/.test(before) ? '\n' : '') + block + '\n');
  }
  // Excel pune în clipboard și o imagine a celulelor: textul are prioritate.
  function pastedTable(ev) {
    var data = ev.clipboardData;
    return data ? OrgTables.fromClipboard(data.getData('text/plain'), data.getData('text/html')) : null;
  }
  async function tableFromFile(file) {
    var bytes = new Uint8Array(await file.arrayBuffer()), text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch (e) { text = new TextDecoder('windows-1250').decode(bytes); } // CSV „clasic” din Excel
    insertTable(OrgTables.parse(text, /\.tsv$/i.test(file.name) ? '\t' : OrgTables.detectSep(text)));
  }
  function alignAllTables() {
    var lines = editor.value.split('\n'), count = 0;
    for (var i = 0; i < lines.length; i++) {
      var block = /^\s*\|/.test(lines[i]) ? tableBlock(lines, i) : null;
      if (!block) continue;
      var indent = /^\s*/.exec(lines[block.start])[0];
      var out = formatTableRange(lines, block.start, block.end).map(function (l) { return indent + l; });
      Array.prototype.splice.apply(lines, [block.start, block.end - block.start].concat(out));
      i = block.end - 1; count++;
    }
    var text = lines.join('\n');
    if (text !== editor.value) { var at = editor.selectionStart; editor.value = text; editor.setSelectionRange(at, at); onContentChanged(); }
    return count;
  }
  $('alignTablesBtn').addEventListener('click', function () {
    var n = alignAllTables();
    showToast(n ? (lang === 'ro' ? 'Tabele aliniate: ' + n : 'Tables aligned: ' + n) : (lang === 'ro' ? 'Nota nu are tabele.' : 'This note has no tables.'));
  });
  editor.addEventListener('paste', async function (ev) {
    var rows = pastedTable(ev);
    if (rows) { ev.preventDefault(); insertTable(rows); return; }
    var items = ev.clipboardData && ev.clipboardData.files;
    if (!items || !items.length) return;
    var img = Array.prototype.slice.call(items).filter(function (f) { return /^image\//.test(f.type || ''); })[0];
    if (!img) return;
    ev.preventDefault();
    try { var rel = await attachImageFile(img); insertAtCaret('[[' + rel + ']]\n'); } catch (e) { if (e.message !== 'too large') showToast(String(e && e.message || e), 'err'); }
  });
  [editor, preview].forEach(function (elm) {
    elm.addEventListener('dragover', function (ev) { ev.preventDefault(); });
    elm.addEventListener('drop', async function (ev) {
      if (!ev.dataTransfer || !ev.dataTransfer.files || !ev.dataTransfer.files.length) return;
      ev.preventDefault();
      var block = elm === preview && ev.target.closest ? ev.target.closest('[data-end-line]') : null;
      await handleDroppedFiles(ev.dataTransfer.files, block ? Number(block.getAttribute('data-end-line')) : null);
    });
  });

  editor.addEventListener('input', function () { onContentChanged(true); updateSlashMenu(); });
  editor.addEventListener('click', function (ev) {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    var pos = editor.selectionStart, re = /\[\[([^\]\n]+)\](?:\[[^\]\n]*\])?\]/g, m;
    while ((m = re.exec(editor.value)) !== null) if (pos >= m.index && pos <= re.lastIndex) {
      if (!/^(https?|mailto):/i.test(m[1])) openOrCreate(m[1]);
      return;
    }
  });
  ['keyup', 'click', 'select', 'focus'].forEach(function (evt) { editor.addEventListener(evt, updateCursorPos); });

  // Bara de formatare: inserează sintaxă Org cu execCommand ca Ctrl+Z să meargă.
  function fmtReplace(from, to, text, selFrom, selTo) {
    editor.focus();
    editor.setSelectionRange(from, to);
    if (!document.execCommand('insertText', false, text)) { editor.setRangeText(text, from, to, 'end'); onContentChanged(); }
    editor.setSelectionRange(selFrom, selTo);
  }
  function fmtWrap(mark) {
    var s = editor.selectionStart, e = editor.selectionEnd, v = editor.value, sel = v.slice(s, e);
    if (sel && v.slice(s - 1, s) === mark && v.slice(e, e + 1) === mark) { fmtReplace(s - 1, e + 1, sel, s - 1, e - 1); return; } // al doilea click scoate marcajul
    fmtReplace(s, e, mark + sel + mark, s + 1, s + 1 + sel.length);
  }
  function fmtLines(fn) {
    var v = editor.value, s = editor.selectionStart, e = editor.selectionEnd;
    var a = v.lastIndexOf('\n', s - 1) + 1, b = v.indexOf('\n', e); if (b < 0) b = v.length;
    var out = v.slice(a, b).split('\n').map(fn).join('\n');
    fmtReplace(a, b, out, a, a + out.length);
  }
  function fmtPrefix(re, prefix) {
    var all = true;
    editor.value.slice(editor.value.lastIndexOf('\n', editor.selectionStart - 1) + 1, editor.selectionEnd).split('\n').forEach(function (l) { if (!re.test(l)) all = false; });
    fmtLines(function (l, i) { return all ? l.replace(re, '') : prefix.replace('#', i + 1) + l.replace(re, ''); });
  }
  var FMT = {
    h2: function () { fmtLines(function (l) { return /^\*\* /.test(l) ? l.slice(3) : '** ' + l.replace(/^\*+ /, ''); }); },
    h3: function () { fmtLines(function (l) { return /^\*\*\* /.test(l) ? l.slice(4) : '*** ' + l.replace(/^\*+ /, ''); }); },
    bold: function () { fmtWrap('*'); }, italic: function () { fmtWrap('/'); }, underline: function () { fmtWrap('_'); },
    strike: function () { fmtWrap('+'); }, code: function () { fmtWrap('~'); },
    ul: function () { fmtPrefix(/^- (?!\[)/, '- '); }, ol: function () { fmtPrefix(/^\d+\. /, '#. '); },
    check: function () { fmtPrefix(/^- \[[ X-]\] /, '- [ ] '); },
    quote: function () { var s = editor.selectionStart, e = editor.selectionEnd, sel = editor.value.slice(s, e); fmtReplace(s, e, '#+BEGIN_QUOTE\n' + sel + '\n#+END_QUOTE\n', s + 14, s + 14 + sel.length); },
    link: function () { var s = editor.selectionStart, e = editor.selectionEnd, sel = editor.value.slice(s, e); fmtReplace(s, e, '[[' + sel + ']]', s + 2, s + 2 + sel.length); updateSlashMenu(); },
    table: function () { var s = editor.selectionStart; fmtReplace(s, editor.selectionEnd, '|  |  |\n|---+---|\n|  |  |\n', s + 2, s + 2); },
    src: function () { var s = editor.selectionStart, e = editor.selectionEnd, sel = editor.value.slice(s, e); fmtReplace(s, e, '#+BEGIN_SRC \n' + sel + '\n#+END_SRC\n', s + 12, s + 12); }
  };
  $('fmtbar').addEventListener('mousedown', function (ev) { ev.preventDefault(); }); // nu pierde selecția
  $('fmtbar').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-fmt]'); if (b && FMT[b.getAttribute('data-fmt')]) FMT[b.getAttribute('data-fmt')]();
  });
  editor.addEventListener('keydown', function (ev) {
    if (!(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.shiftKey) return;
    var k = ev.key.toLowerCase();
    if (k === 'b') { ev.preventDefault(); FMT.bold(); } else if (k === 'i') { ev.preventDefault(); FMT.italic(); }
  });
  editor.addEventListener('keydown', function (ev) {
    if (slashOpen) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); moveSlashSelection(1); return; }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); moveSlashSelection(-1); return; }
      if (ev.key === 'Enter') { ev.preventDefault(); insertSlashItem(slashFiltered[slashSelected]); return; }
      if (ev.key === 'Escape') { ev.preventDefault(); closeSlashMenu(); return; }
    }
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.isComposing) {
      if (handleTableEnter()) { ev.preventDefault(); return; }
      if (handleListEnter()) { ev.preventDefault(); return; }
    }
    if (ev.key === 'Tab') {
      ev.preventDefault();
      if (handleTableTab(ev.shiftKey)) return; // în tabel: următoarea celulă + realiniere
      var s = editor.selectionStart;
      editor.setRangeText('  ', s, editor.selectionEnd, 'end');
      onContentChanged();
    }
  });
  editor.addEventListener('keyup', function (ev) {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(ev.key) > -1) updateSlashMenu();
  });
  editor.addEventListener('click', updateSlashMenu);
  editor.addEventListener('scroll', function () { if (slashOpen) positionSlashMenu(); });
  editor.addEventListener('blur', function () { setTimeout(closeSlashMenu, 180); });

  /* ---------------- meniu slash / (ca în Obsidian) ---------------- */
  var slashMenu = document.createElement('div');
  slashMenu.id = 'slashMenu'; slashMenu.hidden = true; slashMenu.setAttribute('role', 'listbox');
  document.body.appendChild(slashMenu);
  var slashTitle = '';
  var slashOpen = false, slashFiltered = [], slashSelected = 0, slashRange = { start: 0, end: 0 }, slashLastQuery = null, slashMirror = null;

  function slashItems() {
    var ro = lang === 'ro', today = new Date().toISOString().slice(0, 10);
    function it(icon, lro, len_, hint, keys, text, caret) {
      return { icon: icon, label: ro ? lro : len_, hint: hint, keys: keys, text: text, caret: caret == null ? text.length : caret };
    }
    var codeText = '#+BEGIN_SRC python\n\n#+END_SRC\n';
    var quoteText = '#+BEGIN_QUOTE\n\n#+END_QUOTE\n';
    var exampleText = '#+BEGIN_EXAMPLE\n\n#+END_EXAMPLE\n';
    var calloutText = '#+BEGIN_QUOTE\n✎ ' + (ro ? 'Notă' : 'Note') + ': \n#+END_QUOTE\n';
    var propsText = ':PROPERTIES:\n:\n:END:\n';
    var dvTasks = '#+BEGIN_DATAVIEW\nTABLE HEADLINES todo, deadline, file\nWHERE todo = "TODO"\nSORT deadline ASC\n#+END_DATAVIEW\n';
    var dvList = '#+BEGIN_DATAVIEW\nLIST\nFROM ""\nSORT title ASC\n#+END_DATAVIEW\n';
    return [
      it('H1', 'Titlu 1', 'Heading 1', ro ? '* Titlu' : '* Title', 'titlu heading h1 capitol', '* ', 2),
      it('H2', 'Titlu 2', 'Heading 2', ro ? '** Titlu' : '** Title', 'titlu heading h2 capitol subtitlu', '** ', 3),
      it('H3', 'Titlu 3', 'Heading 3', ro ? '*** Titlu' : '*** Title', 'titlu heading h3', '*** ', 4),
      it('☑', 'Sarcină TODO', 'TODO task', '* TODO …', 'todo sarcina task de facut', '* TODO ', 7),
      it('✓', 'Titlu gata (DONE)', 'Done heading', '* DONE …', 'done gata terminat', '* DONE ', 7),
      it('›', 'Activitate (DOING)', 'Doing heading', '* DOING …', 'doing activ in lucru next', '* DOING ', 8),
      it('•', 'Listă cu puncte', 'Bullet list', ro ? '- element' : '- item', 'lista list bullet punct', '- ', 2),
      it('1.', 'Listă numerotată', 'Numbered list', ro ? '1. element' : '1. item', 'lista numerotata numbered', '1. ', 3),
      it('☐', 'Casetă de bifat', 'Checkbox task', ro ? '- [ ] sarcină' : '- [ ] task', 'caseta checkbox bifa task sarcina', '- [ ] ', 6),
      it('▦', 'Tabel', 'Table', ro ? '| Celulă | Celulă |' : '| Cell | Cell |', 'tabel table matrice randuri coloane', '|  |  |\n|---+---|\n|  |  |\n', 2),
      it('</>', 'Bloc de cod', 'Code block', '#+BEGIN_SRC …', 'cod code src bloc python fisier', codeText, codeText.indexOf('\n') + 1),
      it('“', 'Citat', 'Quote block', '#+BEGIN_QUOTE …', 'citat quote bloc text', quoteText, quoteText.indexOf('\n') + 1),
      it('✎', 'Exemplu', 'Example block', '#+BEGIN_EXAMPLE …', 'exemplu example verbatim bloc', exampleText, exampleText.indexOf('\n') + 1),
      it('✎', 'Notiță / Callout', 'Callout note', '#+BEGIN_QUOTE ✎ ' + (ro ? 'Notă:' : 'Note:'), 'callout nota note atentie important', calloutText, calloutText.lastIndexOf(': ') + 2),
      (function () { var x = it('↗', 'Link către notiță…', 'Link to note…', ro ? '[[ → alege notița' : '[[ → pick a note', 'link legatura referinta nota notita interna wiki', '[[]]', 2); x.reopen = true; return x; })(),
      it('▤', 'Dataview: sarcini', 'Dataview: tasks', 'TASK / TABLE …', 'dataview query interogare tabel sarcini todo', dvTasks, dvTasks.indexOf('\n') + 1),
      it('▤', 'Dataview: listă notițe', 'Dataview: note list', 'LIST FROM …', 'dataview query interogare lista notite', dvList, dvList.indexOf('\n') + 1),
      it('▦', 'Tabel stilizat', 'Styled table', '#+ATTR_TABLE: striped', 'tabel table stilizat dungi striped compact', '#+ATTR_TABLE: striped\n|  |  |\n|---+---|\n|  |  |\n', 22),
      it('—', 'Linie orizontală', 'Horizontal rule', '-----', 'linie divider separator orizontala', '-----\n'),
      it('◷', 'Data de azi', 'Today date', '<' + today + '>', 'data date azi today calendar timestamp', '<' + today + '>', null),
      it('▶', 'Programat (SCHEDULED)', 'Scheduled', 'SCHEDULED: <' + today + '>', 'programat scheduled planificare azi', 'SCHEDULED: <' + today + '>\n', ('SCHEDULED: <' + today + '>').length),
      it('■', 'Termen limită (DEADLINE)', 'Deadline', 'DEADLINE: <' + today + '>', 'deadline termen limita data', 'DEADLINE: <' + today + '>\n', ('DEADLINE: <' + today + '>').length),
      it('⚙', 'Proprietăți', 'Properties drawer', ':PROPERTIES: …', 'proprietati properties drawer metadata chei', propsText, propsText.indexOf('\n:') + 2)
    ];
  }

  function closeSlashMenu() {
    slashOpen = false; slashFiltered = []; slashLastQuery = null;
    slashMenu.hidden = true; slashMenu.innerHTML = '';
  }

  function caretCoords() {
    var caret = editor.selectionStart, cs = window.getComputedStyle(editor), rect = editor.getBoundingClientRect();
    if (!slashMirror) {
      slashMirror = document.createElement('div');
      slashMirror.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;white-space:pre-wrap;word-break:break-word;overflow:hidden;';
      document.body.appendChild(slashMirror);
    }
    slashMirror.style.width = editor.clientWidth + 'px';
    slashMirror.style.font = cs.font; slashMirror.style.lineHeight = cs.lineHeight;
    slashMirror.style.padding = cs.padding; slashMirror.style.letterSpacing = cs.letterSpacing;
    slashMirror.textContent = editor.value.slice(0, caret);
    var marker = document.createElement('span'); marker.textContent = '​';
    slashMirror.appendChild(marker);
    return {
      x: rect.left + marker.offsetLeft - editor.scrollLeft,
      y: rect.top + marker.offsetTop - editor.scrollTop,
      lh: parseFloat(cs.lineHeight) || 22
    };
  }

  function positionSlashMenu() {
    if (!slashOpen) return;
    var c = caretCoords(), w = slashMenu.offsetWidth || 348, h = slashMenu.offsetHeight || 300;
    var x = Math.max(8, Math.min(c.x, window.innerWidth - w - 8));
    var y = c.y + c.lh + 6;
    if (y + h > window.innerHeight - 8) y = Math.max(8, c.y - h - 6);
    slashMenu.style.left = x + 'px'; slashMenu.style.top = y + 'px';
  }

  function renderSlashMenu() {
    slashMenu.innerHTML = '';
    var title = el('div', 'slash-title', slashTitle || (lang === 'ro' ? 'Comenzi — tastează / filtrează' : 'Commands — type / to filter'));
    slashMenu.appendChild(title);
    if (!slashFiltered.length) {
      slashMenu.appendChild(el('div', 'slash-item', lang === 'ro' ? 'Nicio comandă potrivită.' : 'No matching command.'));
      return;
    }
    slashFiltered.forEach(function (item, i) {
      var b = el('button', 'slash-item' + (i === slashSelected ? ' selected' : ''));
      b.type = 'button'; b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', i === slashSelected ? 'true' : 'false');
      b.appendChild(icoSpan('slash-icon', item.icon));
      var mid = el('span', '', '');
      mid.appendChild(el('span', 'slash-label', item.label));
      mid.appendChild(el('span', 'slash-hint', item.hint));
      b.appendChild(mid);
      b.addEventListener('mousedown', function (ev) { ev.preventDefault(); insertSlashItem(item); });
      slashMenu.appendChild(b);
    });
  }

  function updateSlashMenu() {
    var caret = editor.selectionStart;
    if (caret == null || editor.selectionEnd !== caret) { closeSlashMenu(); return; }
    var upto = editor.value.slice(0, caret);
    var lineStart = upto.lastIndexOf('\n') + 1;
    var line = upto.slice(lineStart);
    // [[ → listă de notițe (ca în Obsidian); la alegere devine [[nota]]
    var wm = /\[\[([^\]\n]*)$/.exec(line);
    if (wm && wm[1].indexOf('::') === -1) {
      var wq = fold(wm[1]), ro3 = lang === 'ro';
      slashRange = { start: lineStart + wm.index, end: caret + (editor.value.slice(caret, caret + 2) === ']]' ? 2 : 0) };
      var names = Object.keys(files).filter(function (n) { return !wq || fold(n).indexOf(wq) > -1; }).sort(function (a, b) {
        var sa = fold(displayName(a)).indexOf(wq) === 0 ? 0 : 1, sb = fold(displayName(b)).indexOf(wq) === 0 ? 0 : 1;
        return sa - sb || a.localeCompare(b);
      }).slice(0, 8);
      slashFiltered = names.map(function (n) {
        var link = n.replace(/\.org$/i, '');
        return { icon: '↗', label: displayName(n), hint: n, text: '[[' + link + ']]', caret: link.length + 4 };
      });
      if (!slashFiltered.length && wm[1]) slashFiltered = [{ icon: '＋', label: (ro3 ? 'Link nou: ' : 'New link: ') + wm[1], hint: ro3 ? 'nota va fi creată la click' : 'note is created on click', text: '[[' + wm[1] + ']]', caret: wm[1].length + 4 }];
      if (slashLastQuery !== 'wiki:' + wm[1]) { slashSelected = 0; slashLastQuery = 'wiki:' + wm[1]; }
      if (!slashFiltered.length) { closeSlashMenu(); return; }
      slashTitle = ro3 ? 'Link către notiță — alege' : 'Link to note — pick';
      slashOpen = true; renderSlashMenu(); slashMenu.hidden = false; positionSlashMenu();
      return;
    }
    slashTitle = '';
    var m = /(^|\s)\/([^\s\/]*)$/.exec(line);
    if (!m) { closeSlashMenu(); return; }
    slashRange = { start: lineStart + (line.length - m[0].length) + m[1].length, end: caret };
    var query = m[2];
    var qf = fold(query);
    slashFiltered = slashItems().filter(function (item) {
      return !qf || fold(item.label + ' ' + item.keys + ' ' + item.hint).indexOf(qf) > -1;
    });
    if (slashLastQuery !== query) { slashSelected = 0; slashLastQuery = query; }
    if (slashSelected >= slashFiltered.length) slashSelected = Math.max(0, slashFiltered.length - 1);
    slashOpen = true;
    renderSlashMenu();
    slashMenu.hidden = false;
    positionSlashMenu();
  }

  function moveSlashSelection(delta) {
    if (!slashFiltered.length) return;
    slashSelected = (slashSelected + delta + slashFiltered.length) % slashFiltered.length;
    Array.prototype.forEach.call(slashMenu.querySelectorAll('.slash-item'), function (n, i) {
      n.classList.toggle('selected', i === slashSelected);
      n.setAttribute('aria-selected', i === slashSelected ? 'true' : 'false');
      if (i === slashSelected && n.scrollIntoView) n.scrollIntoView({ block: 'nearest' });
    });
  }

  function insertSlashItem(item) {
    if (!item) { closeSlashMenu(); return; }
    var start = slashRange.start, end = Math.max(editor.selectionEnd, slashRange.end);
    editor.focus();
    editor.setRangeText(item.text, start, end, 'end');
    var pos = Math.min(editor.value.length, start + item.caret);
    editor.setSelectionRange(pos, pos);
    closeSlashMenu();
    onContentChanged();
    if (item.reopen) updateSlashMenu();
  }
  document.querySelectorAll('[data-view]').forEach(function (btn) {
    btn.addEventListener('click', function () { setView(btn.getAttribute('data-view')); });
  });
  function updateViewSwitch() {
    var btn = $('viewSwitchBtn'); if (!btn) return;
    var isPreview = currentView === 'preview';
    var pencil = $('iconPencil'), book = $('iconBook');
    if (pencil) pencil.hidden = !isPreview;
    if (book) book.hidden = isPreview;
    btn.title = (isPreview ? t('editNote') : t('viewRenderBtn')) + ' (Ctrl+E)';
    var me = $('menuEditBtn');
    if (me) me.textContent = isPreview ? t('editNote') : t('viewRenderBtn');
  }

  function setView(view) {
    currentView = view;
    var main = $('main');
    main.classList.remove('view-editor', 'view-preview', 'view-split');
    main.classList.add('view-' + view);
    document.querySelectorAll('[data-view]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === view);
    });
    updateViewSwitch();
    syncLiveUI();
    if (view === 'preview' || view === 'split') updatePreview(); // randare automată la intrare
    updateAlignButton(editor.value);
    saveStore();
  }
  function toggleEditRead() {
    if (currentView === 'preview') { setView('editor'); editor.focus(); }
    else setView('preview');
  }
  function focusSearch() {
    if ($('app').classList.contains('left-collapsed') || !$('scmView').hidden) showSidebarView('explorer');
    searchEl.focus(); searchEl.select();
  }
  searchEl.addEventListener('input', function () { clearTimeout(searchTimer); searchTimer = setTimeout(onSearch, 110); });
  searchEl.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowDown') {
      var first = searchResultsEl.querySelector('.search-hit');
      if (first) { ev.preventDefault(); first.focus(); }
    } else if (ev.key === 'Enter') {
      var hit = searchResultsEl.querySelector('.search-hit');
      if (hit) { ev.preventDefault(); hit.click(); }
    } else if (ev.key === 'Escape') {
      if (searchEl.value) { ev.preventDefault(); searchEl.value = ''; onSearch(); }
      else { ev.preventDefault(); editor.focus(); }
    }
  });
  document.addEventListener('keydown', function (ev) {
    var tag = (ev.target && ev.target.tagName) || '';
    var key = String(ev.key || '').toLowerCase();
    if (ev.key === 'Tab') {
      if (!$('promptOverlay').hidden) { trapFocus($('promptBox'), ev); return; }
      if (modalKind && !overlay.hidden) { trapFocus($('modal'), ev); return; }
    }
    if (ev.key === 'Escape') {
      if (!$('promptOverlay').hidden) { ev.preventDefault(); closePromptDialog(false); return; }
      if (!ctxMenu.hidden) { ev.preventDefault(); hideCtx(); return; }
      var nm = $('noteMenu');
      if (nm && !nm.hidden) { nm.hidden = true; return; }
      if (slashOpen) { ev.preventDefault(); closeSlashMenu(); return; }
      if (modalKind) { ev.preventDefault(); closeModal(); return; }
    }
    if ($('promptOverlay').hidden === false) return; // dialogul propriu are propriile taste
    if (ev.key === 'F1') { ev.preventDefault(); openModal('shortcuts'); return; }
    if ((ev.ctrlKey || ev.metaKey) && key === '/') { ev.preventDefault(); openModal('shortcuts'); return; }
    if (!modalKind && !activeCanvas && (ev.ctrlKey || ev.metaKey) && key === 'e') { ev.preventDefault(); toggleEditRead(); return; }
    if (ev.ctrlKey && ev.altKey && key === 'n') { ev.preventDefault(); openModal('capture'); return; }
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && key === 'h') {
      ev.preventDefault();
      showNote();
      if (modalKind === 'replace') {
        var rf = $('replaceFind');
        if (rf) { rf.focus(); rf.select(); }
      } else openModal('replace', ev.shiftKey ? 'vault' : 'note');
      return;
    }
    if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && key === 'p') {
      if (modalKind === 'palette' && tag === 'INPUT') return;
      ev.preventDefault(); openModal('palette', '>'); return;
    }
    if ((ev.ctrlKey || ev.metaKey) && (key === 'o' || key === 'p') && !ev.shiftKey) {
      if (modalKind === 'palette' && tag === 'INPUT') return;
      ev.preventDefault(); openModal('palette'); return;
    }
    if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && key === 'f') {
      if (modalKind) { ev.preventDefault(); closeModal(); }
      ev.preventDefault(); focusSearch(); return;
    }
    if (ev.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !modalKind) { ev.preventDefault(); focusSearch(); }
    if ((ev.ctrlKey || ev.metaKey) && key === 's') { ev.preventDefault(); saveStore(); }
  });

  /* ---------------- temă (Tokyo Night / City Lights etc.) ---------------- */
  function applyTheme(th) {
    currentTheme = th || 'default';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try { localStorage.setItem('orgvault.theme', currentTheme); } catch (e) { /* noop */ }
    if (window.OVAppearance) window.OVAppearance.apply();
    document.querySelectorAll('.theme-select-settings').forEach(function (s) { s.value = currentTheme; });
    document.querySelectorAll('.theme-opt').forEach(function (b) {
      var on = b.getAttribute('data-theme-opt') === currentTheme;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  function setThemePop(open) {
    var pop = $('themePop'), btn = $('themeBtn'); if (!pop || !btn) return;
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('active', open);
  }
  (function initThemePop() {
    var btn = $('themeBtn'), pop = $('themePop'); if (!btn || !pop) return;
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); setThemePop(pop.hidden); });
    pop.addEventListener('click', function (ev) { ev.stopPropagation(); });
    pop.querySelectorAll('.theme-opt').forEach(function (opt) {
      opt.addEventListener('click', function () {
        applyTheme(opt.getAttribute('data-theme-opt'));
        setThemePop(false);
        btn.focus();
      });
    });
    document.addEventListener('click', function () { if (!pop.hidden) setThemePop(false); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !pop.hidden) { ev.preventDefault(); setThemePop(false); btn.focus(); }
    });
  })();

  /* ---------------- panou drept: tab-uri, secțiuni pliabile, contoare ---------------- */
  var rightTab = 'note';
  try { var savedRT = localStorage.getItem('orgvault.rtab'); if (['calendar', 'note'].indexOf(savedRT) > -1) rightTab = savedRT; } catch (e) { /* noop */ }
  var rpCollapsed = {};
  try { rpCollapsed = JSON.parse(localStorage.getItem('orgvault.rpCollapsed') || '{}') || {}; } catch (e) { rpCollapsed = {}; }
  function setRightTab(name, persist) {
    if (['calendar', 'note'].indexOf(name) === -1) name = 'note';
    rightTab = name;
    document.querySelectorAll('.rp-tab').forEach(function (b) {
      var on = b.getAttribute('data-rtab') === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('.rp-pane').forEach(function (p) {
      p.hidden = p.getAttribute('data-rpane') !== name;
    });
    if (name === 'calendar') {
      var calHost = $('rightCal');
      if (calHost && !calHost.firstChild) renderCalendar(calHost, true);
    }
    if (name === 'note') updateActiveOutline();
    if (persist !== false) { try { localStorage.setItem('orgvault.rtab', name); } catch (e) { /* noop */ } }
  }
  function syncRpSections() {
    document.querySelectorAll('.rp-section').forEach(function (sec) {
      var key = sec.getAttribute('data-section'), collapsed = !!rpCollapsed[key];
      sec.classList.toggle('collapsed', collapsed);
      var head = sec.querySelector('.rp-section-head');
      if (head) head.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });
  }
  (function initRightPanel() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.rp-tab'));
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () { setRightTab(btn.getAttribute('data-rtab')); });
      btn.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        var i = tabs.indexOf(btn), n = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        ev.preventDefault(); n.focus(); setRightTab(n.getAttribute('data-rtab'));
      });
    });
    document.querySelectorAll('.rp-section-head').forEach(function (head) {
      head.addEventListener('click', function () {
        var sec = head.closest('.rp-section'); if (!sec) return;
        var key = sec.getAttribute('data-section');
        rpCollapsed[key] = !rpCollapsed[key];
        try { localStorage.setItem('orgvault.rpCollapsed', JSON.stringify(rpCollapsed)); } catch (e) { /* noop */ }
        syncRpSections();
      });
    });
    syncRpSections();
    setRightTab(rightTab, false);
  })();

  /* ---------------- vault pe folder real (Electron / browser FS) ---------------- */
  function bridge() { return window.orgvaultElectron || null; }
  function serializeSticky(s) { return JSON.parse(JSON.stringify(s)); }
  function stickyPayload(s) { var p = serializeSticky(s); p.lang = lang; return p; }
  function stickyHotkey() { try { return localStorage.getItem('orgvault.stickyHotkey') || 'Ctrl+Alt+S'; } catch (e) { return 'Ctrl+Alt+S'; } }

  async function browserWrite(rel, content) {
    var parts = rel.split('/');
    var dir = vaultHandle;
    for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i], { create: true });
    var fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
    var w = await fh.createWritable();
    await w.write(content); await w.close();
  }
  async function browserDelete(rel) {
    var parts = rel.split('/'), dir = vaultHandle;
    for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i]);
    await dir.removeEntry(parts[parts.length - 1]);
  }
  function lf(text) { return String(text).replace(/\r\n/g, '\n'); } // restul codului împarte liniile doar după \n
  async function scanBrowserDir(dir, prefix, out) {
    for await (const entry of dir.values()) {
      var rel = prefix ? prefix + '/' + entry.name : entry.name;
      if (entry.kind === 'directory') {
        if (entry.name.charAt(0) === '.' || entry.name === 'node_modules') continue;
        (out.folders = out.folders || []).push(rel);
        await scanBrowserDir(entry, rel, out);
      } else if (entry.kind === 'file' && /\.(org|canvas)$/i.test(entry.name)) {
        out.push({ path: rel, content: lf(await (await entry.getFile()).text()) });
      }
    }
    return out;
  }

  async function writeVaultFile(rel, content) {
    if (!rel) return false;
    try {
      if (vaultMode === 'electron' && bridge()) { await bridge().writeVaultFile(rel, content); return true; }
      if (vaultMode === 'browser' && vaultHandle) { await browserWrite(rel, content); return true; }
    } catch (e) {
      saveStatus.textContent = '✕ ' + String(e && e.message || e).slice(0, 70);
    }
    return false;
  }
  async function renameVaultFile(from, to) {
    if (vaultMode === 'electron' && bridge()) {
      try { await bridge().renameVaultFile(from, to); return true; } catch (e) { return false; }
    }
    if (vaultMode === 'browser' && vaultHandle) {
      try {
        // doar majuscule schimbate: pe Windows e același fișier, deci ștergerea trebuie să fie prima
        var same = to.toLowerCase() === from.toLowerCase();
        if (same) await browserDelete(from);
        await browserWrite(to, files[from] || '');
        if (!same) await browserDelete(from);
        return true;
      } catch (e) { return false; }
    }
    return false;
  }
  async function deleteVaultFile(rel) {
    try {
      if (vaultMode === 'electron' && bridge()) { await bridge().deleteVaultFile(rel); return true; }
      if (vaultMode === 'browser' && vaultHandle) { await browserDelete(rel); return true; }
    } catch (e) { /* fișierul poate să nu existe pe disc */ }
    return false;
  }
  function scheduleVaultWrite() {
    noteEdited();
    if (vaultMode === 'memory' || !active) return;
    var rel = active;
    clearTimeout(noteWriteTimers[rel]);
    noteWriteTimers[rel] = setTimeout(async function write() {
      // în timpul sincronizării nu atingem fișierele
      if (syncing) { noteWriteTimers[rel] = setTimeout(write, 500); return; }
      if (await writePendingNote(rel)) refreshGitStatus();
    }, 500);
  }
  // Scrie textul de acum al notei, nu cel de la programare; o notă ștearsă sau redenumită între timp nu reapare.
  async function writePendingNote(rel) {
    clearTimeout(noteWriteTimers[rel]); delete noteWriteTimers[rel];
    var content = files[rel];
    if (content == null || !(await writeVaultFile(rel, content))) return false;
    if (rel === active) lastDiskContent = content;
    return true;
  }
  // Scrie acum tot ce așteaptă: la ieșire, înainte de redenumire, de sincronizare sau de alt folder.
  async function flushWrites() {
    var notes = Object.keys(noteWriteTimers), boards = Object.keys(canvasWriteTimers);
    for (var n = 0; n < notes.length; n++) await writePendingNote(notes[n]);
    for (var i = 0; i < boards.length; i++) {
      clearTimeout(canvasWriteTimers[boards[i]]); delete canvasWriteTimers[boards[i]];
      if (canvases[boards[i]] != null) await writeVaultFile(boards[i], canvases[boards[i]]);
    }
  }

  function updateVaultUI() {
    var hint = $('hintText');
    if (hint) hint.textContent = vaultMode !== 'memory'
      ? (lang === 'ro' ? 'Notele sunt salvate ca fișiere .org în folderul tău.' : 'Notes are saved as .org files in your folder.')
      : (bridge() ? (lang === 'ro' ? 'Notele sunt păstrate în aplicație. Deschide un folder ca să le ai ca fișiere .org.' : 'Notes are kept inside the app. Open a folder to have them as .org files.') : t('hint'));
    var vp = $('vaultPath');
    if (vp) vp.textContent = vaultMode === 'memory'
      ? t('noFolder')
      : (vaultRoot || '') + ' · ' + Object.keys(files).length + ' ' + t('filesWord');
  }

  function sameFolderData(data) {
    var incoming = {};
    (data.files || []).forEach(function (f) { if (f && f.path) incoming[f.path] = f.content || ''; });
    var ik = Object.keys(incoming), ck = Object.keys(files).concat(Object.keys(canvases));
    if (ik.length !== ck.length) return false;
    for (var i = 0; i < ik.length; i++) {
      if (incoming[ik[i]] !== (isCanvasPath(ik[i]) ? canvases[ik[i]] : files[ik[i]])) return false;
    }
    return true;
  }

  // Doar fișierele modificate pe disc (content null = șters), peste ce știm deja; null dacă nu e nimic nou.
  function patchedFolderData(data) {
    var known = {};
    Object.keys(files).forEach(function (n) { known[n] = files[n]; });
    Object.keys(canvases).forEach(function (n) { known[n] = canvases[n]; });
    if (active && lastDiskContent != null && known[active] != null) known[active] = lastDiskContent;
    var news = data.files.filter(function (f) { return f.content === null ? known[f.path] != null : known[f.path] !== f.content; });
    if (!news.length) return null;
    news.forEach(function (f) { if (f.content === null) delete known[f.path]; else known[f.path] = f.content; });
    return { root: data.root, folders: Object.keys(folders), files: Object.keys(known).map(function (n) { return { path: n, content: known[n] }; }) };
  }

  function applyFolderData(data, mode, rootLabel, preserveDirty) {
    var nf = {}, nc = {}, openPath = activeCanvas;
    (data.files || []).forEach(function (f) { if (f && f.path) (isCanvasPath(f.path) ? nc : nf)[f.path] = f.content || ''; });
    // un canvas cu o scriere în așteptare rămâne cel din aplicație
    if (!preserveDirty) [canvasWriteTimers, noteWriteTimers].forEach(function (timers) {
      Object.keys(timers).forEach(function (p) { clearTimeout(timers[p]); delete timers[p]; });
    });
    var busy = Object.keys(canvasWriteTimers);
    if (preserveDirty && canvasView && canvasView.isEditing()) busy.push(openPath);
    busy.forEach(function (p) { if (nc[p] != null && canvases[p] != null) nc[p] = canvases[p]; });
    var dirtyText = null, dirtyActive = null, incomingActive = null;
    if (preserveDirty && active && nf[active] != null && editor.value !== lastDiskContent && editor.value !== nf[active]) {
      dirtyText = editor.value; dirtyActive = active; incomingActive = nf[active];
    }
    // la fel și notele cu o scriere în așteptare
    Object.keys(noteWriteTimers).forEach(function (p) { if (files[p] != null) nf[p] = files[p]; });
    files = nf;
    canvases = nc;
    folders = {};
    (data.folders || []).forEach(function (d) { folders[d.replace(/\/?$/, '/')] = true; });
    vaultMode = mode; vaultRoot = rootLabel;
    if (!Object.keys(files).length) {
      files['Welcome.org'] = SEED['Welcome.org'];
      writeVaultFile('Welcome.org', files['Welcome.org']);
    }
    if (dirtyActive && files[dirtyActive] != null) files[dirtyActive] = dirtyText;
    tabs = tabs.filter(isDoc);
    if (files[active] == null) {
      var pref = Object.keys(files).filter(function (n) { return /bine ai venit|welcome/i.test(n); })[0];
      active = pref || Object.keys(files).sort()[0];
    }
    if (tabs.indexOf(active) === -1) tabs.push(active);
    updateVaultUI();
    if (openPath && canvases[openPath] != null) stayOnCanvas();
    else openFile(active);
    if (dirtyActive && active === dirtyActive && dirtyText != null) {
      editor.value = dirtyText; updatePreview();
      lastDiskContent = incomingActive; // pe disc rămâne versiunea externă până la următoarea scriere
    }
    refreshGitStatus();
  }

  async function openElectronVault(useDialog, savedRoot) {
    if (!bridge()) return false;
    await flushWrites(); // în folderul vechi, cât mai e deschis
    var data = useDialog ? await bridge().selectVault() : await bridge().openVault(savedRoot);
    if (!data || !data.root) return false;
    try { localStorage.setItem('orgvault.vaultRoot', data.root); } catch (e) { /* noop */ }
    applyFolderData(data, 'electron', data.root, false);
    refreshDrive();
    setTimeout(autoBackup, 5000); // mai târziu, ca să nu încetinească deschiderea
    return true;
  }
  async function openBrowserVault() {
    if (!window.showDirectoryPicker) {
      await confirmText('OrgVault', t('gitDesktopHint'), t('ok'));
      return;
    }
    try {
      var handle = await window.showDirectoryPicker({ mode: 'readwrite' });
      await flushWrites();
      vaultHandle = handle;
      var arr = await scanBrowserDir(handle, '', []);
      applyFolderData({ files: arr, folders: arr.folders }, 'browser', handle.name, false);
      return true;
    } catch (e) { if (e && e.name !== 'AbortError') saveStatus.textContent = '✕ ' + String(e && e.message || e).slice(0, 70); }
  }
  async function reloadCurrentFolder() {
    if (vaultMode === 'electron' && bridge() && vaultRoot) {
      var data = await bridge().openVault(vaultRoot);
      if (data) applyFolderData(data, 'electron', data.root, true);
      return;
    }
    if (vaultMode === 'browser' && vaultHandle) {
      var arr = await scanBrowserDir(vaultHandle, '', []);
      applyFolderData({ files: arr, folders: arr.folders }, 'browser', vaultRoot, true);
      return;
    }
    refreshGitStatus();
  }

  /* ---------------- GitHub sync (ca în VS Code, prin Electron) ---------------- */
  function setScmBadge(n) {
    ['scmBadge', 'scmBadge2'].forEach(function (id) {
      var b = $(id); if (b) { b.hidden = !n; b.textContent = String(n || 0); }
    });
  }
  function setGitButtons(o) {
    ['gitSyncBtn', 'gitPullBtn', 'gitInitBtn', 'gitRemoteBtn'].forEach(function (id) {
      var b = $(id); if (b) b.disabled = !(o && o[id]);
    });
  }
  function renderConflicts(st) {
    var box = $('gitConflicts'), ro = lang === 'ro';
    if (!box) return;
    box.innerHTML = '';
    if (!st || !st.conflicts || !st.conflicts.length) {
      if (st && st.merging) box.appendChild(el('div', 'git-status', ro ? 'Conflictele sunt rezolvate. Apasă Commit & Push ca să finalizezi.' : 'Conflicts resolved. Press Commit & Push to finish.'));
      return;
    }
    box.appendChild(el('div', 'git-status err', ro ? 'Conflicte la sincronizare. Alege versiunea pentru fiecare fișier:' : 'Sync conflicts. Choose a version for each file:'));
    st.conflicts.forEach(function (f) {
      var row = el('div', 'conflict-row', '');
      row.appendChild(el('span', 'conflict-name', f));
      [['local', ro ? 'Local' : 'Mine'], ['remote', 'Remote'], ['both', ro ? 'Ambele' : 'Both']].forEach(function (c) {
        var b = el('button', 'btn small', c[1]); b.type = 'button';
        b.addEventListener('click', async function () {
          try { await bridge().gitResolve(f, c[0]); await reloadCurrentFolder(); }
          catch (e) { $('gitStatus').className = 'git-status err'; $('gitStatus').textContent = String(e && e.message || e).slice(0, 240); }
          refreshGitStatus();
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    });
  }
  // Commit local periodic (opțional, din Setări): fără rețea, deci fără conflicte.
  var autoCommitTimer = null;
  function applyAutoCommit() {
    clearInterval(autoCommitTimer); autoCommitTimer = null;
    var on = false;
    try { on = localStorage.getItem('orgvault.autocommit') === '1'; } catch (e) { /* noop */ }
    if (!on || !bridge() || !bridge().gitCommit) return;
    autoCommitTimer = setInterval(async function () {
      if (vaultMode !== 'electron' || !vaultRoot) return;
      try { await bridge().gitCommit('OrgVault auto ' + new Date().toISOString().slice(0, 16).replace('T', ' ')); refreshGitStatus(); } catch (e) { /* următoarea încercare */ }
    }, 5 * 60 * 1000);
  }
  async function refreshGitStatus() {
    var statusEl = $('gitStatus'), changesEl = $('gitChanges'), bar = $('gitStatusBar');
    if (!statusEl) return;
    changesEl.innerHTML = '';
    if (!bridge()) {
      statusEl.textContent = t('gitDesktopHint');
      statusEl.className = 'git-status';
      bar.textContent = 'Git';
      setScmBadge(0);
      setGitButtons({});
      return;
    }
    if (vaultMode !== 'electron' || !vaultRoot) {
      statusEl.textContent = t('noFolder');
      bar.textContent = 'Git';
      setScmBadge(0);
      setGitButtons({});
      return;
    }
    try {
      var st = await bridge().gitStatus();
      statusEl.className = 'git-status';
      if (!st || !st.isRepo) {
        statusEl.textContent = t('gitNotRepo');
        bar.textContent = 'Git';
        setScmBadge(0);
        setGitButtons({ gitInitBtn: true });
        return;
      }
      var parts = [st.branch];
      if (st.ahead) parts.push('↑' + st.ahead);
      if (st.behind) parts.push('↓' + st.behind);
      parts.push(st.changes.length + ' ' + t('gitChangesWord'));
      statusEl.textContent = parts.join(' · ') + (st.remote ? '\n' + st.remote : '');
      bar.textContent = st.branch + (st.changes.length ? ' · ' + st.changes.length : '');
      setScmBadge(st.changes.length);
      renderConflicts(st);
      st.changes.slice(0, 40).forEach(function (ch) {
        var b = el('button', '', ch.code + '  ' + ch.path);
        b.addEventListener('click', function () { if (files[ch.path] != null) openFile(ch.path); });
        changesEl.appendChild(b);
      });
      setGitButtons({ gitSyncBtn: true, gitPullBtn: true, gitRemoteBtn: !!st.remote });
    } catch (e) {
      statusEl.className = 'git-status err';
      statusEl.textContent = String(e && e.message || e).slice(0, 240);
      bar.textContent = 'Git ✕';
      setGitButtons({ gitInitBtn: true });
    }
  }
  async function gitAction(kind) {
    if (!bridge()) return;
    var statusEl = $('gitStatus'), syncBtn = $('gitSyncBtn');
    setGitButtons({});
    statusEl.className = 'git-status';
    statusEl.textContent = t('syncing');
    try {
      await flushWrites();
      var res = null;
      if (kind === 'init') res = await bridge().gitInit();
      else if (kind === 'pull') res = await bridge().gitPull();
      else if (kind === 'remote') { await bridge().openRemote(); }
      else {
        var msg = $('commitMsg').value.trim() || ('OrgVault sync ' + new Date().toISOString().slice(0, 19).replace('T', ' '));
        res = await bridge().gitSync(msg);
        $('commitMsg').value = '';
      }
      if (res && res.steps) statusEl.textContent = res.steps;
      else if (kind !== 'remote') statusEl.textContent = '✓';
      if (kind === 'sync' || kind === 'pull' || kind === 'init') reloadCurrentFolder();
    } catch (e) {
      statusEl.className = 'git-status err';
      var em = String(e && e.message || e);
      var ci = em.indexOf('OV_CONFLICT:');
      if (ci > -1) {
        statusEl.textContent = (lang === 'ro' ? 'Conflict în: ' : 'Conflict in: ') + em.slice(ci + 12).split('|').join(', ');
        reloadCurrentFolder();
      } else statusEl.textContent = em.slice(0, 300);
    }
    if (syncBtn) syncBtn.textContent = t('gitSyncBtn');
    refreshGitStatus();
  }
  $('folderBtn').addEventListener('click', function () {
    if (bridge()) openElectronVault(true);
    else openBrowserVault();
  });
  applyAutoCommit();
  // Backup automat (aplicația .exe): verifică din oră în oră dacă există copia de azi.
  var lastBackup = null;
  function backupOn() { try { return localStorage.getItem('orgvault.autobackup') !== '0'; } catch (e) { return true; } }
  async function autoBackup() {
    if (!backupOn() || vaultMode !== 'electron' || !bridge() || !bridge().autoBackup) return;
    try { lastBackup = await bridge().autoBackup(stickyBackup()) || lastBackup; }
    catch (e) { showToast((lang === 'ro' ? 'Backup-ul automat nu a reușit: ' : 'Automatic backup failed: ') + String(e && e.message || e).slice(0, 120), 'err'); }
  }
  setInterval(autoBackup, 3600 * 1000);
  $('refreshFolderBtn').addEventListener('click', function () { reloadCurrentFolder(); });
  $('gitSyncBtn').addEventListener('click', function () { gitAction('sync'); });
  $('gitPullBtn').addEventListener('click', function () { gitAction('pull'); });
  $('gitInitBtn').addEventListener('click', function () { gitAction('init'); });
  $('gitRemoteBtn').addEventListener('click', function () { gitAction('remote'); });
  $('gitStatusBar').addEventListener('click', function () {
    $('app').classList.remove('left-collapsed'); syncPanels();
    $('sidebar').scrollTop = $('sidebar').scrollHeight;
    $('commitMsg').focus();
  });

  /* ---------------- sticky notes pe ecran ---------------- */
  var stickyFileHandles = {};
  function newStickyId() { return 'sticky-' + Date.now().toString(36) + Math.floor(Math.random() * 999); }
  // sticky notes există doar în memoria aplicației: intră în backup ca fișiere .org
  function stickyBackup() {
    var used = {};
    return stickies.map(function (s) {
      var base = '_sticky-notes/' + (String(s.title || '').replace(/[\\/:*?"<>|]/g, '-').trim().slice(0, 80) || 'Sticky');
      var name = base + '.org', n = 1;
      while (used[name.toLowerCase()]) name = base + ' ' + (++n) + '.org';
      used[name.toLowerCase()] = true;
      return { name: name, data: String(s.body || '') };
    });
  }
  function stickyById(id) { return stickies.filter(function (s) { return s.id === id; })[0] || null; }
  function createSticky(init) {
    var s = Object.assign({
      id: newStickyId(),
      title: lang === 'ro' ? 'Sticky' : 'Sticky note',
      body: '* ' + (lang === 'ro' ? 'Notiță rapidă' : 'Quick note') + '\n- [ ] ' + (lang === 'ro' ? 'scrie aici…' : 'type here…') + '\n',
      filePath: null, fileLabel: '', alwaysOnTop: true, open: true, collapsed: false, locked: false,
      color: 'yellow', opacity: 1, fontScale: 1,
      mode: 'edit', x: 90 + Math.floor(Math.random() * 160), y: 80 + Math.floor(Math.random() * 120), w: 360, h: 420
    }, init || {});
    stickies.push(s);
    saveStore();
    if (bridge() && bridge().openSticky) {
      bridge().openSticky(stickyPayload(s)).catch(function () { renderStickyWidget(s); });
    } else {
      renderStickyWidget(s);
    }
    return s;
  }
  function openSticky(s) {
    s.open = true; saveStore();
    if (bridge() && bridge().openSticky) {
      bridge().openSticky(stickyPayload(s)).catch(function () { renderStickyWidget(s); });
    } else renderStickyWidget(s);
  }
  function closeSticky(s, removeWidget) {
    s.open = false; saveStore();
    if (bridge() && bridge().closeSticky) bridge().closeSticky(s.id);
    if (removeWidget !== false) {
      var w = document.querySelector('[data-sticky-id="' + s.id + '"]');
      if (w) w.remove();
    }
  }
  async function writeStickyPickedHandle(s) {
    var h = stickyFileHandles[s.id];
    if (!h || !h.createWritable) return;
    var w = await h.createWritable();
    await w.write(s.body); await w.close();
  }
  async function saveStickyToChosenFile(s) {
    if (bridge() && bridge().chooseStickyFile) {
      var res = await bridge().chooseStickyFile(serializeSticky(s));
      if (res && res.path) {
        s.filePath = res.path; s.fileLabel = res.label || res.path;
        saveStore();
        var savedMsg = t('stickySaved') + ' ' + s.fileLabel;
        return savedMsg;
      }
      return null;
    }
    if (window.showSaveFilePicker) {
      try {
        var handle = await window.showSaveFilePicker({
          suggestedName: (s.title || 'sticky').replace(/[\\/:*?"<>|]/g, '-') + '.org',
          types: [{ description: 'Org Mode (.org)', accept: { 'text/plain': ['.org'] } }]
        });
        stickyFileHandles[s.id] = handle;
        s.filePath = 'picker:' + handle.name; s.fileLabel = handle.name;
        await writeStickyPickedHandle(s);
        saveStore();
        return t('stickySaved') + ' ' + s.fileLabel;
      } catch (e) { if (e && e.name === 'AbortError') return null; }
    }
    var raw = await promptText(t('stickySaveFile'),
      (lang === 'ro' ? 'Fișier în vault, ex.: Stickies/ideea mea.org' : 'File in vault, e.g.: Stickies/my idea.org'),
      'Stickies/' + (s.title || 'sticky') + '.org');
    if (!raw) return null;
    var rel = normalizeName(raw);
    if (!rel) return null;
    var hit = takenName(rel);
    if (hit && s.filePath !== 'vault:' + hit) { await confirmText(t('exists'), hit, t('ok')); return null; }
    rel = hit || rel;
    s.filePath = 'vault:' + rel; s.fileLabel = rel;
    files[rel] = s.body;
    await writeVaultFile(rel, s.body);
    saveStore(); renderFileList(searchEl.value || '');
    if (active === rel) { editor.value = s.body; updatePreview(); }
    return t('stickySaved') + ' ' + rel;
  }
  function renderStickyWidget(s) {
    var old = document.querySelector('[data-sticky-id="' + s.id + '"]');
    if (old) old.remove();
    var wrap = el('div', 'sticky-widget' + (s.collapsed ? ' collapsed' : ''));
    wrap.setAttribute('data-sticky-id', s.id);
    wrap.style.left = (s.x || 120) + 'px'; wrap.style.top = (s.y || 100) + 'px';
    if (s.w) wrap.style.width = s.w + 'px';
    if (s.h) wrap.style.height = s.h + 'px';

    var grip = el('div', 'sticky-drag', '');
    grip.title = lang === 'ro' ? 'Trage ca să muți' : 'Drag to move';
    var head = el('div', 'sticky-head', '');
    var titleInp = el('input', 'sticky-title', '');
    titleInp.type = 'text'; titleInp.value = s.title || ''; titleInp.placeholder = 'Sticky';
    if (s.locked) titleInp.readOnly = true;
    titleInp.addEventListener('input', function () { s.title = titleInp.value; saveStore(); });
    titleInp.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    head.appendChild(titleInp);
    var modeBtn = el('button', '', s.mode === 'render' ? '✎' : '◉');
    modeBtn.title = lang === 'ro' ? 'Editează / Randare' : 'Edit / Render';
    var pinBtn = el('button', s.alwaysOnTop ? 'on' : '', '⌖');
    pinBtn.title = lang === 'ro' ? 'Fixează deasupra (în .exe)' : 'Keep on top (in .exe)';
    var collapseBtn = el('button', '', s.collapsed ? '▢' : '—');
    var closeBtn = el('button', '', '✕');
    head.appendChild(modeBtn); head.appendChild(pinBtn); head.appendChild(collapseBtn); head.appendChild(closeBtn);

    var bodyBox = el('div', 'sticky-body', '');
    var ta = el('textarea', '', '');
    ta.value = s.body || ''; ta.spellcheck = false;
    if (s.locked) ta.readOnly = true;
    ta.placeholder = '* ' + (lang === 'ro' ? 'notiță rapidă…' : 'quick note…');
    var prevBox = el('div', 'sticky-preview', '');
    var prevArt = el('article', 'org-preview', '');
    prevBox.appendChild(prevArt);
    function refreshPreview() { prevArt.innerHTML = Org.render(ta.value); }
    function applyMode() {
      var renderMode = s.mode === 'render';
      ta.hidden = renderMode; prevBox.hidden = !renderMode;
      modeBtn.textContent = renderMode ? '✎' : '◉';
      if (renderMode) refreshPreview();
    }
    var stickyWriteTimer = null;
    ta.addEventListener('input', function () {
      s.body = ta.value; saveStore();
      clearTimeout(stickyWriteTimer);
      stickyWriteTimer = setTimeout(async function () {
        if (s.filePath && s.filePath.indexOf('picker:') === 0) await writeStickyPickedHandle(s);
        else if (s.filePath && s.filePath.indexOf('vault:') === 0) {
          var rel = s.filePath.slice(6); files[rel] = s.body;
          await writeVaultFile(rel, s.body);
          if (active === rel) { editor.value = s.body; updatePreview(); }
        }
      }, 500);
    });
    bodyBox.appendChild(ta); bodyBox.appendChild(prevBox);
    applyMode();

    var foot = el('div', 'sticky-foot', '');
    var fileLbl = el('span', 'sticky-file', s.fileLabel || t('stickyNoFile'));
    var saveBtn = el('button', 'btn small', t('stickySaveFile'));
    foot.appendChild(fileLbl); foot.appendChild(saveBtn);
    saveBtn.addEventListener('click', async function () {
      saveBtn.disabled = true;
      var msg = await saveStickyToChosenFile(s);
      fileLbl.textContent = s.fileLabel || t('stickyNoFile');
      if (msg) { fileLbl.textContent = msg; saveStatus.textContent = msg; }
      saveBtn.disabled = false;
    });

    modeBtn.addEventListener('click', function () { s.mode = s.mode === 'render' ? 'edit' : 'render'; saveStore(); applyMode(); });
    pinBtn.addEventListener('click', function () {
      s.alwaysOnTop = !s.alwaysOnTop; saveStore();
      pinBtn.classList.toggle('on', s.alwaysOnTop);
    });
    collapseBtn.addEventListener('click', function () {
      s.collapsed = !s.collapsed; saveStore();
      wrap.classList.toggle('collapsed', s.collapsed);
      collapseBtn.textContent = s.collapsed ? '▢' : '—';
    });
    closeBtn.addEventListener('click', function () { closeSticky(s); });

    var dragging = null;
    [grip, head].forEach(function (handle) {
      handle.addEventListener('pointerdown', function (ev) {
        if (ev.target.closest('button,input')) return;
        dragging = { dx: ev.clientX - wrap.offsetLeft, dy: ev.clientY - wrap.offsetTop };
        handle.setPointerCapture(ev.pointerId);
      });
      handle.addEventListener('pointermove', function (ev) {
        if (!dragging) return;
        s.x = Math.max(0, Math.min(window.innerWidth - 80, ev.clientX - dragging.dx));
        s.y = Math.max(0, Math.min(window.innerHeight - 50, ev.clientY - dragging.dy));
        wrap.style.left = s.x + 'px'; wrap.style.top = s.y + 'px';
      });
      handle.addEventListener('pointerup', function () { dragging = null; saveStore(); });
    });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        s.w = wrap.offsetWidth; s.h = wrap.offsetHeight; saveStore();
      });
      ro.observe(wrap);
    }

    wrap.appendChild(grip); wrap.appendChild(head); wrap.appendChild(bodyBox); wrap.appendChild(foot);
    document.body.appendChild(wrap);
    return wrap;
  }
  $('ribbonSticky').addEventListener('click', function () { createSticky(); });

  /* ---------------- setări (temă / folder / git / sticky) ---------------- */

  /* ---- Setări › Aspect: accent, densitate, dimensiune text, resetare layout ---- */
  function renderAppearanceRows(host, ro2) {
    var A = window.OVAppearance; if (!A) return;
    function row(title, desc, control) {
      var r = el('div', 'settings-row', ''), l = el('div', 'grow', '');
      l.appendChild(el('strong', '', title)); if (desc) l.appendChild(el('div', 'desc', desc));
      r.appendChild(l); r.appendChild(control); host.appendChild(r); return r;
    }
    var swatches = el('div', 'accent-swatches', ''); swatches.setAttribute('role', 'radiogroup');
    swatches.setAttribute('aria-label', ro2 ? 'Culoare accent' : 'Accent color');
    function paintSwatches() {
      var cur = A.get().accent;
      swatches.querySelectorAll('.accent-sw').forEach(function (b) {
        var v = b.getAttribute('data-hex') || '';
        b.setAttribute('aria-checked', v === cur ? 'true' : 'false');
      });
    }
    function mkSw(hexv, label) {
      var b = el('button', 'accent-sw' + (hexv ? '' : ' auto'), ''); b.type = 'button';
      b.setAttribute('role', 'radio'); b.title = label; b.setAttribute('aria-label', label); b.setAttribute('data-hex', hexv);
      if (hexv) b.style.setProperty('--sw', hexv);
      b.addEventListener('click', function () { A.set({ accent: hexv }); paintSwatches(); });
      swatches.appendChild(b);
    }
    mkSw('', ro2 ? 'Din temă' : 'From theme');
    A.ACCENTS.forEach(function (c) { mkSw(c.hex, ro2 ? c.ro : c.en); });
    paintSwatches();
    row(ro2 ? 'Culoare accent' : 'Accent color', ro2 ? 'Se ajustează automat pe fiecare temă, pentru contrast bun.' : 'Adjusted per theme to keep good contrast.', swatches);

    var dens = el('div', 'seg', ''); dens.setAttribute('role', 'radiogroup'); dens.setAttribute('aria-label', ro2 ? 'Densitate' : 'Density');
    [['compact', ro2 ? 'Compact' : 'Compact'], ['standard', ro2 ? 'Standard' : 'Standard'], ['spacious', ro2 ? 'Aerisit' : 'Spacious']].forEach(function (d) {
      var b = el('button', '', d[1]); b.type = 'button'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', A.get().density === d[0] ? 'true' : 'false');
      b.addEventListener('click', function () {
        A.set({ density: d[0] });
        dens.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      });
      dens.appendChild(b);
    });
    row(ro2 ? 'Densitate' : 'Density', ro2 ? 'Spațiul dintre rânduri în explorer, taburi și panoul din dreapta.' : 'Row spacing in the explorer, tabs and right panel.', dens);

    var step = el('div', 'stepper', '');
    var minus = el('button', 'btn small', '−'), plus = el('button', 'btn small', '+'), out = el('output', '', '');
    minus.type = 'button'; plus.type = 'button';
    minus.setAttribute('aria-label', ro2 ? 'Micșorează textul' : 'Smaller text'); plus.setAttribute('aria-label', ro2 ? 'Mărește textul' : 'Larger text');
    function paintFs() { var f = A.get().fs || A.FS_DEFAULT; out.textContent = f + ' px'; minus.disabled = f <= A.FS_MIN; plus.disabled = f >= A.FS_MAX; }
    function bump(d) { var f = (A.get().fs || A.FS_DEFAULT) + d; A.set({ fs: f === A.FS_DEFAULT ? 0 : f }); paintFs(); }
    minus.addEventListener('click', function () { bump(-1); }); plus.addEventListener('click', function () { bump(1); });
    step.appendChild(minus); step.appendChild(out); step.appendChild(plus); paintFs();
    row(ro2 ? 'Dimensiunea textului' : 'Text size', ro2 ? 'Pentru editor, randare și sticky.' : 'For the editor, rendered notes and stickies.', step);

    var rb = el('button', 'btn small', ro2 ? 'Resetează' : 'Reset'); rb.type = 'button';
    rb.addEventListener('click', function () {
      A.reset();
      ['orgvault.widths', 'orgvault.rtab', 'orgvault.rpCollapsed'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } });
      document.documentElement.style.removeProperty('--left-w'); document.documentElement.style.removeProperty('--right-w');
      rpCollapsed = {}; syncRpSections(); setRightTab('note', false);
      panels = { left: true, right: true }; applyPanels(); saveStore();
      renderSettings();
    });
    row(ro2 ? 'Resetează aspectul' : 'Reset appearance', ro2 ? 'Accent, densitate, text și layout-ul panourilor (lățimi, taburi, secțiuni).' : 'Accent, density, text size and panel layout (widths, tabs, sections).', rb);
  }
  var settingsTab = 'look';
  function renderSettings() {
    modalBody.innerHTML = '';
    var ro2 = lang === 'ro', sec = {}, nav = el('nav', 'settings-nav', '');
    modalBody.appendChild(nav);
    [['look', ro2 ? 'Aspect' : 'Appearance'], ['notes', ro2 ? 'Note și calendar' : 'Notes and calendar'], ['vault', ro2 ? 'Vault și siguranță' : 'Vault and safety'], ['sticky', 'Sticky notes'], ['about', ro2 ? 'Despre' : 'About']].forEach(function (d) {
      var b = el('button', '', d[1]), s = sec[d[0]] = el('section', 'settings-sec', ''); b.type = 'button'; b.setAttribute('data-sec', d[0]);
      b.addEventListener('click', function () { settingsTab = d[0]; showTab(); modalBody.scrollTop = 0; });
      nav.appendChild(b); modalBody.appendChild(s);
    });
    function showTab() {
      nav.querySelectorAll('button').forEach(function (b) {
        var id = b.getAttribute('data-sec'), on = id === settingsTab;
        b.setAttribute('aria-current', String(on)); sec[id].hidden = !on;
      });
    }
    showTab();
    var rowTheme = el('div', 'settings-row', '');
    var lt = el('div', '', '');
    lt.appendChild(el('strong', '', t('theme')));
    lt.appendChild(el('div', 'desc', ro2 ? 'Culorile întregii aplicații.' : 'Colours of the whole app.'));
    var sel = el('select', 'theme-select-settings', '');
    ['obsidian', 'nord-night', 'default', 'tokyo-night', 'tokyo-storm', 'tokyo-day', 'city-lights', 'midnight'].forEach(function (v) {
      var o = el('option', '', ({ 'obsidian': 'Obsidian', 'nord-night': 'Nord Night', 'default': 'OrgVault Dark', 'tokyo-night': 'Tokyo Night', 'tokyo-storm': 'Tokyo Night Storm', 'tokyo-day': 'Tokyo Night Day', 'city-lights': 'City Lights', 'midnight': 'Midnight' })[v]);
      o.value = v; if (v === currentTheme) o.selected = true; sel.appendChild(o);
    });
    sel.addEventListener('change', function () { applyTheme(sel.value); });
    rowTheme.appendChild(lt); rowTheme.appendChild(sel);
    sec.look.appendChild(rowTheme);

    var rowFont = el('div', 'settings-row', ''), lf = el('div', 'grow', '');
    lf.appendChild(el('strong', '', ro2 ? 'Font' : 'Font'));
    lf.appendChild(el('div', 'desc', ro2 ? 'Fontul interfeței și al notițelor.' : 'Interface and note font.'));
    var selFont = el('select', '', ''); selFont.id = 'fontSelect';
    [['inter', 'Inter'], ['nunito', 'Nunito Sans'], ['system', ro2 ? 'Sistem (Segoe UI)' : 'System (Segoe UI)']].forEach(function (d) {
      var o = el('option', '', d[1]); o.value = d[0]; selFont.appendChild(o);
    });
    selFont.value = window.OVAppearance.get().font;
    selFont.addEventListener('change', function () { window.OVAppearance.set({ font: selFont.value }); });
    rowFont.appendChild(lf); rowFont.appendChild(selFont);
    sec.look.appendChild(rowFont);
    renderAppearanceRows(sec.look, ro2);

    var rowSound = el('div', 'settings-row', ''), lsn = el('div', 'grow', '');
    lsn.appendChild(el('strong', '', ro2 ? 'Sunet la memento' : 'Reminder sound'));
    lsn.appendChild(el('div', 'desc', ro2 ? 'Un clopoțel scurt, pe lângă notificarea Windows.' : 'A short chime along with the system notification.'));
    var bTest = el('button', 'btn small', ro2 ? 'Testează' : 'Test'); bTest.type = 'button'; bTest.id = 'testNotifyBtn';
    bTest.addEventListener('click', function () {
      var go = function () { if (bridge() && bridge().showWindow) bridge().showWindow(); };
      if (soundOn()) chime();
      if (window.Notification && window.Notification.permission === 'default') window.Notification.requestPermission();
      systemNotify('OrgVault', ro2 ? 'Așa arată un memento.' : 'This is what a reminder looks like.', go);
    });
    var chkSound = el('input', '', ''); chkSound.type = 'checkbox'; chkSound.id = 'soundChk'; chkSound.checked = soundOn();
    chkSound.addEventListener('change', function () { try { localStorage.setItem(SOUND_KEY, chkSound.checked ? '1' : '0'); } catch (e) { /* noop */ } });
    rowSound.appendChild(lsn); rowSound.appendChild(bTest); rowSound.appendChild(chkSound);
    sec.notes.appendChild(rowSound);

    var rowLive = el('div', 'settings-row', '');
    var ll = el('div', 'grow', '');
    ll.appendChild(el('strong', '', t('livePreview')));
    ll.appendChild(el('div', 'desc', ro2 ? 'Editare pe blocuri direct în randare: click pe un bloc din nota randată.' : 'Block editing right in the rendered view: click a block in the rendered note.'));
    var chkLive = el('input', '', ''); chkLive.type = 'checkbox'; chkLive.checked = liveEnabled;
    chkLive.addEventListener('change', function () { setLiveEnabled(chkLive.checked); });
    rowLive.appendChild(ll); rowLive.appendChild(chkLive);
    sec.notes.appendChild(rowLive);

    var rowVault = el('div', 'settings-row', '');
    var lv = el('div', 'grow', '');
    lv.appendChild(el('strong', '', t('openVaultFolder')));
    lv.appendChild(el('div', 'desc', vaultMode === 'memory' ? t('noFolder') : (vaultRoot || '')));
    var bFolder = el('button', 'btn small', t('openVaultFolder'));
    bFolder.addEventListener('click', function () { closeModal(); $('folderBtn').click(); });
    rowVault.appendChild(lv); rowVault.appendChild(bFolder);
    sec.vault.appendChild(rowVault);

    var rowStart = el('div', 'settings-row', '');
    var lsStart = el('div', 'grow', '');
    lsStart.appendChild(el('strong', '', t('startupStickies')));
    lsStart.appendChild(el('div', 'desc', lang === 'ro'
      ? 'La login, OrgVault pornește ascuns în tray și redeschide doar ferestrele sticky. Închiderea ferestrei principale o ascunde în tray (nu închide stickies-urile); ieșirea completă se face din meniul tray.'
      : 'At login, OrgVault starts hidden in the tray and reopens only the sticky windows. Closing the main window hides it to the tray (stickies stay open); quit fully from the tray menu.'));
    var chkStart = el('input', '', '');
    chkStart.type = 'checkbox'; chkStart.disabled = !bridge();
    if (bridge() && bridge().getStartupStickies) {
      bridge().getStartupStickies().then(function (v) { chkStart.checked = !!v; }).catch(function () { /* noop */ });
    }
    chkStart.addEventListener('change', async function () {
      if (!bridge() || !bridge().setStartupStickies) return;
      try { chkStart.checked = await bridge().setStartupStickies(chkStart.checked); } catch (e) { /* noop */ }
    });
    rowStart.appendChild(lsStart); rowStart.appendChild(chkStart);
    sec.sticky.appendChild(rowStart);

    var rowHot = el('div', 'settings-row', '');
    var lh = el('div', 'grow', '');
    lh.appendChild(el('strong', '', ro2 ? 'Scurtătură globală sticky' : 'Sticky global shortcut'));
    var descH = el('div', 'desc', ro2
      ? 'Ex.: Ctrl+Alt+S, Ctrl+Shift+Alt+S. Se aplică doar în aplicația .exe.'
      : 'e.g. Ctrl+Alt+S, Ctrl+Shift+Alt+S. Desktop app only.');
    lh.appendChild(descH);
    var hotWrap = el('div', 'hot-wrap', '');
    var hotInp = el('input', '', ''); hotInp.type = 'text'; hotInp.value = stickyHotkey();
    hotInp.setAttribute('aria-label', ro2 ? 'Scurtătură globală sticky' : 'Sticky global shortcut');
    var bHot = el('button', 'btn small', ro2 ? 'Aplică' : 'Apply'); bHot.type = 'button';
    bHot.addEventListener('click', async function () {
      if (!bridge() || !bridge().setStickyShortcut) { descH.textContent = ro2 ? 'Disponibil doar în aplicația .exe.' : 'Available in the desktop app only.'; return; }
      var v = hotInp.value.trim();
      if (!v) return;
      try {
        var okHot = await bridge().setStickyShortcut(v);
        if (okHot) {
          try { localStorage.setItem('orgvault.stickyHotkey', v); } catch (e) { /* noop */ }
          descH.textContent = (ro2 ? '✓ Scurtătură setată: ' : '✓ Shortcut set: ') + v;
        } else descH.textContent = ro2 ? '✕ Nu s-a putut înregistra (poate fi ocupată).' : '✕ Could not register (may be taken).';
      } catch (e) { descH.textContent = '✕ ' + String(e && e.message || e).slice(0, 80); }
    });
    hotWrap.appendChild(hotInp); hotWrap.appendChild(bHot);
    rowHot.appendChild(lh); rowHot.appendChild(hotWrap);
    sec.sticky.appendChild(rowHot);

    var rowSync = el('div', 'settings-row', ''), ls = el('div', 'grow', '');
    ls.appendChild(el('strong', '', ro2 ? 'Sincronizare automată cu GitHub / GitLab' : 'Automatic GitHub / GitLab sync'));
    ls.appendChild(el('div', 'desc', ro2
      ? 'La pornire, după un minut fără tastare și la 5 minute: salvează, aduce și trimite notițele. La conflict se oprește și alegi tu. Cere un folder git cu remote „origin” (folosește un depozit privat).'
      : 'At start, after a minute without typing and every 5 minutes: commit, pull and push. Stops on a conflict so you choose. Needs a git folder with an “origin” remote (use a private repository).'));
    var chkSync = el('input', '', ''); chkSync.type = 'checkbox'; chkSync.id = 'autoSyncChk'; chkSync.disabled = !(bridge() && bridge().gitAutoSync);
    try { chkSync.checked = localStorage.getItem(SYNC_KEY) === '1'; } catch (e) { /* noop */ }
    chkSync.addEventListener('change', function () { try { localStorage.setItem(SYNC_KEY, chkSync.checked ? '1' : '0'); } catch (e) { /* noop */ } applyAutoSync(); });
    rowSync.appendChild(ls); rowSync.appendChild(chkSync);
    sec.vault.appendChild(rowSync);

    var rowDrive = el('div', 'settings-row', ''), lg = el('div', 'grow', '');
    lg.appendChild(el('strong', '', 'Google Drive'));
    lg.appendChild(el('div', 'desc', !drive() ? (ro2 ? 'Doar în aplicația .exe.' : 'Desktop app only.')
      : driveLinked ? (ro2 ? 'Legat de folderul: ' : 'Linked to folder: ') + driveLinked
      : (ro2 ? 'Leagă vaultul de un folder din Drive-ul tău personal, fără alt program instalat.' : 'Link the vault to a folder in your own Drive, with nothing else to install.')));
    var bDrive = el('button', 'btn small', driveLinked ? (ro2 ? 'Administrează' : 'Manage') : (ro2 ? 'Conectează' : 'Connect'));
    bDrive.type = 'button'; bDrive.id = 'driveBtn'; bDrive.disabled = !drive();
    bDrive.addEventListener('click', function () { openModal('drive'); });
    rowDrive.appendChild(lg); rowDrive.appendChild(bDrive);
    sec.vault.appendChild(rowDrive);

    var rowAuto = el('div', 'settings-row', '');
    var la = el('div', 'grow', '');
    la.appendChild(el('strong', '', ro2 ? 'Commit local automat la 5 minute' : 'Automatic local commit every 5 minutes'));
    la.appendChild(el('div', 'desc', ro2 ? 'Doar în aplicația .exe, pe folder vault cu git. Nu face push; sincronizarea rămâne manuală.' : 'Desktop app only, on a git vault folder. Never pushes; syncing stays manual.'));
    var chkAuto = el('input', '', ''); chkAuto.type = 'checkbox'; chkAuto.disabled = !bridge();
    try { chkAuto.checked = localStorage.getItem('orgvault.autocommit') === '1'; } catch (e) { /* noop */ }
    chkAuto.addEventListener('change', function () { try { localStorage.setItem('orgvault.autocommit', chkAuto.checked ? '1' : '0'); } catch (e) { /* noop */ } applyAutoCommit(); });
    rowAuto.appendChild(la); rowAuto.appendChild(chkAuto);
    sec.vault.appendChild(rowAuto);

    [['weekStart', ro2 ? 'Săptămâna începe duminica' : 'Week starts on Sunday', ro2 ? 'Implicit luni.' : 'Monday by default.'],
     ['weekNums', ro2 ? 'Numărul săptămânii în calendar' : 'Show week numbers in calendar', ro2 ? 'Coloană ISO în stânga lunii.' : 'ISO column left of the month.']].forEach(function (def) {
      var row = el('div', 'settings-row', ''), lab = el('div', 'grow', '');
      lab.appendChild(el('strong', '', def[1])); lab.appendChild(el('div', 'desc', def[2]));
      var chk = el('input', '', ''); chk.type = 'checkbox';
      var o = calOpts(); chk.checked = def[0] === 'weekStart' ? o.weekStart === 0 : o.weekNums;
      chk.addEventListener('change', function () {
        var cur = calOpts(), next = { weekStart: cur.weekStart, weekNums: cur.weekNums };
        if (def[0] === 'weekStart') next.weekStart = chk.checked ? 0 : 1; else next.weekNums = chk.checked;
        try { localStorage.setItem('orgvault.cal', JSON.stringify(next)); } catch (e) { /* noop */ }
        scheduleRightCal();
      });
      row.appendChild(lab); row.appendChild(chk); sec.notes.appendChild(row);
    });

    var rowBackup = el('div', 'settings-row', '');
    var lb = el('div', 'grow', '');
    lb.appendChild(el('strong', '', ro2 ? 'Backup vault (.zip)' : 'Vault backup (.zip)'));
    lb.appendChild(el('div', 'desc', ro2 ? 'Toate notițele și atașamentele, fără .git și coș.' : 'All notes and attachments, without .git and trash.'));
    var bBackup = el('button', 'btn small', ro2 ? 'Creează backup' : 'Create backup'); bBackup.type = 'button';
    bBackup.addEventListener('click', async function () {
      try {
        if (bridge() && vaultMode === 'electron' && bridge().backupVault) {
          var r = await bridge().backupVault(stickyBackup());
          if (r) lb.lastChild.textContent = '✓ ' + r.count + ' ' + (ro2 ? 'fișiere' : 'files') + ' → ' + r.path;
        } else {
          var entries = Object.keys(files).map(function (n) { return { name: n, data: files[n] }; })
            .concat(Object.keys(canvases).map(function (n) { return { name: n, data: canvases[n] }; }), stickyBackup());
          downloadBytes('OrgVault-backup-' + isoOfDate(new Date()) + '.zip', OrgZip.zip(entries), 'application/zip');
          lb.lastChild.textContent = '✓ ' + entries.length + ' ' + (ro2 ? 'fișiere' : 'files');
        }
      } catch (e) { lb.lastChild.textContent = '✕ ' + String(e && e.message || e).slice(0, 120); }
    });
    rowBackup.appendChild(lb); rowBackup.appendChild(bBackup);
    sec.vault.appendChild(rowBackup);

    var rowDaily = el('div', 'settings-row', ''), ld = el('div', 'grow', ''), hasDaily = !!(bridge() && bridge().autoBackup);
    ld.appendChild(el('strong', '', ro2 ? 'Backup automat zilnic' : 'Automatic daily backup'));
    ld.appendChild(el('div', 'desc', !hasDaily ? (ro2 ? 'Doar în aplicația .exe.' : 'Desktop app only.')
      : (ro2 ? 'O copie pe zi, cu ultimele 7 păstrate pe acest calculator.' : 'One copy a day; the last 7 are kept on this computer.')
        + (lastBackup ? (ro2 ? ' Ultima: ' : ' Last: ') + lastBackup.day + '.' : '')
        + (lastBackup && lastBackup.notesOnly ? (ro2 ? ' Vaultul e mare, deci fără atașamente.' : ' The vault is large, so attachments are left out.') : '')));
    var bDaily = el('button', 'btn small', ro2 ? 'Vezi copiile' : 'Show copies'); bDaily.type = 'button'; bDaily.hidden = !hasDaily || vaultMode !== 'electron';
    bDaily.addEventListener('click', function () { bridge().openBackups(); });
    var chkDaily = el('input', '', ''); chkDaily.type = 'checkbox'; chkDaily.id = 'autoBackupChk'; chkDaily.disabled = !hasDaily; chkDaily.checked = hasDaily && backupOn();
    chkDaily.addEventListener('change', function () { try { localStorage.setItem('orgvault.autobackup', chkDaily.checked ? '1' : '0'); } catch (e) { /* noop */ } autoBackup(); });
    rowDaily.appendChild(ld); rowDaily.appendChild(bDaily); rowDaily.appendChild(chkDaily);
    sec.vault.appendChild(rowDaily);

    if (bridge() && vaultMode === 'electron' && bridge().trashList) {
      var hTrash = el('h3', '', ro2 ? 'Coș (notițe șterse)' : 'Trash (deleted notes)');
      hTrash.style.margin = '18px 0 6px';
      sec.vault.appendChild(hTrash);
      var trashBox = el('div', '', '');
      sec.vault.appendChild(trashBox);
      bridge().trashList().then(function (list) {
        if (!list.length) trashBox.appendChild(el('p', 'empty', ro2 ? 'Coșul este gol.' : 'Trash is empty.'));
        list.slice(0, 30).forEach(function (it) {
          var row = el('div', 'sticky-row', '');
          var g = el('div', 'grow', ''); g.appendChild(el('span', '', it.rel)); g.appendChild(el('small', '', it.stamp.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2}).*$/, '$1-$2-$3 $4:$5')));
          var bR = el('button', 'btn small', ro2 ? 'Restaurează' : 'Restore'); bR.type = 'button';
          bR.addEventListener('click', async function () {
            try { var rel = await bridge().trashRestore(it.id); await reloadCurrentFolder(); closeModal(); if (files[rel] != null) openFile(rel); }
            catch (e) { g.lastChild.textContent = '✕ ' + String(e && e.message || e).slice(0, 80); }
          });
          row.appendChild(g); row.appendChild(bR); trashBox.appendChild(row);
        });
      }).catch(function () { /* fără coș */ });
    }

    var hSticky = el('h3', '', ro2 ? 'Notele tale sticky' : 'Your stickies');
    hSticky.style.margin = '18px 0 6px';
    sec.sticky.appendChild(hSticky);
    if (!stickies.length) sec.sticky.appendChild(el('p', 'empty', lang === 'ro' ? 'Niciun sticky încă. Apasă butonul sticky din ribbon.' : 'No stickies yet. Press the sticky button in the ribbon.'));
    else {
      var bulk = el('div', 'sticky-bulk', '');
      var bOpenAll = el('button', 'btn small', lang === 'ro' ? 'Deschide toate' : 'Open all'); bOpenAll.type = 'button';
      bOpenAll.addEventListener('click', function () { stickies.forEach(function (s) { if (!s.open) openSticky(s); }); renderSettings(); });
      var bCloseAll = el('button', 'btn small', lang === 'ro' ? 'Închide toate' : 'Close all'); bCloseAll.type = 'button';
      bCloseAll.addEventListener('click', function () { stickies.forEach(function (s) { closeSticky(s); }); renderSettings(); });
      bulk.appendChild(bOpenAll); bulk.appendChild(bCloseAll);
      sec.sticky.appendChild(bulk);
    }
    stickies.forEach(function (s) {
      var row = el('div', 'sticky-row', '');
      var grow = el('div', 'grow', '');
      grow.appendChild(el('span', '', (s.open ? '● ' : '○ ') + (s.title || '(sticky)')));
      grow.appendChild(el('small', '', (s.color || 'yellow') + ' · ' + (s.fileLabel || t('stickyNoFile'))));
      var bOpen = el('button', 'btn small', lang === 'ro' ? 'Deschide' : 'Open');
      var bDup = el('button', 'btn small', lang === 'ro' ? 'Duplică' : 'Duplicate');
      var bClose = el('button', 'btn small', lang === 'ro' ? 'Închide' : 'Close');
      var bDel = el('button', 'btn small danger', lang === 'ro' ? 'Șterge' : 'Delete');
      bOpen.addEventListener('click', function () { closeModal(); openSticky(s); });
      bClose.addEventListener('click', function () { closeSticky(s); renderSettings(); });
      bDup.addEventListener('click', function () {
        var cp = serializeSticky(s);
        cp.id = newStickyId();
        cp.title = (s.title || 'Sticky') + (lang === 'ro' ? ' (copie)' : ' (copy)');
        cp.open = true; cp.collapsed = false;
        cp.x = (Number(s.x) || 90) + 28; cp.y = (Number(s.y) || 80) + 28;
        stickies.push(cp); saveStore();
        renderSettings();
        openSticky(cp);
      });
      bDel.addEventListener('click', function () {
        closeSticky(s);
        stickies = stickies.filter(function (x) { return x.id !== s.id; });
        saveStore(); renderSettings();
      });
      row.appendChild(grow); row.appendChild(bOpen); row.appendChild(bDup); row.appendChild(bClose); row.appendChild(bDel);
      sec.sticky.appendChild(row);
    });
    var about = el('div', 'about-body', '');
    String(t('aboutBody')).split('\n\n').forEach(function (para) { about.appendChild(el('p', '', para)); });
    sec.about.appendChild(about);
  }

  /* ---------------- istoric versiuni: modal + restaurare ---------------- */
  async function restoreHistorySnapshot(name, body) {
    var ro = lang === 'ro';
    var prev = files[name] != null ? files[name] : '';
    if (prev === body) return;
    pushHistory(name, prev, 'before-restore');
    files[name] = body;
    if (active === name) {
      editor.value = body;
      updatePreview();
      updateCursorPos();
    }
    await writeVaultFile(name, body);
    if (active === name) lastDiskContent = body;
    saveStore();
    if (searchEl.value.trim()) onSearch();
    renderFileList(searchEl.value || '');
    refreshGitStatus();
    closeModal();
    showToast((ro ? 'Versiune restaurată: ' : 'Version restored: ') + displayName(name), 'ok', {
      actionLabel: ro ? 'Anulează' : 'Undo',
      duration: 8000,
      onAction: async function () {
        files[name] = prev;
        if (active === name) {
          editor.value = prev;
          updatePreview();
          updateCursorPos();
          lastDiskContent = prev;
        }
        await writeVaultFile(name, prev);
        saveStore();
        renderFileList(searchEl.value || '');
        if (searchEl.value.trim()) onSearch();
        refreshGitStatus();
        showToast(ro ? 'Restaurare anulată' : 'Restore undone');
      }
    });
  }

  function renderHistory() {
    modalBody.innerHTML = '';
    var ro = lang === 'ro';
    var name = active;
    if (!name || files[name] == null) {
      modalBody.appendChild(el('p', 'empty', ro ? 'Nicio notă activă.' : 'No active note.'));
      return;
    }
    var head = el('div', 'history-head', '');
    var info = el('div', 'history-info', '');
    info.appendChild(el('strong', '', displayName(name)));
    info.appendChild(el('div', 'desc', ro ? 'Versiuni păstrate local (maximum 25 pe notă).' : 'Versions kept locally (max 25 per note).'));
    var bSnap = el('button', 'btn small', ro ? 'Salvează versiune acum' : 'Save version now');
    bSnap.type = 'button';
    bSnap.addEventListener('click', function () {
      if (pushHistory(name, files[name] || '', 'manual')) {
        showToast(ro ? 'Versiune salvată' : 'Version saved');
        renderHistory();
      } else showToast(ro ? 'Conținutul e identic cu ultima versiune.' : 'Content is identical to the last version.', 'err');
    });
    head.appendChild(info); head.appendChild(bSnap);
    modalBody.appendChild(head);

    var list = historyFor(name);
    if (!list.length) {
      modalBody.appendChild(el('p', 'empty', ro
        ? 'Nicio versiune salvată încă. Se salvează automat în timpul editării și înainte de înlocuiri sau ștergeri.'
        : 'No versions saved yet. They are captured automatically while editing and before replaces or deletes.'));
      return;
    }
    var wrap = el('div', 'history-list', '');
    list.forEach(function (h) {
      var row = el('div', 'history-item', '');
      var top = el('div', 'history-top', '');
      var meta = el('div', 'history-meta', '');
      var d = new Date(h.t);
      meta.appendChild(el('strong', '', d.toLocaleString(ro ? 'ro-RO' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })));
      meta.appendChild(el('span', 'history-tag', historyReasonLabel(h.reason)));
      meta.appendChild(el('span', 'history-size', h.body.length + (ro ? ' caractere' : ' chars')));
      var acts = el('div', 'history-acts', '');
      var bPrev = el('button', 'btn small', ro ? 'Previzualizează' : 'Preview');
      bPrev.type = 'button';
      var bRest = el('button', 'btn small primary', ro ? 'Restaurează' : 'Restore');
      bRest.type = 'button';
      var pre = el('pre', 'history-preview', h.body.length > 6000 ? h.body.slice(0, 6000) + '\n…' : h.body);
      pre.hidden = true;
      bPrev.addEventListener('click', function () {
        pre.hidden = !pre.hidden;
        bPrev.textContent = pre.hidden ? (ro ? 'Previzualizează' : 'Preview') : (ro ? 'Ascunde' : 'Hide');
      });
      bRest.addEventListener('click', function () { restoreHistorySnapshot(name, h.body); });
      acts.appendChild(bPrev); acts.appendChild(bRest);
      top.appendChild(meta); top.appendChild(acts);
      row.appendChild(top); row.appendChild(pre);
      wrap.appendChild(row);
    });
    modalBody.appendChild(wrap);
  }

  /* ---------------- limbă RO / EN ---------------- */
  function applyLang() {
    document.documentElement.lang = lang;
    searchEl.placeholder = t('search');
    editor.placeholder = t('editorPh');
    $('newNoteBtn').textContent = t('newNote');
    $('explorerHeading').textContent = t('explorer');
    $('importOrgLabel').textContent = t('importOrg');
    $('openFolderLabel').textContent = t('openFolder');
    $('menuRenameBtn').textContent = t('rename');
    $('menuHistoryBtn').textContent = lang === 'ro' ? 'Istoric versiuni' : 'Version history';
    $('menuDeleteBtn').textContent = t('delete');
    $('outlineHeading').textContent = t('structure');
    $('backlinksHeading').textContent = t('backlinks');
    $('outgoingHeading').textContent = t('outgoing');
    $('tagsHeading').textContent = t('tags');
    $('modalClose').textContent = t('close');
    $('menuExportHtmlBtn').textContent = t('exportHtml');
    $('menuExportWordBtn').textContent = t('exportWord');
    $('menuExportPdfBtn').textContent = t('exportPdf');
    $('menuSplitBtn').textContent = t('splitView');
    $('menuDownloadBtn').textContent = t('downloadOrg');
    $('menuSaveAsBtn').textContent = t('saveAs');
    $('ribbonCapture').title = t('captureTitle') + ' (Ctrl+Alt+N)';
    $('ribbonDaily').title = t('dailyTitle');
    $('noteMenuBtn').title = t('moreActions');
    setLiveEnabled(liveEnabled);
    $('ribbonLang').textContent = lang.toUpperCase();
    updateViewSwitch();
    $('themeLabel').textContent = t('theme');
    $('gitHeading').textContent = t('gitHeading');
    $('folderBtn').textContent = t('openVaultFolder');
    $('refreshFolderBtn').textContent = t('refreshFolder');
    $('commitMsg').placeholder = t('commitMsgPh');
    $('gitSyncBtn').textContent = t('gitSyncBtn');
    $('gitPullBtn').textContent = t('gitPull');
    $('gitInitBtn').textContent = t('gitInit');
    $('gitRemoteBtn').textContent = t('gitHub');
    $('ribbonSticky').title = lang === 'ro' ? 'Sticky notes pe ecran' : 'On-screen sticky notes';
    $('ribbonFiles').title = lang === 'ro' ? 'Explorator / fișiere' : 'File explorer';
    $('ribbonSearch').title = lang === 'ro' ? 'Caută în vault (Ctrl+Shift+F)' : 'Search vault (Ctrl+Shift+F)';
    $('ribbonPalette').title = lang === 'ro' ? 'Schimbare rapidă notă (Ctrl+O)' : 'Quick switcher (Ctrl+O)';
    $('ribbonAgenda').title = t('agendaTitle');
    $('ribbonGraph').title = t('graphTitle');
    $('ribbonPlan').title = lang === 'ro' ? 'Planificare — ce faci și când' : 'Planning — what and when';
    $('ribbonKanban').title = lang === 'ro' ? 'Kanban — sarcini pe coloane' : 'Kanban — tasks by column';
    $('ribbonSettings').title = lang === 'ro' ? 'Setări' : 'Settings';
    $('ribbonAbout').title = t('aboutTitle');
    $('rightToggleBtn').title = lang === 'ro' ? 'Panou lateral (Structură, linkuri, calendar)' : 'Side panel (Outline, links, calendar)';
    $('navBack').title = lang === 'ro' ? 'Înapoi' : 'Back';
    $('navForward').title = lang === 'ro' ? 'Înainte' : 'Forward';
    $('winMin').title = lang === 'ro' ? 'Minimizează' : 'Minimize';
    $('winMax').title = lang === 'ro' ? 'Maximizează' : 'Maximize';
    $('winClose').title = lang === 'ro' ? 'Închide' : 'Close';
    $('gitStatusBar').title = lang === 'ro' ? 'Git / GitHub / GitLab — deschide Source Control' : 'Git / GitHub / GitLab — open Source Control';
    var fmt = { h2: ['Titlu 2', 'Heading 2'], h3: ['Titlu 3', 'Heading 3'], bold: ['Aldin (Ctrl+B)', 'Bold (Ctrl+B)'], italic: ['Cursiv (Ctrl+I)', 'Italic (Ctrl+I)'],
      underline: ['Subliniat', 'Underline'], strike: ['Tăiat', 'Strikethrough'], code: ['Cod inline', 'Inline code'], ul: ['Listă', 'Bullet list'], ol: ['Listă numerotată', 'Numbered list'],
      check: ['Sarcină', 'Task'], quote: ['Citat', 'Quote'], link: ['Link către notiță [[…]]', 'Link to note [[…]]'], table: ['Tabel', 'Table'], src: ['Bloc de cod', 'Code block'] };
    document.querySelectorAll('[data-fmt]').forEach(function (b) {
      var f = fmt[b.getAttribute('data-fmt')]; if (f) { b.title = f[lang === 'ro' ? 0 : 1]; b.setAttribute('aria-label', b.title); }
    });
    $('newNoteBtn').title = t('newNote');
    $('newFolderBtn').title = lang === 'ro' ? 'Folder nou' : 'New folder';
    $('newFolderBtn').setAttribute('aria-label', $('newFolderBtn').title);
    updateVaultStats();
    var ro = lang === 'ro';
    var label = function (node, a, b) { if (!node) return; node.title = ro ? a : b; node.setAttribute('aria-label', node.title); };
    label($('insertImageBtn'), 'Inserează imagine, video sau tabel CSV', 'Insert image, video or CSV table');
    label($('alignTablesBtn'), 'Aliniază tabelele', 'Align tables');
    label($('searchClear'), 'Șterge căutarea', 'Clear search');
    label($('themeBtn'), 'Temă', 'Theme');
    label($('ribbonLang'), 'Schimbă în engleză', 'Switch to Romanian');
    label($('winMin'), 'Minimizează', 'Minimize');
    label($('winMax'), 'Maximizează', 'Maximize');
    label($('winClose'), 'Închide', 'Close');
    $('viewSeg').setAttribute('aria-label', ro ? 'Mod de vizualizare' : 'View mode');
    $('fmtbar').setAttribute('aria-label', ro ? 'Formatare' : 'Formatting');
    $('fileList').setAttribute('aria-label', ro ? 'Fișiere' : 'Files');
    $('outline').setAttribute('aria-label', t('structure'));
    document.querySelector('.rp-tabs').setAttribute('aria-label', ro ? 'Panou lateral' : 'Side panel');
    $('refreshFolderBtn').title = ro ? 'Reîncarcă folderul de pe disc' : 'Reload the folder from disk';
    $('ribbonScm').title = ro ? 'Git — sincronizare GitHub / GitLab' : 'Git — GitHub / GitLab sync';
    if (bridge() && bridge().setLanguage) bridge().setLanguage(lang);
    label($('foldAllBtn'), 'Pliază folderele', 'Collapse folders');
    refreshFoldAllBtn();
    $('menuArchiveBtn').textContent = lang === 'ro' ? 'Arhivează sarcinile terminate' : 'Archive finished tasks';
    $('reminderBtn').title = lang === 'ro' ? 'Memento: dată și oră' : 'Reminder: date and time';
    $('reminderBtn').setAttribute('aria-label', $('reminderBtn').title);
    $('fileMenuBtn').title = t('importOpen'); $('fileMenuBtn').setAttribute('aria-label', t('importOpen'));
    $('openFolderMenuBtn').textContent = t('openVaultFolder');
    renderWelcome();
    updateVaultUI();
    var viewKeys = { editor: 'editor', split: 'split', preview: 'render' };
    document.querySelectorAll('[data-view]').forEach(function (b) {
      var label = t(viewKeys[b.getAttribute('data-view')] || b.getAttribute('data-view'));
      if (b.querySelector('svg')) { b.title = label; b.setAttribute('aria-label', label); }
      else b.textContent = label;
    });
    // panou drept, căutare, temă: etichete noi
    var rpLabels = { rpLabelCalendar: 'calendarTab', rpLabelNote: 'noteTab' };
    Object.keys(rpLabels).forEach(function (id) {
      var le = $(id); if (!le) return;
      var txt = t(rpLabels[id]);
      le.textContent = txt;
      var tabBtn = le.closest('.rp-tab'); if (tabBtn) tabBtn.title = txt;
    });
    var rpTabs = document.querySelector('.rp-tabs'); if (rpTabs) rpTabs.setAttribute('aria-label', t('sidePanel'));
    var rbar = $('rightbar'); if (rbar) rbar.setAttribute('aria-label', t('sidePanel'));
    var scb = $('searchClear'); if (scb) { scb.title = t('clearSearch'); scb.setAttribute('aria-label', t('clearSearch')); }
    var thb = $('themeBtn'); if (thb) { thb.title = t('themeTitle'); thb.setAttribute('aria-label', t('themeTitle')); }
    refreshFoldAllBtn();
    renderFileList(searchEl.value || '');
    updatePreview();
    if (modalKind === 'agenda') { modalTitle.textContent = t('agendaTitle'); renderAgenda(); }
    if (modalKind === 'graph') { modalTitle.textContent = t('graphTitle'); renderGraph(); }
    if (modalKind === 'palette') { modalTitle.textContent = t('paletteTitle'); renderPalette(paletteQuery); }
    if (modalKind === 'about') { modalTitle.textContent = t('aboutTitle'); renderAbout(); }
    if (modalKind === 'settings') { modalTitle.textContent = t('settingsTitle'); renderSettings(); }
    if (modalKind === 'shortcuts') { modalTitle.textContent = lang === 'ro' ? 'Comenzi rapide' : 'Keyboard shortcuts'; renderShortcuts(); }
    if (modalKind === 'calendar') { modalTitle.textContent = t('dailyTitle'); renderCalendar(); }
    if (modalKind === 'kanban') renderKanban();
    if (modalKind === 'plan') renderPlan();
    if (modalKind === 'capture') { modalTitle.textContent = t('captureTitle'); renderCapture(); }
    if (modalKind === 'newnote') { modalTitle.textContent = t('newNote').replace('＋ ', ''); renderNewNote(); }
    if (modalKind === 'replace') { modalTitle.textContent = t('replaceTitle'); renderReplace(); }
    if (modalKind === 'history') { modalTitle.textContent = lang === 'ro' ? 'Istoric versiuni' : 'Version history'; renderHistory(); }
  }
  function setLang(newLang) {
    lang = newLang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* noop */ }
    applyLang();
    renderCalendar($('rightCal'), true);
  }

  /* ---------------- meniul Importă / Deschide ---------------- */
  function setFileMenu(open) { $('fileMenu').hidden = !open; }
  $('fileMenuBtn').addEventListener('click', function (ev) { ev.stopPropagation(); setFileMenu($('fileMenu').hidden); });
  $('fileMenu').addEventListener('click', function (ev) { ev.stopPropagation(); if (ev.target.closest('button,label')) setTimeout(function () { setFileMenu(false); }, 0); });
  $('newCanvasBtn').addEventListener('click', function () { newCanvas(''); });
  $('fileMenu').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.tagName === 'LABEL') ev.target.click(); });
  document.addEventListener('click', function () { setFileMenu(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('fileMenu').hidden) { setFileMenu(false); $('fileMenuBtn').focus(); } });
  $('openFolderMenuBtn').addEventListener('click', function () { if (bridge()) openElectronVault(true); else openBrowserVault(); });

  /* ---------------- arhivare și mutare de sarcini ---------------- */
  var ARCHIVE_NOTE = 'Arhiva.org';
  function taskNames() { return Object.keys(files).filter(function (n) { return n !== ARCHIVE_NOTE; }); }
  async function setNoteText(name, text) {
    files[name] = text;
    if (name === active) {
      editor.value = text; lastDiskContent = text; updatePreview(); updateCursorPos();
    }
    await writeVaultFile(name, text);
  }
  // Scrie mai multe notițe deodată și oferă „Anulează”.
  async function applyMove(changes, message) {
    var ro = lang === 'ro', before = {}, names = Object.keys(changes);
    if (active) files[active] = editor.value;
    names.forEach(function (n) { before[n] = files[n]; if (files[n]) pushHistory(n, files[n], 'auto'); });
    for (var i = 0; i < names.length; i++) await setNoteText(names[i], changes[names[i]]);
    var done = function () { renderFileList(searchEl.value || ''); saveStore(); refreshGitStatus(); };
    done();
    showToast(message, 'ok', { actionLabel: ro ? 'Anulează' : 'Undo', duration: 8000, onAction: async function () {
      // nu rescriem o notiță modificată între timp
      var changed = names.some(function (n) { return (n === active ? editor.value : files[n]) !== changes[n]; });
      if (changed) { showToast(ro ? 'Notița s-a schimbat; folosește Istoric versiuni.' : 'The note changed; use Version history.', 'err'); return; }
      for (var k = 0; k < names.length; k++) {
        if (before[names[k]] === undefined) { delete files[names[k]]; await deleteVaultFile(names[k]); }
        else await setNoteText(names[k], before[names[k]]);
      }
      done();
    } });
  }
  function archiveLines(lineList) {
    var ro = lang === 'ro', name = active, text = editor.value, archive = files[ARCHIVE_NOTE] || '', blocks = [];
    if (name === ARCHIVE_NOTE) return;
    // de jos în sus, ca numerele liniilor rămase să nu se schimbe
    lineList.slice().reverse().forEach(function (line) {
      var cut = Org.extractSubtree(text, line);
      if (!cut) return;
      text = cut.rest; blocks.unshift(Org.markArchived(cut.block, name, isoOfDate(new Date())));
    });
    if (!blocks.length) { showToast(ro ? 'Nu există sarcini terminate de arhivat.' : 'No finished tasks to archive.', 'ok'); return; }
    blocks.forEach(function (b) { archive = Org.appendBlock(archive, b); });
    var changes = {}; changes[name] = text; changes[ARCHIVE_NOTE] = archive;
    applyMove(changes, (ro ? 'Arhivate în Arhiva: ' : 'Archived: ') + blocks.length);
  }
  async function moveHeading(line) {
    var ro = lang === 'ro', name = active;
    var list = $('noteNames');
    list.innerHTML = '';
    taskNames().sort().forEach(function (n) { if (n !== name) { var opt = el('option', '', ''); opt.value = baseName(n); list.appendChild(opt); } });
    var raw = await showDialog({ title: ro ? 'Mută în altă notă' : 'Move to another note', label: ro ? 'Notița destinație (poate fi nouă)' : 'Target note (may be new)', input: true, list: 'noteNames' });
    if (!raw || name !== active) return;
    var target = normalizeName(String(raw));
    target = target && takenName(target) || target;
    if (!target || target === name) return;
    var cut = Org.extractSubtree(editor.value, line);
    if (!cut) return;
    var changes = {}; changes[name] = cut.rest; changes[target] = Org.appendBlock(files[target] || '', cut.block);
    applyMove(changes, (ro ? 'Mutat în ' : 'Moved to ') + displayName(target) + ': ' + cut.title);
  }
  function headingMenu(ev, line) {
    var ro = lang === 'ro';
    showCtx(ev, [
      { icon: '↗', label: ro ? 'Mută în altă notă…' : 'Move to another note…', fn: function () { moveHeading(line); } },
      { icon: '▤', label: ro ? 'Arhivează' : 'Archive', fn: function () { archiveLines([line]); } }
    ]);
  }
  outlineEl.addEventListener('contextmenu', function (ev) {
    var b = ev.target.closest('button[data-line]');
    if (b) headingMenu(ev, Number(b.getAttribute('data-line')));
  });
  preview.addEventListener('contextmenu', function (ev) {
    var h = ev.target.closest('.org-headline[data-line]');
    if (h && !ev.target.closest('a,input')) headingMenu(ev, Number(h.getAttribute('data-line')));
  });
  $('menuArchiveBtn').addEventListener('click', function () { closeNoteMenu(); archiveLines(Org.finishedSubtrees(editor.value)); });

  /* ---------------- sincronizare automată cu GitHub și Google Drive ---------------- */
  var SYNC_KEY = 'orgvault.autosync';
  var syncTimer = null, syncIdleTimer = null, syncing = false, lastEditAt = 0, lastSyncState = '';
  function autoSyncOn() {
    try { return !!(bridge() && bridge().gitAutoSync) && localStorage.getItem(SYNC_KEY) === '1'; } catch (e) { return false; }
  }
  function showSyncState(state) {
    var ro = lang === 'ro', node = $('syncStatus');
    var time = new Date().toLocaleTimeString(ro ? 'ro-RO' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    var text = { ok: (ro ? '⇅ sincronizat ' : '⇅ synced ') + time, offline: ro ? '⇅ offline' : '⇅ offline',
      conflict: ro ? '⇅ conflict: deschide Source Control' : '⇅ conflict: open Source Control',
      noremote: ro ? '⇅ fără depozit la distanță' : '⇅ no remote repository', norepo: ro ? '⇅ folderul nu are git' : '⇅ not a git folder',
      error: ro ? '⇅ eroare la sincronizare' : '⇅ sync error' };
    node.textContent = state ? text[state] || '' : '';
  }
  function syncOn() { return autoSyncOn() || !!driveLinked; }
  async function runAutoSync(force) {
    if (!syncOn() || syncing || vaultMode !== 'electron' || !vaultRoot) return;
    syncing = true;
    try {
      // întâi scriem pe disc ce e în editor
      await flushWrites();
      if (active && editor.value !== lastDiskContent && await writeVaultFile(active, editor.value)) lastDiskContent = editor.value;
      var before = editor.value, name = active;
      var r = autoSyncOn() ? await bridge().gitAutoSync() : { state: '' };
      showSyncState(r.state);
      if (r.state === 'conflict' && lastSyncState !== 'conflict') {
        showToast((lang === 'ro' ? 'Conflict la sincronizare. Alege versiunea în Source Control: ' : 'Sync conflict. Choose a version in Source Control: ') + (r.files || []).join(', '), 'err');
      }
      $('syncStatus').title = r.message || '';
      lastSyncState = r.state;
      var d = driveLinked ? await syncDrive(force === true) : {};
      if (r.pulled || r.state === 'conflict' || d.pulled) {
        await reloadCurrentFolder();
        // ai scris în aceeași notă care a venit modificată: păstrăm textul tău, iar cealaltă versiune intră în istoric
        if (name === active && editor.value !== before && lastDiskContent !== before && lastDiskContent !== editor.value) {
          pushHistory(name, lastDiskContent, 'auto');
          showToast(lang === 'ro' ? 'Nota a fost modificată și pe alt dispozitiv. Cealaltă versiune este în Istoric versiuni.' : 'This note also changed on another device. That version is in Version history.', 'err');
        }
      }
      var dirty = active && editor.value !== lastDiskContent;
      syncing = false;
      if (dirty) scheduleVaultWrite();
      refreshGitStatus();
    } catch (e) { showSyncState('error'); }
    finally { syncing = false; }
  }
  // Ieșire din aplicație: așteaptă sincronizarea în curs, scrie ce a rămas, apoi mai sincronizează o dată.
  async function syncBeforeQuit() {
    while (syncing) await new Promise(function (done) { setTimeout(done, 100); });
    await flushWrites();
    await runAutoSync();
  }
  function noteEdited() {
    lastEditAt = Date.now();
    clearTimeout(syncIdleTimer);
    if (syncOn()) syncIdleTimer = setTimeout(runAutoSync, 60000);
  }
  function applyAutoSync() {
    clearInterval(syncTimer); clearTimeout(syncIdleTimer); syncTimer = null;
    lastSyncState = ''; showSyncState('');
    if (!syncOn()) return;
    syncTimer = setInterval(function () { if (Date.now() - lastEditAt >= 60000) runAutoSync(); }, 5 * 60000);
    runAutoSync();
  }

  /* ---- Google Drive ---- */
  var driveLinked = '', driveLast = null; // numele folderului legat de vaultul deschis
  function drive() { return bridge() && bridge().drive || null; }
  function driveText(r) {
    var ro = lang === 'ro';
    return ({
      ok: (ro ? 'sincronizat ' : 'synced ') + r.time, offline: ro ? 'fără conexiune la Google Drive' : 'cannot reach Google Drive',
      auth: ro ? 'trebuie să te conectezi din nou' : 'you need to sign in again', quota: ro ? 'spațiul din Drive este plin' : 'your Drive is full',
      nofolder: ro ? 'folderul din Drive nu mai există; notele locale nu au fost atinse' : 'the Drive folder is gone; local notes were not touched',
      guard: ro ? 'oprit: s-ar șterge ' + r.deletions + ' fișiere' : 'stopped: ' + r.deletions + ' files would be deleted',
      busy: ro ? 'se sincronizează…' : 'syncing…'
    })[r.state] || (ro ? 'eroare: ' : 'error: ') + (r.message || '');
  }
  function showDriveState(r) {
    if (r) driveLast = Object.assign({ time: new Date().toLocaleTimeString(lang === 'ro' ? 'ro-RO' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) }, r);
    var node = $('driveStatus');
    node.hidden = !driveLinked;
    var text = driveLast ? driveText(driveLast) : '';
    node.title = 'Google Drive: ' + text;
    node.textContent = '☁ ' + (driveLast && driveLast.state !== 'ok' && driveLast.state !== 'busy' ? '✕ ' : '') + (text.length > 40 ? text.slice(0, 40) + '…' : text);
    if (!overlay.hidden && modalKind === 'drive' && $('driveState')) {
      $('driveState').textContent = text;
      $('driveForce').hidden = !driveLast || driveLast.state !== 'guard';
      $('driveSync').disabled = !!driveLast && driveLast.state === 'busy';
    }
  }
  async function syncDrive(force) {
    var before = driveLast && driveLast.state, r;
    showDriveState({ state: 'busy' });
    try { r = await drive().sync(force); } catch (e) { r = { state: 'error', message: String(e && e.message || e) }; }
    if (r.error) r = { state: r.error, message: r.message };
    showDriveState(r);
    if (r.conflicts && r.conflicts.length) {
      showToast((lang === 'ro' ? 'Modificat și pe alt calculator. Versiunea din Drive e salvată alături: ' : 'Also changed on another computer. The Drive version is saved next to it: ') + r.conflicts.slice(0, 5).join(', '), 'err', { duration: 20000 });
    }
    if (['auth', 'guard', 'nofolder', 'quota'].indexOf(r.state) > -1 && before !== r.state) {
      showToast('Google Drive: ' + driveText(driveLast), 'err', { actionLabel: lang === 'ro' ? 'Deschide' : 'Open', onAction: function () { openModal('drive'); } });
    }
    return r;
  }
  // Citește legătura vaultului deschis și repornește sincronizarea.
  async function refreshDrive() {
    var root = vaultRoot, st = drive() && vaultMode === 'electron' ? await drive().status() : {};
    if (root !== vaultRoot) return;
    driveLinked = st.folder || ''; driveLast = null;
    showDriveState();
    applyAutoSync();
  }
  $('driveStatus').addEventListener('click', function () { openModal('drive'); });

  async function renderDrive() {
    var ro = lang === 'ro';
    modalBody.innerHTML = '';
    var box = el('div', 'drive-box', ''), msg = el('p', 'git-status', ''); msg.setAttribute('role', 'status');
    modalBody.appendChild(box);
    function button(id, text, primary, fn) {
      var b = el('button', 'btn' + (primary ? ' primary' : ''), text); b.type = 'button'; b.id = id;
      b.addEventListener('click', async function () { b.disabled = true; try { await fn(); } catch (e) { say(String(e && e.message || e), true); } b.disabled = false; });
      return b;
    }
    function say(text, bad) { msg.className = 'git-status' + (bad ? ' err' : ''); msg.textContent = text; }
    function bad(r) { if (!r || !r.error) return false; say(r.error === 'cancelled' ? (ro ? 'Conectarea a fost anulată.' : 'Sign-in was cancelled.') : driveText({ state: r.error, message: r.message }), true); return true; }
    function field(id, label, type) {
      var l = el('label', '', ''), i = el('input', '', ''); i.id = id; i.type = type; i.autocomplete = 'off'; i.spellcheck = false;
      l.appendChild(el('span', '', label)); l.appendChild(i); box.appendChild(l); return i;
    }
    function actions(list) { var a = el('div', 'drive-actions', ''); list.forEach(function (b) { a.appendChild(b); }); box.appendChild(a); box.appendChild(msg); }
    if (!drive() || vaultMode !== 'electron' || !vaultRoot) {
      box.appendChild(el('p', '', !drive() ? (ro ? 'Disponibil doar în aplicația .exe.' : 'Available in the desktop app only.') : (ro ? 'Deschide întâi un folder vault.' : 'Open a vault folder first.')));
      return;
    }
    var root = vaultRoot, st = await drive().status();
    if (modalKind !== 'drive' || !box.isConnected) return;
    if (st.connected && st.folder && !(driveLast && driveLast.state === 'auth')) {
      box.appendChild(el('p', '', (ro ? 'Vaultul este legat de folderul din Drive: ' : 'The vault is linked to the Drive folder: ') + st.folder));
      var state = el('p', 'desc', ''); state.id = 'driveState'; box.appendChild(state);
      var force = button('driveForce', ro ? 'Da, mută-le în coș' : 'Yes, move them to trash', false, function () { return runAutoSync(true); });
      actions([
        button('driveSync', ro ? 'Sincronizează acum' : 'Sync now', true, runAutoSync),
        force,
        button('driveUnlink', ro ? 'Schimbă folderul' : 'Change folder', false, async function () { if (bad(await drive().link(root, null))) return; await refreshDrive(); await renderDrive(); }),
        button('driveOff', ro ? 'Deconectează' : 'Disconnect', false, async function () { if (bad(await drive().link(root, null)) || bad(await drive().disconnect())) return; await refreshDrive(); await renderDrive(); })
      ]);
      showDriveState();
      return;
    }
    if (st.connected && !(driveLast && driveLast.state === 'auth')) {
      say(ro ? 'Se citesc folderele…' : 'Loading folders…'); box.appendChild(msg);
      var r = await drive().folders();
      if (modalKind !== 'drive' || !box.isConnected) return;
      say('');
      var link = async function (id, name) {
        if (bad(await drive().link(root, id, name))) return;
        await refreshDrive(); await renderDrive();
      };
      if (!bad(r) && r.folders.length) {
        box.insertBefore(el('strong', '', ro ? 'Alege folderul în care se salvează notele' : 'Choose the folder where notes are saved'), msg);
        var list = el('div', 'mini-list drive-folders', '');
        r.folders.forEach(function (f) { var b = el('button', '', '📁 ' + f.name); b.type = 'button'; b.addEventListener('click', function () { link(f.id, f.name); }); list.appendChild(b); });
        box.insertBefore(list, msg);
      }
      var name = field('driveName', ro ? 'Folder nou în Drive' : 'New folder in Drive', 'text');
      name.value = root.split(/[\\/]/).pop();
      box.appendChild(el('p', 'desc', ro ? 'Se văd doar folderele create de OrgVault; restul Drive-ului rămâne inaccesibil aplicației.' : 'Only folders created by OrgVault are shown; the app cannot see the rest of your Drive.'));
      actions([
        button('driveCreate', ro ? 'Creează și leagă' : 'Create and link', true, async function () { var f = await drive().createFolder(name.value.trim()); if (!bad(f)) await link(f.id, f.name); }),
        button('driveOff', ro ? 'Deconectează' : 'Disconnect', false, async function () { if (!bad(await drive().disconnect())) await renderDrive(); })
      ]);
      return;
    }
    box.appendChild(el('p', '', ro ? 'O singură dată, îți faci o cheie de acces gratuită în contul tău Google:' : 'Once, create a free access key in your own Google account:'));
    var ol = el('ol', '', '');
    (ro ? ['În Google Cloud, creează un proiect și activează „Google Drive API”.',
      'La „Audience” alege External, apoi apasă „Publish app”. Altfel conectarea expiră după 7 zile.',
      'La „Clients” creează un client de tip „Desktop app”.',
      'Copiază aici Client ID și Client secret. Pe celelalte calculatoare folosește aceleași valori.']
      : ['In Google Cloud, create a project and enable the “Google Drive API”.',
        'Under “Audience” choose External, then press “Publish app”. Otherwise the sign-in expires after 7 days.',
        'Under “Clients” create a client of type “Desktop app”.',
        'Copy the Client ID and Client secret here. Use the same values on your other computers.'])
      .forEach(function (x) { ol.appendChild(el('li', '', x)); });
    box.appendChild(ol);
    var cid = field('driveId', 'Client ID', 'text'), sec = field('driveSecret', 'Client secret', 'password');
    cid.value = st.clientId || '';
    var cancel = button('driveCancel', ro ? 'Anulează' : 'Cancel', false, function () { return drive().cancel(); });
    cancel.hidden = true;
    actions([
      button('driveConnect', ro ? 'Conectează-te' : 'Sign in', true, async function () {
        if (!/\.apps\.googleusercontent\.com$/.test(cid.value.trim()) || !sec.value.trim()) { say(ro ? 'Completează Client ID (se termină cu .apps.googleusercontent.com) și Client secret.' : 'Fill in the Client ID (it ends with .apps.googleusercontent.com) and the Client secret.', true); return; }
        say(ro ? 'Continuă în browserul care s-a deschis…' : 'Continue in the browser window that opened…');
        cancel.hidden = false;
        try { var c = await drive().connect(cid.value.trim(), sec.value.trim()); } finally { cancel.hidden = true; }
        if (bad(c)) return;
        await refreshDrive();
        if (modalKind === 'drive' && box.isConnected) await renderDrive();
      }),
      button('driveConsole', ro ? 'Deschide Google Cloud ↗' : 'Open Google Cloud ↗', false, function () { return drive().openConsole(); }),
      cancel
    ]);
  }

  /* ---------------- mementouri pentru sarcini cu oră ---------------- */
  var REMIND_KEY = 'orgvault.lastReminderCheck';
  function askNotifyPermission() {
    var N = window.Notification;
    if (N && N.permission === 'default') { try { N.requestPermission(); } catch (e) { /* noop */ } }
  }
  $('reminderBtn').addEventListener('click', async function () {
    var ro = lang === 'ro', name = active, caret = editor.selectionStart;
    askNotifyPermission();
    var d = new Date(Date.now() + 3600000);
    var local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    var value = await showDialog({ title: ro ? 'Memento' : 'Reminder', label: ro ? 'Data și ora' : 'Date and time', value: local, type: 'datetime-local', input: true });
    if (!value || name !== active) return;
    var line = editor.value.slice(0, caret).split('\n').length - 1;
    editor.value = Org.setScheduled(editor.value, line, new Date(value), ro ? 'Memento' : 'Reminder');
    editor.dispatchEvent(new Event('input'));
    showToast((ro ? 'Memento setat: ' : 'Reminder set: ') + value.replace('T', ' '), 'ok');
  });
  function notifyReminder(item, name, noteTitle) {
    var ro = lang === 'ro';
    var time = new Date(item.at).toLocaleString(ro ? 'ro-RO' : 'en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    var title = (item.title || (ro ? 'Memento' : 'Reminder'));
    var body = (item.kind === 'DEADLINE' ? (ro ? 'Termen: ' : 'Deadline: ') : (ro ? 'Programat: ' : 'Scheduled: ')) + time + ' · ' + noteTitle;
    var go = function () {
      if (bridge() && bridge().showWindow) bridge().showWindow(); else window.focus();
      if (name && files[name] != null) openFile(name, item.line);
    };
    showToast('⏰ ' + title + ' — ' + body, 'ok', { actionLabel: ro ? 'Deschide' : 'Open', duration: 24 * 3600000, onAction: go, more: [
      { label: '+10 min', fn: function () { snooze(item, name, noteTitle, Date.now() + 10 * 60000); } },
      { label: ro ? 'Mâine' : 'Tomorrow', fn: function () { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); snooze(item, name, noteTitle, d.getTime()); } }
    ] });
    if (soundOn()) chime();
    systemNotify(title, body, go);
  }
  var SOUND_KEY = 'orgvault.sound';
  function soundOn() { try { return localStorage.getItem(SOUND_KEY) !== '0'; } catch (e) { return true; } }
  var audioCtx = null;
  // Clopoțel scurt și blând, generat (fără fișier audio).
  function chime() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      audioCtx.resume();
      [[659.25, 0], [880, 0.18], [1318.5, 0.36]].forEach(function (tone) {
        var osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), at = audioCtx.currentTime + tone[1];
        osc.type = 'sine'; osc.frequency.value = tone[0];
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.linearRampToValueAtTime(0.18, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(at); osc.stop(at + 1);
      });
    } catch (e) { /* fără sunet */ }
  }
  var notifyOpeners = {}, notifyCount = 0;
  if (bridge() && bridge().onReminderOpen) bridge().onReminderOpen(function (id) { if (notifyOpeners[id]) notifyOpeners[id](); });
  function systemNotify(title, body, go) {
    try {
      if (bridge() && bridge().notify) {
        var id = String(++notifyCount); notifyOpeners[id] = go;
        bridge().notify({ id: id, title: title, body: body, silent: soundOn() });
      } else if (window.Notification && window.Notification.permission === 'granted') {
        var n = new window.Notification(title, { body: body, icon: 'electron/icon.png', silent: soundOn() });
        n.onclick = go;
      }
    } catch (e) { /* notificările pot fi dezactivate */ }
  }
  var SNOOZE_KEY = 'orgvault.snoozes';
  function snoozes() { try { return JSON.parse(localStorage.getItem(SNOOZE_KEY)) || []; } catch (e) { return []; } }
  function saveSnoozes(list) { try { localStorage.setItem(SNOOZE_KEY, JSON.stringify(list)); } catch (e) { /* noop */ } }
  // Amânarea nu modifică notița: doar sună din nou mai târziu.
  function snooze(item, name, noteTitle, at) {
    var again = { title: item.title, line: item.line, kind: item.kind, at: at };
    saveSnoozes(snoozes().concat({ item: again, name: name, noteTitle: noteTitle }));
  }
  function checkReminders() {
    var now = Date.now(), since = 0;
    var due = snoozes().filter(function (z) { return z.item.at <= now; });
    if (due.length) {
      saveSnoozes(snoozes().filter(function (z) { return z.item.at > now; }));
      due.forEach(function (z) { notifyReminder(z.item, z.name, z.noteTitle); });
    }
    try { since = Number(localStorage.getItem(REMIND_KEY)) || 0; } catch (e) { /* noop */ }
    // Ratate cât aplicația era închisă: cel mult ultimele 12 ore.
    since = since ? Math.max(since, now - 12 * 3600000) : now - 60000;
    var seen = {};
    function fire(text, name, noteTitle) {
      Org.dueReminders(text, since, now).forEach(function (it) {
        var key = it.title + '|' + it.at;
        if (!seen[key]) { seen[key] = true; notifyReminder(it, name, noteTitle); }
      });
    }
    taskNames().forEach(function (name) { fire(name === active ? editor.value : files[name], name, displayName(name)); });
    stickies.forEach(function (s) { fire(s.body, null, s.title || 'Sticky'); });
    try { localStorage.setItem(REMIND_KEY, String(now)); } catch (e) { /* noop */ }
  }
  setInterval(checkReminders, 20000);

  /* ---------------- ecran de bun venit (doar la prima pornire) ---------------- */
  var firstRun = false;
  try { firstRun = !raw && !localStorage.getItem('orgvault.vaultRoot'); } catch (e) { /* noop */ }
  function renderWelcome() {
    var ro = lang === 'ro';
    $('welcomeText').textContent = ro ? 'Notițele tale, în fișiere text care rămân ale tale.' : 'Your notes, in plain text files that stay yours.';
    $('welcomeOpen').textContent = ro ? 'Deschide un folder' : 'Open a folder';
    $('welcomeCreate').textContent = ro ? 'Creează un vault nou' : 'Create a new vault';
    $('welcomeExample').textContent = ro ? 'Vezi un exemplu' : 'View an example';
    $('welcomeLang').textContent = ro ? 'English' : 'Română';
  }
  function setWelcome(show) {
    $('welcome').hidden = !show;
    $('shell').inert = show;
    if (show) ($('welcomeOpen').hidden ? $('welcomeExample') : $('welcomeOpen')).focus();
  }
  function validVaultName(n) { return !!n && !/[\\/:*?"<>|]/.test(n) && !/^\.|[. ]$/.test(n); }
  async function createVault() {
    var ro = lang === 'ro';
    var name = await promptText(ro ? 'Vault nou' : 'New vault', ro ? 'Numele folderului' : 'Folder name', 'OrgVault');
    if (name === false || name == null) return false;
    name = String(name).trim();
    if (!validVaultName(name)) { showToast(ro ? 'Nume de folder nevalid.' : 'Invalid folder name.', 'err'); return false; }
    try {
      await flushWrites();
      if (bridge()) {
        var data = await bridge().createVault(name);
        if (!data || !data.root) return false;
        try { localStorage.setItem('orgvault.vaultRoot', data.root); } catch (e) { /* noop */ }
        applyFolderData(data, 'electron', data.root, false);
        refreshDrive();
        return true;
      }
      var parent = await window.showDirectoryPicker({ mode: 'readwrite' });
      var handle = await parent.getDirectoryHandle(name, { create: true });
      var arr = await scanBrowserDir(handle, '', []);
      vaultHandle = handle;
      applyFolderData({ files: arr, folders: arr.folders }, 'browser', handle.name, false);
      return true;
    } catch (e) {
      if (e && e.name !== 'AbortError') showToast(String(e && e.message || e).slice(0, 120), 'err');
      return false;
    }
  }
  $('welcomeOpen').addEventListener('click', async function () {
    var ok = bridge() ? await openElectronVault(true) : await openBrowserVault();
    if (ok) setWelcome(false);
  });
  $('welcomeCreate').addEventListener('click', async function () { if (await createVault()) setWelcome(false); });
  $('welcomeExample').addEventListener('click', function () { setWelcome(false); });
  $('welcomeLang').addEventListener('click', function () { setLang(lang === 'ro' ? 'en' : 'ro'); });
  if (!bridge() && !window.showDirectoryPicker) { $('welcomeOpen').hidden = true; $('welcomeCreate').hidden = true; $('openFolderMenuBtn').hidden = true; }

  /* ---------------- Electron (aplicația .exe) ---------------- */
  if (window.orgvaultElectron) {
    document.body.classList.add('is-electron');
    if (window.orgvaultElectron.setStickyShortcut) {
      var savedHotkey = null;
      try { savedHotkey = localStorage.getItem('orgvault.stickyHotkey'); } catch (e) { /* noop */ }
      if (savedHotkey && savedHotkey !== 'Ctrl+Alt+S') {
        window.orgvaultElectron.setStickyShortcut(savedHotkey).catch(function () { /* noop */ });
      }
    }
    $('winMin').addEventListener('click', function () { window.orgvaultElectron.minimize(); });
    $('winMax').addEventListener('click', function () { window.orgvaultElectron.toggleMaximize(); });
    $('winClose').addEventListener('click', function () { window.orgvaultElectron.close(); });
    $('titlebar').addEventListener('dblclick', function (ev) {
      if (!ev.target.closest('#winControls')) window.orgvaultElectron.toggleMaximize();
    });
    // Modificări externe în folderul vault (editor extern, git pull…)
    if (window.orgvaultElectron.onVaultChanged) {
      window.orgvaultElectron.onVaultChanged(function (data) {
        if (!data || data.root !== vaultRoot) return;
        if (data.partial) data = patchedFolderData(data);
        if (data && !sameFolderData(data)) applyFolderData(data, 'electron', data.root, true);
      });
    }
    // Comenzi din tray / scurtături globale (capture, sticky nou)
    if (window.orgvaultElectron.onQuitting) window.orgvaultElectron.onQuitting(syncBeforeQuit);
    if (window.orgvaultElectron.onAppCommand) {
      window.orgvaultElectron.onAppCommand(function (p) {
        if (!p) return;
        if (p.action === 'new-sticky') createSticky();
        if (p.action === 'capture') openModal('capture');
      });
    }
    // Ferestre sticky Electron ↔ fereastra principală
    if (window.orgvaultElectron.onStickyChanged) {
      window.orgvaultElectron.onStickyChanged(function (payload) {
        if (!payload || !payload.id) return;
        var s = stickyById(payload.id);
        if (!s) return;
        if (payload.type === 'changed') {
          ['title', 'body', 'filePath', 'fileLabel', 'alwaysOnTop', 'collapsed', 'locked', 'x', 'y', 'w', 'h', 'color', 'mode', 'opacity', 'fontScale'].forEach(function (k) {
            if (payload[k] !== undefined) s[k] = payload[k];
          });
          saveStore();
        } else if (payload.type === 'closed') {
          s.open = false; saveStore();
        }
      });
    }
  }

  /* ---------------- pornire ---------------- */
  applyTheme(currentTheme);
  applyPanels(); // pornire curată, ca în Obsidian: panouri închise implicit
  applyLang();
  setView(currentView || 'preview'); // implicit randată automat, ca în Obsidian
  (async function start() {
    var openedFolder = false;
    if (bridge()) {
      try {
        var savedRoot = localStorage.getItem('orgvault.vaultRoot');
        if (savedRoot) openedFolder = await openElectronVault(false, savedRoot);
      } catch (e) { /* folder indisponibil: rămânem pe vaultul local */ }
    }
    // întâi nota (o încarcă în editor), apoi tabla peste ea
    if (!openedFolder) { var board = activeCanvas; openFile(active); if (board) openCanvas(board); }
    if (firstRun) setWelcome(true);
    checkReminders();
    // Sticky notes deschise la pornire
    stickies.filter(function (s) { return s.open; }).forEach(function (s) {
      if (bridge() && bridge().openSticky) {
        bridge().openSticky(stickyPayload(s)).catch(function () { renderStickyWidget(s); });
      } else {
        renderStickyWidget(s);
      }
    });
    refreshGitStatus();
  })();
})();
