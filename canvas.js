/* OrgVault Canvas — modelul JSON Canvas 1.0 (https://jsoncanvas.org), fără DOM.
   Exportat ca window.CanvasModel în browser și ca modul în Node (pentru teste). */
(function (global) {
  'use strict';

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function parse(text) {
    var raw = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    var doc = raw.trim() ? JSON.parse(raw) : {};
    if (!isObj(doc)) throw new Error('not a canvas');
    ['nodes', 'edges'].forEach(function (k) {
      if (doc[k] == null) doc[k] = [];
      if (!Array.isArray(doc[k]) || !doc[k].every(isObj)) throw new Error('not a canvas: ' + k);
    });
    return doc;
  }

  function serialize(doc) {
    doc.nodes.forEach(function (n) {
      ['x', 'y', 'width', 'height'].forEach(function (k) { if (typeof n[k] === 'number') n[k] = Math.round(n[k]); });
    });
    return JSON.stringify(doc, null, '\t');
  }

  function newId() {
    var s = '';
    while (s.length < 16) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }

  function addNode(doc, props) {
    var n = Object.assign({ id: newId(), x: 0, y: 0, width: 260, height: 140 }, props);
    doc.nodes.push(n);
    return n;
  }

  function addEdge(doc, fromNode, fromSide, toNode, toSide) {
    if (fromNode === toNode) return null;
    var e = { id: newId(), fromNode: fromNode, fromSide: fromSide, toNode: toNode, toSide: toSide };
    doc.edges.push(e);
    return e;
  }

  function remove(doc, ids) {
    var gone = {};
    ids.forEach(function (id) { gone[id] = true; });
    doc.nodes = doc.nodes.filter(function (n) { return !gone[n.id]; });
    doc.edges = doc.edges.filter(function (e) { return !gone[e.id] && !gone[e.fromNode] && !gone[e.toNode]; });
  }

  var NORMAL = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };

  function anchor(n, side) {
    var v = NORMAL[side] || [0, 0];
    return { x: n.x + n.width * (1 + v[0]) / 2, y: n.y + n.height * (1 + v[1]) / 2 };
  }

  function nearestSide(n, x, y) {
    var best = 'top', dist = Infinity;
    Object.keys(NORMAL).forEach(function (side) {
      var p = anchor(n, side), d = Math.hypot(p.x - x, p.y - y);
      if (d < dist) { dist = d; best = side; }
    });
    return best;
  }

  // Fără fromSide/toSide (opționale în format) se aleg laturile dinspre celălalt card.
  function edgeEnds(edge, byId) {
    var a = byId[edge.fromNode], b = byId[edge.toNode];
    if (!a || !b) return null;
    var fs = NORMAL[edge.fromSide] ? edge.fromSide : nearestSide(a, b.x + b.width / 2, b.y + b.height / 2);
    var ts = NORMAL[edge.toSide] ? edge.toSide : nearestSide(b, a.x + a.width / 2, a.y + a.height / 2);
    var p = anchor(a, fs), q = anchor(b, ts);
    var k = Math.max(30, Math.min(150, Math.hypot(q.x - p.x, q.y - p.y) / 2));
    return { p: p, q: q, c1: { x: p.x + NORMAL[fs][0] * k, y: p.y + NORMAL[fs][1] * k }, c2: { x: q.x + NORMAL[ts][0] * k, y: q.y + NORMAL[ts][1] * k } };
  }

  function edgePath(edge, byId) {
    var e = edgeEnds(edge, byId);
    return e && 'M ' + e.p.x + ' ' + e.p.y + ' C ' + [e.c1.x, e.c1.y, e.c2.x, e.c2.y, e.q.x, e.q.y].join(' ');
  }

  // Mijlocul curbei Bézier (t = 0.5), pentru etichetă.
  function edgeMiddle(edge, byId) {
    var e = edgeEnds(edge, byId);
    return e && { x: (e.p.x + 3 * e.c1.x + 3 * e.c2.x + e.q.x) / 8, y: (e.p.y + 3 * e.c1.y + 3 * e.c2.y + e.q.y) / 8 };
  }

  function bounds(nodes) {
    if (!nodes.length) return null;
    var x = Infinity, y = Infinity, r = -Infinity, b = -Infinity;
    nodes.forEach(function (n) {
      x = Math.min(x, n.x); y = Math.min(y, n.y);
      r = Math.max(r, n.x + n.width); b = Math.max(b, n.y + n.height);
    });
    return { x: x, y: y, width: r - x, height: b - y };
  }

  function groupMembers(doc, groupId) {
    var g = doc.nodes.filter(function (n) { return n.id === groupId; })[0];
    if (!g) return [];
    return doc.nodes.filter(function (n) {
      return n !== g && n.x >= g.x && n.y >= g.y && n.x + n.width <= g.x + g.width && n.y + n.height <= g.y + g.height;
    });
  }

  function renameRefs(doc, from, to) {
    var changed = false;
    doc.nodes.forEach(function (n) {
      ['file', 'background'].forEach(function (k) { if (n[k] === from) { n[k] = to; changed = true; } });
    });
    return changed;
  }

  /* ---- aranjare ---- */
  var GAP = 20;
  function align(nodes, how) {
    var b = bounds(nodes);
    if (!b) return;
    if (how === 'row' || how === 'column' || how === 'grid') {
      var vertical = how === 'column';
      var order = nodes.slice().sort(function (p, q) { return vertical ? p.y - q.y || p.x - q.x : how === 'row' ? p.x - q.x || p.y - q.y : p.y - q.y || p.x - q.x; });
      var cols = how === 'row' ? order.length : vertical ? 1 : Math.ceil(Math.sqrt(order.length));
      var x = b.x, y = b.y, tall = 0, wide = [];
      order.forEach(function (n, i) { wide[i % cols] = Math.max(wide[i % cols] || 0, n.width); });
      order.forEach(function (n, i) {
        if (i && i % cols === 0) { x = b.x; y += tall + GAP; tall = 0; }
        n.x = x; n.y = y;
        x += wide[i % cols] + GAP; tall = Math.max(tall, n.height);
      });
      return;
    }
    nodes.forEach(function (n) {
      if (how === 'left') n.x = b.x;
      else if (how === 'right') n.x = b.x + b.width - n.width;
      else if (how === 'center') n.x = Math.round(b.x + (b.width - n.width) / 2);
      else if (how === 'top') n.y = b.y;
      else if (how === 'bottom') n.y = b.y + b.height - n.height;
      else if (how === 'middle') n.y = Math.round(b.y + (b.height - n.height) / 2);
    });
  }

  // Cea mai apropiată aliniere (margini și centru) cu celelalte carduri, pe fiecare axă.
  function snap(box, others, tolerance) {
    var out = { dx: 0, dy: 0, guides: [] };
    [['x', 'width', 'y', 'height', 'dx'], ['y', 'height', 'x', 'width', 'dy']].forEach(function (k) {
      var best = null;
      others.forEach(function (o) {
        [0, 0.5, 1].forEach(function (a) {
          [0, 0.5, 1].forEach(function (c) {
            if ((a === 0.5) !== (c === 0.5)) return; // centrul se aliniază doar cu centru
            var at = o[k[0]] + o[k[1]] * c, d = at - (box[k[0]] + box[k[1]] * a);
            if (Math.abs(d) <= tolerance && (!best || Math.abs(d) < Math.abs(best.d))) best = { d: d, at: at, o: o };
          });
        });
      });
      if (!best) return;
      out[k[4]] = best.d;
      var guide = { from: Math.min(box[k[2]], best.o[k[2]]), to: Math.max(box[k[2]] + box[k[3]], best.o[k[2]] + best.o[k[3]]) };
      guide[k[0]] = best.at;
      out.guides.push(guide);
    });
    return out;
  }

  var MIN_W = 80, MIN_H = 40;
  // handle: litere din n, s, e, w; keep = păstrează proporția (imagini).
  function resize(r, handle, dx, dy, keep) {
    var west = handle.indexOf('w') > -1, north = handle.indexOf('n') > -1;
    var w = Math.max(MIN_W, r.width + (west ? -dx : handle.indexOf('e') > -1 ? dx : 0));
    var h = Math.max(MIN_H, r.height + (north ? -dy : handle.indexOf('s') > -1 ? dy : 0));
    if (keep && handle.length === 2) {
      var f = Math.max(w / r.width, h / r.height);
      w = r.width * f; h = r.height * f;
    }
    w = Math.round(w); h = Math.round(h);
    return { x: west ? r.x + r.width - w : r.x, y: north ? r.y + r.height - h : r.y, width: w, height: h };
  }

  // Un grup copiat își ia și cardurile din el; săgețile se copiază doar dacă au ambele capete.
  function copy(doc, ids) {
    var take = {};
    doc.nodes.forEach(function (n) {
      if (ids.indexOf(n.id) === -1) return;
      [n].concat(n.type === 'group' ? groupMembers(doc, n.id) : []).forEach(function (m) { take[m.id] = true; });
    });
    return JSON.parse(JSON.stringify({
      nodes: doc.nodes.filter(function (n) { return take[n.id]; }),
      edges: doc.edges.filter(function (e) { return take[e.fromNode] && take[e.toNode]; })
    }));
  }
  function paste(doc, clip, dx, dy) {
    var ids = {}, fresh = JSON.parse(JSON.stringify(clip));
    fresh.nodes.forEach(function (n) { var id = newId(); ids[n.id] = id; n.id = id; n.x += dx; n.y += dy; });
    fresh.edges.forEach(function (e) { e.id = newId(); e.fromNode = ids[e.fromNode]; e.toNode = ids[e.toNode]; });
    function group(n) { return n.type === 'group'; }
    var under = doc.nodes.filter(group).length ? doc.nodes.map(group).lastIndexOf(true) + 1 : 0;
    doc.nodes.splice.apply(doc.nodes, [under, 0].concat(fresh.nodes.filter(group)));
    Array.prototype.push.apply(doc.nodes, fresh.nodes.filter(function (n) { return !group(n); }));
    Array.prototype.push.apply(doc.edges, fresh.edges);
    return fresh.nodes.map(function (n) { return n.id; });
  }

  /* ---- citire, filtrare, prezentare ---- */
  // Rând cu rând, de la stânga la dreapta; carduri puțin decalate pe verticală sunt pe același rând.
  function reading(nodes) {
    var left = nodes.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; }), out = [];
    while (left.length) {
      var limit = left[0].y + left[0].height / 2;
      var row = left.filter(function (n) { return n.y <= limit; });
      left = left.filter(function (n) { return n.y > limit; });
      out = out.concat(row.sort(function (a, b) { return a.x - b.x || a.y - b.y; }));
    }
    return out;
  }
  function slides(doc) {
    var inside = {}, groups = doc.nodes.filter(function (n) { return n.type === 'group'; });
    groups.forEach(function (g) { groupMembers(doc, g.id).forEach(function (m) { inside[m.id] = true; }); });
    groups = groups.filter(function (g) { return !inside[g.id]; });
    return reading(groups.length ? groups : doc.nodes);
  }
  // Ce rămâne vizibil: cardurile date, grupurile în care stau și cardurile din grupurile date.
  function reveal(doc, ids) {
    var out = {};
    ids.forEach(function (id) { out[id] = true; });
    doc.nodes.forEach(function (g) {
      if (g.type !== 'group') return;
      var members = groupMembers(doc, g.id);
      if (ids.indexOf(g.id) > -1) members.forEach(function (m) { out[m.id] = true; });
      else if (members.some(function (m) { return ids.indexOf(m.id) > -1; })) out[g.id] = true;
    });
    return out;
  }

  /* ---- șabloane ---- */
  var TEMPLATES = ['project', 'ideas', 'columns'];
  function template(kind, lang) {
    var t = { nodes: [], edges: [] };
    function L(ro, en) { return lang === 'ro' ? ro : en; }
    function group(id, x, y, w, h, label, color) { t.nodes.push({ id: id, type: 'group', label: label, x: x, y: y, width: w, height: h, color: color }); }
    function card(id, x, y, w, h, text, color) { var n = { id: id, type: 'text', text: text, x: x, y: y, width: w, height: h }; if (color) n.color = color; t.nodes.push(n); }
    function wire(from, a, to, b, color) { var e = { id: from + to, fromNode: from, fromSide: a, toNode: to, toSide: b }; if (color) e.color = color; t.edges.push(e); }
    if (kind === 'project') {
      group('g1', 0, 0, 340, 440, L('Scop', 'Goal'), '6');
      group('g2', 420, 0, 940, 200, L('Etape', 'Stages'), '5');
      group('g3', 420, 280, 450, 160, L('Oameni', 'People'), '4');
      group('g4', 910, 280, 450, 160, L('Riscuri', 'Risks'), '1');
      card('a', 20, 20, 300, 170, L('# Numele proiectului\nCe vrem să obținem și pentru cine?', '# Project name\nWhat do we want to achieve, and for whom?'));
      card('b', 20, 210, 300, 210, L('**E gata când**\n- [ ] primul rezultat\n- [ ] al doilea rezultat\n\n**Termen:** ', '**It is done when**\n- [ ] first result\n- [ ] second result\n\n**Deadline:** '));
      card('s1', 440, 20, 270, 160, L('**1. Pregătire**\n- [ ] ce avem nevoie\n- [ ] cine face ce', '**1. Prepare**\n- [ ] what we need\n- [ ] who does what'));
      card('s2', 755, 20, 270, 160, L('**2. Lucru**\n- [ ] prima variantă\n- [ ] păreri', '**2. Work**\n- [ ] first version\n- [ ] feedback'));
      card('s3', 1070, 20, 270, 160, L('**3. Predare**\n- [ ] verificare\n- [ ] livrare', '**3. Hand over**\n- [ ] check\n- [ ] deliver'));
      card('p', 440, 300, 410, 120, L('- Responsabil: \n- Echipă: ', '- Owner: \n- Team: '));
      card('r', 930, 300, 410, 120, L('- Ce poate merge prost?\n- Ce facem atunci?', '- What could go wrong?\n- What do we do then?'));
      wire('s1', 'right', 's2', 'left', '5'); wire('s2', 'right', 's3', 'left', '5');
    } else if (kind === 'ideas') {
      card('m', 400, 220, 280, 120, L('# Întrebarea\nCe problemă rezolvăm?', '# The question\nWhat problem are we solving?'), '6');
      [['left', 0, 0, '1'], ['left', 0, 220, '2'], ['left', 0, 440, '3'], ['right', 820, 0, '4'], ['right', 820, 220, '5'], ['right', 820, 440, '6']].forEach(function (p, i) {
        card('i' + i, p[1], p[2], 260, 120, L('**Ideea ', '**Idea ') + (i + 1) + '**\n', p[3]);
        wire('m', p[0], 'i' + i, p[0] === 'left' ? 'right' : 'left', p[3]);
      });
    } else {
      [[L('De făcut', 'To do'), '1'], [L('În lucru', 'In progress'), '3'], [L('Gata', 'Done'), '4']].forEach(function (c, i) {
        group('g' + i, i * 360, 0, 320, 520, c[0], c[1]);
        for (var k = 0; k < 3 - i; k++) card('c' + i + k, i * 360 + 20, 20 + k * 120, 280, 100, L('Sarcină ', 'Task ') + (i * 3 - (i > 1 ? 1 : 0) + k + 1));
      });
    }
    return t;
  }

  /* ---- export ---- */
  var SHEETS = { A4: [297, 210], A3: [420, 297] }, MM = 96 / 25.4, MAX_PDF = 19200; // 200 inch
  // Pagina pe care încape tabla: dimensiuni în px, scara și poziția tablei.
  function paper(box, kind) {
    var sheet = SHEETS[kind];
    if (!sheet) {
      var k = Math.min(1, MAX_PDF / box.width, MAX_PDF / box.height);
      return { width: Math.ceil(box.width * k), height: Math.ceil(box.height * k), scale: k, left: 0, top: 0 };
    }
    var wide = box.width >= box.height, w = sheet[wide ? 0 : 1] * MM, h = sheet[wide ? 1 : 0] * MM, margin = 10 * MM;
    var s = Math.min(1, (w - 2 * margin) / box.width, (h - 2 * margin) / box.height);
    return { width: w, height: h, scale: s, left: (w - box.width * s) / 2, top: (h - box.height * s) / 2 };
  }
  function pngScale(w, h) { return Math.min(2, 16000 / w, 16000 / h, Math.sqrt(100e6 / (w * h))); }

  var api = { reading: reading, slides: slides, reveal: reveal, TEMPLATES: TEMPLATES, template: template, paper: paper, pngScale: pngScale, align: align, snap: snap, resize: resize, copy: copy, paste: paste,
    parse: parse, serialize: serialize, addNode: addNode, addEdge: addEdge, remove: remove, anchor: anchor,
    nearestSide: nearestSide, edgePath: edgePath, edgeMiddle: edgeMiddle, bounds: bounds, groupMembers: groupMembers, renameRefs: renameRefs };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CanvasModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
