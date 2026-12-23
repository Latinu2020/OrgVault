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
    var drag = null;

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
    }
    function cardOf(id) {
      return Array.prototype.filter.call(cards.children, function (c) { return c.getAttribute('data-id') === id; })[0];
    }
    function commit() { opts.onChange(doc); }

    /* ---- mouse ---- */
    function nodeAt(target) {
      var card = target.closest && target.closest('.cv-node');
      return card ? byId()[card.getAttribute('data-id')] : null;
    }
    function onDown(ev) {
      if (ev.button > 1 || ev.target.closest('.cv-toolbar')) return;
      var node = nodeAt(ev.target);
      if (node && ev.button === 0) {
        if (ev.target.classList.contains('cv-resize')) drag = { kind: 'resize', node: node, w: node.width, h: node.height };
        else if (ev.target.closest('a,input,button,textarea')) return;
        else {
          var moving = [node].concat(node.type === 'group' ? M.groupMembers(doc, node.id) : []);
          drag = { kind: 'move', items: moving.map(function (n) { return { node: n, x: n.x, y: n.y }; }) };
        }
      } else drag = { kind: 'pan', x: view.x, y: view.y };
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
      var wx = dx / view.k, wy = dy / view.k;
      if (drag.kind === 'resize') {
        drag.node.width = Math.max(80, Math.round(drag.w + wx));
        drag.node.height = Math.max(40, Math.round(drag.h + wy));
        place(cardOf(drag.node.id), drag.node);
      } else drag.items.forEach(function (it) {
        it.node.x = Math.round(it.x + wx); it.node.y = Math.round(it.y + wy);
        place(cardOf(it.node.id), it.node);
      });
      drawEdges();
    }
    function onUp() {
      global.removeEventListener('pointermove', onMove);
      global.removeEventListener('pointerup', onUp);
      var done = drag; drag = null;
      if (done && done.moved && done.kind !== 'pan') commit();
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

    return {
      load: function (next, keepView) { doc = next; render(); if (!keepView) fit(); },
      fit: fit,
      isEditing: function () { return false; },
      destroy: function () {
        global.removeEventListener('pointermove', onMove);
        global.removeEventListener('pointerup', onUp);
        root.remove();
      }
    };
  }

  global.CanvasView = { mount: mount };
})(window);
