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
  var taskBtn = document.getElementById('stickyTaskBtn');
  var linkBtn = document.getElementById('stickyLinkBtn');
  var promoteBtn = document.getElementById('stickyPromoteBtn');
  var inboxBtn = document.getElementById('stickyInboxBtn');
  var hintEl = document.getElementById('stickyHint');
  var COLORS = ['yellow', 'blue', 'green', 'pink', 'orange', 'purple', 'mint', 'dark'];
  var OPACITIES = [1, 0.88, 0.74, 0.6];

  var s = null;
  var saveTimer = null;
  var flashTimer = null;

  function refreshPreview() { preview.innerHTML = Org.render(editor.value); }
  function applyMode() {
    var renderMode = s && s.mode === 'render';
    editor.hidden = renderMode;
    previewWrap.hidden = !renderMode;
    modeBtn.textContent = renderMode ? '✎' : '◉';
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
    opacityBtn.textContent = op >= 0.99 ? '◐' : (op >= 0.8 ? '◑' : '◕');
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
    lockBtn.textContent = locked ? '🔒' : '🔓';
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
    flashTimer = setTimeout(function () {
      hintEl.textContent = L('Ctrl+E editare/randare · Ctrl+S salvează · Ctrl +/- zoom', 'Ctrl+E edit/render · Ctrl+S save · Ctrl +/- zoom');
    }, 3200);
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
    collapseBtn.textContent = s.collapsed ? '▢' : '—';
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
    hintEl.textContent = L('Ctrl+E editare/randare · Ctrl+S salvează · Ctrl +/- zoom', 'Ctrl+E edit/render · Ctrl+S save · Ctrl +/- zoom');
    colorBtn.title = L('Culoare (click dreapta: înapoi)', 'Colour (right-click: previous)');
    opacityBtn.title = L('Opacitate (ciclu)', 'Opacity (cycle)');
    applyLock();
    modeBtn.title = L('Editează / Randare (Ctrl+E)', 'Edit / Render (Ctrl+E)');
    pinBtn.title = L('Fixează deasupra', 'Keep on top');
    collapseBtn.title = L('Restrânge / extinde', 'Collapse / expand');
    closeBtn.title = L('Închide', 'Close');
    taskBtn.title = L('Adaugă sarcină', 'Add task');
    linkBtn.title = L('Leagă un fișier existent', 'Link an existing file');
    promoteBtn.title = L('Salvează în vault (Stickies/)', 'Save into vault (Stickies/)');
    inboxBtn.title = L('Trimite în Inbox.org', 'Send to Inbox.org');
    applyFileLabel(false);
  }

  titleInp.addEventListener('input', schedule);
  editor.addEventListener('input', function () {
    if (s.mode === 'render') refreshPreview();
    autoTitle();
    refreshMeta();
    schedule();
  });
  modeBtn.addEventListener('click', toggleMode);
  colorBtn.addEventListener('click', function () { cycleColor(false); });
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
      bodyBox.hidden = true; foot.hidden = true; collapseBtn.textContent = '▢';
    }
    applyFileLabel(false);
    applyMode();
    refreshMeta();
    if (s.mode !== 'render') editor.focus();
    document.title = s.title || 'OrgVault Sticky';
  })();
})();
