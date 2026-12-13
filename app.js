/* OrgVault — aplicație de notițe Org Mode (RO / EN), randare org-modern. */
(function () {
  'use strict';
  var Org = window.OrgModern;
  var STORE_KEY = 'orgvault.v1';
  var LANG_KEY = 'orgvault.lang';

  /* ---------------- i18n: română / english ---------------- */
  var I18N = {
    ro: {
      search: 'Caută în notițe…  ( / )', newNote: '＋ Notă nouă', agenda: '☰ Agendă', graph: '◎ Graf',
      explorer: 'EXPLORATOR — VAULT', files: 'FIȘIERE', importOrg: 'Importă .org', openFolder: 'Deschide folder',
      downloadNote: 'Descarcă nota', hint: 'Totul se salvează local, în browser. Fișierele `.org` pot fi descărcate sau importate oricând.',
      rename: 'Redenumește', delete: 'Șterge', editor: 'Editor', split: 'Împărțit', render: 'Randare',
      structure: 'Structură', backlinks: 'Backlinkuri', outgoing: 'Linkuri din notă', tags: 'Etichete',
      close: 'Închide ✕', saved: 'salvat', footer: 'OrgVault · fișiere .org · randare org-modern',
      newPrompt: 'Numele notei (fără .org):', renamePrompt: 'Noul nume (fără .org):',
      deleteConfirm: 'Ștergi definitiv nota', agendaTitle: 'Agendă', graphTitle: 'Graf de linkuri',
      graphHint: 'Clic pe un nod pentru a deschide nota.',
      noAgenda: 'Nimic în agendă. Adaugă titluri * TODO … sau linii SCHEDULED: / DEADLINE:',
      noBacklinks: 'Nicio notiță nu face link aici.', noOutgoing: 'Niciun link spre altă notă.',
      noTags: 'Nicio etichetă încă.', noHeadings: 'Niciun titlu încă.',
      lines: 'linii', words: 'cuvinte', headings: 'titluri', tasks: 'sarcini',
      searchNo: 'Niciun rezultat pentru', untitled: 'Notă fără titlu', exists: 'Există deja o notă cu acest nume.',
      editorPh: '* TODO Scrie ceva…\n- [ ] o sarcină bifată modern\n[[link către altă notă]]',
      templateFirst: 'Primul pas', templateTask: 'Bifează această sarcină din randare',
      theme: 'Temă', gitHeading: 'GIT — SINCRONIZARE GITHUB', openVaultFolder: 'Deschide folder vault',
      refreshFolder: 'Reîmprospătează', commitMsgPh: 'Mesaj commit (opțional)', gitSyncBtn: 'Commit & Push',
      gitPull: 'Pull', gitInit: 'Inițializează git', gitHub: 'GitHub ↗', gitDesktopHint: 'Git sync funcționează în aplicația .exe (Electron).',
      noFolder: 'Niciun folder deschis — notițele sunt doar în aplicație.', gitNotRepo: 'Nu este depozit git încă.',
      gitChangesWord: 'modificări', syncing: 'Se sincronizează…', ok: 'OK', cancel: 'Anulează',
      stickyNew: 'Sticky nou', stickySaveFile: 'Salvează în fișier…', stickyNoFile: 'fără fișier asociat',
      stickySaved: 'salvat în', settingsTitle: 'Setări OrgVault', folderWord: 'folder', filesWord: 'fișiere .org',
      splitView: '◐ Vizualizare împărțită', downloadOrg: 'Descarcă .org', moreActions: 'Mai multe acțiuni',
      saveAs: 'Salvează ca…', livePreview: '◉ Live Preview (editare blocuri)', captureTitle: 'Captură rapidă',
      captureDest: 'Fișier destinație', capturePh: 'Scrie o idee, o sarcină…', dailyTitle: 'Jurnal zilnic — alege ziua',
      overdue: 'depășit', explorerWord: 'Explorator', tplBlank: 'Notă goală', tplMeeting: 'Ședință',
      tplProject: 'Proiect', tplDaily: 'Jurnal zilnic', tplReading: 'Citire / carte',
      startupStickies: 'Pornește stickies la login (Windows)', saveAsCopied: 'copie salvată în',
      tableAddRow: '+ Rând', tableAddCol: '+ Coloană', tableDelRow: '− Rând', tableDelCol: '− Coloană', tableAlign: 'Aliniere',
      exportHtml: 'Export HTML', exportPdf: 'Export PDF', editNote: '✎ Editează', viewRenderBtn: '◉ Randare',
      paletteTitle: 'Deschide nota — schimbare rapidă', palettePh: 'Scrie numele unei notițe sau al unui titlu…',
      noPalette: 'Nicio notă potrivită.', aboutTitle: 'Despre OrgVault',
      aboutBody: 'OrgVault 2.0 — notițe Org Mode randate în stil org-modern, interfață apropiată de Obsidian.\n\nRO: implicit nota se deschide randată automat (ca în Obsidian). Apasă Editează sau Ctrl+E pentru editor, Împărțit pentru ambele. Ctrl+O deschide paleta rapidă. Exportă HTML (fișier autonom) sau PDF (în aplicația .exe, prin dialogul sistemului).\n\nEN: notes open rendered automatically by default (like Obsidian). Press Edit or Ctrl+E for the editor, Split for both. Ctrl+O opens the quick switcher. Export standalone HTML or PDF (in the .exe app, via the system dialog).'
    },
    en: {
      search: 'Search notes…  ( / )', newNote: '＋ New note', agenda: '☰ Agenda', graph: '◎ Graph',
      explorer: 'EXPLORER — VAULT', files: 'FILES', importOrg: 'Import .org', openFolder: 'Open folder',
      downloadNote: 'Download note', hint: 'Everything is saved locally in your browser. `.org` files can be downloaded or imported at any time.',
      rename: 'Rename', delete: 'Delete', editor: 'Editor', split: 'Split', render: 'Render',
      structure: 'Outline', backlinks: 'Backlinks', outgoing: 'Links from this note', tags: 'Tags',
      close: 'Close ✕', saved: 'saved', footer: 'OrgVault · .org files · org-modern rendering',
      newPrompt: 'Note name (without .org):', renamePrompt: 'New name (without .org):',
      deleteConfirm: 'Permanently delete note', agendaTitle: 'Agenda', graphTitle: 'Link graph',
      graphHint: 'Click a node to open the note.',
      noAgenda: 'Nothing in the agenda. Add * TODO headlines or SCHEDULED: / DEADLINE: lines.',
      noBacklinks: 'No note links here yet.', noOutgoing: 'No links to other notes.',
      noTags: 'No tags yet.', noHeadings: 'No headlines yet.',
      lines: 'lines', words: 'words', headings: 'headings', tasks: 'tasks',
      searchNo: 'No results for', untitled: 'Untitled note', exists: 'A note with this name already exists.',
      editorPh: '* TODO Write something…\n- [ ] a modern checkbox task\n[[link to another note]]',
      templateFirst: 'First step', templateTask: 'Tick this task from the rendered view',
      theme: 'Theme', gitHeading: 'GIT — GITHUB SYNC', openVaultFolder: 'Open vault folder',
      refreshFolder: 'Refresh', commitMsgPh: 'Commit message (optional)', gitSyncBtn: 'Commit & Push',
      gitPull: 'Pull', gitInit: 'Initialize git', gitHub: 'GitHub ↗', gitDesktopHint: 'Git sync works in the .exe app (Electron).',
      noFolder: 'No folder open — notes live only inside the app.', gitNotRepo: 'Not a git repository yet.',
      gitChangesWord: 'changes', syncing: 'Syncing…', ok: 'OK', cancel: 'Cancel',
      stickyNew: 'New sticky', stickySaveFile: 'Save to file…', stickyNoFile: 'no linked file',
      stickySaved: 'saved to', settingsTitle: 'OrgVault settings', folderWord: 'folder', filesWord: '.org files',
      splitView: '◐ Split view', downloadOrg: 'Download .org', moreActions: 'More actions',
      saveAs: 'Save as…', livePreview: '◉ Live Preview (block editing)', captureTitle: 'Quick capture',
      captureDest: 'Destination file', capturePh: 'Write an idea, a task…', dailyTitle: 'Daily note — pick a day',
      overdue: 'overdue', explorerWord: 'Explorer', tplBlank: 'Blank note', tplMeeting: 'Meeting',
      tplProject: 'Project', tplDaily: 'Daily note', tplReading: 'Reading / book',
      startupStickies: 'Start stickies at login (Windows)', saveAsCopied: 'copy saved to',
      tableAddRow: '+ Row', tableAddCol: '+ Column', tableDelRow: '− Row', tableDelCol: '− Column', tableAlign: 'Align',
      exportHtml: 'Export HTML', exportPdf: 'Export PDF', editNote: '✎ Edit', viewRenderBtn: '◉ Render',
      paletteTitle: 'Open note — quick switcher', palettePh: 'Type a note name or a headline…',
      noPalette: 'No matching note.', aboutTitle: 'About OrgVault',
      aboutBody: 'OrgVault 2.0 — Org Mode notes rendered in org-modern style, with an Obsidian-like interface.\n\nEN: notes open rendered automatically by default (like Obsidian). Press Edit or Ctrl+E for the editor, Split for both. Ctrl+O opens the quick switcher. Export standalone HTML or PDF (in the .exe app, via the system dialog).\n\nRO: implicit nota se deschide randată automat (ca în Obsidian). Apasă Editează sau Ctrl+E pentru editor, Împărțit pentru ambele. Ctrl+O deschide paleta rapidă. Exportă HTML (fișier autonom) sau PDF (în aplicația .exe, prin dialogul sistemului).'
    }
  };
  var lang = localStorage.getItem(LANG_KEY);
  if (lang !== 'ro' && lang !== 'en') lang = 'ro';
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.ro[k] || k; }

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
  var files = {}, active = null, modalKind = null, saveTimer = null, previewTimer = null;
  var tabs = [], currentView = 'preview'; // implicit: nota se deschide randată automat, ca în Obsidian
  var panels = { left: true, right: true }; // interfață curată la pornire: panouri închise, ca în Obsidian
  var stickies = [];
  var vaultMode = 'memory', vaultRoot = null, vaultHandle = null, vaultWriteTimer = null; // memory | electron | browser
  var lastDiskContent = null; // ultimul conținut cunoscut pe disc (pentru watcher)
  var currentTheme = 'default';
  try { var __th0 = localStorage.getItem('orgvault.theme'); if (__th0) currentTheme = __th0; } catch (e) { /* noop */ }
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      files = parsed.files || {}; active = parsed.active || null;
      if (Array.isArray(parsed.tabs)) tabs = parsed.tabs;
      if (Array.isArray(parsed.stickies)) stickies = parsed.stickies.filter(function (s) { return s && s.id; });
      if (parsed.panels && typeof parsed.panels === 'object') panels = { left: !!parsed.panels.left, right: !!parsed.panels.right };
      if (parsed.view && ['preview', 'split', 'editor'].indexOf(parsed.view) > -1) currentView = parsed.view;
    }
  } catch (e) { files = {}; }
  if (!files || !Object.keys(files).length) files = JSON.parse(JSON.stringify(SEED));
  if (!active || !files[active]) active = Object.keys(files)[0];
  tabs = tabs.filter(function (n) { return files[n]; });
  if (tabs.indexOf(active) === -1) tabs.push(active);

  /* ---------------- elemente ---------------- */
  function $(id) { return document.getElementById(id); }
  var editor = $('editor'), preview = $('preview'), fileList = $('fileList'),
      activeFileName = $('activeFileName'), saveStatus = $('saveStatus'), statsEl = $('stats'),
      outlineEl = $('outline'), backlinksEl = $('backlinks'), outgoingEl = $('outgoing'),
      tagCloudEl = $('tagCloud'), searchEl = $('search'), searchResultsEl = $('searchResults'),
      overlay = $('modalOverlay'), modalTitle = $('modalTitle'), modalBody = $('modalBody');

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ files: files, active: active, tabs: tabs, view: currentView, stickies: stickies, panels: panels })); } catch (e) { /* spațiu plin */ }
    var now = new Date();
    saveStatus.textContent = t('saved') + ' ' + now.toLocaleTimeString(lang === 'ro' ? 'ro-RO' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function baseName(name) { return String(name || '').replace(/\.org$/i, ''); }
  function displayName(name) { return baseName(String(name || '').split('/').pop()); }
  function normalizeName(raw) {
    // Păstrează subfolderele: "Proiecte/Plan" -> "Proiecte/Plan.org"
    var parts = String(raw || '').trim().replace(/\\/g, '/').split('/')
      .map(function (seg) { return seg.trim().replace(/\.org$/i, '').replace(/[:*?"<>|]/g, '-').trim(); })
      .filter(function (seg) { return seg && seg !== '.' && seg !== '..'; });
    return parts.length ? parts.join('/') + '.org' : null;
  }
  function resolveLink(target) {
    if (!target) return null;
    var t1 = String(target).trim();
    var cands = [t1, t1 + '.org', baseName(t1) + '.org', t1.split('/').pop(), t1.split('/').pop() + '.org'];
    for (var i = 0; i < cands.length; i++) if (files[cands[i]]) return cands[i];
    var keys = Object.keys(files);
    for (var j = 0; j < keys.length; j++) {
      for (var k = 0; k < cands.length; k++) {
        if (fold(keys[j]) === fold(cands[k]) || fold(displayName(keys[j])) === fold(displayName(cands[k]))) return keys[j];
      }
    }
    return null;
  }
  function linkTargets(text) {
    var out = [], re = /\[\[([^\]]+)\]\[[^\]]+\]\]|\[\[([^\]]+)\]\]/g, m;
    while ((m = re.exec(String(text || ''))) !== null) out.push(m[1] || m[2]);
    return out;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------------- dialoguri proprii (prompt/confirm) ----------------
     window.prompt() nu este implementat în Electron — de aceea „New note”
     părea mort în .exe. Folosim un dialog HTML, identic în browser și .exe. */
  var promptResolveFn = null, promptMode = 'input';
  function showDialog(opts) {
    return new Promise(function (resolve) {
      promptResolveFn = resolve;
      promptMode = opts.input ? 'input' : 'confirm';
      $('promptTitle').textContent = opts.title || 'OrgVault';
      var msg = $('promptMessage');
      msg.hidden = !opts.message;
      msg.textContent = opts.message || '';
      $('promptInputWrap').hidden = !opts.input;
      $('promptLabel').textContent = opts.label || '';
      var inp = $('promptInput');
      inp.value = opts.value || '';
      $('promptOk').textContent = opts.okText || t('ok');
      $('promptCancel').textContent = t('cancel');
      $('promptOverlay').hidden = false;
      setTimeout(function () {
        if (opts.input) { inp.focus(); inp.select(); }
        else $('promptOk').focus();
      }, 30);
    });
  }
  function closePromptDialog(value) {
    $('promptOverlay').hidden = true;
    var r = promptResolveFn; promptResolveFn = null;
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
  function renderFileList(filter) {
    fileList.innerHTML = '';
    var q = fold(filter || '');
    var names = Object.keys(files).sort(function (a, b) { return a.localeCompare(b, lang === 'ro' ? 'ro' : 'en'); });
    function fileButton(name, depth) {
      var b = el('button', 'file-item' + (name === active ? ' active' : ''));
      if (depth) b.style.paddingLeft = (9 + depth * 13) + 'px';
      b.appendChild(el('span', 'ext', 'ORG'));
      b.appendChild(el('span', '', displayName(name)));
      b.title = name;
      b.addEventListener('click', function () { openFile(name); });
      return b;
    }
    if (q) { // căutare: listă plată cu rezultate
      names.forEach(function (name) {
        if (fold(name).indexOf(q) > -1) fileList.appendChild(fileButton(name, 0));
      });
      return;
    }
    // Arbore de foldere, ca exploratorul din VS Code / Obsidian
    var tree = { folders: {}, files: [] };
    names.forEach(function (name) {
      var parts = name.split('/');
      var node = tree;
      for (var i = 0; i < parts.length - 1; i++) {
        if (!node.folders[parts[i]]) node.folders[parts[i]] = { folders: {}, files: [] };
        node = node.folders[parts[i]];
      }
      node.files.push(name);
    });
    function renderNode(node, depth, container) {
      Object.keys(node.folders).sort().forEach(function (fname) {
        var det = el('details', 'folder-node'); det.open = depth < 2;
        var sum = el('summary', '', '▸ ' + fname);
        det.appendChild(sum);
        var kids = el('div', 'folder-children', '');
        renderNode(node.folders[fname], depth + 1, kids);
        det.appendChild(kids);
        container.appendChild(det);
      });
      node.files.forEach(function (name) { container.appendChild(fileButton(name, depth)); });
    }
    renderNode(tree, 0, fileList);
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
  }

  function openFile(name, lineNo) {
    if (!files[name]) return;
    active = name;
    if (tabs.indexOf(name) === -1) tabs.push(name);
    lastDiskContent = files[name];
    editor.value = files[name];
    activeFileName.textContent = name;
    var tb = $('tbFileName'); if (tb) tb.textContent = name;
    document.title = 'OrgVault — ' + displayName(name);
    renderFileList(searchEl.value || '');
    renderTabs();
    updatePreview(); // randare automată, ca în Obsidian
    if (!navGuard) pushHistory(name);
    saveStore();
    if (typeof lineNo === 'number') setTimeout(function () { focusLine(lineNo); }, 30);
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
  function pushHistory(name) {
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
    tabs.forEach(function (name) {
      if (!files[name]) return;
      var tab = el('div', 'tab' + (name === active ? ' active' : ''));
      tab.setAttribute('role', 'tab');
      tab.appendChild(el('span', 'tab-title', displayName(name)));
      var x = el('button', 'tab-close', '×');
      x.title = lang === 'ro' ? 'Închide tabul' : 'Close tab';
      x.addEventListener('click', function (ev) { ev.stopPropagation(); closeTab(name); });
      tab.appendChild(x);
      var gotoTab = function () { if (active !== name) openFile(name); };
      tab.addEventListener('click', gotoTab);
      wrap.appendChild(tab);
    });
  }

  function closeTab(name) {
    var idx = tabs.indexOf(name);
    if (idx === -1) return;
    tabs.splice(idx, 1);
    if (name !== active) { renderTabs(); saveStore(); return; }
    var next = tabs[idx] || tabs[idx - 1] || Object.keys(files)[0];
    if (!next) return;
    openFile(next);
  }

  function onContentChanged() {
    if (active) files[active] = editor.value;
    saveStore();
    scheduleVaultWrite();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(updatePreview, 160);
  }

  function embedResolver(target) {
    var r = resolveLink(String(target).split('::')[0]);
    return r ? files[r] : null;
  }
  function resolvePreviewImages() {
    preview.querySelectorAll('img[data-asset]').forEach(function (img) {
      var rel = img.getAttribute('data-asset');
      if (files[rel] && String(files[rel]).indexOf('data:') === 0) { img.src = files[rel]; return; }
      if (vaultMode === 'electron' && vaultRoot && rel && !/^(https?:|data:|file:)/i.test(rel)) {
        img.src = encodeURI('file:///' + vaultRoot.replace(/\\/g, '/') + '/' + rel);
      }
    });
  }
  function updatePreview() {
    var text = editor.value;
    preview.innerHTML = Org.render(text, { embed: embedResolver });
    resolvePreviewImages();
    renderOutline(text);
    renderLinkPanels(text);
    renderTags();
    renderStats(text);
  }

  function renderStats(text) {
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    var tasks = Org.parseTasks(text);
    var done = tasks.filter(function (x) { return x.done; }).length;
    statsEl.textContent = text.split('\n').length + ' ' + t('lines') + ' · ' + words + ' ' + t('words') +
      ' · ' + Org.parseHeadings(text).length + ' ' + t('headings') + ' · ' + done + '/' + tasks.length + ' ' + t('tasks');
  }

  function renderOutline(text) {
    outlineEl.innerHTML = '';
    var hs = Org.parseHeadings(text);
    if (!hs.length) { outlineEl.appendChild(el('div', 'empty', t('noHeadings'))); return; }
    hs.forEach(function (h) {
      var b = el('button', 'lvl-' + h.level);
      if (h.keyword) {
        var kw = el('span', 'kw org-todo org-todo-' + h.keyword.toLowerCase(), h.keyword);
        b.appendChild(kw);
      }
      b.appendChild(el('span', '', h.plainTitle || t('untitled')));
      b.title = h.plainTitle;
      b.addEventListener('click', function () {
        var target = preview.querySelector('#line-' + h.line);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        focusLine(h.line);
      });
      outlineEl.appendChild(b);
    });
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
          b.appendChild(el('span', '', name));
          var sn = el('small', '', Org.plainText(line).slice(0, 90));
          b.appendChild(sn);
          b.addEventListener('click', function () { openFile(name, i); });
          backlinksEl.appendChild(b);
        }
      });
    });
    if (!found) backlinksEl.appendChild(el('div', 'empty', t('noBacklinks')));

    // Linkuri din nota curentă
    outgoingEl.innerHTML = '';
    var seen = {}, targets = linkTargets(text);
    if (!targets.length) outgoingEl.appendChild(el('div', 'empty', t('noOutgoing')));
    targets.forEach(function (tg) {
      var resolved = resolveLink(tg);
      var label = resolved ? baseName(resolved) + (resolved === tg ? '' : '  →  ' + tg) : tg + '  ＋';
      var key = label; if (seen[key]) return; seen[key] = true;
      var b = el('button', '', label);
      b.addEventListener('click', function () { openOrCreate(tg); });
      outgoingEl.appendChild(b);
    });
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
    if (!tags.length) { tagCloudEl.appendChild(el('div', 'empty', t('noTags'))); return; }
    tags.forEach(function (tg) {
      var b = el('button', 'tag-chip', '#' + tg + ' · ' + counts[tg]);
      b.addEventListener('click', function () { searchEl.value = tg; onSearch(); searchEl.focus(); });
      tagCloudEl.appendChild(b);
    });
  }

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
    var sepIdx = String(target).indexOf('::');
    var filePart = sepIdx > -1 ? String(target).slice(0, sepIdx) : String(target);
    var headPart = sepIdx > -1 ? String(target).slice(sepIdx + 2) : null;
    var resolved = filePart ? resolveLink(filePart) : active;
    if (resolved) {
      openFile(resolved);
      if (headPart) {
        var ln = findHeadingLine(resolved, headPart);
        if (ln > -1) setTimeout(function () {
          var elx = preview.querySelector('#line-' + ln);
          if (elx) elx.scrollIntoView({ behavior: 'smooth', block: 'start' });
          focusLine(ln);
        }, 60);
      }
      return;
    }
    var name = normalizeName(filePart);
    if (!name) return;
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
    var today = new Date().toISOString().slice(0, 10);
    return '#+TITLE: ' + base + '\n#+DATE: <' + today + '>\n\n* TODO ' + t('templateFirst') + '\n- [ ] ' + t('templateTask') + '\n';
  }

  /* ---------------- căutare ---------------- */
  function onSearch() {
    var q = searchEl.value.trim(), qf = fold(q);
    searchResultsEl.innerHTML = '';
    if (!q) { searchResultsEl.hidden = true; renderFileList(''); return; }
    searchResultsEl.hidden = false;
    var hits = 0;
    Object.keys(files).forEach(function (name) {
      files[name].split('\n').forEach(function (line, i) {
        if (hits >= 60) return;
        if (fold(name).indexOf(qf) > -1 || fold(line).indexOf(qf) > -1) {
          hits++;
          var b = el('button', 'search-hit', '');
          var strong = el('strong', '', name + ':' + (i + 1));
          var small = el('small', '', Org.plainText(line).slice(0, 110));
          b.appendChild(strong); b.appendChild(small);
          b.addEventListener('click', function () { openFile(name, i); });
          searchResultsEl.appendChild(b);
        }
      });
    });
    if (!hits) searchResultsEl.appendChild(el('div', 'empty', t('searchNo') + ' „' + q + '”'));
  }

  /* ---------------- randare interactivă: TODO, proprietăți, tabele, Live Preview ---------------- */
  function cycleTodoAtLine(lineNo) {
    var lines = editor.value.split('\n');
    var line = lines[lineNo];
    if (!line) return;
    var m = /^(\*+\s+)(TODO|DOING|NEXT|WAITING|WAIT|MAYBE|DONE|CANCELLED|CANCELED)\b\s*/.exec(line);
    if (!m) return;
    var order = ['TODO', 'DOING', 'NEXT', 'WAITING', 'DONE'];
    var idx = order.indexOf(m[2]);
    var next = idx === -1 ? 'TODO' : (idx >= order.length - 1 ? null : order[idx + 1]);
    lines[lineNo] = m[1] + (next ? next + ' ' : '') + line.slice(m[0].length);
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
    if (raw == null) return;
    var lines = editor.value.split('\n');
    if (!lines[lineNo]) return;
    lines[lineNo] = lines[lineNo].replace(/^(\s*:[^:]+:\s*)(.*)$/, '$1' + raw);
    editor.value = lines.join('\n');
    onContentChanged();
  }

  /* Live Preview: editare pe blocuri direct în randare */
  var liveEnabled = false;
  try { liveEnabled = localStorage.getItem('orgvault.live') === '1'; } catch (e) { /* noop */ }
  function setLiveEnabled(on) {
    liveEnabled = !!on;
    try { localStorage.setItem('orgvault.live', liveEnabled ? '1' : '0'); } catch (e) { /* noop */ }
    document.body.classList.toggle('live-enabled', liveEnabled);
    var b = $('menuLiveBtn');
    if (b) b.textContent = (liveEnabled ? '✓ ' : '') + t('livePreview');
    if (liveEnabled && currentView === 'editor') setView('split');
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
    [['addRow', t('tableAddRow')], ['addCol', t('tableAddCol')], ['delRow', t('tableDelRow')], ['delCol', t('tableDelCol')], ['align', t('tableAlign')]]
      .forEach(function (def) {
        var b = el('button', 'btn small', def[1]); b.type = 'button';
        b.addEventListener('click', function (ev) { ev.stopPropagation(); tableAction(def[0]); });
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
        var cells2 = splitTableCells(lines[j]); cells2.splice(col, 1);
        lines[j] = isTableSeparator(cells2.concat([])) && /^[-+:\s|]+$/.test(lines[j])
          ? '|' + cells2.join('|') + '|' : '| ' + cells2.join(' | ') + ' |';
      }
      targetCol = Math.min(col, colCount - 2);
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
    lines[lineNo] = lines[lineNo].replace(/\[(?: |x|X)\]/, cb.checked ? '[X]' : '[ ]');
    editor.value = lines.join('\n');
    onContentChanged();
  });
  preview.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a.org-link.internal') : null;
    if (a) { ev.preventDefault(); openOrCreate(a.getAttribute('data-target')); return; }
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
  function openModal(kind) {
    modalKind = kind;
    overlay.hidden = false;
    if (kind === 'agenda') { modalTitle.textContent = t('agendaTitle'); renderAgenda(); }
    if (kind === 'graph') { modalTitle.textContent = t('graphTitle'); renderGraph(); }
    if (kind === 'palette') { modalTitle.textContent = t('paletteTitle'); renderPalette(); }
    if (kind === 'about') { modalTitle.textContent = t('aboutTitle'); renderAbout(); }
    if (kind === 'settings') { modalTitle.textContent = t('settingsTitle'); renderSettings(); }
    if (kind === 'newnote') { modalTitle.textContent = t('newNote').replace('＋ ', ''); renderNewNote(); }
    if (kind === 'capture') { modalTitle.textContent = t('captureTitle'); renderCapture(); }
    if (kind === 'calendar') { modalTitle.textContent = t('dailyTitle'); renderCalendar(); }
  }

  function showSidebarView(which) {
    var explorer = $('explorerView'), scm = $('scmView');
    if (explorer) explorer.hidden = which !== 'explorer';
    if (scm) scm.hidden = which !== 'scm';
    $('viewExplorerBtn').classList.toggle('active', which === 'explorer');
    $('viewScmBtn').classList.toggle('active', which === 'scm');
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
      if (files[name]) { closeModal(); openFile(name); return; }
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
      if (!files[rel]) files[rel] = templateFor(displayName(rel));
      var lines = text.split('\n');
      var entry;
      if (/^\s*(\*+\s|- \[)/.test(lines[0])) entry = text;
      else entry = '* TODO ' + lines[0] + (lines.length > 1 ? '\n' + lines.slice(1).join('\n') : '');
      files[rel] = files[rel].replace(/\n?$/, '\n') + entry.replace(/\n?$/, '') + '\n';
      await writeVaultFile(rel, files[rel]);
      saveStore(); renderFileList(searchEl.value || '');
      closeModal();
      saveStatus.textContent = '✓ ' + rel;
      if (active === rel) { editor.value = files[rel]; updatePreview(); }
    });
    setTimeout(function () { ta.focus(); }, 40);
  }

  async function openDailyNote(dateObj) {
    var iso = isoOfDate(dateObj);
    var dest = 'Daily/' + iso + '.org';
    if (!files[dest]) {
      files[dest] = templateForKind(iso, 'daily');
      await writeVaultFile(dest, files[dest]);
      saveStore(); renderFileList(searchEl.value || '');
    }
    openFile(dest);
    setView('editor');
    editor.focus();
  }
  function renderCalendar() {
    modalBody.innerHTML = '';
    var now = new Date();
    var view = { y: now.getFullYear(), m: now.getMonth() };
    var box = el('div', '', '');
    modalBody.appendChild(box);
    function draw() {
      box.innerHTML = '';
      var head = el('div', 'cal-head', '');
      var prev = el('button', 'btn small', '‹'); prev.type = 'button';
      var title = el('strong', '', new Date(view.y, view.m, 1).toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', { month: 'long', year: 'numeric' }));
      var next = el('button', 'btn small', '›'); next.type = 'button';
      prev.addEventListener('click', function () { view.m--; if (view.m < 0) { view.m = 11; view.y--; } draw(); });
      next.addEventListener('click', function () { view.m++; if (view.m > 11) { view.m = 0; view.y++; } draw(); });
      head.appendChild(prev); head.appendChild(title); head.appendChild(next);
      box.appendChild(head);
      var grid = el('div', 'cal-grid', '');
      (lang === 'ro' ? ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])
        .forEach(function (d) { grid.appendChild(el('div', 'cal-dow', d)); });
      var first = new Date(view.y, view.m, 1);
      var offset = (first.getDay() + 6) % 7;
      var days = new Date(view.y, view.m + 1, 0).getDate();
      for (var i = 0; i < offset; i++) grid.appendChild(el('div', 'cal-empty', ''));
      for (var d = 1; d <= days; d++) {
        (function (dayNum) {
          var dt = new Date(view.y, view.m, dayNum);
          var iso = isoOfDate(dt);
          var has = !!files['Daily/' + iso + '.org'] || !!files[iso + '.org'];
          var isToday = iso === isoOfDate(new Date());
          var b = el('button', 'cal-day' + (isToday ? ' today' : '') + (has ? ' has-note' : ''), String(dayNum));
          b.type = 'button';
          b.addEventListener('click', function () { closeModal(); openDailyNote(dt); });
          grid.appendChild(b);
        })(d);
      }
      box.appendChild(grid);
    }
    draw();
  }

  function renderAbout() {
    modalBody.innerHTML = '';
    String(t('aboutBody')).split('\n\n').forEach(function (para) {
      modalBody.appendChild(el('p', 'about-body', para));
    });
  }

  function renderPalette() {
    modalBody.innerHTML = '';
    var input = el('input', ''); input.id = 'paletteInput';
    input.type = 'text'; input.placeholder = t('palettePh'); input.setAttribute('autocomplete', 'off');
    var list = el('div', '', '');
    modalBody.appendChild(input); modalBody.appendChild(list);
    var firstHit = null;
    function fill(q) {
      list.innerHTML = ''; firstHit = null;
      var qf = fold(q || ''), hits = 0;
      Object.keys(files).sort().forEach(function (name) {
        if (hits >= 30) return;
        var headingHit = null;
        if (q) {
          Org.parseHeadings(files[name]).forEach(function (h) {
            if (!headingHit && fold(h.plainTitle).indexOf(qf) > -1) headingHit = h.plainTitle;
          });
        }
        var match = !q || fold(name).indexOf(qf) > -1 || headingHit;
        if (!match) return;
        hits++;
        var b = el('button', 'palette-hit', '');
        b.appendChild(el('span', '', baseName(name)));
        b.appendChild(el('small', '', headingHit ? headingHit.slice(0, 44) : '.org'));
        var go = function () { closeModal(); openFile(name, headingHit ? null : null); };
        b.addEventListener('click', go);
        if (!firstHit) firstHit = go;
        list.appendChild(b);
      });
      if (!hits) list.appendChild(el('div', 'empty', t('noPalette')));
    }
    input.addEventListener('input', function () { fill(input.value); });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && firstHit) { ev.preventDefault(); firstHit(); }
    });
    fill('');
    setTimeout(function () { input.focus(); input.select(); }, 40);
  }
  function closeModal() { overlay.hidden = true; modalKind = null; modalBody.innerHTML = ''; }
  $('modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (ev) { if (ev.target === overlay) closeModal(); });

  function renderAgenda() {
    modalBody.innerHTML = '';
    var byFile = {};
    Object.keys(files).sort().forEach(function (name) {
      var items = Org.parseAgendaItems(files[name]);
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

  function renderGraph() {
    modalBody.innerHTML = '';
    var names = Object.keys(files).sort();
    var hint = el('p', 'empty', t('graphHint')); modalBody.appendChild(hint);
    if (!names.length) return;
    var idx = {}; names.forEach(function (n, i) { idx[n] = i; });
    var edges = [], seenEdge = {};
    names.forEach(function (src) {
      linkTargets(files[src]).forEach(function (tg) {
        var dst = resolveLink(tg);
        if (!dst || dst === src) return;
        var k = src + '>' + dst; if (seenEdge[k]) return; seenEdge[k] = true;
        edges.push([idx[src], idx[dst]]);
      });
    });
    var W = 820, H = 500, n = names.length;
    var pos = names.map(function (_, i) {
      var a = (i / Math.max(1, n)) * Math.PI * 2;
      return { x: W / 2 + Math.cos(a) * Math.min(W, H) * 0.34, y: H / 2 + Math.sin(a) * Math.min(W, H) * 0.34, vx: 0, vy: 0 };
    });
    for (var iter = 0; iter < 140; iter++) {
      for (var i2 = 0; i2 < n; i2++) for (var j2 = i2 + 1; j2 < n; j2++) {
        var dx = pos[i2].x - pos[j2].x, dy = pos[i2].y - pos[j2].y;
        var d2 = dx * dx + dy * dy + 1, d = Math.sqrt(d2), f = 2600 / d2;
        pos[i2].x += dx / d * f; pos[i2].y += dy / d * f;
        pos[j2].x -= dx / d * f; pos[j2].y -= dy / d * f;
      }
      edges.forEach(function (e) {
        var aP = pos[e[0]], bP = pos[e[1]];
        var dx = bP.x - aP.x, dy = bP.y - aP.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var f = (d - 190) * 0.012;
        aP.x += dx / d * f; aP.y += dy / d * f; bP.x -= dx / d * f; bP.y -= dy / d * f;
      });
      pos.forEach(function (p) {
        p.x += (W / 2 - p.x) * 0.002; p.y += (H / 2 - p.y) * 0.002;
        p.x = Math.max(50, Math.min(W - 50, p.x)); p.y = Math.max(40, Math.min(H - 40, p.y));
      });
    }
    var deg = names.map(function () { return 0; });
    edges.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; });
    var svgNs = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'graph-svg');
    edges.forEach(function (e) {
      var ln = document.createElementNS(svgNs, 'line');
      ln.setAttribute('x1', pos[e[0]].x); ln.setAttribute('y1', pos[e[0]].y);
      ln.setAttribute('x2', pos[e[1]].x); ln.setAttribute('y2', pos[e[1]].y);
      ln.setAttribute('class', 'graph-edge'); svg.appendChild(ln);
    });
    names.forEach(function (name, i) {
      var g = document.createElementNS(svgNs, 'g'); g.setAttribute('class', 'graph-node');
      var c = document.createElementNS(svgNs, 'circle');
      c.setAttribute('cx', pos[i].x); c.setAttribute('cy', pos[i].y);
      c.setAttribute('r', Math.min(24, 9 + deg[i] * 3));
      c.setAttribute('fill', name === active ? '#a882ff' : '#98c379');
      c.setAttribute('fill-opacity', '0.85');
      var tx = document.createElementNS(svgNs, 'text');
      tx.setAttribute('x', pos[i].x + 12); tx.setAttribute('y', pos[i].y + 4);
      tx.textContent = baseName(name).slice(0, 26);
      g.appendChild(c); g.appendChild(tx);
      g.addEventListener('click', function () { closeModal(); openFile(name); });
      svg.appendChild(g);
    });
    modalBody.appendChild(svg);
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
    '@media print{body{margin:0}.org-preview.export{padding:0}}'
  ].join('\n');

  function buildExportHTML() {
    var bodyHtml = Org.render(editor.value)
      .replace(/<input type="checkbox" class="org-checkbox"([^>]*)>/g, '<input type="checkbox" disabled$1>')
      .replace(/href="#" class="org-link internal" data-target="([^"]+)"/g, function (m, tg) {
        return 'href="' + tg.replace(/\.org$/i, '.html') + '" class="org-link internal"';
      })
      .replace(/ data-target="[^"]+"/g, '');
    return '<!doctype html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' +
      Org.escapeHtml(baseName(active)) + '</title>\n<style>\n' + EXPORT_CSS + '\n</style>\n</head>\n<body>\n<article class="org-preview export">\n' +
      bodyHtml + '\n</article>\n</body>\n</html>\n';
  }
  function downloadText(filename, content, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 600);
  }
  function exportHTML() {
    var name = baseName(active) + '.html';
    downloadText(name, buildExportHTML(), 'text/html;charset=utf-8');
    saveStatus.textContent = 'HTML ✓ ' + name;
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
    var name = baseName(active);
    if (window.orgvaultElectron && window.orgvaultElectron.exportPDF) {
      try {
        var ok = await window.orgvaultElectron.exportPDF(buildExportHTML(), name);
        if (ok) saveStatus.textContent = 'PDF ✓ ' + name + '.pdf';
      } catch (e) { saveStatus.textContent = 'PDF ✕ ' + String(e && e.message || e).slice(0, 60); }
      return;
    }
    window.print(); // browser: foaia de tipărire arată doar nota randată
  }

  /* ---------------- acțiuni sidebar / topbar / ribbon ---------------- */
  function promptNewNote() { openModal('newnote'); }
  $('newNoteBtn').addEventListener('click', promptNewNote);
  $('newTabBtn').addEventListener('click', promptNewNote);
  $('agendaBtn').addEventListener('click', function () { openModal('agenda'); });
  $('graphBtn').addEventListener('click', function () { openModal('graph'); });
  $('ribbonAgenda').addEventListener('click', function () { openModal('agenda'); });
  $('ribbonGraph').addEventListener('click', function () { openModal('graph'); });
  $('ribbonPalette').addEventListener('click', function () { openModal('palette'); });
  $('ribbonAbout').addEventListener('click', function () { openModal('settings'); });
  $('ribbonLang').addEventListener('click', function () { setLang(lang === 'ro' ? 'en' : 'ro'); });
  $('ribbonFiles').addEventListener('click', function () {
    if ($('app').classList.contains('left-collapsed') || !$('scmView').hidden) showSidebarView('explorer');
    else { $('app').classList.add('left-collapsed'); syncPanels(); }
  });
  $('ribbonScm').addEventListener('click', function () { showSidebarView('scm'); refreshGitStatus(); });
  $('ribbonCapture').addEventListener('click', function () { openModal('capture'); });
  $('ribbonDaily').addEventListener('click', function () { openModal('calendar'); });
  $('viewExplorerBtn').addEventListener('click', function () { showSidebarView('explorer'); });
  $('viewScmBtn').addEventListener('click', function () { showSidebarView('scm'); refreshGitStatus(); });
  $('menuSaveAsBtn').addEventListener('click', function () { closeNoteMenu(); saveAsCurrentNote(); });
  $('menuLiveBtn').addEventListener('click', function () { closeNoteMenu(); setLiveEnabled(!liveEnabled); });
  $('ribbonSearch').addEventListener('click', function () {
    $('app').classList.remove('left-collapsed');
    searchEl.focus(); searchEl.select();
  });
  $('rightToggleBtn').addEventListener('click', function () { $('app').classList.toggle('right-collapsed'); syncPanels(); });
  $('viewSwitchBtn').addEventListener('click', toggleEditRead);
  $('menuEditBtn').addEventListener('click', function () { closeNoteMenu(); toggleEditRead(); });
  $('menuSplitBtn').addEventListener('click', function () {
    closeNoteMenu();
    setView(currentView === 'split' ? 'preview' : 'split');
  });
  $('menuExportHtmlBtn').addEventListener('click', function () { closeNoteMenu(); exportHTML(); });
  $('menuExportPdfBtn').addEventListener('click', function () { closeNoteMenu(); exportPDF(); });
  $('menuDownloadBtn').addEventListener('click', function () { closeNoteMenu(); $('downloadBtn').click(); });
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
  $('menuRenameBtn').addEventListener('click', async function () {
    closeNoteMenu();
    var raw = await promptText(t('rename'), t('renamePrompt'), baseName(active));
    if (!raw) return;
    var name = normalizeName(raw);
    if (!name || name === active) return;
    if (files[name]) {
      await confirmText(t('exists'), name, t('ok'));
      return;
    }
    clearTimeout(vaultWriteTimer);
    var oldActive = active;
    var oldBase = baseName(active), newBase = baseName(name);
    var oldDisp = displayName(active), newDisp = displayName(name);
    var renamedOnDisk = await renameVaultFile(oldActive, name);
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
      files[fn] = txt;
      if (txt !== files[fn]) { /* conținut actualizat mai jos la scriere */ }
    });
    if (renamedOnDisk) {
      // rescrie linkurile actualizate și în celelalte fișiere de pe disc
      await Promise.all(Object.keys(files).map(function (fn) { return writeVaultFile(fn, files[fn]); }));
    }
    openFile(name);
  });
  $('menuDeleteBtn').addEventListener('click', async function () {
    closeNoteMenu();
    var ok = await confirmText(
      displayName(active),
      t('deleteConfirm') + ' „' + active + '”?\n' + (lang === 'ro' ? 'Acțiunea nu poate fi anulată.' : 'This cannot be undone.'),
      t('delete'));
    if (!ok) return;
    clearTimeout(vaultWriteTimer);
    var victim = active;
    tabs = tabs.filter(function (x) { return x !== victim; });
    delete files[victim];
    await deleteVaultFile(victim);
    var rest = Object.keys(files);
    if (!rest.length) { files['Welcome.org'] = SEED['Welcome.org']; rest = ['Welcome.org']; await writeVaultFile('Welcome.org', files['Welcome.org']); }
    openFile(rest[0]);
  });
  $('downloadBtn').addEventListener('click', function () {
    var blob = new Blob([editor.value], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = active.split('/').pop();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  });

  function importTexts(pairs) {
    var first = null;
    pairs.forEach(function (p) {
      var name = normalizeName(p.name) || ('Nota-' + Date.now() + '.org');
      var base = name, k = 2;
      while (files[name]) { name = baseName(base) + '-' + (k++) + '.org'; }
      files[name] = p.text; if (!first) first = name;
    });
    if (first) { saveStore(); openFile(first); }
  }
  function readFiles(fileListNow) {
    var arr = Array.prototype.slice.call(fileListNow).filter(function (f) { return /\.org$|\.txt$/i.test(f.name); });
    Promise.all(arr.map(function (f) {
      return f.text().then(function (text) { return { name: f.name, text: text }; })
        .catch(function () { return null; });
    })).then(function (pairs) { importTexts(pairs.filter(Boolean)); });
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
  async function handleDroppedFiles(list) {
    var arr = Array.prototype.slice.call(list || []);
    if (!arr.length) return;
    var imgs = arr.filter(function (f) { return /^image\//.test(f.type || '') || /\.(png|jpe?g|gif|svg|webp)$/i.test(f.name || ''); });
    for (var i = 0; i < imgs.length; i++) {
      try { var rel = await attachImageFile(imgs[i]); insertAtCaret('[[' + rel + ']]\n'); }
      catch (e) { /* atașament eșuat: continuă cu restul */ }
    }
    var orgs = arr.filter(function (f) { return /\.org$/i.test(f.name || ''); });
    if (orgs.length) readFiles(orgs);
  }
  editor.addEventListener('paste', async function (ev) {
    var items = ev.clipboardData && ev.clipboardData.files;
    if (!items || !items.length) return;
    var img = Array.prototype.slice.call(items).filter(function (f) { return /^image\//.test(f.type || ''); })[0];
    if (!img) return;
    ev.preventDefault();
    try { var rel = await attachImageFile(img); insertAtCaret('[[' + rel + ']]\n'); } catch (e) { /* ignore */ }
  });
  [editor, preview].forEach(function (elm) {
    elm.addEventListener('dragover', function (ev) { ev.preventDefault(); });
    elm.addEventListener('drop', async function (ev) {
      if (!ev.dataTransfer || !ev.dataTransfer.files || !ev.dataTransfer.files.length) return;
      ev.preventDefault();
      await handleDroppedFiles(ev.dataTransfer.files);
    });
  });

  editor.addEventListener('input', function () { onContentChanged(); updateSlashMenu(); });
  editor.addEventListener('keydown', function (ev) {
    if (slashOpen) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); moveSlashSelection(1); return; }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); moveSlashSelection(-1); return; }
      if (ev.key === 'Enter') { ev.preventDefault(); insertSlashItem(slashFiltered[slashSelected]); return; }
      if (ev.key === 'Escape') { ev.preventDefault(); closeSlashMenu(); return; }
    }
    if (ev.key === 'Enter' && handleTableEnter()) { ev.preventDefault(); return; }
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
    return [
      it('H1', 'Titlu 1', 'Heading 1', '* Titlu', 'titlu heading h1 capitol', '* ', 2),
      it('H2', 'Titlu 2', 'Heading 2', '** Titlu', 'titlu heading h2 capitol subtitlu', '** ', 3),
      it('H3', 'Titlu 3', 'Heading 3', '*** Titlu', 'titlu heading h3', '*** ', 4),
      it('☑', 'Sarcină TODO', 'TODO task', '* TODO …', 'todo sarcina task de facut', '* TODO ', 7),
      it('✓', 'Titlu gata (DONE)', 'Done heading', '* DONE …', 'done gata terminat', '* DONE ', 7),
      it('›', 'Activitate (DOING)', 'Doing heading', '* DOING …', 'doing activ in lucru next', '* DOING ', 8),
      it('•', 'Listă cu puncte', 'Bullet list', '- element', 'lista list bullet punct', '- ', 2),
      it('1.', 'Listă numerotată', 'Numbered list', '1. element', 'lista numerotata numbered', '1. ', 3),
      it('☐', 'Casetă de bifat', 'Checkbox task', '- [ ] sarcină', 'caseta checkbox bifa task sarcina', '- [ ] ', 6),
      it('▦', 'Tabel', 'Table', '| Celulă | Celulă |', 'tabel table matrice randuri coloane', '|  |  |\n|---+---|\n|  |  |\n', 2),
      it('</>', 'Bloc de cod', 'Code block', '#+BEGIN_SRC …', 'cod code src bloc python fisier', codeText, codeText.indexOf('\n') + 1),
      it('“', 'Citat', 'Quote block', '#+BEGIN_QUOTE …', 'citat quote bloc text', quoteText, quoteText.indexOf('\n') + 1),
      it('✎', 'Exemplu', 'Example block', '#+BEGIN_EXAMPLE …', 'exemplu example verbatim bloc', exampleText, exampleText.indexOf('\n') + 1),
      it('✎', 'Notiță / Callout', 'Callout note', '#+BEGIN_QUOTE ✎ Notă:', 'callout nota note atentie important', calloutText, calloutText.lastIndexOf(': ') + 2),
      it('↗', 'Link intern', 'Internal link', '[[Notă]]', 'link legatura referinta nota interna', '[[]]', 2),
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

  function renderSlashMenu(query) {
    slashMenu.innerHTML = '';
    var title = el('div', 'slash-title', lang === 'ro' ? 'Comenzi — tastează / filtrează' : 'Commands — type / to filter');
    slashMenu.appendChild(title);
    if (!slashFiltered.length) {
      slashMenu.appendChild(el('div', 'slash-item', lang === 'ro' ? 'Nicio comandă potrivită.' : 'No matching command.'));
      return;
    }
    slashFiltered.forEach(function (item, i) {
      var b = el('button', 'slash-item' + (i === slashSelected ? ' selected' : ''));
      b.type = 'button'; b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', i === slashSelected ? 'true' : 'false');
      b.appendChild(el('span', 'slash-icon', item.icon));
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
    renderSlashMenu(query);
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
    var start = slashRange.start, end = editor.selectionEnd;
    editor.focus();
    editor.setRangeText(item.text, start, end, 'end');
    var pos = Math.min(editor.value.length, start + item.caret);
    editor.setSelectionRange(pos, pos);
    closeSlashMenu();
    onContentChanged();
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
    if (view === 'preview' || view === 'split') updatePreview(); // randare automată la intrare
    saveStore();
  }
  function toggleEditRead() {
    if (currentView === 'preview') { setView('editor'); setTimeout(function () { editor.focus(); }, 30); }
    else setView('preview');
  }
  searchEl.addEventListener('input', onSearch);
  document.addEventListener('keydown', function (ev) {
    var tag = (ev.target && ev.target.tagName) || '';
    var key = String(ev.key || '').toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && key === 'e') { ev.preventDefault(); toggleEditRead(); return; }
    if (ev.ctrlKey && ev.altKey && key === 'n') { ev.preventDefault(); openModal('capture'); return; }
    if ((ev.ctrlKey || ev.metaKey) && (key === 'o' || key === 'p')) { ev.preventDefault(); openModal('palette'); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && key === 'f') {
      ev.preventDefault(); $('app').classList.remove('left-collapsed'); searchEl.focus(); searchEl.select(); return;
    }
    if (ev.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { ev.preventDefault(); searchEl.focus(); }
    if (ev.key === 'Escape' && modalKind) closeModal();
    if ((ev.ctrlKey || ev.metaKey) && key === 's') { ev.preventDefault(); saveStore(); }
  });

  /* ---------------- temă (Tokyo Night / City Lights etc.) ---------------- */
  function applyTheme(th) {
    currentTheme = th || 'default';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try { localStorage.setItem('orgvault.theme', currentTheme); } catch (e) { /* noop */ }
    var sel = $('themeSelect'); if (sel) sel.value = currentTheme;
    document.querySelectorAll('.theme-select-settings').forEach(function (s) { s.value = currentTheme; });
  }
  $('themeSelect').addEventListener('change', function (ev) { applyTheme(ev.target.value); });

  /* ---------------- vault pe folder real (Electron / browser FS) ---------------- */
  function bridge() { return window.orgvaultElectron || null; }
  function serializeSticky(s) { return JSON.parse(JSON.stringify(s)); }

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
  async function scanBrowserDir(dir, prefix, out) {
    for await (const entry of dir.values()) {
      var rel = prefix ? prefix + '/' + entry.name : entry.name;
      if (entry.kind === 'directory') {
        if (entry.name.charAt(0) === '.' || entry.name === 'node_modules') continue;
        await scanBrowserDir(entry, rel, out);
      } else if (entry.kind === 'file' && /\.org$/i.test(entry.name)) {
        out.push({ path: rel, content: await (await entry.getFile()).text() });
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
      try { await browserWrite(to, files[from] || ''); await browserDelete(from); return true; } catch (e) { return false; }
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
    if (vaultMode === 'memory' || !active) return;
    var rel = active, content = editor.value;
    clearTimeout(vaultWriteTimer);
    vaultWriteTimer = setTimeout(async function () {
      var ok = await writeVaultFile(rel, content);
      if (ok) { if (rel === active) lastDiskContent = content; refreshGitStatus(); }
    }, 500);
  }

  function updateVaultUI() {
    var vp = $('vaultPath');
    if (vp) vp.textContent = vaultMode === 'memory'
      ? t('noFolder')
      : (vaultRoot || '') + ' · ' + Object.keys(files).length + ' ' + t('filesWord');
  }

  function sameFolderData(data) {
    var incoming = {};
    (data.files || []).forEach(function (f) { if (f && f.path) incoming[f.path] = f.content || ''; });
    var ik = Object.keys(incoming), ck = Object.keys(files);
    if (ik.length !== ck.length) return false;
    for (var i = 0; i < ik.length; i++) {
      if (incoming[ik[i]] !== files[ik[i]]) return false;
    }
    return true;
  }

  function applyFolderData(data, mode, rootLabel, preserveDirty) {
    var nf = {};
    (data.files || []).forEach(function (f) { if (f && f.path) nf[f.path] = f.content || ''; });
    var dirtyText = null, dirtyActive = null, incomingActive = null;
    if (preserveDirty && active && nf[active] != null && editor.value !== lastDiskContent && editor.value !== nf[active]) {
      dirtyText = editor.value; dirtyActive = active; incomingActive = nf[active];
    }
    files = nf;
    vaultMode = mode; vaultRoot = rootLabel;
    if (!Object.keys(files).length) {
      files['Welcome.org'] = SEED['Welcome.org'];
      writeVaultFile('Welcome.org', files['Welcome.org']);
    }
    if (dirtyActive && files[dirtyActive] != null) files[dirtyActive] = dirtyText;
    tabs = tabs.filter(function (n) { return files[n]; });
    if (!files[active]) {
      var pref = Object.keys(files).filter(function (n) { return /bine ai venit|welcome/i.test(n); })[0];
      active = pref || Object.keys(files).sort()[0];
    }
    if (tabs.indexOf(active) === -1) tabs.push(active);
    updateVaultUI();
    openFile(active);
    if (dirtyActive && active === dirtyActive && dirtyText != null) {
      editor.value = dirtyText; updatePreview();
      lastDiskContent = incomingActive; // pe disc rămâne versiunea externă până la următoarea scriere
    }
    refreshGitStatus();
  }

  async function openElectronVault(useDialog, savedRoot) {
    if (!bridge()) return false;
    var data = useDialog ? await bridge().selectVault() : await bridge().openVault(savedRoot);
    if (!data || !data.root) return false;
    try { localStorage.setItem('orgvault.vaultRoot', data.root); } catch (e) { /* noop */ }
    applyFolderData(data, 'electron', data.root, false);
    return true;
  }
  async function openBrowserVault() {
    if (!window.showDirectoryPicker) {
      await confirmText('OrgVault', t('gitDesktopHint'), t('ok'));
      return;
    }
    try {
      var handle = await window.showDirectoryPicker({ mode: 'readwrite' });
      vaultHandle = handle;
      var arr = await scanBrowserDir(handle, '', []);
      applyFolderData({ files: arr }, 'browser', handle.name, false);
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
      applyFolderData({ files: arr }, 'browser', vaultRoot, true);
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
  async function refreshGitStatus() {
    var statusEl = $('gitStatus'), changesEl = $('gitChanges'), bar = $('gitStatusBar');
    if (!statusEl) return;
    changesEl.innerHTML = '';
    if (!bridge()) {
      statusEl.textContent = t('gitDesktopHint');
      statusEl.className = 'git-status';
      bar.textContent = '⑂ Git —';
      setScmBadge(0);
      setGitButtons({});
      return;
    }
    if (vaultMode !== 'electron' || !vaultRoot) {
      statusEl.textContent = t('noFolder');
      bar.textContent = '⑂ —';
      setScmBadge(0);
      setGitButtons({});
      return;
    }
    try {
      var st = await bridge().gitStatus();
      statusEl.className = 'git-status';
      if (!st || !st.isRepo) {
        statusEl.textContent = t('gitNotRepo');
        bar.textContent = '⑂ git';
        setScmBadge(0);
        setGitButtons({ gitInitBtn: true });
        return;
      }
      var parts = [st.branch];
      if (st.ahead) parts.push('↑' + st.ahead);
      if (st.behind) parts.push('↓' + st.behind);
      parts.push(st.changes.length + ' ' + t('gitChangesWord'));
      statusEl.textContent = parts.join(' · ') + (st.remote ? '\n' + st.remote : '');
      bar.textContent = '⑂ ' + st.branch + ' · ' + st.changes.length + ' ●';
      setScmBadge(st.changes.length);
      st.changes.slice(0, 40).forEach(function (ch) {
        var b = el('button', '', ch.code + '  ' + ch.path);
        b.addEventListener('click', function () { if (files[ch.path]) openFile(ch.path); });
        changesEl.appendChild(b);
      });
      setGitButtons({ gitSyncBtn: true, gitPullBtn: true, gitRemoteBtn: !!st.remote });
    } catch (e) {
      statusEl.className = 'git-status err';
      statusEl.textContent = String(e && e.message || e).slice(0, 240);
      bar.textContent = '⑂ ✕';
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
      statusEl.textContent = String(e && e.message || e).slice(0, 300);
    }
    if (syncBtn) syncBtn.textContent = t('gitSyncBtn');
    refreshGitStatus();
  }
  $('folderBtn').addEventListener('click', function () {
    if (bridge()) openElectronVault(true);
    else openBrowserVault();
  });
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
  function stickyById(id) { return stickies.filter(function (s) { return s.id === id; })[0] || null; }
  function createSticky(init) {
    var s = Object.assign({
      id: newStickyId(),
      title: lang === 'ro' ? 'Sticky' : 'Sticky note',
      body: '* ' + (lang === 'ro' ? 'Notiță rapidă' : 'Quick note') + '\n- [ ] ' + (lang === 'ro' ? 'scrie aici…' : 'type here…') + '\n',
      filePath: null, fileLabel: '', alwaysOnTop: true, open: true, collapsed: false,
      mode: 'edit', x: 90 + Math.floor(Math.random() * 160), y: 80 + Math.floor(Math.random() * 120), w: 332, h: 392
    }, init || {});
    stickies.push(s);
    saveStore();
    if (bridge() && bridge().openSticky) {
      bridge().openSticky(serializeSticky(s)).catch(function () { renderStickyWidget(s); });
    } else {
      renderStickyWidget(s);
    }
    return s;
  }
  function openSticky(s) {
    s.open = true; saveStore();
    if (bridge() && bridge().openSticky) {
      bridge().openSticky(serializeSticky(s)).catch(function () { renderStickyWidget(s); });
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

    var head = el('div', 'sticky-head', '');
    var titleInp = el('input', 'sticky-title', '');
    titleInp.type = 'text'; titleInp.value = s.title || ''; titleInp.placeholder = 'Sticky';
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
    head.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('button,input')) return;
      dragging = { dx: ev.clientX - wrap.offsetLeft, dy: ev.clientY - wrap.offsetTop };
      head.setPointerCapture(ev.pointerId);
    });
    head.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      s.x = Math.max(0, Math.min(window.innerWidth - 80, ev.clientX - dragging.dx));
      s.y = Math.max(0, Math.min(window.innerHeight - 50, ev.clientY - dragging.dy));
      wrap.style.left = s.x + 'px'; wrap.style.top = s.y + 'px';
    });
    head.addEventListener('pointerup', function () { dragging = null; saveStore(); });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        s.w = wrap.offsetWidth; s.h = wrap.offsetHeight; saveStore();
      });
      ro.observe(wrap);
    }

    wrap.appendChild(head); wrap.appendChild(bodyBox); wrap.appendChild(foot);
    document.body.appendChild(wrap);
    return wrap;
  }
  $('ribbonSticky').addEventListener('click', function () { createSticky(); });

  /* ---------------- setări (temă / folder / git / sticky) ---------------- */
  function renderSettings() {
    modalBody.innerHTML = '';
    var rowTheme = el('div', 'settings-row', '');
    var lt = el('div', '', '');
    lt.appendChild(el('strong', '', t('theme')));
    lt.appendChild(el('div', 'desc', 'Tokyo Night · Storm · Day · City Lights'));
    var sel = el('select', 'theme-select-settings', '');
    ['default', 'tokyo-night', 'tokyo-storm', 'tokyo-day', 'city-lights'].forEach(function (v) {
      var o = el('option', '', v === 'default' ? 'OrgVault Dark' : v.replace(/-/g, ' '));
      o.value = v; if (v === currentTheme) o.selected = true; sel.appendChild(o);
    });
    sel.addEventListener('change', function () { applyTheme(sel.value); });
    rowTheme.appendChild(lt); rowTheme.appendChild(sel);
    modalBody.appendChild(rowTheme);

    var rowVault = el('div', 'settings-row', '');
    var lv = el('div', 'grow', '');
    lv.appendChild(el('strong', '', t('openVaultFolder')));
    lv.appendChild(el('div', 'desc', vaultMode === 'memory' ? t('noFolder') : (vaultRoot || '')));
    var bFolder = el('button', 'btn small', t('openVaultFolder'));
    bFolder.addEventListener('click', function () { closeModal(); $('folderBtn').click(); });
    rowVault.appendChild(lv); rowVault.appendChild(bFolder);
    modalBody.appendChild(rowVault);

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
    modalBody.appendChild(rowStart);

    var hSticky = el('h3', '', t('stickyNew'));
    hSticky.style.margin = '18px 0 6px';
    modalBody.appendChild(hSticky);
    if (!stickies.length) modalBody.appendChild(el('p', 'empty', lang === 'ro' ? 'Niciun sticky încă. Apasă butonul sticky din ribbon.' : 'No stickies yet. Press the sticky button in the ribbon.'));
    stickies.forEach(function (s) {
      var row = el('div', 'sticky-row', '');
      var grow = el('div', 'grow', '');
      grow.appendChild(el('span', '', s.title || '(sticky)'));
      grow.appendChild(el('small', '', s.fileLabel || t('stickyNoFile')));
      var bOpen = el('button', 'btn small', lang === 'ro' ? 'Deschide' : 'Open');
      var bClose = el('button', 'btn small', lang === 'ro' ? 'Închide' : 'Close');
      var bDel = el('button', 'btn small danger', lang === 'ro' ? 'Șterge' : 'Delete');
      bOpen.addEventListener('click', function () { closeModal(); openSticky(s); });
      bClose.addEventListener('click', function () { closeSticky(s); renderSettings(); });
      bDel.addEventListener('click', function () {
        closeSticky(s);
        stickies = stickies.filter(function (x) { return x.id !== s.id; });
        saveStore(); renderSettings();
      });
      row.appendChild(grow); row.appendChild(bOpen); row.appendChild(bClose); row.appendChild(bDel);
      modalBody.appendChild(row);
    });
    var about = el('div', 'about-body', '');
    about.style.marginTop = '16px';
    String(t('aboutBody')).split('\n\n').forEach(function (para) { about.appendChild(el('p', '', para)); });
    modalBody.appendChild(about);
  }

  /* ---------------- limbă RO / EN ---------------- */
  function applyLang() {
    document.documentElement.lang = lang;
    $('brandSub').textContent = lang === 'ro' ? 'Org Mode · org-modern' : 'Org Mode · org-modern';
    searchEl.placeholder = t('search');
    editor.placeholder = t('editorPh');
    $('newNoteBtn').textContent = t('newNote');
    $('agendaBtn').textContent = t('agenda');
    $('graphBtn').textContent = t('graph');
    $('explorerHeading').textContent = t('explorer');
    $('filesHeading').textContent = t('files');
    $('importOrgLabel').textContent = t('importOrg');
    $('openFolderLabel').textContent = t('openFolder');
    $('downloadBtn').textContent = t('downloadNote');
    $('hintText').textContent = t('hint');
    $('menuRenameBtn').textContent = t('rename');
    $('menuDeleteBtn').textContent = t('delete');
    $('outlineHeading').textContent = t('structure');
    $('backlinksHeading').textContent = t('backlinks');
    $('outgoingHeading').textContent = t('outgoing');
    $('tagsHeading').textContent = t('tags');
    $('modalClose').textContent = t('close');
    $('footerRight').textContent = t('footer');
    $('menuExportHtmlBtn').textContent = t('exportHtml');
    $('menuExportPdfBtn').textContent = t('exportPdf');
    $('menuSplitBtn').textContent = t('splitView');
    $('menuDownloadBtn').textContent = t('downloadOrg');
    $('menuSaveAsBtn').textContent = t('saveAs');
    $('viewExplorerLabel').textContent = t('explorerWord');
    $('ribbonScm').title = 'Source Control / Git — GitHub Sync';
    $('ribbonCapture').title = t('captureTitle') + ' (Ctrl+Alt+N)';
    $('ribbonDaily').title = t('dailyTitle');
    $('noteMenuBtn').title = t('moreActions');
    setLiveEnabled(liveEnabled);
    $('ribbonLang').textContent = lang.toUpperCase();
    $('ribbonExportHtml').title = t('exportHtml');
    $('ribbonExportPdf').title = t('exportPdf');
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
    updateVaultUI();
    var viewKeys = { editor: 'editor', split: 'split', preview: 'render' };
    document.querySelectorAll('[data-view]').forEach(function (b) {
      b.textContent = t(viewKeys[b.getAttribute('data-view')] || b.getAttribute('data-view'));
    });
    $('langRo').classList.toggle('active', lang === 'ro');
    $('langEn').classList.toggle('active', lang === 'en');
    renderFileList(searchEl.value || '');
    updatePreview();
    if (modalKind === 'agenda') { modalTitle.textContent = t('agendaTitle'); renderAgenda(); }
    if (modalKind === 'graph') { modalTitle.textContent = t('graphTitle'); renderGraph(); }
    if (modalKind === 'palette') { modalTitle.textContent = t('paletteTitle'); renderPalette(); }
    if (modalKind === 'about') { modalTitle.textContent = t('aboutTitle'); renderAbout(); }
    if (modalKind === 'settings') { modalTitle.textContent = t('settingsTitle'); renderSettings(); }
  }
  function setLang(newLang) {
    lang = newLang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* noop */ }
    applyLang();
  }
  $('langRo').addEventListener('click', function () { setLang('ro'); });
  $('langEn').addEventListener('click', function () { setLang('en'); });

  /* ---------------- Electron (aplicația .exe) ---------------- */
  if (window.orgvaultElectron) {
    document.body.classList.add('is-electron');
    $('winMin').addEventListener('click', function () { window.orgvaultElectron.minimize(); });
    $('winMax').addEventListener('click', function () { window.orgvaultElectron.toggleMaximize(); });
    $('winClose').addEventListener('click', function () { window.orgvaultElectron.close(); });
    $('titlebar').addEventListener('dblclick', function (ev) {
      if (!ev.target.closest('#winControls')) window.orgvaultElectron.toggleMaximize();
    });
    // Modificări externe în folderul vault (editor extern, git pull…)
    if (window.orgvaultElectron.onVaultChanged) {
      window.orgvaultElectron.onVaultChanged(function (data) {
        if (data && data.root === vaultRoot && !sameFolderData(data)) applyFolderData(data, 'electron', data.root, true);
      });
    }
    // Comenzi din tray / scurtături globale (capture, sticky nou)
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
          ['title', 'body', 'filePath', 'fileLabel', 'alwaysOnTop', 'collapsed', 'x', 'y', 'w', 'h'].forEach(function (k) {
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
    if (!openedFolder) openFile(active);
    // Sticky notes deschise la pornire
    stickies.filter(function (s) { return s.open; }).forEach(function (s) {
      if (bridge() && bridge().openSticky) {
        bridge().openSticky(serializeSticky(s)).catch(function () { renderStickyWidget(s); });
      } else {
        renderStickyWidget(s);
      }
    });
    refreshGitStatus();
  })();
})();
