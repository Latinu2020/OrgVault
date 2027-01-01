'use strict';
/* Import de folder (Obsidian) și export calendar .ics. */
const assert = require('node:assert');
const Importer = require('../importer.js');
const Ics = require('../ics.js');
const Md = require('../md.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok -', name); }

check('import: păstrează folderele, sare peste .obsidian și nu suprascrie', () => {
  const paths = ['Vault/A.md', 'Vault/Proiecte/B.md', 'Vault/Proiecte/img/plan.png', 'Vault/.obsidian/app.json', 'Vault/.trash/x.md', 'Vault/cod.exe'];
  const plan = Importer.plan(paths, []);
  assert.deepStrictEqual(plan.map((p) => [p.kind, p.dest]), [['note', 'Vault/A.org'], ['note', 'Vault/Proiecte/B.org'], ['asset', 'Vault/Proiecte/img/plan.png']]);
  assert.strictEqual(Importer.plan(['Vault/A.md'], ['Vault/veche.org'])[0].dest, 'Vault-2/A.org');
  assert.strictEqual(Importer.plan(['V/a [1].md'], [])[0].dest, 'V/a (1).org');
});

check('import: linkurile spre imagini și atașamente primesc calea din vault', () => {
  const plan = Importer.plan(['V/n/Nota.md', 'V/n/img/a b.png', 'V/fisiere/plan.pdf', 'V/poza.png'], []);
  const org = Md.toOrg('![[a b.png]]\n![x](img/a%20b.png)\n![[plan.pdf]]\n[planul](../fisiere/plan.pdf)\n![](poza.png)\n[[Alta]]\n![web](https://x.ro/a.png)', 'Nota.md');
  const out = Importer.relink(org, plan[0].src, plan);
  assert.strictEqual((out.match(/\[\[V\/n\/img\/a b\.png\]/g) || []).length, 2);
  assert(out.includes('[[V/fisiere/plan.pdf][plan.pdf]]') && !out.includes('![[V/fisiere'));
  assert(out.includes('[[V/fisiere/plan.pdf][planul]]'));
  assert(out.includes('[[V/poza.png]'));
  assert(out.includes('[[Alta][Alta]]') && out.includes('https://x.ro/a.png'));
});

check('ics: zi întreagă, cu oră, repetare și text protejat', () => {
  const ics = Ics.build([
    { uid: 'a', title: 'Ofertă, faza; 1', date: '2026-12-31', time: '', deadline: true, note: 'Plan' },
    { uid: 'b', title: 'Ședință ' + 'foarte lungă '.repeat(10), date: '2027-01-05', time: '10:00', repeat: { n: 2, unit: 'w' }, note: 'Plan' }
  ], new Date(Date.UTC(2026, 11, 22, 8, 0, 0)));
  assert(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
  assert(ics.includes('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101'));
  assert(ics.includes('SUMMARY:Termen: Ofertă\\, faza\\; 1'));
  assert(Ics.build([{ uid: '1', title: 'Tax', date: '2027-01-05', time: '', deadline: true, note: 'n' }], null, 'en').includes('SUMMARY:Deadline: Tax'));
  assert(ics.includes('DTSTART:20270105T100000\r\nDTEND:20270105T103000'));
  assert(ics.includes('RRULE:FREQ=WEEKLY;INTERVAL=2') && ics.includes('BEGIN:VALARM'));
  assert(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
});

check('tabele din Excel și CSV', () => {
  const Tables = require('../tables.js');
  const csv = 'Articol;Preț;Note\n"Ușă; stejar";1200;"pe\ndouă rânduri"\nGeam;300;a|b\n';
  assert.strictEqual(Tables.detectSep(csv), ';');
  assert.deepStrictEqual(Tables.toOrg(Tables.parse(csv, ';')), ['| Articol | Preț | Note |', '|-|', '| Ușă; stejar | 1200 | pe două rânduri |', '| Geam | 300 | a\\vert{}b |']);
  assert.strictEqual(Tables.fromClipboard('a\tb\n1\t2\n', '').length, 2);
  assert.strictEqual(Tables.fromClipboard('a\tb\n', '<table></table>').length, 1);
  assert.strictEqual(Tables.fromClipboard('\tif (x)\n\treturn\n', ''), null);
  assert.strictEqual(Tables.fromClipboard('text simplu', '<p>x</p>'), null);
});

console.log('\nToate cele ' + passed + ' teste de import și calendar au trecut.');
