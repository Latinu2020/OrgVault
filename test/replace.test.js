'use strict';
/* Teste pentru căutare și înlocuire. Rulează: node test/replace.test.js */
const assert = require('node:assert');
const FR = require('../searchreplace.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok -', name); }

check('înlocuire text simplu, fără majuscule/minuscule', () => {
  const { re } = FR.buildRegExp('nota', {});
  const r = FR.replaceAll('Nota mea și nota ta. Nota!', re, 'fișa', false);
  assert.strictEqual(r.text, 'fișa mea și fișa ta. fișa!');
  assert.strictEqual(r.count, 3);
});

check('potrivire exactă (case sensitive)', () => {
  const { re } = FR.buildRegExp('Nota', { caseSensitive: true });
  const r = FR.replaceAll('Nota și nota și Nota.', re, 'X', false);
  assert.strictEqual(r.text, 'X și nota și X.');
  assert.strictEqual(r.count, 2);
});

check('caractere speciale tratate literal', () => {
  const { re } = FR.buildRegExp('a.b*(c)', {});
  const r = FR.replaceAll('a.b*(c) și axb*(c)', re, 'ok', false);
  assert.strictEqual(r.text, 'ok și axb*(c)');
  assert.strictEqual(r.count, 1);
});

check('cuvinte întregi', () => {
  const { re } = FR.buildRegExp('nota', { wholeWord: true });
  const r = FR.replaceAll('nota, notar și nota.', re, 'N', false);
  assert.strictEqual(r.text, 'N, notar și N.');
  assert.strictEqual(r.count, 2);
});

check('expresie regulată cu grupuri și $1', () => {
  const { re, error } = FR.buildRegExp('(\\w+)@(\\w+)\\.ro', { regex: true });
  assert.strictEqual(error, '');
  const r = FR.replaceAll('eu@exemplu.ro și tu@site.ro', re, '$2:$1', true);
  assert.strictEqual(r.text, 'exemplu:eu și site:tu');
  assert.strictEqual(r.count, 2);
});

check('înlocuire literală nu interpretează $1', () => {
  const { re } = FR.buildRegExp('x', {});
  const r = FR.replaceAll('x', re, '$1-$&-$$', false);
  assert.strictEqual(r.text, '$1-$&-$$');
  assert.strictEqual(r.count, 1);
});

check('expresie invalidă întoarce eroare', () => {
  const b = FR.buildRegExp('(', { regex: true });
  assert.strictEqual(b.re, null);
  assert.ok(b.error.length > 0);
});

check('interogare goală nu produce potriviri', () => {
  const b = FR.buildRegExp('', {});
  assert.strictEqual(b.re, null);
  const r = FR.replaceAll('ceva', b.re, 'x', false);
  assert.strictEqual(r.text, 'ceva');
  assert.strictEqual(r.count, 0);
});

check('potrivire cu lățime zero nu blochează bucla', () => {
  const { re } = FR.buildRegExp('(?=a)', { regex: true });
  const r = FR.replaceAll('a și a', re, '*', true);
  assert.strictEqual(r.text, '*a și *a');
  assert.strictEqual(r.count, 2);
});

check('collectMatches: linii, coloane și textul liniei', () => {
  const { re } = FR.buildRegExp('TODO', { caseSensitive: true });
  const text = 'intro\n- TODO unu\nlinie\n* TODO doi TODO';
  const ms = FR.collectMatches(text, re, 10);
  assert.strictEqual(ms.length, 3);
  assert.strictEqual(ms[0].line, 2);
  assert.strictEqual(ms[0].column, 3);
  assert.strictEqual(ms[0].lineText, '- TODO unu');
  assert.strictEqual(ms[2].line, 4);
  assert.strictEqual(ms[2].lineText, '* TODO doi TODO');
  assert.strictEqual(ms[1].colStart, 2);
  assert.strictEqual(ms[1].colEnd, 6);
});

check('collectMatches respectă limita', () => {
  const { re } = FR.buildRegExp('a', {});
  const ms = FR.collectMatches('a a a a a', re, 2);
  assert.deepStrictEqual(ms.map((m) => m.column), [1, 3]);
});

console.log('\nToate cele ' + passed + ' teste de căutare/înlocuire au trecut.');
