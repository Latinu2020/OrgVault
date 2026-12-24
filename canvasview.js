/* OrgVault Canvas — tabla: carduri în DOM, săgeți în SVG, mutare și zoom.
   Nu știe de fișiere: primește documentul și anunță fiecare modificare (onChange). */
(function (global) {
  'use strict';
  var M = global.CanvasModel;
  var SVG = 'http://www.w3.org/2000/svg';
  var SIDES = ['top', 'right', 'bottom', 'left'];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(tag, cls) {
    var n = document.createElementNS(SVG, tag);
    if (cls) n.setAttribute('class', cls);
    return n;
  }
  // Pictograme Lucide (ISC, vezi THIRD-PARTY-NOTICES.txt)
  var ICON = {
    text: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    note: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M8 7h8M8 11h6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    link: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    group: '<path d="M5 3a2 2 0 0 0-2 2M19 3a2 2 0 0 1 2 2M21 19a2 2 0 0 1-2 2M5 21a2 2 0 0 1-2-2M9 3h1M9 21h1M14 3h1M14 21h1M3 9v1M21 9v1M3 14v1M21 14v1"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.6-1.7h2c3 0 5.6-2.5 5.6-5.5C22 6 17.500 2 12 2z"/>',
    focus: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
    edit: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 1 1 3 3L12 15l-4 1 1-4Z"/>',
    open: '<path d="M7 7h10v10M7 17 17 7"/>',
    align: '<path d="M3 2v20"/><rect x="7" y="5" width="14" height="5" rx="1"/><rect x="7" y="14" width="9" height="5" rx="1"/>',
    arrows: '<path d="m18 8 4 4-4 4M2 12h20M6 8l-4 4 4 4"/>', arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>', line: '<path d="M4 12h16"/>',
    plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>',
    magnet: '<path d="m6 15-4-4 6.750-6.770a7.790 7.790 0 0 1 11 11L13 22l-4-4 6.390-6.360a2.140 2.140 0 0 0-3-3L6 15M5 8l4 4M12 15l4 4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.500 5.500 0 0 1 0 11H11"/>', redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.500a5.500 5.500 0 0 0 0 11H13"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.100 9a3 3 0 0 1 5.800 1c0 2-3 3-3 3M12 17h.01"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
    front: '<rect x="8" y="8" width="8" height="8" rx="2"/><path d="M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2"/>',
    back: '<rect x="14" y="14" width="8" height="8" rx="2"/><rect x="2" y="2" width="8" height="8" rx="2"/><path d="M7 14v1a2 2 0 0 0 2 2h1M14 7h1a2 2 0 0 1 2 2v1"/>',
    height: '<path d="M12 2v20M8 18l4 4 4-4M8 6l4-4 4 4"/>',
    al: '<path d="M3 2v20"/><rect x="7" y="5" width="14" height="4" rx="1"/><rect x="7" y="14" width="8" height="4" rx="1"/>',
    ac: '<path d="M12 2v20"/><rect x="4" y="5" width="16" height="4" rx="1"/><rect x="7" y="14" width="10" height="4" rx="1"/>',
    ar: '<path d="M21 2v20"/><rect x="3" y="5" width="14" height="4" rx="1"/><rect x="9" y="14" width="8" height="4" rx="1"/>',
    at: '<path d="M2 3h20"/><rect x="5" y="7" width="4" height="14" rx="1"/><rect x="14" y="7" width="4" height="8" rx="1"/>',
    am: '<path d="M2 12h20"/><rect x="5" y="4" width="4" height="16" rx="1"/><rect x="14" y="7" width="4" height="10" rx="1"/>',
    ab: '<path d="M2 21h20"/><rect x="5" y="3" width="4" height="14" rx="1"/><rect x="14" y="9" width="4" height="8" rx="1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.300-4.300"/>',
    play: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M10 7l5 3-5 3z"/>',
    map: '<path d="M9 4 3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>',
    prev: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    export: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    row: '<rect x="2" y="7" width="5" height="10" rx="1"/><rect x="9.500" y="7" width="5" height="10" rx="1"/><rect x="17" y="7" width="5" height="10" rx="1"/>',
    column: '<rect x="6" y="2" width="12" height="5" rx="1"/><rect x="6" y="9.500" width="12" height="5" rx="1"/><rect x="6" y="17" width="12" height="5" rx="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
  };
  function iconHtml(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }
  var HANDLES = ['n', 'e', 's', 'w', 'nw', 'ne', 'sw', 'se'];
  var OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  var CLIP_TYPE = 'application/x-orgvault-canvas';
  var SNAP_KEY = 'orgvault.canvas.snap', MAP_KEY = 'orgvault.canvas.map';
  function fold(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  // Text închis sau deschis pe eticheta colorată, după luminozitate.
  function inkFor(hex) {
    var h = hex.slice(1);
    if (h.length < 6) h = h.replace(/./g, '$&$&');
    var c = [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
    return c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114 > 140 ? '#14161c' : '#fff';
  }
  function hostOf(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : null; }
  function paint(node, color) {
    node.removeAttribute('data-color'); node.style.removeProperty('--cv-color'); node.style.removeProperty('--cv-ink');
    if (/^[1-6]$/.test(color)) node.setAttribute('data-color', color);
    else if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color || '')) {
      node.setAttribute('data-color', 'hex');
      node.style.setProperty('--cv-color', color); node.style.setProperty('--cv-ink', inkFor(color));
    }
  }

  function mount(host, opts) {
    var doc = { nodes: [], edges: [] };
    var view = { x: 40, y: 40, k: 1 };
    var drag = null, editing = null, spaceDown = false;
    var selected = {};
    var past = [], future = [], last = M.serialize(doc); // istoric pentru Ctrl+Z
    var snapOn = localStorage.getItem(SNAP_KEY) !== 'off';
    var find = null, show = null, mapOn = localStorage.getItem(MAP_KEY) !== 'off', mapBox = null;
    var cardByNode = new WeakMap(), mapStale = true, labelScale = '', labelTimer = 0;
    var mouse = null, dragged = false, menuKey = '', picker = null;

    function L(ro, en) { return opts.lang === 'ro' ? ro : en; }

    var root = el('div', 'cv'); root.tabIndex = 0;
    var world = el('div', 'cv-world');
    var lines = svg('svg', 'cv-edges');
    var cards = el('div', 'cv-cards');
    var guides = el('div', 'cv-guides');
    var dock = el('div', 'cv-ui cv-dock'), controls = el('div', 'cv-ui cv-controls'), menu = el('div', 'cv-ui cv-menu');
    var hint = el('div', 'cv-hint', L('Dublu-click pentru un card nou, sau trage o notă ori o imagine aici', 'Double-click for a new card, or drag a note or a picture here'));
    world.appendChild(lines); world.appendChild(cards); world.appendChild(guides);
    var starts = el('div', 'cv-ui cv-templates'), map = svg('svg', 'cv-ui cv-map');
    [world, hint, starts, dock, map, controls, menu].forEach(function (n) { root.appendChild(n); });
    menu.hidden = true;
    host.appendChild(root);

    function button(box, cls, icon, title, fn, key) {
      var b = el('button', 'cv-btn ' + cls); b.type = 'button';
      if (icon) b.innerHTML = iconHtml(icon);
      b.title = title + (key ? ' (' + key + ')' : ''); b.setAttribute('aria-label', title);
      b.addEventListener('click', function (ev) {
        if (dragged && ev.detail) return; // butonul tras pe tablă a făcut deja cardul
        fn(b);
        if (ev.detail && !editing && !picker && !opts.blocked()) root.focus({ preventScroll: true });
      });
      box.appendChild(b);
      return b;
    }
    // un singur panou mic deschis odată, lipit de butonul lui
    function popover(owner, cls, fill) {
      var open = root.querySelector('.cv-pop'), same = open && open.owner === owner;
      closePopover();
      if (same) return;
      var pop = el('div', 'cv-pop ' + cls); pop.owner = owner;
      fill(pop); owner.classList.add('cv-on'); owner.parentNode.appendChild(pop);
      if (owner.parentNode === menu && menu.offsetTop - pop.offsetHeight < 14) pop.classList.add('cv-below');
    }
    function closePopover() {
      var open = root.querySelector('.cv-pop');
      if (open) { open.owner.classList.remove('cv-on'); open.remove(); }
    }

    /* ---- bara de jos: click adaugă în centru, tragerea pune cardul unde îi dai drumul ---- */
    var KINDS = [['text', L('Text', 'Text')], ['note', L('Notă', 'Note')], ['image', L('Imagine', 'Picture')], ['link', L('Link', 'Link')], ['group', L('Grup', 'Group')]];
    KINDS.forEach(function (k) {
      var b = button(dock, 'cv-add', k[0], k[1], function () { create(k[0], center()); });
      b.title = k[1] + L(' — click sau trage pe tablă', ' — click or drag onto the board');
      b.addEventListener('pointerdown', function (ev) {
        if (ev.button) return;
        finishEdit(); closePopover();
        drag = { kind: 'new', what: k[0], ghost: el('div', 'cv-ghost cv-ghost-' + k[0]) };
        startDrag(ev);
      });
    });
    function create(kind, at) {
      if (kind === 'text') newText(at);
      else if (kind === 'group') addGroup(at);
      else if (kind === 'link') askLink(at);
      else pick(kind).then(function (path) { if (path && root.isConnected) addFile(path, at); });
    }
    function askLink(at) {
      opts.prompt(L('Link', 'Link'), L('Adresa web (https://…)', 'Web address (https://…)'), '').then(function (url) { addLink(url, at); });
    }
    function addLink(url, at) {
      url = String(url || '').trim();
      if (!url) return;
      if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
      add({ type: 'link', url: url, width: 320, height: opts.videoHtml(url) ? 200 : 90 }, at);
    }

    // tablă goală: se poate porni de la un șablon
    M.TEMPLATES.forEach(function (kind) {
      var name = { project: L('Plan de proiect', 'Project plan'), ideas: L('Idei', 'Brainstorm'), columns: L('Coloane', 'Columns') }[kind];
      var b = button(starts, 'cv-template', { project: 'arrow', ideas: 'palette', columns: 'row' }[kind], name, function () { insert(M.template(kind, opts.lang), 0, 0); select([]); fit(); });
      b.appendChild(el('span', '', name));
    });

    /* ---- controalele din dreapta ---- */
    function section() { var s = el('div', 'cv-section'); controls.appendChild(s); return s; }
    function zoomBy(f) { var r = root.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); }
    var zoomBox = section(), viewBox = section(), stepBox = section(), shareBox = section(), helpBox = section();
    button(zoomBox, 'cv-zoom-in', 'plus', L('Mărește', 'Zoom in'), function () { zoomBy(1.25); });
    var zoomLabel = button(zoomBox, 'cv-zoom', '', L('Zoom 100%', 'Zoom 100%'), function () { zoomBy(1 / view.k); });
    button(zoomBox, 'cv-zoom-out', 'minus', L('Micșorează', 'Zoom out'), function () { zoomBy(0.8); });
    button(viewBox, 'cv-fit', 'focus', L('Încadrează tot', 'Fit everything'), function () { fit(); }, 'Shift+1');
    var snapBtn = button(viewBox, 'cv-snap', 'magnet', L('Prinde la aliniere', 'Snap to other cards'), function () {
      snapOn = !snapOn; localStorage.setItem(SNAP_KEY, snapOn ? 'on' : 'off'); showSnap();
    }, 'Alt');
    function showSnap() { snapBtn.classList.toggle('cv-on', snapOn); snapBtn.setAttribute('aria-pressed', String(snapOn)); }
    showSnap();
    var undoBtn = button(stepBox, 'cv-undo', 'undo', L('Anulează', 'Undo'), function () { step(past, future); }, 'Ctrl+Z');
    var redoBtn = button(stepBox, 'cv-redo', 'redo', L('Refă', 'Redo'), function () { step(future, past); }, 'Ctrl+Y');
    var mapBtn = button(viewBox, 'cv-map-toggle', 'map', L('Hartă mică', 'Small map'), function () { mapOn = !mapOn; localStorage.setItem(MAP_KEY, mapOn ? 'on' : 'off'); drawMap(); });
    button(viewBox, 'cv-search', 'search', L('Caută și filtrează', 'Search and filter'), function () { if (find) closeFind(); else openFind(''); }, 'Ctrl+F');
    var playBtn = button(shareBox, 'cv-present-start', 'play', L('Prezintă', 'Present'), startShow);
    var exportBtn = button(shareBox, 'cv-export', 'export', L('Exportă sau printează', 'Export or print'), function () { openExport(false); });
    button(helpBox, 'cv-help', 'help', L('Scurtături', 'Shortcuts'), function (b) {
      popover(b, 'cv-keys', function (pop) {
        [[L('Dublu-click', 'Double click'), L('Card nou / editează', 'New card / edit')], [L('Space + tragere', 'Space + drag'), L('Deplasează tabla', 'Pan')],
          [L('Ctrl + rotiță', 'Ctrl + wheel'), 'Zoom'], ['Shift+1 · Shift+2', L('Încadrează tot · selecția', 'Fit all · selection')],
          ['Ctrl+A · Ctrl+D', L('Selectează tot · duplică', 'Select all · duplicate')], ['Ctrl+F', L('Caută și filtrează', 'Search and filter')], ['Ctrl+C · X · V', L('Copiază · taie · lipește', 'Copy · cut · paste')],
          [L('Săgeți', 'Arrows'), L('Mută selecția', 'Move the selection')], [L('Alt + tragere', 'Alt + drag'), L('Fără prindere la aliniere', 'Without snapping')],
          ['Ctrl+Z · Ctrl+Y', L('Anulează · refă', 'Undo · redo')], ['Delete', L('Șterge', 'Delete')]].forEach(function (r) {
          var line = el('div', 'cv-key'); line.appendChild(el('kbd', '', r[0])); line.appendChild(el('span', '', r[1])); pop.appendChild(line);
        });
      });
    }, '');
    function openExport(part) { finishEdit(); closePopover(); if (doc.nodes.length) opts.exportBoard(part); }
    function refreshUi() {
      mapStale = true;
      undoBtn.disabled = !past.length; redoBtn.disabled = !future.length;
      hint.hidden = !!doc.nodes.length;
      starts.hidden = hint.hidden;
      playBtn.disabled = exportBtn.disabled = !doc.nodes.length;
      applyFilter(); drawMap();
      var groups = doc.nodes.filter(function (n) { return n.type === 'group'; }).length;
      opts.onInfo({ cards: doc.nodes.length - groups, groups: groups, edges: doc.edges.length, selected: Object.keys(selected).length });
    }

    /* ---- bara de deasupra selecției ---- */
    function chosenNodes() { return doc.nodes.filter(function (n) { return selected[n.id]; }); }
    function chosenEdges() { return doc.edges.filter(function (e) { return selected[e.id]; }); }
    function drawMenu() {
      var nodes = chosenNodes(), edges = chosenEdges(), key = nodes.concat(edges).map(function (x) { return x.id; }).join();
      menu.hidden = !key || !!editing;
      if (menu.hidden) { menuKey = ''; menu.innerHTML = ''; return; }
      if (key !== menuKey) {
        menuKey = key; menu.innerHTML = '';
        button(menu, 'cv-delete', 'trash', L('Șterge', 'Delete'), removeSelected, 'Delete');
        button(menu, 'cv-paint', 'palette', L('Culoare', 'Colour'), function (b) { popover(b, 'cv-colors', colors); });
        button(menu, 'cv-focus', 'focus', L('Mărește selecția', 'Zoom to selection'), function () { fit(selectionBox()); }, 'Shift+2');
        if (nodes.length + edges.length === 1) singleButtons(nodes[0], edges[0]);
        if (nodes.length > 1) {
          button(menu, 'cv-align', 'align', L('Aliniază', 'Align'), function (b) { popover(b, 'cv-aligns', aligns); });
          button(menu, 'cv-wrap', 'group', L('Pune în grup', 'Put in a group'), function () { addGroup(); });
        }
      }
      placeMenu();
    }
    function singleButtons(node, edge) {
      if (edge) {
        button(menu, 'cv-edit', 'edit', L('Etichetă', 'Label'), function () { label(edge, L('Eticheta săgeții', 'Arrow label')); });
        button(menu, 'cv-direction', 'arrows', L('Direcție', 'Direction'), function (b) {
          popover(b, 'cv-aligns', function (pop) {
            [['line', L('Fără săgeată', 'No arrow'), 'none', 'none'], ['arrow', L('Într-un sens', 'One way'), 'none', 'arrow'], ['arrows', L('În ambele sensuri', 'Both ways'), 'arrow', 'arrow']].forEach(function (d) {
              button(pop, 'cv-dir', d[0], d[1], function () {
                if (d[2] === 'none') delete edge.fromEnd; else edge.fromEnd = d[2];
                if (d[3] === 'arrow') delete edge.toEnd; else edge.toEnd = d[3];
                drawEdges(); markSelected(); commit();
              });
            });
          });
        });
      } else if (node.type === 'text') button(menu, 'cv-edit', 'edit', L('Editează', 'Edit'), function () { edit(node); }, 'Enter');
      else if (node.type === 'group') button(menu, 'cv-edit', 'edit', L('Redenumește', 'Rename'), function () { activate(node); }, 'Enter');
      else button(menu, 'cv-edit', 'open', L('Deschide', 'Open'), function () { activate(node); }, 'Enter');
    }
    function colors(pop) {
      var now = chosenNodes().concat(chosenEdges())[0].color || '';
      ['', '1', '2', '3', '4', '5', '6'].forEach(function (c) {
        var b = button(pop, 'cv-color' + (c === now ? ' cv-on' : ''), '', c ? L('Culoarea ', 'Colour ') + c : L('Fără culoare', 'No colour'), function () { setColor(c); commit(); closePopover(); });
        b.setAttribute('data-color', c);
      });
      var own = el('input', 'cv-color cv-custom'); own.type = 'color'; own.value = /^#[0-9a-f]{6}$/i.test(now) ? now : '#8888ff';
      own.title = L('Altă culoare', 'Custom colour'); own.setAttribute('aria-label', own.title);
      own.addEventListener('input', function () { setColor(own.value); });
      own.addEventListener('change', function () { setColor(own.value); commit(); });
      pop.appendChild(own);
    }
    function aligns(pop) {
      [['al', 'left', L('La stânga', 'Left')], ['ac', 'center', L('Pe centru', 'Centre')], ['ar', 'right', L('La dreapta', 'Right')], ['row', 'row', L('În rând', 'In a row')],
        ['at', 'top', L('Sus', 'Top')], ['am', 'middle', L('La mijloc', 'Middle')], ['ab', 'bottom', L('Jos', 'Bottom')], ['column', 'column', L('În coloană', 'In a column')], ['grid', 'grid', L('În grilă', 'In a grid')]].forEach(function (a) {
        button(pop, 'cv-align-' + a[1], a[0], a[2], function () { arrange(a[1]); });
      });
    }
    // Un grup selectat se mută cu tot cu cardurile lui.
    function arrange(how) {
      var nodes = chosenNodes(), inside = {}, members = {}, was = {};
      nodes.forEach(function (n) {
        was[n.id] = { x: n.x, y: n.y };
        if (n.type === 'group') { members[n.id] = M.groupMembers(doc, n.id); members[n.id].forEach(function (m) { inside[m.id] = true; }); }
      });
      nodes = nodes.filter(function (n) { return !inside[n.id]; });
      M.align(nodes, how);
      nodes.forEach(function (n) { (members[n.id] || []).forEach(function (m) { m.x += n.x - was[n.id].x; m.y += n.y - was[n.id].y; }); });
      layout(); commit();
    }
    function selectionBox() {
      var map = byId(), box = M.bounds(chosenNodes());
      if (box) return box;
      var mid = chosenEdges().map(function (e) { return M.edgeMiddle(e, map); }).filter(Boolean)[0];
      return mid ? { x: mid.x - 60, y: mid.y - 20, width: 120, height: 40 } : null;
    }
    function placeMenu() {
      if (menu.hidden) return;
      var b = selectionBox();
      if (!b) { menu.hidden = true; return; }
      var w = menu.offsetWidth, h = menu.offsetHeight, x = view.x + (b.x + b.width / 2) * view.k - w / 2, y = view.y + b.y * view.k - h - 34;
      if (y < 8) y = Math.min(view.y + (b.y + b.height) * view.k + 14, root.clientHeight - h - 70);
      menu.style.left = Math.round(Math.max(8, Math.min(root.clientWidth - w - 60, x))) + 'px';
      menu.style.top = Math.round(Math.max(8, y)) + 'px';
    }

    /* ---- căutarea unei note sau imagini ---- */
    function pick(kind) {
      closePicker();
      return Promise.resolve(opts.listFiles(kind)).then(function (all) {
        return new Promise(function (resolve) {
          var box = el('div', 'cv-ui cv-picker'), panel = el('div', 'cv-picker-box'), input = el('input', 'cv-picker-input'), list = el('div', 'cv-picker-list'), rows = [], at = 0;
          input.type = 'text'; input.spellcheck = false;
          input.placeholder = kind === 'note' ? L('Caută o notă…', 'Search for a note…') : L('Caută o imagine…', 'Search for a picture…');
          input.setAttribute('aria-label', input.placeholder);
          panel.appendChild(input); panel.appendChild(list); box.appendChild(panel); root.appendChild(box);
          function done(value) {
            if (picker !== close) return;
            picker = null; box.remove();
            root.focus({ preventScroll: true });
            resolve(value);
          }
          function close() { done(null); }
          closePicker(); picker = close;
          function row(icon, title, sub, run) {
            var b = el('button', 'cv-picker-row'); b.type = 'button'; b.innerHTML = iconHtml(icon);
            b.appendChild(el('span', 'cv-picker-name', title)); b.appendChild(el('small', '', sub));
            b.addEventListener('click', run); list.appendChild(b); rows.push(b);
          }
          function mark() { rows.forEach(function (r, i) { r.classList.toggle('cv-on', i === at); }); if (rows[at]) rows[at].scrollIntoView({ block: 'nearest' }); }
          function show() {
            var q = fold(input.value.trim()), typed = input.value.trim();
            list.innerHTML = ''; rows = []; at = 0;
            all.filter(function (f) { return fold(f.path).indexOf(q) > -1; }).sort(function (a, b) {
              return (fold(a.name).indexOf(q) === 0 ? 0 : 1) - (fold(b.name).indexOf(q) === 0 ? 0 : 1) || a.name.localeCompare(b.name);
            }).slice(0, 60).forEach(function (f) {
              row(kind, f.name, f.path.indexOf('/') > -1 ? f.path.slice(0, f.path.lastIndexOf('/')) : '', function () { done(f.path); });
            });
            if (kind === 'note' && typed && !all.some(function (f) { return fold(f.name) === q; })) {
              row('plus', L('Creează nota „', 'Create note “') + typed + '”', '', function () { Promise.resolve(opts.createNote(typed, null)).then(done); });
            }
            if (kind === 'image') row('plus', L('Din calculator…', 'From this computer…'), '', function () {
              var file = el('input'); file.type = 'file'; file.accept = 'image/*,video/*';
              file.addEventListener('change', function () { Promise.resolve(file.files[0] ? opts.attach(file.files[0]) : null).then(done); });
              file.click();
            });
            if (!rows.length) list.appendChild(el('div', 'cv-picker-empty', L('Nimic găsit', 'Nothing found')));
            mark();
          }
          input.addEventListener('input', show);
          box.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); }
            else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); if (rows.length) at = (at + (ev.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length; mark(); }
            else if (ev.key === 'Enter' && ev.target === input) { ev.preventDefault(); if (rows[at]) rows[at].click(); }
          });
          box.addEventListener('pointerdown', function (ev) { if (ev.target === box) { ev.preventDefault(); close(); } });
          show(); input.focus();
        });
      });
    }
    function closePicker() { if (picker) picker(); }

    function byId() {
      var map = {};
      doc.nodes.forEach(function (n) { map[n.id] = n; });
      return map;
    }
    function applyView() {
      world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')';
      root.setAttribute('data-scale', String(view.k));
      root.style.backgroundPosition = view.x + 'px ' + view.y + 'px';
      var grid = 24 * view.k * (view.k < 0.5 ? 4 : 1);
      root.style.backgroundSize = grid + 'px ' + grid + 'px';
      // titlurile rămân citibile și când tabla e micșorată
      // după ce se oprește zoomul: la fiecare pas ar recalcula stilul tuturor cardurilor
      clearTimeout(labelTimer);
      var scale = Math.max(1, Math.min(3, 0.8 / view.k)).toFixed(1);
      if (scale !== labelScale) {
        if (!labelScale) setLabel(scale); else labelTimer = setTimeout(setLabel, 150, scale);
      }
      zoomLabel.textContent = Math.round(view.k * 100) + '%';
      placeMenu(); drawMap();
    }
    function setLabel(scale) { root.style.setProperty('--cv-label', labelScale = scale); }
    function fit(box, most) {
      var b = box || M.bounds(doc.nodes), w = root.clientWidth, h = root.clientHeight;
      if (!b) view = { x: w / 2, y: h / 2, k: 1 };
      else {
        var k = Math.max(0.1, Math.min(most || (box ? 2 : 1), (w - 140) / b.width, (h - 170) / b.height));
        view = { k: k, x: (w - b.width * k) / 2 - b.x * k, y: (h - b.height * k) / 2 - b.y * k };
      }
      applyView();
    }
    function zoomAt(cx, cy, factor) {
      var r = root.getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
      var k = Math.max(0.1, Math.min(4, view.k * factor));
      view = { k: k, x: px - (px - view.x) * k / view.k, y: py - (py - view.y) * k / view.k };
      applyView();
    }

    /* ---- căutare și filtru: ce nu se potrivește se estompează ---- */
    function openFind(text, id) {
      if (!find) {
        var box = el('div', 'cv-ui cv-find'), line = el('div', 'cv-find-line'), input = el('input', 'cv-find-input');
        input.type = 'text'; input.spellcheck = false;
        input.placeholder = L('Caută pe tablă…', 'Search the board…'); input.setAttribute('aria-label', input.placeholder);
        find = { box: box, input: input, colors: {}, at: 0, hits: [], count: el('span', 'cv-find-count'), dots: el('div', 'cv-find-colors'), used: null };
        find.count.setAttribute('aria-live', 'polite');
        line.appendChild(input); line.appendChild(find.count);
        button(line, 'cv-find-prev', 'prev', L('Înapoi', 'Previous'), function () { goHit(-1); }, 'Shift+Enter');
        button(line, 'cv-find-next', 'next', L('Următorul', 'Next'), function () { goHit(1); }, 'Enter');
        button(line, 'cv-find-close', 'close', L('Închide', 'Close'), closeFind, 'Esc');
        box.appendChild(line); box.appendChild(find.dots); root.appendChild(box);
        input.addEventListener('input', function () { find.at = 0; applyFilter(); if (input.value.trim()) goHit(0); });
        box.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); closeFind(); root.focus({ preventScroll: true }); }
          else if (ev.key === 'Enter' && ev.target === input) { ev.preventDefault(); goHit(ev.shiftKey ? -1 : 1); }
        });
      }
      closePopover();
      if (text) { find.input.value = text; find.at = 0; }
      applyFilter();
      if (id) find.hits.forEach(function (n, i) { if (n.id === id) find.at = i; });
      if (text) goHit(0);
      find.input.focus(); find.input.select();
    }
    function closeFind() { if (!find) return; find.box.remove(); find = null; applyFilter(); }
    function goHit(step) {
      if (!find || !find.hits.length) return;
      find.at = (find.at + step + find.hits.length) % find.hits.length;
      applyFilter();
      var n = find.hits[find.at];
      glide(function () { fit({ x: n.x - n.width * 0.4, y: n.y - n.height * 0.4, width: n.width * 1.8, height: n.height * 1.8 }, 1.2); });
    }
    function cardText(n) { return n.type === 'group' ? n.label || '' : cardByNode.get(n) ? cardByNode.get(n).textContent + ' ' + (n.url || n.file || '') : ''; }
    function drawDots() {
      var used = [], key;
      doc.nodes.forEach(function (n) { var c = n.color || ''; if (used.indexOf(c) === -1) used.push(c); });
      used.sort(); key = used.join() + '|' + Object.keys(find.colors).join();
      if (key === find.used) return;
      find.used = key; find.dots.innerHTML = ''; find.dots.hidden = used.length < 2;
      used.slice(0, 14).forEach(function (c) {
        var b = button(find.dots, 'cv-color' + (find.colors[c] ? ' cv-on' : ''), '', c ? L('Doar culoarea ', 'Only colour ') + c : L('Doar cele fără culoare', 'Only without a colour'), function () {
          if (find.colors[c]) delete find.colors[c]; else find.colors[c] = true;
          find.at = 0; applyFilter();
        });
        paint(b, c); if (!c) b.setAttribute('data-color', '');
        b.setAttribute('aria-pressed', String(!!find.colors[c]));
      });
    }
    // null = se vede tot
    function visible() {
      if (show) return show.at ? M.reveal(doc, [show.steps[show.at - 1].id]) : null;
      if (!find) return null;
      drawDots();
      var q = fold(find.input.value.trim()), colors = Object.keys(find.colors).length;
      find.hits = q || colors ? M.reading(doc.nodes.filter(function (n) { return (!colors || find.colors[n.color || '']) && (!q || fold(cardText(n)).indexOf(q) > -1); })) : [];
      find.at = Math.min(find.at, Math.max(0, find.hits.length - 1));
      find.count.textContent = !q && !colors ? '' : find.hits.length ? (find.at + 1) + ' / ' + find.hits.length : L('Nimic', 'None');
      return q || colors ? M.reveal(doc, find.hits.map(function (n) { return n.id; })) : null;
    }
    function applyFilter() {
      var keep = visible(), now = find && find.hits[find.at];
      Array.prototype.forEach.call(cards.children, function (c) {
        var id = c.getAttribute('data-id');
        c.classList.toggle('cv-dim', !!keep && !keep[id]);
        c.classList.toggle('cv-found', !!now && !show && now.id === id);
      });
      var ends = {};
      doc.edges.forEach(function (e) { ends[e.id] = !keep || (keep[e.fromNode] && keep[e.toNode]); });
      lines.querySelectorAll('.cv-wire').forEach(function (g) { g.classList.toggle('cv-dim', !ends[g.getAttribute('data-id')]); });
    }
    function isDim(id) { var c = cardOf(id); return !!c && c.classList.contains('cv-dim'); }
    // Mutare lină a vederii, doar pentru salturi (nu la tragere sau rotiță).
    var glideTimer = 0;
    function glide(move) {
      root.classList.add('cv-glide'); move();
      clearTimeout(glideTimer);
      glideTimer = setTimeout(function () { if (!show) root.classList.remove('cv-glide'); }, 320);
    }

    /* ---- harta mică: apare când o parte din tablă nu se vede ---- */
    function drawMap() {
      mapBtn.classList.toggle('cv-on', mapOn); mapBtn.setAttribute('aria-pressed', String(mapOn));
      var b = M.bounds(doc.nodes), w = root.clientWidth / view.k, h = root.clientHeight / view.k, x = -view.x / view.k, y = -view.y / view.k;
      var all = !b || (b.x >= x && b.y >= y && b.x + b.width <= x + w && b.y + b.height <= y + h);
      map.toggleAttribute('hidden', !mapOn || all || !!show);
      if (map.hasAttribute('hidden')) return;
      var pad = Math.max(b.width, b.height) * 0.06, k = Math.min(184 / (b.width + 2 * pad), 124 / (b.height + 2 * pad));
      mapBox = { x: b.x - pad, y: b.y - pad, width: 184 / k, height: 124 / k };
      mapBox.x -= (mapBox.width - b.width - 2 * pad) / 2; mapBox.y -= (mapBox.height - b.height - 2 * pad) / 2;
      map.setAttribute('viewBox', [mapBox.x, mapBox.y, mapBox.width, mapBox.height].join(' '));
      // la plimbare și zoom se mută doar dreptunghiul vederii
      var seen = map.querySelector('.cv-map-view');
      if (!mapStale && seen) { [x, y, w, h].forEach(function (v, i) { seen.setAttribute(['x', 'y', 'width', 'height'][i], v); }); return; }
      mapStale = false; map.innerHTML = '';
      function box(cls, o) { var r = svg('rect', cls); ['x', 'y', 'width', 'height'].forEach(function (a) { r.setAttribute(a, o[a]); }); map.appendChild(r); return r; }
      doc.nodes.forEach(function (n) { paint(box(n.type === 'group' ? 'cv-map-group' : 'cv-map-card', n), n.color); });
      box('cv-map-view', { x: x, y: y, width: w, height: h });
    }
    function mapTo(ev) {
      var r = map.getBoundingClientRect(), wx = mapBox.x + (ev.clientX - r.left) / r.width * mapBox.width, wy = mapBox.y + (ev.clientY - r.top) / r.height * mapBox.height;
      view.x = root.clientWidth / 2 - wx * view.k; view.y = root.clientHeight / 2 - wy * view.k;
      applyView();
    }
    map.addEventListener('pointerdown', function (ev) {
      if (ev.button) return;
      ev.preventDefault(); finishEdit(); root.focus({ preventScroll: true });
      map.setPointerCapture(ev.pointerId); mapTo(ev);
    });
    map.addEventListener('pointermove', function (ev) { if (map.hasPointerCapture(ev.pointerId)) mapTo(ev); });

    /* ---- prezentare: întâi toată tabla, apoi grup cu grup ---- */
    function startShow() {
      if (show || !doc.nodes.length) return;
      finishEdit(); closePopover(); closeFind(); select([]);
      var bar = el('div', 'cv-ui cv-show');
      show = { steps: M.slides(doc), at: 0, bar: bar, was: view, count: el('span', 'cv-show-count') };
      button(bar, 'cv-show-prev', 'prev', L('Înapoi', 'Previous'), function () { goSlide(-1); }, '←');
      bar.appendChild(show.count);
      button(bar, 'cv-show-next', 'next', L('Înainte', 'Next'), function () { goSlide(1); }, '→');
      button(bar, 'cv-show-end', 'close', L('Încheie', 'End'), endShow, 'Esc');
      root.appendChild(bar); root.classList.add('cv-present', 'cv-glide');
      root.focus({ preventScroll: true });
      goSlide(0);
      // pe tot ecranul dacă se poate; altfel prezentarea rămâne în fereastră
      if (root.requestFullscreen) root.requestFullscreen().catch(function () { /* refuzat */ });
    }
    function goSlide(step) {
      show.at = Math.max(0, Math.min(show.steps.length, show.at + step));
      show.count.textContent = (show.at + 1) + ' / ' + (show.steps.length + 1);
      applyFilter();
      var n = show.steps[show.at - 1];
      if (n) fit({ x: n.x, y: n.y - 30, width: n.width, height: n.height + 30 }); else fit();
    }
    function endShow() {
      if (!show) return;
      var was = show.was;
      show.bar.remove(); show = null;
      root.classList.remove('cv-present', 'cv-glide');
      if (document.fullscreenElement === root) document.exitFullscreen().catch(function () { /* deja închis */ });
      view = was; applyView(); applyFilter(); drawMap();
    }
    function onFullscreen() { if (show && show.full && !document.fullscreenElement) endShow(); else if (show && document.fullscreenElement === root) show.full = true; }
    function onResize() { if (show) goSlide(0); else drawMap(); }

    /* ---- desenare ---- */
    function fillHtml(box, html) {
      box.innerHTML = html;
      box.querySelectorAll('img[data-asset]').forEach(function (img) {
        var r = opts.resolveFile(img.getAttribute('data-asset'));
        Promise.resolve(r && r.url).then(function (url) { if (url) img.src = url; });
      });
      box.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.disabled = true; });
    }
    function title(card, text, icon) {
      var t = el('div', 'cv-title'); t.innerHTML = iconHtml(icon);
      t.appendChild(el('span', '', text)); card.appendChild(t);
    }
    function fileBody(node, card, body) {
      var path = String(node.file || ''), info = opts.resolveFile(path);
      title(card, path.split('/').pop().replace(/\.(org|md)$/i, ''), info.kind === 'image' ? 'image' : 'note');
      function missing() { card.classList.add('cv-missing'); body.textContent = L('Fișier lipsă: ', 'Missing file: ') + path; }
      function media(tag) {
        card.classList.add('cv-media');
        Promise.resolve(info.url).then(function (url) {
          if (!url) { missing(); return; }
          var m = el(tag); m.src = url; m.draggable = false;
          if (tag === 'img') m.alt = path; else { m.controls = true; m.preload = 'metadata'; }
          body.appendChild(m);
        });
      }
      if (info.kind === 'missing') missing();
      else if (info.kind === 'note') { body.classList.add('org-preview'); fillHtml(body, info.html || ''); }
      else if (info.kind === 'image') media('img');
      else if (info.kind === 'video') media('video');
      else {
        body.appendChild(tile((path.split('.').pop() || '?').slice(0, 4), path.split('/').pop(), path));
        Promise.resolve(info.exists).then(function (yes) { if (yes === false) missing(); });
      }
    }
    function tile(badge, name, sub) {
      var t = el('div', 'cv-tile'), words = el('div', 'cv-tile-text');
      t.appendChild(el('span', 'cv-tile-badge', badge));
      words.appendChild(el('strong', '', name)); words.appendChild(el('small', '', sub));
      t.appendChild(words);
      return t;
    }
    function linkBody(node, card, body) {
      var url = safeUrl(node.url), site = hostOf(node.url) || String(node.url || ''), video = url && opts.videoHtml(url);
      title(card, site, 'link');
      if (video) { card.classList.add('cv-media'); fillHtml(body, video); return; }
      var t = tile(site.charAt(0).toUpperCase(), site, String(node.url || '').replace(/^https?:\/\//i, ''));
      if (url) {
        var a = el('a', 'cv-url'); a.innerHTML = iconHtml('open'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.draggable = false;
        a.title = L('Deschide', 'Open'); a.setAttribute('aria-label', a.title + ' ' + url);
        t.appendChild(a);
      }
      body.appendChild(t);
    }
    // Sarcinile dintr-un card text se bifează direct pe tablă.
    var TASK = /^(\s*(?:[-*+]|\d+[.)])\s+\[)([ xX])(\])/;
    function wireTasks(node, body) {
      var boxes = body.querySelectorAll('input[type=checkbox]'), at = [], fence = false;
      String(node.text || '').split('\n').forEach(function (l, i) {
        if (/^\s*(```|~~~)/.test(l)) fence = !fence;
        else if (!fence && TASK.test(l)) at.push(i);
      });
      if (boxes.length !== at.length) return;
      Array.prototype.forEach.call(boxes, function (c, i) {
        c.disabled = false;
        c.addEventListener('change', function () {
          var all = node.text.split('\n');
          all[at[i]] = all[at[i]].replace(TASK, function (m, a, was, z) { return a + (was === ' ' ? 'x' : ' ') + z; });
          node.text = all.join('\n');
          redraw(node); commit();
        });
      });
    }
    function drawNode(node) {
      var card = el('div', 'cv-node cv-' + String(node.type).replace(/[^a-z]/gi, ''));
      card.setAttribute('data-id', node.id);
      paint(card, node.color);
      var body = el('div', 'cv-body');
      if (node.type === 'group') card.appendChild(el('div', 'cv-group-label', node.label || ''));
      else if (node.type === 'file') fileBody(node, card, body);
      else if (node.type === 'link') linkBody(node, card, body);
      else { body.classList.add('org-preview'); fillHtml(body, opts.renderText(String(node.text || ''))); wireTasks(node, body); }
      if (node.type !== 'group') card.appendChild(body);
      SIDES.forEach(function (side) {
        var port = el('span', 'cv-port cv-port-' + side); port.setAttribute('data-side', side);
        card.appendChild(port);
      });
      HANDLES.forEach(function (h) {
        var grip = el('span', 'cv-handle cv-handle-' + h + (h === 'se' ? ' cv-resize' : '')); grip.setAttribute('data-handle', h);
        card.appendChild(grip);
      });
      return card;
    }
    function place(card, node) {
      card.style.left = node.x + 'px'; card.style.top = node.y + 'px';
      card.style.width = node.width + 'px'; card.style.height = node.height + 'px';
    }
    function drawEdges() {
      var map = byId();
      lines.innerHTML = '';
      var defs = svg('defs'), marker = svg('marker'), tip = svg('path');
      [['id', 'cv-arrow'], ['viewBox', '0 0 10 10'], ['refX', '9'], ['refY', '5'], ['markerWidth', '7'], ['markerHeight', '7'], ['orient', 'auto-start-reverse']]
        .forEach(function (a) { marker.setAttribute(a[0], a[1]); });
      tip.setAttribute('d', 'M0 0L10 5L0 10z'); tip.setAttribute('fill', 'context-stroke');
      marker.appendChild(tip); defs.appendChild(marker); lines.appendChild(defs);
      doc.edges.forEach(function (edge) {
        var d = M.edgePath(edge, map);
        if (!d) return;
        var g = svg('g', 'cv-wire'); g.setAttribute('data-id', edge.id);
        paint(g, edge.color);
        var hit = svg('path', 'cv-edge-hit'); hit.setAttribute('d', d);
        var path = svg('path', 'cv-edge'); path.setAttribute('d', d);
        if (edge.fromEnd === 'arrow') path.setAttribute('marker-start', 'url(#cv-arrow)');
        if (edge.toEnd !== 'none') path.setAttribute('marker-end', 'url(#cv-arrow)');
        g.appendChild(path); g.appendChild(hit);
        if (edge.label) {
          var mid = M.edgeMiddle(edge, map), text = svg('text', 'cv-edge-label');
          text.setAttribute('x', mid.x); text.setAttribute('y', mid.y); text.textContent = edge.label;
          g.appendChild(text); lines.appendChild(g);
          var b = text.getBBox(), back = svg('rect', 'cv-edge-back');
          [['x', b.x - 8], ['y', b.y - 4], ['width', b.width + 16], ['height', b.height + 8], ['rx', 6]].forEach(function (a) { back.setAttribute(a[0], a[1]); });
          g.insertBefore(back, text);
        } else lines.appendChild(g);
      });
    }
    function render() {
      finishEdit(); // altfel scoaterea casetei de text redesenează în mijlocul redesenării
      cards.innerHTML = '';
      doc.nodes.forEach(attach);
      drawEdges();
      markSelected();
    }
    // doar poziții, fără să redesenăm conținutul cardurilor
    function layout() {
      doc.nodes.forEach(function (n) { var c = cardByNode.get(n); if (c) place(c, n); });
      drawEdges(); markSelected();
    }
    // după obiect, nu după id: un fișier poate avea id-uri duble sau lipsă
    function cardOf(id) { return cardByNode.get(doc.nodes.find(function (n) { return n.id === id; })); }
    function attach(node) {
      var card = drawNode(node), old = cardByNode.get(node);
      place(card, node);
      if (old && old.parentNode === cards) cards.replaceChild(card, old); else cards.appendChild(card);
      cardByNode.set(node, card);
    }
    function redraw(node) { if (doc.nodes.indexOf(node) > -1) attach(node); drawEdges(); markSelected(); }
    function commit() {
      var now = M.serialize(doc);
      if (now === last) { refreshUi(); return; }
      past.push(last);
      if (past.length > 100) past.shift();
      future = []; last = now;
      refreshUi();
      opts.onChange(doc);
    }
    function step(from, to) {
      finishEdit();
      if (!from.length) return;
      to.push(last); last = from.pop();
      doc = M.parse(last); selected = {};
      render();
      opts.onChange(doc);
    }

    /* ---- selecție și editare ---- */
    function markSelected() {
      [cards, lines].forEach(function (layer) {
        layer.querySelectorAll('.cv-node, .cv-wire').forEach(function (n) { n.classList.toggle('cv-selected', !!selected[n.getAttribute('data-id')]); });
      });
      drawMenu(); refreshUi();
    }
    function select(ids, keep) {
      if (!keep) selected = {};
      ids.forEach(function (id) { selected[id] = true; });
      markSelected();
    }
    function setColor(color) {
      var hit = false;
      doc.nodes.concat(doc.edges).forEach(function (x) {
        if (!selected[x.id]) return;
        hit = true;
        if (color) x.color = color; else delete x.color;
        var card = cardOf(x.id); if (card) paint(card, x.color);
      });
      if (hit) { drawEdges(); markSelected(); }
    }
    function removeSelected() {
      var ids = Object.keys(selected);
      if (!ids.length) return;
      selected = {};
      M.remove(doc, ids);
      render(); commit();
    }
    function toWorld(cx, cy) {
      var r = root.getBoundingClientRect();
      return { x: (cx - r.left - view.x) / view.k, y: (cy - r.top - view.y) / view.k };
    }
    function center() {
      var r = root.getBoundingClientRect();
      return toWorld(r.left + r.width / 2, r.top + r.height / 2);
    }
    // Card nou centrat în punctul dat; puțin decalat dacă locul e ocupat.
    function add(props, at) {
      closeFind(); // altfel cardul nou ar apărea estompat
      var w = props.width || 260, h = props.height || 140;
      var x = Math.round(at.x - w / 2), y = Math.round(at.y - h / 2);
      while (doc.nodes.some(function (n) { return n.x === x && n.y === y; })) { x += 30; y += 30; }
      var node = M.addNode(doc, Object.assign({}, props, { x: x, y: y, width: w, height: h }));
      selected = {}; selected[node.id] = true;
      // un grup stă sub carduri, deci cere redesenare; restul se adaugă deasupra
      if (node.type === 'group') render(); else redraw(node);
      commit();
      return node;
    }
    function addFile(path, at) {
      var info = opts.resolveFile(path), size = { type: 'file', file: path, width: 360, height: 280 };
      if (info.kind !== 'image') { add(size, at); return; }
      // imaginea primește un card cu proporția ei
      Promise.resolve(info.url).then(function (url) {
        var img = new Image();
        function put() {
          if (!root.isConnected) return;
          if (img.naturalWidth) { size.width = Math.max(120, Math.min(360, img.naturalWidth)); size.height = Math.max(40, Math.round(size.width * img.naturalHeight / img.naturalWidth)); }
          add(size, at);
        }
        img.onload = img.onerror = put;
        if (url) img.src = url; else put();
      });
    }
    function newText(at) { edit(add({ type: 'text', text: '' }, at)); }
    // cu carduri selectate, grupul le cuprinde; altfel e un cadru gol în punctul dat
    function addGroup(at) {
      var b = M.bounds(chosenNodes()), c = at || center();
      var node = M.addNode(doc, Object.assign({ type: 'group', label: L('Grup', 'Group') },
        b ? { x: b.x - 24, y: b.y - 40, width: b.width + 48, height: b.height + 64 } : { x: Math.round(c.x - 200), y: Math.round(c.y - 150), width: 400, height: 300 }));
      doc.nodes.unshift(doc.nodes.pop()); // grupurile stau sub carduri
      selected = {}; selected[node.id] = true;
      render(); commit();
    }
    function edit(node) {
      finishEdit();
      var card = cardByNode.get(node), body = card && card.querySelector('.cv-body');
      if (!body) return;
      var ta = el('textarea', 'cv-editor');
      ta.value = node.text || ''; ta.spellcheck = false;
      card.replaceChild(ta, body);
      card.classList.add('cv-editing');
      editing = { node: node };
      drawMenu();
      ta.addEventListener('input', function () { 
        node.text = ta.value;
        // caseta crește odată cu textul, ca să nu scrii într-o fereastră cu derulare
        var more = ta.scrollHeight - ta.clientHeight;
        if (more > 0 && node.height < 600) { node.height = Math.min(600, node.height + more); layout(); }
        opts.onChange(doc, true);
      });
      ta.addEventListener('blur', finishEdit);
      ta.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finishEdit(); root.focus(); } });
      ta.focus();
    }
    function finishEdit() {
      if (!editing) return;
      var node = editing.node;
      editing = null;
      commit();
      redraw(node);
    }
    function label(item, title) {
      opts.prompt(title, L('Etichetă', 'Label'), item.label || '').then(function (text) {
        if (text == null) return;
        if (String(text).trim()) item.label = String(text).trim(); else delete item.label;
        render(); commit();
      });
    }
    function edgeAt(target) {
      var g = target.closest && target.closest('.cv-wire');
      return g ? doc.edges.filter(function (e) { return e.id === g.getAttribute('data-id'); })[0] : null;
    }

    /* ---- mouse ---- */
    function nodeAt(target) {
      var card = target.closest && target.closest('.cv-node');
      return card ? byId()[card.getAttribute('data-id')] : null;
    }
    function onDown(ev) {
      dragged = false;
      if (show || ev.button > 1 || ev.target.closest('.cv-ui, textarea')) return;
      finishEdit(); closePopover();
      root.focus({ preventScroll: true });
      var node = nodeAt(ev.target), edge = edgeAt(ev.target), keep = ev.shiftKey;
      if (ev.button === 1 || spaceDown) drag = { kind: 'pan', x: view.x, y: view.y };
      else if (node && ev.target.classList.contains('cv-port')) {
        drag = { kind: 'connect', node: node, side: ev.target.getAttribute('data-side'), line: svg('path', 'cv-edge cv-temp') };
        lines.appendChild(drag.line);
      } else if (node && ev.target.hasAttribute('data-handle')) {
        if (!selected[node.id]) select([node.id]);
        drag = { kind: 'resize', node: node, handle: ev.target.getAttribute('data-handle'), was: { x: node.x, y: node.y, width: node.width, height: node.height }, keep: opts.resolveFile(String(node.file || '')).kind === 'image' };
      }
      else if (node) {
        if (ev.target.closest('a,input,video,iframe,button:not(.org-video-play)')) return;
        if (keep && selected[node.id]) { delete selected[node.id]; markSelected(); return; }
        if (!selected[node.id]) select([node.id], keep);
        var moving = {};
        doc.nodes.forEach(function (n) {
          if (!selected[n.id]) return;
          [n].concat(n.type === 'group' ? M.groupMembers(doc, n.id) : []).forEach(function (m) { moving[m.id] = m; });
        });
        drag = { kind: 'move', still: doc.nodes.filter(function (n) { return !moving[n.id]; }), items: Object.keys(moving).map(function (id) { return { node: moving[id], x: moving[id].x, y: moving[id].y }; }) };
      } else if (edge) { select([edge.id], keep); ev.preventDefault(); return; }
      else {
        if (!keep) select([]);
        drag = { kind: 'marquee', box: el('div', 'cv-marquee'), base: Object.assign({}, selected) };
      }
      startDrag(ev);
    }
    function startDrag(ev) {
      drag.sx = ev.clientX; drag.sy = ev.clientY;
      dragged = false;
      ev.preventDefault();
      global.addEventListener('pointermove', onMove);
      global.addEventListener('pointerup', onUp);
    }
    function onMove(ev) {
      var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      if (!drag.moved) return;
      root.classList.add('cv-dragging', 'cv-drag-' + drag.kind);
      if (drag.kind === 'new') {
        if (!drag.ghost.parentNode) document.body.appendChild(drag.ghost);
        drag.ghost.style.left = ev.clientX + 'px'; drag.ghost.style.top = ev.clientY + 'px';
        return;
      }
      if (drag.kind === 'pan') { view.x = drag.x + dx; view.y = drag.y + dy; applyView(); return; }
      if (drag.kind === 'connect') {
        var to = toWorld(ev.clientX, ev.clientY);
        var over = nodeAt(document.elementFromPoint(ev.clientX, ev.clientY) || root);
        if (over === drag.node) over = null;
        root.querySelectorAll('.cv-target').forEach(function (c) { c.classList.remove('cv-target'); });
        if (over) cardOf(over.id).classList.add('cv-target');
        var tip = { id: 'tip', x: to.x, y: to.y, width: 0, height: 0 }, side = over ? M.nearestSide(over, to.x, to.y) : OPPOSITE[drag.side];
        drag.line.setAttribute('d', M.edgePath({ fromNode: drag.node.id, fromSide: drag.side, toNode: over ? over.id : 'tip', toSide: side }, Object.assign(byId(), { tip: tip })));
        return;
      }
      if (drag.kind === 'marquee') {
        var a = toWorld(drag.sx, drag.sy), b = toWorld(ev.clientX, ev.clientY);
        var box = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) };
        if (!drag.box.parentNode) world.appendChild(drag.box);
        place(drag.box, box);
        selected = Object.assign({}, drag.base);
        doc.nodes.forEach(function (n) {
          var touches = n.x < box.x + box.width && n.x + n.width > box.x && n.y < box.y + box.height && n.y + n.height > box.y;
          // un grup se selectează doar dacă e cuprins întreg
          var whole = n.x >= box.x && n.y >= box.y && n.x + n.width <= box.x + box.width && n.y + n.height <= box.y + box.height;
          if ((n.type === 'group' ? whole : touches) && !isDim(n.id)) selected[n.id] = true;
        });
        markSelected();
        return;
      }
      var wx = dx / view.k, wy = dy / view.k;
      if (drag.kind === 'resize') {
        Object.assign(drag.node, M.resize(drag.was, drag.handle, wx, wy, drag.keep !== ev.shiftKey));
        place(cardOf(drag.node.id), drag.node);
      } else {
        guides.innerHTML = '';
        if (snapOn && !ev.altKey) {
          var start = M.bounds(drag.items.map(function (it) { return { x: it.x, y: it.y, width: it.node.width, height: it.node.height }; }));
          var s = M.snap({ x: start.x + wx, y: start.y + wy, width: start.width, height: start.height }, drag.still, 6 / view.k);
          wx += s.dx; wy += s.dy;
          s.guides.forEach(function (g) {
            var line = el('div', 'cv-guide'), thin = 1 / view.k;
            place(line, g.x != null ? { x: g.x, y: g.from, width: thin, height: g.to - g.from } : { x: g.from, y: g.y, width: g.to - g.from, height: thin });
            guides.appendChild(line);
          });
        }
        drag.items.forEach(function (it) {
          it.node.x = Math.round(it.x + wx); it.node.y = Math.round(it.y + wy);
          place(cardOf(it.node.id), it.node);
        });
      }
      drawEdges(); markSelected();
    }
    function onUp(ev) {
      global.removeEventListener('pointermove', onMove);
      global.removeEventListener('pointerup', onUp);
      var done = drag; drag = null;
      if (!done) return;
      dragged = !!done.moved;
      root.classList.remove('cv-dragging', 'cv-drag-' + done.kind);
      guides.innerHTML = '';
      root.querySelectorAll('.cv-target').forEach(function (c) { c.classList.remove('cv-target'); });
      if (done.box) done.box.remove();
      if (done.ghost) done.ghost.remove();
      var under = document.elementFromPoint(ev.clientX, ev.clientY), at = toWorld(ev.clientX, ev.clientY);
      if (done.kind === 'new') {
        if (done.moved && under && root.contains(under) && !under.closest('.cv-ui')) { select([]); create(done.what, at); }
        return;
      }
      if (done.line) {
        done.line.remove();
        if (!done.moved) return;
        var target = nodeAt(under || root);
        if (target) { if (M.addEdge(doc, done.node.id, done.side, target.id, M.nearestSide(target, at.x, at.y))) { render(); commit(); } }
        else if (under && root.contains(under) && !under.closest('.cv-ui')) sprout(done, at);
        return;
      }
      placeMenu();
      if (done.moved && (done.kind === 'move' || done.kind === 'resize')) commit();
    }
    // Săgeată lăsată pe gol: se naște un card legat, gata de scris.
    function sprout(from, at) {
      var w = 260, h = 100, side = OPPOSITE[from.side];
      var node = M.addNode(doc, { type: 'text', text: '', width: w, height: h,
        x: Math.round(side === 'left' ? at.x : side === 'right' ? at.x - w : at.x - w / 2), y: Math.round(side === 'top' ? at.y : side === 'bottom' ? at.y - h : at.y - h / 2) });
      M.addEdge(doc, from.node.id, from.side, node.id, side);
      selected = {}; selected[node.id] = true;
      redraw(node); commit(); edit(node);
    }
    function onDblClick(ev) {
      if (show || ev.target.closest('.cv-ui, textarea, a, input, video, iframe')) return;
      var node = nodeAt(ev.target), edge = edgeAt(ev.target);
      if (edge) label(edge, L('Eticheta săgeții', 'Arrow label'));
      else if (!node) newText(toWorld(ev.clientX, ev.clientY));
      // în interiorul unui grup dublu-clickul face un card; numele se schimbă de pe etichetă
      else if (node.type === 'group' && !ev.target.closest('.cv-group-label')) newText(toWorld(ev.clientX, ev.clientY));
      else activate(node);
    }
    function activate(node) {
      if (node.type === 'text') edit(node);
      else if (node.type === 'group') label(node, L('Numele grupului', 'Group name'));
      else if (node.type === 'file') opts.openFile(node.file);
      else if (safeUrl(node.url)) global.open(node.url, '_blank', 'noopener');
    }

    /* ---- click dreapta ---- */
    function onMenu(ev) {
      if (ev.target.closest('.cv-ui, textarea, input')) return;
      ev.preventDefault();
      if (show) return;
      finishEdit(); closePopover();
      var at = toWorld(ev.clientX, ev.clientY), hit = nodeAt(ev.target) || edgeAt(ev.target), items = [];
      function item(icon, name, fn, key, danger) { items.push({ icon: ICON[icon], label: name, key: key, danger: danger, fn: function () { root.focus({ preventScroll: true }); fn(); } }); }
      if (hit && !selected[hit.id]) select([hit.id]);
      if (!hit) {
        select([]);
        KINDS.forEach(function (k) { item(k[0], k[1], function () { create(k[0], at); }); });
        items.push('-');
        item('focus', L('Încadrează tot', 'Fit everything'), function () { fit(); }, 'Shift+1');
        item('grid', L('Selectează tot', 'Select all'), selectAll, 'Ctrl+A');
        if (doc.nodes.length) item('export', L('Exportă tabla…', 'Export the board…'), function () { openExport(false); });
      } else {
        var nodes = chosenNodes(), one = nodes.length === 1 && !chosenEdges().length ? nodes[0] : null;
        if (one) item(one.type === 'text' || one.type === 'group' ? 'edit' : 'open', one.type === 'text' ? L('Editează', 'Edit') : one.type === 'group' ? L('Redenumește', 'Rename') : L('Deschide', 'Open'), function () { activate(one); }, 'Enter');
        if (one && one.type === 'text') item('note', L('Transformă în notă', 'Turn into a note'), function () { toNote(one); });
        if (one && one.type !== 'group') item('height', L('Potrivește înălțimea', 'Fit height to content'), function () { fitHeight(one); });
        if (hit.fromNode) item('edit', L('Etichetă', 'Label'), function () { label(hit, L('Eticheta săgeții', 'Arrow label')); });
        if (nodes.length) {
          item('copy', L('Duplică', 'Duplicate'), duplicate, 'Ctrl+D');
          item('group', L('Pune în grup', 'Put in a group'), function () { addGroup(); });
          item('front', L('Adu în față', 'Bring to front'), function () { restack(true); });
          item('back', L('Trimite în spate', 'Send to back'), function () { restack(false); });
          item('export', L('Exportă selecția…', 'Export selection…'), function () { openExport(true); });
        }
        items.push('-');
        item('trash', L('Șterge', 'Delete'), removeSelected, 'Delete', true);
      }
      opts.menu(ev, items);
    }
    function restack(front) {
      var mine = chosenNodes(), rest = doc.nodes.filter(function (n) { return !selected[n.id]; });
      doc.nodes = front ? rest.concat(mine) : mine.concat(rest);
      render(); commit();
    }
    function toNote(node) {
      var first = String(node.text || '').split('\n').map(function (l) { return l.replace(/^\s*(#+|[-*+]|\d+[.)])\s+(\[[ xX]\]\s*)?/, '').trim(); }).filter(Boolean)[0] || '';
      opts.prompt(L('Transformă în notă', 'Turn into a note'), L('Numele notei', 'Note name'), first.replace(/[\\/:*?"<>|#^[\]]/g, '').slice(0, 60).trim()).then(function (name) {
        if (!name || !String(name).trim()) return;
        Promise.resolve(opts.createNote(String(name).trim(), node.text || '')).then(function (path) {
          if (!path || !root.isConnected || doc.nodes.indexOf(node) === -1) return;
          node.type = 'file'; node.file = path; delete node.text;
          render(); commit();
        });
      });
    }
    function fitHeight(node) {
      var body = cardOf(node.id).querySelector('.cv-body'), card = cardOf(node.id);
      card.style.height = 'auto'; body.style.flex = 'none';
      node.height = Math.max(40, Math.min(1600, card.offsetHeight));
      body.style.flex = '';
      layout(); commit();
    }
    function selectAll() { select(doc.nodes.map(function (n) { return n.id; }).filter(function (id) { return !isDim(id); })); }
    function insert(clip, dx, dy) {
      if (!clip.nodes.length) return;
      closeFind();
      var ids = M.paste(doc, clip, Math.round(dx), Math.round(dy));
      selected = {}; ids.forEach(function (id) { selected[id] = true; });
      render(); commit();
    }
    function duplicate() { insert(M.copy(doc, Object.keys(selected)), 40, 40); }

    /* ---- copiere și lipire, și între table ---- */
    function mine(ev) { return !show && !opts.blocked() && !picker && !typing(ev.target) && (ev.target === document.body || root.contains(ev.target)); }
    function onCopy(ev) {
      if (!mine(ev) || !chosenNodes().length) return;
      var clip = M.copy(doc, Object.keys(selected));
      ev.preventDefault();
      ev.clipboardData.setData(CLIP_TYPE, JSON.stringify(clip));
      ev.clipboardData.setData('text/plain', clip.nodes.map(function (n) { return n.text || n.url || n.file || n.label || ''; }).filter(Boolean).join('\n\n'));
      if (ev.type === 'cut') removeSelected();
    }
    function onPaste(ev) {
      if (!mine(ev) || !ev.clipboardData) return;
      ev.preventDefault();
      var raw = ev.clipboardData.getData(CLIP_TYPE), at = mouse ? toWorld(mouse.x, mouse.y) : center();
      if (raw) {
        var clip;
        try { clip = M.parse(raw); } catch (e) { return; }
        var b = M.bounds(clip.nodes);
        if (b) insert(clip, at.x - b.x - b.width / 2, at.y - b.y - b.height / 2);
        return;
      }
      var media = Array.prototype.slice.call(ev.clipboardData.files || []);
      if (media.length) { attachAll(media, at); return; }
      var text = ev.clipboardData.getData('text/plain').trim();
      if (!text) return;
      if (/^https?:\/\/\S+$/i.test(text)) addLink(text, at);
      else add({ type: 'text', text: text, width: 300, height: Math.max(80, Math.min(400, 40 + 24 * text.split('\n').length)) }, at);
    }
    function attachAll(list, at) {
      list.forEach(function (file, i) {
        opts.attach(file).then(function (path) { if (path && root.isConnected) addFile(path, { x: at.x + 30 * i, y: at.y + 30 * i }); });
      });
    }
    function typing(target) { return !!target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable); }
    function onKeyDown(ev) {
      if (show && !opts.blocked()) {
        var go = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, Enter: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Backspace: -1 }[ev.key];
        if (go && !(ev.target.tagName === 'BUTTON' && /^(Enter| )$/.test(ev.key))) { ev.preventDefault(); goSlide(go); }
        else if (ev.key === 'Escape') { ev.preventDefault(); endShow(); }
        return;
      }
      if (!mine(ev)) return;
      var key = String(ev.key).toLowerCase(), ctrl = ev.ctrlKey || ev.metaKey, onButton = ev.target.tagName === 'BUTTON';
      if (ctrl && (key === 'z' || key === 'y')) {
        ev.preventDefault();
        if (key === 'y' || ev.shiftKey) step(future, past); else step(past, future);
        return;
      }
      if (ctrl && !ev.shiftKey && !ev.altKey && key === 'f') { ev.preventDefault(); openFind(''); return; }
      if (ctrl && !ev.shiftKey && !ev.altKey && (key === 'a' || key === 'd')) { ev.preventDefault(); if (key === 'a') selectAll(); else duplicate(); return; }
      if (ctrl || ev.altKey) return;
      var way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], nodes = chosenNodes();
      if (way && nodes.length) {
        ev.preventDefault();
        var moving = {}, by = ev.shiftKey ? 50 : 10;
        nodes.forEach(function (n) { [n].concat(n.type === 'group' ? M.groupMembers(doc, n.id) : []).forEach(function (m) { moving[m.id] = m; }); });
        Object.keys(moving).forEach(function (id) { moving[id].x += way[0] * by; moving[id].y += way[1] * by; });
        layout(); commit();
      } else if (ev.shiftKey && ev.code === 'Digit1') { ev.preventDefault(); fit(); }
      else if (ev.shiftKey && ev.code === 'Digit2') { ev.preventDefault(); if (selectionBox()) fit(selectionBox()); }
      else if (ev.key === 'Enter' && !onButton && nodes.length === 1) { ev.preventDefault(); activate(nodes[0]); }
      else if (ev.key === ' ' && !onButton) { ev.preventDefault(); spaceDown = true; root.classList.add('cv-pan'); }
      else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); removeSelected(); }
      else if (ev.key === 'Escape') { closePopover(); select([]); }
    }
    function onKeyUp(ev) { if (ev.key === ' ') { spaceDown = false; root.classList.remove('cv-pan'); } }
    function onHover(ev) { mouse = { x: ev.clientX, y: ev.clientY }; }
    function onLeave() { mouse = null; }
    function onDragOver(ev) {
      var types = Array.prototype.slice.call(ev.dataTransfer.types);
      if (types.indexOf('text/orgvault-note') === -1 && types.indexOf('Files') === -1) return;
      ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy';
    }
    function onDrop(ev) {
      ev.preventDefault();
      if (show) return;
      var at = toWorld(ev.clientX, ev.clientY), note = ev.dataTransfer.getData('text/orgvault-note');
      if (note) { addFile(note, at); return; }
      attachAll(Array.prototype.slice.call(ev.dataTransfer.files), at);
    }
    function scrollable(target, dy) {
      var body = target.closest && target.closest('.cv-body, textarea');
      return !!body && body.scrollHeight > body.clientHeight + 1 && (dy < 0 ? body.scrollTop > 0 : body.scrollTop + body.clientHeight < body.scrollHeight - 1);
    }
    function onWheel(ev) {
      if (show) { ev.preventDefault(); return; }
      if (ev.target.closest('.cv-picker, .cv-pop')) return;
      if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * 0.0015)); return; }
      if (scrollable(ev.target, ev.deltaY)) return;
      ev.preventDefault();
      view.x -= ev.shiftKey ? ev.deltaY : ev.deltaX;
      view.y -= ev.shiftKey ? 0 : ev.deltaY;
      applyView();
    }
    function onClick(ev) {
      var play = ev.target.closest && ev.target.closest('.org-video-play');
      if (play) { if (!dragged) opts.playVideo(play); return; }
      var a = ev.target.closest && ev.target.closest('a');
      if (show && !a && !ev.target.closest('.cv-ui, video, iframe')) { goSlide(1); return; }
      if (!a || !a.closest('.cv-node')) return;
      var target = a.getAttribute('data-target');
      if (target != null) { ev.preventDefault(); opts.openLink(target); }
      else if (!safeUrl(a.getAttribute('href'))) ev.preventDefault();
    }
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('click', onClick);
    root.addEventListener('dblclick', onDblClick);
    root.addEventListener('contextmenu', onMenu);
    root.addEventListener('pointermove', onHover);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('dragover', onDragOver);
    root.addEventListener('drop', onDrop);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);
    document.addEventListener('paste', onPaste);
    document.addEventListener('fullscreenchange', onFullscreen);
    var sizes = new ResizeObserver(onResize); sizes.observe(root);

    // Copie curată a tablei (fără mânere și selecție), cu dreptunghiul care cuprinde tot, inclusiv titlurile și săgețile.
    function snapshot(part) {
      var keep = {}, clip = part ? M.copy(doc, Object.keys(selected)) : doc, x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      if (!clip.nodes.length) return null;
      clip.nodes.concat(clip.edges).forEach(function (x) { keep[x.id] = true; });
      function grow(l, t, r, b) { x1 = Math.min(x1, l); y1 = Math.min(y1, t); x2 = Math.max(x2, r); y2 = Math.max(y2, b); }
      clip.nodes.forEach(function (n) { grow(n.x, n.y - (n.type === 'group' ? (n.label ? 38 : 0) : n.type === 'text' ? 0 : 24), n.x + n.width, n.y + n.height); });
      lines.querySelectorAll('.cv-wire').forEach(function (g) {
        if (keep[g.getAttribute('data-id')]) g.querySelectorAll('.cv-edge, .cv-edge-back').forEach(function (p) { var b = p.getBBox(); grow(b.x - 8, b.y - 8, b.x + b.width + 8, b.y + b.height + 8); });
      });
      var copy = world.cloneNode(true);
      copy.querySelectorAll('.cv-node, .cv-wire').forEach(function (n) { if (!keep[n.getAttribute('data-id')]) n.remove(); });
      copy.querySelectorAll('.cv-port, .cv-handle, .cv-guides, .cv-edge-hit, .cv-temp, .cv-marquee').forEach(function (n) { n.remove(); });
      copy.querySelectorAll('.cv-selected, .cv-dim, .cv-found').forEach(function (n) { n.classList.remove('cv-selected', 'cv-dim', 'cv-found'); });
      copy.querySelectorAll('video, iframe').forEach(function (v) { // un film nu se tipărește: rămâne un card cu numele lui
        var card = v.closest('.cv-node'), name = card && card.querySelector('.cv-title span');
        v.replaceWith(tile('▶', name ? name.textContent : 'Video', ''));
      });
      return { node: copy, box: { x: x1 - 32, y: y1 - 32, width: x2 - x1 + 64, height: y2 - y1 + 64 } };
    }

    return {
      snapshot: snapshot,
      hasSelection: function () { return chosenNodes().length > 0; },
      load: function (next, keepView) { editing = null; doc = next; past = []; future = []; selected = {}; last = M.serialize(doc); render(); if (!keepView) fit(); },
      fit: fit,
      find: openFind,
      isEditing: function () { return !!editing; },
      destroy: function () {
        editing = null;
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
        document.removeEventListener('copy', onCopy);
        document.removeEventListener('cut', onCopy);
        document.removeEventListener('paste', onPaste);
        document.removeEventListener('fullscreenchange', onFullscreen);
        sizes.disconnect(); clearTimeout(glideTimer); clearTimeout(labelTimer);
        if (show) endShow();
        closePicker();
        if (drag && drag.ghost) drag.ghost.remove();
        global.removeEventListener('pointermove', onMove);
        global.removeEventListener('pointerup', onUp);
        root.remove();
      }
    };
  }

  global.CanvasView = { mount: mount };
})(window);
