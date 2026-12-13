'use strict';
/* Teste pentru parserul Org Mode / org-modern. Rulează: node test/org.test.js */
const assert = require('node:assert');
const Org = require('../org.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok -', name); }

check('headline: fără stele în randare, cu TODO, prioritate și etichete', () => {
  const html = Org.render('* TODO [#A] Scrie documentația :docs:carte:\nText.\n');
  assert.match(html, /class="org-headline level-1/);
  assert.match(html, /org-todo-todo"[^>]*>TODO</);
  assert.match(html, /priority-a">#A</);
  assert.match(html, />Scrie documentația</);
  assert.match(html, /class="org-tag">docs</);
  assert.doesNotMatch(html, /^\* TODO/m);
  assert.doesNotMatch(html, /<h1[^>]*>\* /);
});

check('subtitluri: nivelurile cresc', () => {
  const html = Org.render('** NEXT Pasul doi\n*** DONE Pasul trei\n');
  assert.match(html, /level-2/);
  assert.match(html, /level-3/);
  assert.match(html, /org-todo-next"[^>]*>NEXT/);
  assert.match(html, /org-headline level-3 done/);
});

check('emphasis Org: *bold*, /italic/, ~code~, =verbatim=', () => {
  const html = Org.render('Un *bold* și /italic/ și ~code~ și =verbatim=.\n');
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<em>italic<\/em>/);
  assert.match(html, /org-verbatim">code</);
  assert.match(html, /org-verbatim">verbatim</);
});

check('task-uri bifabile cu numărul liniei sursă', () => {
  const html = Org.render('* Lista\n- [ ] de făcut\n- [X] gata\n');
  assert.match(html, /class="org-checkbox" data-line="1"/);
  assert.match(html, /class="org-checkbox" data-line="2" checked/);
  assert.match(html, /org-task done/);
});

check('linkuri interne și externe', () => {
  const html = Org.render('Vezi [[Proiecte.org][Proiecte]] și [[Agenda.org]] și https://example.org\n');
  assert.match(html, /data-target="Proiecte\.org"/);
  assert.match(html, /data-target="Agenda\.org"/);
  assert.match(html, /href="https:\/\/example\.org" target="_blank"/);
});

check('bloc SRC cu antet de limbaj și escape HTML', () => {
  const html = Org.render('#+BEGIN_SRC python\nprint("<salut>")\n#+END_SRC\n');
  assert.match(html, /org-src-header">python</);
  assert.match(html, /&lt;salut&gt;/);
  assert.doesNotMatch(html, /<salut>/);
});

check('tabel cu antet separat prin linie ---', () => {
  const html = Org.render('| Nume | Stare |\n|------+-------|\n| OrgVault | gata |\n');
  assert.match(html, /<thead><tr><th>Nume<\/th><th>Stare<\/th>/);
  assert.match(html, /<td>OrgVault<\/td><td>gata<\/td>/);
});

check('drawer :PROPERTIES:', () => {
  const html = Org.render('* TODO X\n:PROPERTIES:\n:Owner: Eu\n:END:\n');
  assert.match(html, /org-properties/);
  assert.match(html, /<th>Owner<\/th><td class="org-prop-value">Eu<\/td>/);
});

check('planificare SCHEDULED / DEADLINE', () => {
  const html = Org.render('* TODO X\nSCHEDULED: <2026-12-14> DEADLINE: <2026-12-15>\n');
  assert.match(html, /org-planning-label">SCHEDULED/);
  assert.match(html, /org-timestamp">2026-12-14/);
});

check('agenda: parsează TODO-urile cu termene, sare DONE pline', () => {
  const items = Org.parseAgendaItems([
    '* TODO [#A] Termină prototipul',
    'SCHEDULED: <2026-12-14> DEADLINE: <2026-12-15>',
    '',
    '* DONE Fără termen',
    '',
    '* NEXT Cu termen',
    'DEADLINE: <2026-12-20>',
  ].join('\n'));
  assert.strictEqual(items.length, 2);
  assert.strictEqual(items[0].title, 'Termină prototipul');
  assert.strictEqual(items[0].deadline, '2026-12-15');
  assert.strictEqual(items[0].scheduled, '2026-12-14');
  assert.strictEqual(items[0].priority, 'A');
  assert.strictEqual(items[1].keyword, 'NEXT');
});

check('outline: parseHeadings cu linii și etichete', () => {
  const hs = Org.parseHeadings('* Unu\n\n** TODO Doi :a:b:\n');
  assert.strictEqual(hs.length, 2);
  assert.strictEqual(hs[1].level, 2);
  assert.strictEqual(hs[1].line, 2);
  assert.deepStrictEqual(hs[1].tags, ['a', 'b']);
});

check('titlu document #+TITLE:', () => {
  const html = Org.render('#+TITLE: Salut lume\n\nText.\n');
  assert.match(html, /<h1 class="org-title"[^>]*>Salut lume<\/h1>/);
});

check('tabel: aliniere din separator (center/right)', () => {
  const html = Org.render('| A | B |\n|:-:|--:|\n| x | y |\n');
  assert.match(html, /<th style="text-align:center">A<\/th>/);
  assert.match(html, /<th style="text-align:right">B<\/th>/);
});

check('embed ![[fișier]] folosește resolver-ul', () => {
  const html = Org.render('Înainte\n![[Agenda.org]]\nDupă\n', {
    embed: (t) => t === 'Agenda.org' ? '* TODO Conținut înglobat\n' : null,
  });
  assert.match(html, /org-embed/);
  assert.match(html, /Conținut înglobat/);
});

check('badge TODO expune data-line pentru ciclare la click; blocurile au linii sursă', () => {
  const html = Org.render('* TODO X\n\nUn paragraf.\n');
  assert.match(html, /org-todo-todo" data-line="0" data-keyword="TODO"/);
  assert.match(html, /<p data-start-line="2" data-end-line="3">Un paragraf\.<\/p>/);
});

check('link spre titlu cu spații: [[fișier::*Titlu doua]]', () => {
  const html = Org.render('Vezi [[Proiecte.org::*Titlu doua]]\n');
  assert.match(html, /data-target="Proiecte\.org::\*Titlu doua"/);
  assert.match(html, />Titlu doua<\/a>/);
});

console.log('\nToate cele ' + passed + ' teste au trecut.');
