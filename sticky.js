/* OrgVault Sticky — logica ferestrei plutitoare (Electron).
   Salvează automat în fereastra principală și, dacă există un fișier
   asociat (ales de utilizator sau promovat în vault), scrie direct în el. */
(function () {
  'use strict';
  var bridge = window.orgvaultSticky;
  var Org = window.OrgModern;
  if (!bridge) {
    document.body.textContent = 'Sticky notes necesită aplicația OrgVault (.exe). / Sticky notes require the OrgVault .exe app.';
    return;
  }

  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');
  var lang = params.get('lang') === 'en' ? 'en' : 'ro';
  function L(ro, en) { return lang === 'ro' ? ro : en; }

  var titleInp = document.getElementById('stickyTitle');
  var editor = document.getElementById('stickyEditor');
  var previewWrap = document.getElementById('stickyPreviewWrap');
  var preview = document.getElementById('stickyPreview');
  var fileLabel = document.getElementById('stickyFileLabel');
  var progressEl = document.getElementById('stickyProgress');
  var deadlineEl = document.getElementById('stickyDeadline');
  var saveBtn = document.getElementById('stickySaveBtn');
  var pinBtn = document.getElementById('stickyPin');
  var modeBtn = document.getElementById('stickyMode');
  var collapseBtn = document.getElementById('stickyCollapse');
  var closeBtn = document.getElementById('stickyClose');
  var bodyBox = document.getElementById('stickyBodyBox');
  var foot = document.getElementById('stickyFoot');
  var colorBtn = document.getElementById('stickyColor');
  var lockBtn = document.getElementById('stickyLock');
  var opacityBtn = document.getElementById('stickyOpacity');
  /* Pictograme SVG pentru butoanele ferestrei (în loc de emoji / caractere Unicode) */
  var ICO = {
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
    color: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    op1: '<circle cx="12" cy="12" r="8.5" fill="currentColor"/>',
    op2: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
    op3: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4" opacity=".5"/>',
    edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
    view: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    pin: '<path d="M9 4h6l-.8 5.2L17 12H7l2.8-2.8z"/><path d="M12 12v8"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    min: '<path d="M5 12h14"/>', max: '<rect x="5.5" y="5.5" width="13" height="13" rx="2"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
    task: '<rect x="3.5" y="5.5" width="13" height="13" rx="3"/><path d="m7 12 2.3 2.3L13.5 10M19 3.5v5M16.5 6h5"/>',
    link: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    promote: '<path d="M12 18V6M6 11l6-6 6 6M5 21h14"/>', inbox: '<path d="M4 12h12M12 7l5 5-5 5M20 5v14"/>'
  };
  function ico(btn, key) {
    if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[key] + '</svg>';
  }
  ico(document.getElementById('stickyColor'), 'color'); ico(pinBtn, 'pin'); ico(document.getElementById('stickyClose'), 'close');
  ico(document.getElementById('stickyTaskBtn'), 'task'); ico(document.getElementById('stickyLinkBtn'), 'link'); ico(document.getElementById('stickyPromoteBtn'), 'promote'); ico(document.getElementById('stickyInboxBtn'), 'inbox');
  ico(lockBtn, 'unlock'); ico(modeBtn, 'view'); ico(opacityBtn, 'op1'); ico(collapseBtn, 'min');

  var taskBtn = document.getElementById('stickyTaskBtn');
  var linkBtn = document.getElementById('stickyLinkBtn');
  var promoteBtn = document.getElementById('stickyPromoteBtn');
  var inboxBtn = document.getElementById('stickyInboxBtn');
  var hintEl = document.getElementById('stickyHint');
  var COLORS = ['yellow', 'blue', 'green', 'pink', 'orange', 'purple', 'mint', 'dark'];
  var COLOR_NAMES = { yellow: ['Galben', 'Yellow'], blue: ['Albastru', 'Blue'], green: ['Verde', 'Green'], pink: ['Roz', 'Pink'],
    orange: ['Portocaliu', 'Orange'], purple: ['Mov', 'Purple'], mint: ['Mentă', 'Mint'], dark: ['Întunecat', 'Dark'] };
  var paletteEl = document.getElementById('stickyPalette');
  var OPACITIES = [1, 0.88, 0.74, 0.6];

  var s = null;
  var saveTimer = null;
  var flashTimer = null;

  function refreshPreview() { preview.innerHTML = Org.render(editor.value); }
  function applyMode() {
    var renderMode = s && s.mode === 'render';
    editor.hidden = renderMode;
    previewWrap.hidden = !renderMode;
    ico(modeBtn, renderMode ? 'edit' : 'view');
    if (renderMode) refreshPreview();
  }
  function applyColor() {
    var c = (s && s.color) || 'yellow';
    if (COLORS.indexOf(c) === -1) c = 'yellow';
    document.body.setAttribute('data-color', c);
    if (document.body.style) document.body.style.backgroundColor = '';
  }
  function applyOpacity() {
    var op = typeof s.opacity === 'number' ? s.opacity : 1;
    if (bridge.setOpacity) bridge.setOpacity(s.id, op);
    ico(opacityBtn, op >= 0.99 ? 'op1' : (op >= 0.8 ? 'op2' : 'op3'));
    opacityBtn.title = L('Opacitate: ', 'Opacity: ') + Math.round(op * 100) + '%';
  }
  function applyScale() {
    var z = typeof s.fontScale === 'number' ? s.fontScale : 1;
    z = Math.max(0.75, Math.min(1.6, z));
    s.fontScale = z;
    bodyBox.style.zoom = String(z);
  }
  function applyLock() {
    var locked = !!s.locked;
    editor.readOnly = locked;
    titleInp.readOnly = locked;
    taskBtn.disabled = locked;
    lockBtn.classList.toggle('on', locked);
    ico(lockBtn, locked ? 'lock' : 'unlock');
    lockBtn.title = locked ? L('Deblochează notița', 'Unlock note') : L('Blochează notița (doar citire)', 'Lock note (read-only)');
  }
  function toggleLock() {
    s.locked = !s.locked;
    applyLock();
    flash(s.locked ? L('Notiță blocată (doar citire)', 'Note locked (read-only)') : L('Notiță deblocată', 'Note unlocked'));
    persist(false);
  }
  // Titlul se ia din prima linie dacă nu a fost scris unul.
  function autoTitle() {
    if (titleInp.value.trim()) return;
    var first = (editor.value.split('\n').filter(function (l) { return l.trim(); })[0] || '').replace(/^[#*\s]+/, '').slice(0, 40);
    if (first) { titleInp.value = first; document.title = first; }
  }
  function toggleMode() { s.mode = s.mode === 'render' ? 'edit' : 'render'; applyMode(); persist(false); }
  function applyFileLabel(okPrefix) {
    var label = (s && s.fileLabel) || (s && s.filePath) || L('fără fișier asociat', 'no linked file');
    fileLabel.textContent = (okPrefix ? '✓ ' : '') + label;
  }
  function refreshMeta() {
    var body = editor.value || '';
    var open = (body.match(/\[ \]/g) || []).length;
    var done = (body.match(/\[[xX]\]/g) || []).length;
    var total = open + done;
    if (progressEl) {
      progressEl.hidden = !total;
      progressEl.textContent = total ? '☑ ' + done + '/' + total : '';
      progressEl.title = L('Sarcini bifate', 'Completed tasks');
    }
    if (deadlineEl) {
      var m = /(?:DEADLINE|SCHEDULED):\s*<(\d{4})-(\d{2})-(\d{2})/.exec(body);
      if (!m) { deadlineEl.hidden = true; deadlineEl.textContent = ''; }
      else {
        var when = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59);
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var overdue = when.getTime() < today.getTime();
        deadlineEl.hidden = false;
        deadlineEl.textContent = '⏰ ' + m[1] + '-' + m[2] + '-' + m[3] + (overdue ? L(' (restant)', ' (overdue)') : '');
        deadlineEl.classList.toggle('overdue', overdue);
        deadlineEl.title = overdue ? L('Termen depășit', 'Deadline passed') : L('Termen apropiat', 'Upcoming deadline');
      }
    }
  }
  function snapshot() {
    s.title = titleInp.value;
    s.body = editor.value;
    s.lang = lang;
    return JSON.parse(JSON.stringify(s));
  }
  async function persist(writeLinked) {
    var data = snapshot();
    try { await bridge.save(data); } catch (e) { /* ignore */ }
    if (writeLinked && s.filePath) {
      try {
        await bridge.writeFile(s.filePath, s.body);
        applyFileLabel(true);
      } catch (e) {
        fileLabel.textContent = '✕ ' + String(e && e.message || e).slice(0, 60);
      }
    }
  }
  function schedule() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { persist(true); }, 450);
  }
  function flash(msg) {
    if (!hintEl) return;
    hintEl.textContent = msg;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { hintEl.textContent = ''; }, 3200);
  }
  function togglePin() {
    s.alwaysOnTop = !s.alwaysOnTop;
    pinBtn.classList.toggle('on', s.alwaysOnTop);
    bridge.setAlwaysOnTop(s.id, s.alwaysOnTop);
    persist(false);
  }
  function cycleColor(back) {
    var idx = COLORS.indexOf(s.color || 'yellow');
    if (idx === -1) idx = 0;
    idx = (idx + (back ? COLORS.length - 1 : 1)) % COLORS.length;
    s.color = COLORS[idx];
    applyColor();
    persist(false);
  }
  function pickColor(c) {
    s.color = c;
    applyColor();
    paletteEl.hidden = true;
    persist(false);
  }
  COLORS.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('data-color', c);
    b.title = L(COLOR_NAMES[c][0], COLOR_NAMES[c][1]); b.setAttribute('aria-label', b.title);
    b.addEventListener('click', function () { pickColor(c); });
    paletteEl.appendChild(b);
  });
  function cycleOpacity() {
    var cur = typeof s.opacity === 'number' ? s.opacity : 1;
    var idx = OPACITIES.indexOf(cur);
    if (idx === -1) idx = 0;
    s.opacity = OPACITIES[(idx + 1) % OPACITIES.length];
    applyOpacity();
    persist(false);
  }
  function toggleCollapse() {
    s.collapsed = !s.collapsed;
    bodyBox.hidden = s.collapsed;
    foot.hidden = s.collapsed;
    ico(collapseBtn, s.collapsed ? 'max' : 'min');
    bridge.setCollapsed(s.id, s.collapsed, s.h || 400);
    persist(false);
  }
  function addTask() {
    if (s.locked) { flash(L('Notița este blocată (doar citire).', 'The note is locked (read-only).')); return; }
    if (s.mode === 'render') { s.mode = 'edit'; applyMode(); }
    var v = editor.value || '';
    if (v && !/\n$/.test(v)) v += '\n';
    editor.value = v + '- [ ] ';
    s.body = editor.value;
    refreshMeta();
    schedule();
    editor.focus();
    editor.scrollTop = editor.scrollHeight;
    try { editor.setSelectionRange(editor.value.length, editor.value.length); } catch (e) { /* noop */ }
  }
  async function closeSticky() {
    await persist(true);
    bridge.closeWindow(s.id);
  }
  async function linkExisting() {
    if (!bridge.chooseExisting) return;
    try {
      var res = await bridge.chooseExisting();
      if (!res || !res.path) return;
      s.filePath = res.path;
      s.fileLabel = res.label || res.path;
      editor.value = res.content || '';
      s.body = editor.value;
      titleInp.value = s.title || '';
      autoTitle();
      applyFileLabel(true);
      if (s.mode === 'render') refreshPreview();
      refreshMeta();
      persist(false);
      flash(L('Fișier legat: ', 'Linked file: ') + s.fileLabel);
    } catch (e) {
      flash('✕ ' + String(e && e.message || e).slice(0, 70));
    }
  }
  async function promoteToVault() {
    if (!bridge.promote) return;
    try {
      var res = await bridge.promote(snapshot());
      if (!res) return;
      if (res.error === 'no-vault') { flash(L('Deschide întâi un folder vault în fereastra principală.', 'Open a vault folder in the main window first.')); return; }
      if (res.error) { flash('✕ ' + res.error); return; }
      s.filePath = res.path;
      s.fileLabel = res.label;
      applyFileLabel(true);
      persist(false);
      flash(L('Salvat în vault: ', 'Saved into vault: ') + res.label);
    } catch (e) {
      flash('✕ ' + String(e && e.message || e).slice(0, 70));
    }
  }
  async function appendInbox() {
    if (!bridge.appendInbox) return;
    try {
      var res = await bridge.appendInbox(snapshot());
      if (!res) return;
      if (res.error === 'no-vault') { flash(L('Deschide întâi un folder vault în fereastra principală.', 'Open a vault folder in the main window first.')); return; }
      if (res.error) { flash('✕ ' + res.error); return; }
      flash(L('Trimis în ', 'Sent to ') + (res.label || 'Inbox.org'));
    } catch (e) {
      flash('✕ ' + String(e && e.message || e).slice(0, 70));
    }
  }
  function setZoom(delta) {
    var z = (typeof s.fontScale === 'number' ? s.fontScale : 1) + delta;
    s.fontScale = Math.round(Math.max(0.75, Math.min(1.6, z)) * 100) / 100;
    applyScale();
    flash(L('Zoom: ', 'Zoom: ') + Math.round(s.fontScale * 100) + '%');
    persist(false);
  }

  function applyStaticText() {
    document.documentElement.lang = lang;
    titleInp.placeholder = 'Sticky';
    editor.placeholder = L('* notiță rapidă…', '* quick note…');
    saveBtn.textContent = L('Salvează în fișier…', 'Save to file…');
    hintEl.textContent = '';
    colorBtn.title = L('Culoare', 'Colour');
    opacityBtn.title = L('Opacitate (ciclu)', 'Opacity (cycle)');
    applyLock();
    modeBtn.title = L('Editează / Randare (Ctrl+E) · Ctrl+Enter bifează · Ctrl+B/I format', 'Edit / Render (Ctrl+E) · Ctrl+Enter ticks · Ctrl+B/I format');
    pinBtn.title = L('Fixează deasupra', 'Keep on top');
    collapseBtn.title = L('Restrânge / extinde', 'Collapse / expand');
    closeBtn.title = L('Închide', 'Close');
    taskBtn.title = L('Adaugă sarcină', 'Add task');
    linkBtn.title = L('Leagă un fișier existent', 'Link an existing file');
    promoteBtn.title = L('Salvează în vault (Stickies/)', 'Save into vault (Stickies/)');
    inboxBtn.title = L('Trimite în Inbox.org', 'Send to Inbox.org');
    applyFileLabel(false);
  }

  // setRangeText + eveniment input: aceeași cale de salvare ca la tastare.
  function replaceRange(text, from, to, caret) {
    editor.setRangeText(text, from, to, 'end');
    if (caret != null) editor.setSelectionRange(caret, caret);
    editor.dispatchEvent(new Event('input'));
  }
  function currentLine() {
    var v = editor.value, from = v.lastIndexOf('\n', editor.selectionStart - 1) + 1, to = v.indexOf('\n', from);
    if (to === -1) to = v.length;
    return { from: from, to: to, text: v.slice(from, to) };
  }
  function toggleTaskLine() {
    var line = currentLine(), pos = editor.selectionStart;
    var box = /^(\s*[-+] )\[( |x|X|-)\]/.exec(line.text);
    if (!box) return;
    replaceRange(box[2].toLowerCase() === 'x' ? ' ' : 'X', line.from + box[1].length + 1, line.from + box[1].length + 2, pos);
  }
  // Enter într-o listă continuă lista; pe un element gol o încheie.
  function continueList() {
    var line = currentLine(), a = editor.selectionStart;
    var m = /^(\s*)([-+]|\d+[.)]) (\[[ xX-]\] )?/.exec(line.text);
    if (!m || a !== editor.selectionEnd || a < line.from + m[0].length) return false;
    if (line.text.length === m[0].length) { replaceRange('', line.from, line.to); return true; }
    var n = parseInt(m[2], 10), marker = isNaN(n) ? m[2] : (n + 1) + m[2].slice(-1);
    replaceRange('\n' + m[1] + marker + ' ' + (m[3] ? '[ ] ' : ''), a, a);
    return true;
  }
  function wrapSelection(mark) {
    var a = editor.selectionStart, b = editor.selectionEnd;
    replaceRange(mark + editor.value.slice(a, b) + mark, a, b, a === b ? a + 1 : null);
  }
  editor.addEventListener('keydown', function (ev) {
    if (s.locked || ev.isComposing) return;
    var mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
    if (k === 'enter' && mod) { ev.preventDefault(); toggleTaskLine(); }
    else if (k === 'enter' && !ev.shiftKey && !ev.altKey) { if (continueList()) ev.preventDefault(); }
    else if (mod && (k === 'b' || k === 'i')) { ev.preventDefault(); wrapSelection(k === 'b' ? '*' : '/'); }
  });
  document.addEventListener('click', function (ev) {
    if (!paletteEl.hidden && !paletteEl.contains(ev.target) && !colorBtn.contains(ev.target)) paletteEl.hidden = true;
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') paletteEl.hidden = true; });

  var remindBtn = document.getElementById('stickyRemindBtn');
  var remindBox = document.getElementById('stickyRemind');
  var remindAt = document.getElementById('stickyRemindAt');
  ico(remindBtn, 'clock');
  remindBtn.title = L('Memento: dată și oră', 'Reminder: date and time');
  remindAt.setAttribute('aria-label', remindBtn.title);
  remindBtn.addEventListener('click', function () {
    if (s.locked) { flash(L('Notița este blocată (doar citire).', 'The note is locked (read-only).')); return; }
    remindBox.hidden = !remindBox.hidden;
  });
  document.getElementById('stickyRemindOk').addEventListener('click', function () {
    if (!remindAt.value || s.locked) return;
    var line = editor.value.slice(0, editor.selectionStart).split('\n').length - 1;
    editor.value = Org.setScheduled(editor.value, line, new Date(remindAt.value), L('Memento', 'Reminder'));
    editor.dispatchEvent(new Event('input'));
    remindBox.hidden = true;
    flash(L('Memento setat.', 'Reminder set.'));
  });

  titleInp.addEventListener('input', schedule);
  editor.addEventListener('input', function () {
    if (s.mode === 'render') refreshPreview();
    autoTitle();
    refreshMeta();
    schedule();
  });
  modeBtn.addEventListener('click', toggleMode);
  colorBtn.addEventListener('click', function () { paletteEl.hidden = !paletteEl.hidden; });
  colorBtn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); cycleColor(true); });
  opacityBtn.addEventListener('click', cycleOpacity);
  lockBtn.addEventListener('click', toggleLock);
  taskBtn.addEventListener('click', addTask);
  linkBtn.addEventListener('click', linkExisting);
  promoteBtn.addEventListener('click', promoteToVault);
  inboxBtn.addEventListener('click', appendInbox);
  // În randare: bifarea scrie înapoi în text, dublu-click revine la editare.
  preview.addEventListener('change', function (ev) {
    var cb = ev.target;
    if (!cb.classList || !cb.classList.contains('org-checkbox')) return;
    var lines = editor.value.split('\n'), n = parseInt(cb.getAttribute('data-line'), 10);
    if (lines[n] == null) return;
    lines[n] = lines[n].replace(/\[(?: |x|X|-)\]/, cb.checked ? '[X]' : '[ ]');
    editor.value = lines.join('\n');
    refreshPreview();
    refreshMeta();
    schedule();
  });
  preview.addEventListener('dblclick', function (ev) {
    if (ev.target.closest && ev.target.closest('input,a')) return;
    if (s.mode === 'render') toggleMode();
  });
  document.addEventListener('keydown', function (ev) {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    var k = ev.key;
    if (k === '+' || k === '=') { ev.preventDefault(); setZoom(0.1); return; }
    if (k === '-' || k === '_') { ev.preventDefault(); setZoom(-0.1); return; }
    if (k === '0') { ev.preventDefault(); s.fontScale = 1; applyScale(); flash(L('Zoom: 100%', 'Zoom: 100%')); persist(false); return; }
    var lower = k.toLowerCase();
    if (lower === 'e') { ev.preventDefault(); toggleMode(); }
    else if (lower === 'l') { ev.preventDefault(); toggleLock(); }
    else if (lower === 's') { ev.preventDefault(); if (s.filePath) persist(true); else saveBtn.click(); }
  });
  pinBtn.addEventListener('click', togglePin);
  collapseBtn.addEventListener('click', toggleCollapse);
  closeBtn.addEventListener('click', closeSticky);
  saveBtn.addEventListener('click', async function () {
    saveBtn.disabled = true;
    try {
      var res = await bridge.chooseFile(snapshot());
      if (res && res.path) {
        s.filePath = res.path;
        s.fileLabel = res.label || res.path;
        applyFileLabel(true);
        persist(false);
      }
    } catch (e) {
      fileLabel.textContent = '✕ ' + String(e && e.message || e).slice(0, 60);
    }
    saveBtn.disabled = false;
  });
  if (bridge.onMenuCommand) {
    bridge.onMenuCommand(function (payload) {
      if (!payload || !payload.action || !s) return;
      if (payload.action === 'toggle-pin') togglePin();
      else if (payload.action === 'toggle-lock') toggleLock();
      else if (payload.action === 'cycle-color') cycleColor(false);
      else if (payload.action === 'cycle-opacity') cycleOpacity();
      else if (payload.action === 'toggle-collapse') toggleCollapse();
      else if (payload.action === 'append-inbox') appendInbox();
      else if (payload.action === 'close') closeSticky();
    });
  }

  if (bridge.onExternalUpdate) {
    bridge.onExternalUpdate(function (payload) {
      if (!payload || typeof payload.body !== 'string' || !s) return;
      if (payload.body === editor.value) return;
      if (document.hasFocus() && document.activeElement === editor) {
        flash(L('Fișierul a fost modificat în altă parte.', 'The file was changed elsewhere.'));
        return;
      }
      editor.value = payload.body;
      s.body = payload.body;
      if (s.mode === 'render') refreshPreview();
      refreshMeta();
      flash(L('Actualizat din vault.', 'Updated from vault.'));
    });
  }

  (async function init() {
    s = await bridge.get(id);
    if (!s) {
      document.body.textContent = 'Sticky indisponibil / Sticky unavailable.';
      return;
    }
    if (!s.color) s.color = 'yellow';
    if (typeof s.opacity !== 'number') s.opacity = 1;
    if (typeof s.fontScale !== 'number') s.fontScale = 1;
    s.locked = !!s.locked;
    s.lang = lang;
    applyStaticText();
    titleInp.value = s.title || '';
    editor.value = s.body || '';
    pinBtn.classList.toggle('on', s.alwaysOnTop !== false);
    applyColor();
    applyOpacity();
    applyScale();
    applyLock();
    if (s.collapsed) {
      bodyBox.hidden = true; foot.hidden = true; ico(collapseBtn, 'max');
    }
    applyFileLabel(false);
    applyMode();
    refreshMeta();
    if (s.mode !== 'render') editor.focus();
    document.title = s.title || 'OrgVault Sticky';
  })();
})();
