'use strict';
const assert = require('assert');
const C = require('../canvas.js');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok - ' + name); }
const node = (id, extra) => Object.assign({ id, type: 'text', text: id, x: 0, y: 0, width: 100, height: 50 }, extra);

test('fișier gol sau {} = tablă goală', () => {
  for (const t of ['', '  \n', '{}']) {
    const d = C.parse(t);
    assert.deepStrictEqual([d.nodes, d.edges], [[], []]);
  }
});
test('JSON invalid sau care nu e tablă aruncă eroare', () => {
  for (const t of ['{', '[1]', '"x"', '{"nodes":5}', '{"nodes":[null]}']) assert.throws(() => C.parse(t), Error, t);
});
test('câmpurile necunoscute se păstrează', () => {
  const out = JSON.parse(C.serialize(C.parse(JSON.stringify({ nodes: [node('a', { zzz: 1 })], extra: true }))));
  assert.strictEqual(out.nodes[0].zzz, 1);
  assert.strictEqual(out.extra, true);
});
test('coordonatele se scriu întregi', () => {
  assert.strictEqual(JSON.parse(C.serialize({ nodes: [node('a', { x: 1.6 })], edges: [] })).nodes[0].x, 2);
});
test('adaugă carduri și săgeți; ștergerea cardului ia și săgețile', () => {
  const d = C.parse('');
  const a = C.addNode(d, { type: 'text', text: 'a', x: 0, y: 0 });
  const b = C.addNode(d, { type: 'text', text: 'b', x: 400, y: 0 });
  assert(/^[0-9a-f]{16}$/.test(a.id) && a.id !== b.id);
  assert.deepStrictEqual([a.width, a.height], [260, 140]);
  assert.strictEqual(C.addEdge(d, a.id, 'right', a.id, 'left'), null);
  assert(C.addEdge(d, a.id, 'right', b.id, 'left'));
  C.remove(d, [a.id]);
  assert.deepStrictEqual([d.nodes.length, d.edges.length], [1, 0]);
});
test('geometrie: ancore, latura apropiată, curbă, încadrare', () => {
  const n = node('a');
  assert.deepStrictEqual(C.anchor(n, 'right'), { x: 100, y: 25 });
  assert.strictEqual(C.nearestSide(n, 50, -5), 'top');
  assert.strictEqual(C.nearestSide(n, 2, 25), 'left');
  const byId = { a: n, b: node('b', { x: 300 }) };
  assert(/^M 100 25 C /.test(C.edgePath({ fromNode: 'a', toNode: 'b' }, byId)));
  assert.deepStrictEqual(C.bounds([byId.a, byId.b]), { x: 0, y: 0, width: 400, height: 50 });
  assert.strictEqual(C.bounds([]), null);
});
test('săgeata către un card lipsă nu se desenează, dar rămâne în fișier', () => {
  const d = C.parse(JSON.stringify({ nodes: [node('a')], edges: [{ id: 'e', fromNode: 'a', toNode: 'nu' }] }));
  assert.strictEqual(C.edgePath(d.edges[0], { a: d.nodes[0] }), null);
  assert.strictEqual(JSON.parse(C.serialize(d)).edges.length, 1);
});
test('membrii grupului sunt cardurile aflate integral în el', () => {
  const d = { nodes: [{ id: 'g', type: 'group', x: 0, y: 0, width: 500, height: 500 }, node('in', { x: 10, y: 10 }), node('out', { x: 450, y: 10 })], edges: [] };
  assert.deepStrictEqual(C.groupMembers(d, 'g').map((n) => n.id), ['in']);
});
test('redenumirea actualizează fișierele și fundalurile', () => {
  const d = { nodes: [{ id: 'f', type: 'file', file: 'img/a.png' }, { id: 'g', type: 'group', background: 'img/a.png' }], edges: [] };
  assert.strictEqual(C.renameRefs(d, 'img/a.png', 'img/b.png'), true);
  assert.deepStrictEqual([d.nodes[0].file, d.nodes[1].background], ['img/b.png', 'img/b.png']);
  assert.strictEqual(C.renameRefs(d, 'img/a.png', 'img/b.png'), false);
});
test('fișierul cu BOM se citește', () => {
  assert.strictEqual(C.parse('\ufeff{"nodes":[]}').nodes.length, 0);
});
const N = (id, x, y, width, height, extra) => Object.assign({ id, type: 'text', x, y, width, height }, extra);
test('alinierea mută cardurile la aceeași margine sau pe același centru', () => {
  const make = () => [N('a', 0, 0, 100, 50), N('b', 30, 100, 200, 50), N('c', 60, 300, 50, 70)];
  const xs = (how) => { const n = make(); C.align(n, how); return n.map((k) => k.x); };
  assert.deepStrictEqual(xs('left'), [0, 0, 0]);
  assert.deepStrictEqual(xs('right'), [130, 30, 180]);
  assert.deepStrictEqual(xs('center'), [65, 15, 90]);
  const n = make(); C.align(n, 'top');
  assert.deepStrictEqual(n.map((k) => k.y), [0, 0, 0]);
});
test('așezarea în rând, coloană și grilă nu suprapune carduri', () => {
  for (const how of ['row', 'column', 'grid']) {
    const n = [N('a', 0, 0, 100, 50), N('b', 10, 10, 200, 90), N('c', 20, 20, 50, 70), N('d', 5, 40, 80, 80)];
    C.align(n, how);
    n.forEach((p, i) => n.slice(i + 1).forEach((q) => assert(p.x + p.width <= q.x || q.x + q.width <= p.x || p.y + p.height <= q.y || q.y + q.height <= p.y, how)));
    assert.deepStrictEqual([Math.min(...n.map((k) => k.x)), Math.min(...n.map((k) => k.y))], [0, 0], how);
  }
});
test('ghidajele prind marginea apropiată și lasă restul în pace', () => {
  const others = [N('o', 100, 0, 100, 50)];
  const s = C.snap({ x: 104, y: 200, width: 100, height: 50 }, others, 6);
  assert.deepStrictEqual([s.dx, s.dy], [-4, 0]);
  assert(s.guides.some((g) => g.x === 100));
  const far = C.snap({ x: 120, y: 200, width: 40, height: 50 }, others, 6);
  assert.deepStrictEqual([far.dx, far.dy, far.guides], [0, 0, []]);
});
test('redimensionarea din orice margine ține marginea opusă pe loc', () => {
  const r = { x: 10, y: 20, width: 200, height: 100 };
  assert.deepStrictEqual(C.resize(r, 'se', 40, 20), { x: 10, y: 20, width: 240, height: 120 });
  assert.deepStrictEqual(C.resize(r, 'nw', 40, 20), { x: 50, y: 40, width: 160, height: 80 });
  assert.deepStrictEqual(C.resize(r, 'w', 900, 5), { x: 130, y: 20, width: 80, height: 100 });
  assert.deepStrictEqual(C.resize(r, 'se', 100, 0, true), { x: 10, y: 20, width: 300, height: 150 });
});
test('copierea ia și săgețile dintre carduri și dă identificatori noi', () => {
  const doc = { nodes: [N('g', -20, -20, 300, 100, { type: 'group' }), N('a', 0, 0, 100, 50, { color: '2' }), N('b', 150, 0, 100, 50), N('z', 900, 0, 10, 10)],
    edges: [{ id: 'e', fromNode: 'a', toNode: 'b', label: 'x' }, { id: 'f', fromNode: 'a', toNode: 'z' }] };
  const clip = C.copy(doc, ['g']); // grupul își ia și cardurile
  assert.deepStrictEqual([clip.nodes.length, clip.edges.length], [3, 1]);
  const ids = C.paste(doc, clip, 30, 40);
  assert.deepStrictEqual([ids.length, doc.nodes.length, doc.edges.length], [3, 7, 3]);
  assert.strictEqual(new Set(doc.nodes.map((n) => n.id)).size, 7);
  const e = doc.edges[2], a2 = doc.nodes.find((n) => n.id === e.fromNode);
  assert.deepStrictEqual([a2.x, a2.y, a2.color, e.label, doc.nodes.find((n) => n.id === 'a').x], [30, 40, '2', 'x', 0]);
  assert(doc.nodes.indexOf(doc.nodes.find((n) => n.type === 'group' && n.id !== 'g')) < doc.nodes.findIndex((n) => n.id === 'a'), 'grupul rămâne sub carduri');
});
test('pagina de export: cât tabla, sau A4/A3 cu tabla încadrată', () => {
  assert.deepStrictEqual(C.paper({ width: 960, height: 480 }, 'board'), { width: 960, height: 480, scale: 1, left: 0, top: 0 });
  const huge = C.paper({ width: 40000, height: 400 }, 'board'); // un PDF nu poate depăși 200 inch
  assert(huge.width <= 19200 && Math.abs(huge.scale - 0.48) < 0.01);
  const wide = C.paper({ width: 3000, height: 1000 }, 'A4'), tall = C.paper({ width: 500, height: 3000 }, 'A3');
  assert(wide.width > wide.height && tall.height > tall.width, 'orientarea urmează tabla');
  assert(tall.height > wide.width, 'A3 e mai mare');
  for (const [p, w, h] of [[wide, 3000, 1000], [tall, 500, 3000]]) {
    assert(p.left >= 30 && p.top >= 30, 'rămâne margine');
    assert(Math.abs(p.left * 2 + w * p.scale - p.width) < 0.01 && Math.abs(p.top * 2 + h * p.scale - p.height) < 0.01, 'centrat');
  }
  assert.strictEqual(C.paper({ width: 100, height: 50 }, 'A4').scale, 1, 'o tablă mică nu se umflă');
});
test('imaginea PNG e dublă, dar nu depășește limitele browserului', () => {
  assert.strictEqual(C.pngScale(800, 600), 2);
  for (const [w, h] of [[30000, 500], [9000, 9000]]) {
    const k = C.pngScale(w, h);
    assert(w * k <= 16000 && h * k <= 16000 && w * h * k * k <= 100e6 * 1.001);
  }
});
test('ordinea de citire: rând cu rând, de la stânga', () => {
  const list = [N('d', 0, 500, 100, 100), N('b', 300, 20, 100, 100), N('a', 0, 40, 100, 100), N('c', 600, 0, 100, 100)];
  assert.deepStrictEqual(C.reading(list).map((n) => n.id), ['a', 'b', 'c', 'd']);
  assert.strictEqual(list[0].id, 'd', 'lista primită nu se schimbă');
});
test('pașii prezentării: grupurile mari, altfel cardurile', () => {
  const g = (id, x, y, w, h) => N(id, x, y, w, h, { type: 'group' });
  const doc = { nodes: [g('doi', 900, 0, 400, 400), g('unu', 0, 0, 400, 400), g('inauntru', 20, 20, 100, 100), N('x', 30, 200, 50, 50), N('y', 0, 900, 50, 50)], edges: [] };
  assert.deepStrictEqual(C.slides(doc).map((n) => n.id), ['unu', 'doi']);
  assert.deepStrictEqual(C.slides({ nodes: doc.nodes.slice(3), edges: [] }).map((n) => n.id), ['x', 'y']);
});
test('filtrul: cardul găsit își arată grupul, iar grupul găsit își arată cardurile', () => {
  const doc = { nodes: [N('g', 0, 0, 400, 400, { type: 'group', label: 'Buget' }), N('a', 10, 10, 50, 50, { color: '1' }), N('b', 100, 10, 50, 50), N('z', 900, 0, 50, 50)], edges: [] };
  const ids = (o) => Object.keys(o).sort().join();
  assert.strictEqual(ids(C.reveal(doc, ['a'])), 'a,g');
  assert.strictEqual(ids(C.reveal(doc, ['g'])), 'a,b,g');
  assert.strictEqual(ids(C.reveal(doc, [])), '');
});
test('șabloanele sunt table valide, în ambele limbi', () => {
  for (const kind of C.TEMPLATES) for (const lang of ['ro', 'en']) {
    const t = C.template(kind, lang), back = C.parse(C.serialize(t)), ids = back.nodes.map((n) => n.id);
    assert(back.nodes.length >= 5 && new Set(ids).size === ids.length, kind);
    assert(back.edges.every((e) => ids.includes(e.fromNode) && ids.includes(e.toNode)), kind);
    assert(back.nodes.every((n) => !/\[ \]\s*$/m.test(n.text || '')), kind + ': nicio sarcină goală');
    if (lang === 'en') assert(!/[ăâîșț]/i.test(C.serialize(t)), kind + ': fără română în engleză');
  }
  assert.strictEqual(C.TEMPLATES.length, 3);
});
console.log('\nToate cele ' + passed + ' teste canvas au trecut.');
