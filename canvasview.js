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
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : null; }
  function paint(node, color) {
    if (/^[1-6]$/.test(color)) node.setAttribute('data-color', color);
    else if (/^#[0-9a-f]{3,8}$/i.test(color || '')) node.style.setProperty('--cv-color', color), node.setAttribute('data-color', 'hex');
  }

  function mount(host, opts) {
    var doc = { nodes: [], edges: [] };
    var view = { x: 40, y: 40, k: 1 };
    var drag = null, editing = null, spaceDown = false;
    var selected = {};
    var past = [], future = [], last = M.serialize(doc); // istoric pentru Ctrl+Z

    function L(ro, en) { return opts.lang === 'ro' ? ro : en; }

    var root = el('div', 'cv'); root.tabIndex = 0;
    var world = el('div', 'cv-world');
    var lines = svg('svg', 'cv-edges');
    var cards = el('div', 'cv-cards');
    var bar = el('div', 'cv-toolbar');
    world.appendChild(lines); world.appendChild(cards);
    root.appendChild(world); root.appendChild(bar);
    host.appendChild(root);

    function button(cls, label, fn) {
      var b = el('button', 'btn small ' + cls, label); b.type = 'button';
      b.addEventListener('click', fn);
      bar.appendChild(b);
      return b;
    }
    button('cv-add', L('Text', 'Text'), function () { newText(center()); });
    button('cv-add', L('Notă', 'Note'), function () {
      opts.pickNote().then(function (path) { if (path) addFile(path, center()); });
    });
    button('cv-add', L('Link', 'Link'), function () {
      opts.prompt(L('Link', 'Link'), L('Adresa web (https://…)', 'Web address (https://…)'), '').then(function (url) {
        url = String(url || '').trim();
        if (url) add({ type: 'link', url: url, height: 100 }, center());
      });
    });
    button('cv-add', L('Grup', 'Group'), addGroup);
    ['', '1', '2', '3', '4', '5', '6'].forEach(function (c) {
      var b = button('cv-color', c ? '' : '∅', function () { setColor(c); });
      b.setAttribute('data-color', c);
      b.title = c ? L('Culoarea ', 'Colour ') + c : L('Fără culoare', 'No colour');
      b.setAttribute('aria-label', b.title);
    });
    button('cv-fit', L('Încadrează', 'Fit'), function () { fit(); });

    function byId() {
      var map = {};
      doc.nodes.forEach(function (n) { map[n.id] = n; });
      return map;
    }
    function applyView() {
      world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')';
      root.setAttribute('data-scale', String(view.k));
      root.style.backgroundPosition = view.x + 'px ' + view.y + 'px';
      root.style.backgroundSize = 24 * view.k + 'px ' + 24 * view.k + 'px';
    }
    function fit() {
      var b = M.bounds(doc.nodes), w = root.clientWidth, h = root.clientHeight;
      if (!b) view = { x: w / 2, y: h / 2, k: 1 };
      else {
        var k = Math.max(0.1, Math.min(1, (w - 80) / b.width, (h - 120) / b.height));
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

    /* ---- desenare ---- */
    function fillHtml(box, html) {
      box.innerHTML = html;
      box.querySelectorAll('img[data-asset]').forEach(function (img) {
        var r = opts.resolveFile(img.getAttribute('data-asset'));
        Promise.resolve(r && r.url).then(function (url) { if (url) img.src = url; });
      });
      box.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.disabled = true; });
    }
    function fileBody(node, card, body) {
      var path = String(node.file || ''), info = opts.resolveFile(path);
      card.appendChild(el('div', 'cv-title', path.split('/').pop()));
      function missing() { card.classList.add('cv-missing'); body.textContent = L('Fișier lipsă: ', 'Missing file: ') + path; }
      if (info.kind === 'missing') missing();
      else if (info.kind === 'note') { body.classList.add('org-preview'); fillHtml(body, info.html || ''); }
      else if (info.kind === 'image') Promise.resolve(info.url).then(function (url) {
        if (!url) { missing(); return; }
        var img = el('img'); img.src = url; img.alt = path; img.draggable = false;
        body.appendChild(img);
      });
      else body.textContent = path;
    }
    function drawNode(node) {
      var card = el('div', 'cv-node cv-' + String(node.type).replace(/[^a-z]/gi, ''));
      card.setAttribute('data-id', node.id);
      paint(card, node.color);
      var body = el('div', 'cv-body');
      if (node.type === 'group') card.appendChild(el('div', 'cv-group-label', node.label || ''));
      else if (node.type === 'file') fileBody(node, card, body);
      else if (node.type === 'link') {
        var url = safeUrl(node.url);
        card.appendChild(el('div', 'cv-title', L('Link', 'Link')));
        var a = el(url ? 'a' : 'span', 'cv-url', node.url || '');
        if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
        body.appendChild(a);
      } else { body.classList.add('org-preview'); fillHtml(body, opts.renderText(String(node.text || ''))); }
      if (node.type !== 'group') card.appendChild(body);
      SIDES.forEach(function (side) {
        var port = el('span', 'cv-port cv-port-' + side); port.setAttribute('data-side', side);
        card.appendChild(port);
      });
      card.appendChild(el('span', 'cv-resize'));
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
        var g = svg('g', 'cv-link'); g.setAttribute('data-id', edge.id);
        paint(g, edge.color);
        var hit = svg('path', 'cv-edge-hit'); hit.setAttribute('d', d);
        var path = svg('path', 'cv-edge'); path.setAttribute('d', d);
        if (edge.fromEnd === 'arrow') path.setAttribute('marker-start', 'url(#cv-arrow)');
        if (edge.toEnd !== 'none') path.setAttribute('marker-end', 'url(#cv-arrow)');
        g.appendChild(path); g.appendChild(hit);
        if (edge.label) {
          var mid = M.edgeMiddle(edge, map), text = svg('text', 'cv-edge-label');
          text.setAttribute('x', mid.x); text.setAttribute('y', mid.y - 6); text.textContent = edge.label;
          g.appendChild(text);
        }
        lines.appendChild(g);
      });
    }
    function render() {
      cards.innerHTML = '';
      doc.nodes.forEach(function (node) {
        var card = drawNode(node);
        place(card, node);
        cards.appendChild(card);
      });
      drawEdges();
      markSelected();
    }
    function cardOf(id) {
      return Array.prototype.filter.call(cards.children, function (c) { return c.getAttribute('data-id') === id; })[0];
    }
    function commit() {
      var now = M.serialize(doc);
      if (now === last) return;
      past.push(last);
      if (past.length > 100) past.shift();
      future = []; last = now;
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
        layer.querySelectorAll('.cv-node, .cv-link').forEach(function (n) { n.classList.toggle('cv-selected', !!selected[n.getAttribute('data-id')]); });
      });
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
      });
      if (hit) { render(); commit(); }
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
      var w = props.width || 260, h = props.height || 140;
      var x = Math.round(at.x - w / 2), y = Math.round(at.y - h / 2);
      while (doc.nodes.some(function (n) { return n.x === x && n.y === y; })) { x += 30; y += 30; }
      var node = M.addNode(doc, Object.assign({}, props, { x: x, y: y, width: w, height: h }));
      selected = {}; selected[node.id] = true;
      render(); commit();
      return node;
    }
    function addFile(path, at) { add({ type: 'file', file: path, width: 320, height: 240 }, at); }
    function newText(at) { edit(add({ type: 'text', text: '' }, at)); }
    function addGroup() {
      var inside = doc.nodes.filter(function (n) { return selected[n.id]; }), b = M.bounds(inside), c = center();
      var node = M.addNode(doc, Object.assign({ type: 'group', label: L('Grup', 'Group') },
        b ? { x: b.x - 20, y: b.y - 40, width: b.width + 40, height: b.height + 60 } : { x: Math.round(c.x - 200), y: Math.round(c.y - 150), width: 400, height: 300 }));
      doc.nodes.unshift(doc.nodes.pop()); // grupurile stau sub carduri
      selected = {}; selected[node.id] = true;
      render(); commit();
    }
    function edit(node) {
      finishEdit();
      var card = cardOf(node.id), body = card && card.querySelector('.cv-body');
      if (!body) return;
      var ta = el('textarea', 'cv-editor');
      ta.value = node.text || ''; ta.spellcheck = false;
      card.replaceChild(ta, body);
      editing = { node: node };
      ta.addEventListener('input', function () { node.text = ta.value; opts.onChange(doc); });
      ta.addEventListener('blur', finishEdit);
      ta.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finishEdit(); root.focus(); } });
      ta.focus();
    }
    function finishEdit() {
      if (!editing) return;
      editing = null;
      commit();
      render();
    }
    function label(item, title) {
      opts.prompt(title, L('Etichetă', 'Label'), item.label || '').then(function (text) {
        if (text == null) return;
        if (String(text).trim()) item.label = String(text).trim(); else delete item.label;
        render(); commit();
      });
    }
    function edgeAt(target) {
      var g = target.closest && target.closest('.cv-link');
      return g ? doc.edges.filter(function (e) { return e.id === g.getAttribute('data-id'); })[0] : null;
    }

    /* ---- mouse ---- */
    function nodeAt(target) {
      var card = target.closest && target.closest('.cv-node');
      return card ? byId()[card.getAttribute('data-id')] : null;
    }
    function onDown(ev) {
      if (ev.button > 1 || ev.target.closest('.cv-toolbar, textarea')) return;
      finishEdit();
      root.focus({ preventScroll: true });
      var node = nodeAt(ev.target), edge = edgeAt(ev.target), keep = ev.shiftKey;
      if (ev.button === 1 || spaceDown) drag = { kind: 'pan', x: view.x, y: view.y };
      else if (node && ev.target.classList.contains('cv-port')) {
        drag = { kind: 'connect', node: node, side: ev.target.getAttribute('data-side'), line: svg('path', 'cv-edge cv-temp') };
        lines.appendChild(drag.line);
      } else if (node && ev.target.classList.contains('cv-resize')) drag = { kind: 'resize', node: node, w: node.width, h: node.height };
      else if (node) {
        if (ev.target.closest('a,input,button')) return;
        if (keep && selected[node.id]) { delete selected[node.id]; markSelected(); return; }
        if (!selected[node.id]) select([node.id], keep);
        var moving = {};
        doc.nodes.forEach(function (n) {
          if (!selected[n.id]) return;
          [n].concat(n.type === 'group' ? M.groupMembers(doc, n.id) : []).forEach(function (m) { moving[m.id] = m; });
        });
        drag = { kind: 'move', items: Object.keys(moving).map(function (id) { return { node: moving[id], x: moving[id].x, y: moving[id].y }; }) };
      } else if (edge) { select([edge.id], keep); ev.preventDefault(); return; }
      else {
        if (!keep) select([]);
        drag = { kind: 'marquee', box: el('div', 'cv-marquee'), base: Object.assign({}, selected) };
      }
      drag.sx = ev.clientX; drag.sy = ev.clientY;
      ev.preventDefault();
      global.addEventListener('pointermove', onMove);
      global.addEventListener('pointerup', onUp);
    }
    function onMove(ev) {
      var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      if (!drag.moved) return;
      if (drag.kind === 'pan') { view.x = drag.x + dx; view.y = drag.y + dy; applyView(); return; }
      if (drag.kind === 'connect') {
        var from = M.anchor(drag.node, drag.side), to = toWorld(ev.clientX, ev.clientY);
        drag.line.setAttribute('d', 'M ' + from.x + ' ' + from.y + ' L ' + to.x + ' ' + to.y);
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
          if (n.type === 'group' ? whole : touches) selected[n.id] = true;
        });
        markSelected();
        return;
      }
      var wx = dx / view.k, wy = dy / view.k;
      if (drag.kind === 'resize') {
        drag.node.width = Math.max(80, Math.round(drag.w + wx));
        drag.node.height = Math.max(40, Math.round(drag.h + wy));
        place(cardOf(drag.node.id), drag.node);
      } else drag.items.forEach(function (it) {
        it.node.x = Math.round(it.x + wx); it.node.y = Math.round(it.y + wy);
        place(cardOf(it.node.id), it.node);
      });
      drawEdges(); markSelected();
    }
    function onUp(ev) {
      global.removeEventListener('pointermove', onMove);
      global.removeEventListener('pointerup', onUp);
      var done = drag; drag = null;
      if (!done) return;
      if (done.box) done.box.remove();
      if (done.line) {
        done.line.remove();
        var target = nodeAt(document.elementFromPoint(ev.clientX, ev.clientY) || root), at = toWorld(ev.clientX, ev.clientY);
        if (done.moved && target && M.addEdge(doc, done.node.id, done.side, target.id, M.nearestSide(target, at.x, at.y))) { render(); commit(); }
        return;
      }
      if (done.moved && (done.kind === 'move' || done.kind === 'resize')) commit();
    }
    function onDblClick(ev) {
      if (ev.target.closest('.cv-toolbar, textarea, a, input')) return;
      var node = nodeAt(ev.target), edge = edgeAt(ev.target);
      if (edge) label(edge, L('Eticheta săgeții', 'Arrow label'));
      else if (!node) newText(toWorld(ev.clientX, ev.clientY));
      else if (node.type === 'text') edit(node);
      else if (node.type === 'group') label(node, L('Numele grupului', 'Group name'));
      else if (node.type === 'file') opts.openFile(node.file);
      else if (node.type === 'link' && safeUrl(node.url)) global.open(node.url, '_blank', 'noopener');
    }
    function typing(target) { return !!target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable); }
    function onKeyDown(ev) {
      if (opts.blocked() || typing(ev.target)) return;
      var key = String(ev.key).toLowerCase();
      if ((ev.ctrlKey || ev.metaKey) && (key === 'z' || key === 'y')) {
        ev.preventDefault();
        if (key === 'y' || ev.shiftKey) step(future, past); else step(past, future);
        return;
      }
      if (ev.key === ' ' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); spaceDown = true; }
      else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); removeSelected(); }
      else if (ev.key === 'Escape') select([]);
    }
    function onKeyUp(ev) { if (ev.key === ' ') spaceDown = false; }
    function onDragOver(ev) {
      var types = Array.prototype.slice.call(ev.dataTransfer.types);
      if (types.indexOf('text/orgvault-note') === -1 && types.indexOf('Files') === -1) return;
      ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy';
    }
    function onDrop(ev) {
      ev.preventDefault();
      var at = toWorld(ev.clientX, ev.clientY), note = ev.dataTransfer.getData('text/orgvault-note');
      if (note) { addFile(note, at); return; }
      Array.prototype.slice.call(ev.dataTransfer.files).forEach(function (file) {
        opts.attach(file).then(function (path) { if (path && root.isConnected) addFile(path, at); });
      });
    }
    function scrollable(target, dy) {
      var body = target.closest && target.closest('.cv-body, textarea');
      return !!body && body.scrollHeight > body.clientHeight + 1 && (dy < 0 ? body.scrollTop > 0 : body.scrollTop + body.clientHeight < body.scrollHeight - 1);
    }
    function onWheel(ev) {
      if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * 0.0015)); return; }
      if (scrollable(ev.target, ev.deltaY)) return;
      ev.preventDefault();
      view.x -= ev.shiftKey ? ev.deltaY : ev.deltaX;
      view.y -= ev.shiftKey ? 0 : ev.deltaY;
      applyView();
    }
    function onClick(ev) {
      var a = ev.target.closest && ev.target.closest('a');
      if (!a || !a.closest('.cv-node')) return;
      var target = a.getAttribute('data-target');
      if (target != null) { ev.preventDefault(); opts.openLink(target); }
      else if (!safeUrl(a.getAttribute('href'))) ev.preventDefault();
    }
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('click', onClick);
    root.addEventListener('dblclick', onDblClick);
    root.addEventListener('dragover', onDragOver);
    root.addEventListener('drop', onDrop);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    return {
      load: function (next, keepView) { editing = null; doc = next; past = []; future = []; selected = {}; last = M.serialize(doc); render(); if (!keepView) fit(); },
      fit: fit,
      isEditing: function () { return !!editing; },
      destroy: function () {
        editing = null;
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
        global.removeEventListener('pointermove', onMove);
        global.removeEventListener('pointerup', onUp);
        root.remove();
      }
    };
  }

  global.CanvasView = { mount: mount };
})(window);
