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

  var api = { parse: parse, serialize: serialize, addNode: addNode, addEdge: addEdge, remove: remove, anchor: anchor,
    nearestSide: nearestSide, edgePath: edgePath, edgeMiddle: edgeMiddle, bounds: bounds, groupMembers: groupMembers, renameRefs: renameRefs };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CanvasModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
