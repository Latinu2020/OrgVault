/* OrgVault Sticky — logica ferestrei plutitoare (Electron).
   Salvează automat în fereastra principală și, dacă există un fișier
   asociat (ales de utilizator), scrie direct în acel fișier. */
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
  var titleInp = document.getElementById('stickyTitle');
  var editor = document.getElementById('stickyEditor');
  var previewWrap = document.getElementById('stickyPreviewWrap');
  var preview = document.getElementById('stickyPreview');
  var fileLabel = document.getElementById('stickyFileLabel');
  var saveBtn = document.getElementById('stickySaveBtn');
  var pinBtn = document.getElementById('stickyPin');
  var modeBtn = document.getElementById('stickyMode');
  var collapseBtn = document.getElementById('stickyCollapse');
  var closeBtn = document.getElementById('stickyClose');
  var bodyBox = document.getElementById('stickyBodyBox');
  var foot = document.getElementById('stickyFoot');
  var colorBtn = document.getElementById('stickyColor');
  var COLORS = ['yellow', 'blue', 'green', 'pink', 'dark'];

  var s = null;
  var saveTimer = null;

  function refreshPreview() { preview.innerHTML = Org.render(editor.value); }
  function applyMode() {
    var renderMode = s && s.mode === 'render';
    editor.hidden = renderMode;
    previewWrap.hidden = !renderMode;
    modeBtn.textContent = renderMode ? '✎' : '◉';
    if (renderMode) refreshPreview();
  }
  function applyColor() { document.body.setAttribute('data-color', (s && s.color) || 'yellow'); }
  // Titlul se ia din prima linie dacă nu a fost scris unul.
  function autoTitle() {
    if (titleInp.value.trim()) return;
    var first = (editor.value.split('\n').filter(function (l) { return l.trim(); })[0] || '').replace(/^[#*\s]+/, '').slice(0, 40);
    if (first) { titleInp.value = first; document.title = first; }
  }
  function toggleMode() { s.mode = s.mode === 'render' ? 'edit' : 'render'; applyMode(); persist(false); }
  function applyFileLabel() {
    fileLabel.textContent = (s && s.fileLabel) || (s && s.filePath) || 'fără fișier asociat / no linked file';
  }
  function snapshot() {
    s.title = titleInp.value;
    s.body = editor.value;
    return JSON.parse(JSON.stringify(s));
  }
  async function persist(writeLinked) {
    var data = snapshot();
    try { await bridge.save(data); } catch (e) { /* ignore */ }
    if (writeLinked && s.filePath) {
      try {
        await bridge.writeFile(s.filePath, s.body);
        fileLabel.textContent = '✓ ' + (s.fileLabel || s.filePath);
      } catch (e) {
        fileLabel.textContent = '✕ ' + String(e && e.message || e).slice(0, 60);
      }
    }
  }
  function schedule() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { persist(true); }, 450);
  }

  titleInp.addEventListener('input', schedule);
  editor.addEventListener('input', function () {
    if (s.mode === 'render') refreshPreview();
    autoTitle();
    schedule();
  });
  modeBtn.addEventListener('click', toggleMode);
  colorBtn.addEventListener('click', function () {
    s.color = COLORS[(COLORS.indexOf(s.color || 'yellow') + 1) % COLORS.length];
    applyColor();
    persist(false);
  });
  // În randare: bifarea scrie înapoi în text, dublu-click revine la editare.
  preview.addEventListener('change', function (ev) {
    var cb = ev.target;
    if (!cb.classList || !cb.classList.contains('org-checkbox')) return;
    var lines = editor.value.split('\n'), n = parseInt(cb.getAttribute('data-line'), 10);
    if (lines[n] == null) return;
    lines[n] = lines[n].replace(/\[(?: |x|X|-)\]/, cb.checked ? '[X]' : '[ ]');
    editor.value = lines.join('\n');
    refreshPreview();
    schedule();
  });
  preview.addEventListener('dblclick', function (ev) {
    if (ev.target.closest && ev.target.closest('input,a')) return;
    if (s.mode === 'render') toggleMode();
  });
  document.addEventListener('keydown', function (ev) {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    var k = ev.key.toLowerCase();
    if (k === 'e') { ev.preventDefault(); toggleMode(); }
    else if (k === 's') { ev.preventDefault(); if (s.filePath) persist(true); else saveBtn.click(); }
  });
  pinBtn.addEventListener('click', function () {
    s.alwaysOnTop = !s.alwaysOnTop;
    pinBtn.classList.toggle('on', s.alwaysOnTop);
    bridge.setAlwaysOnTop(s.id, s.alwaysOnTop);
    persist(false);
  });
  collapseBtn.addEventListener('click', function () {
    s.collapsed = !s.collapsed;
    bodyBox.hidden = s.collapsed;
    foot.hidden = s.collapsed;
    collapseBtn.textContent = s.collapsed ? '▢' : '—';
    bridge.setCollapsed(s.id, s.collapsed, s.h || 400);
    persist(false);
  });
  closeBtn.addEventListener('click', async function () {
    await persist(true);
    bridge.closeWindow(s.id);
  });
  saveBtn.addEventListener('click', async function () {
    saveBtn.disabled = true;
    try {
      var res = await bridge.chooseFile(snapshot());
      if (res && res.path) {
        s.filePath = res.path;
        s.fileLabel = res.label || res.path;
        applyFileLabel();
        await persist(false);
      }
    } catch (e) {
      fileLabel.textContent = '✕ ' + String(e && e.message || e).slice(0, 60);
    }
    saveBtn.disabled = false;
  });

  (async function init() {
    s = await bridge.get(id);
    if (!s) {
      document.body.textContent = 'Sticky indisponibil / Sticky unavailable.';
      return;
    }
    titleInp.value = s.title || '';
    editor.value = s.body || '';
    pinBtn.classList.toggle('on', s.alwaysOnTop !== false);
    if (s.collapsed) {
      bodyBox.hidden = true; foot.hidden = true; collapseBtn.textContent = '▢';
    }
    applyFileLabel();
    applyColor();
    applyMode();
    if (s.mode !== 'render') editor.focus();
    document.title = s.title || 'OrgVault Sticky';
  })();
})();
