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
console.log('\nToate cele ' + passed + ' teste canvas au trecut.');
