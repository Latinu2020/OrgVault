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

check('cod SRC colorat sintactic, fără injecție HTML', () => {
  const html = Org.render('#+BEGIN_SRC python\n# nota\nif x == "<b>": return 42\n#+END_SRC\n');
  assert.match(html, /tok-com/); assert.match(html, /tok-kw">if</); assert.match(html, /tok-num">42</);
  assert.doesNotMatch(html, /<b>/);
});
check('liste: continuare, descriere și [-] parțial', () => {
  const html = Org.render('- termen :: definiție\n- [-] parțial\n  continuare\n* Titlu\n');
  assert.match(html, /org-dt">termen</); assert.match(html, /org-task partial/); assert.match(html, /parțial continuare/);
  assert.match(html, /<h1[^>]*id="line-3"/);
});
check('note de subsol, indici, entități și matematică', () => {
  const html = Org.render('Text[fn:1] H_{2}O \\alpha $x^2$.\n\n[fn:1] Nota.\n');
  assert.match(html, /org-fnref/); assert.match(html, /<sub>2<\/sub>/); assert.match(html, /α/);
  assert.match(html, /org-math">x<sup>2/); assert.match(html, /id="fn-1"/);
  assert.doesNotMatch(Org.render('costă $5 și $10'), /org-math/);
});
check('blocuri: callout, center, comment ascuns, export ascuns', () => {
  const html = Org.render('#+BEGIN_WARNING\nAtenție\n#+END_WARNING\n#+BEGIN_COMMENT\nsecret\n#+END_COMMENT\n#+BEGIN_EXPORT html\n<script>x</script>\n#+END_EXPORT\n');
  assert.match(html, /callout-warning/); assert.doesNotMatch(html, /secret|<script>/);
});
check('tabel: caption și coloane numerice la dreapta; cookie de progres', () => {
  let html = Org.render('#+CAPTION: Preturi\n| a | b |\n|---+---|\n| x | 10 |\n| y | 2,5 |\n');
  assert.match(html, /org-caption[^>]*>Preturi/); assert.match(html, /<td style="text-align:right">10</);
  html = Org.render('* Proiect [/]\n- [X] a\n- [ ] b\n');
  assert.match(html, /org-progress/); assert.match(html, />1\/2</);
});

check('căi Windows nu sunt transformate în entități; în matematică da', () => {
  assert.match(Org.renderInline('C:\\temp\\to\\file \\Users\\pi'), /C:\\temp\\to\\file \\Users\\pi/);
  assert.match(Org.renderInline('\\alpha și $a \\in B$'), /α/);
  assert.match(Org.renderInline('$a \\in B$'), /∈/);
});
check('#+CAPTION orfan nu ajunge pe un tabel de mai târziu', () => {
  assert.doesNotMatch(Org.render('#+CAPTION: orfan\nText\n\n| a | 1 |\n'), /org-caption/);
  assert.match(Org.render('#+CAPTION: ok\n#+ATTR_HTML: x\n| a | 1 |\n'), /org-caption/);
});
check('referința [fn:1] la început de linie de paragraf rămâne text; definiția după rând gol e notă', () => {
  const html = Org.render('Linie\n[fn:1] continuă\n\n[fn:1] Definiție.\n');
  assert.match(html, /continuă/); assert.match(html, /id="fn-1"/);
});

check('repetări: shiftTimestamp și expandRepeats', () => {
  assert.strictEqual(Org.shiftTimestamp('2026-01-31 Sat +1m', '2026-01-31'), '2026-02-28 Sat +1m');
  assert.strictEqual(Org.shiftTimestamp('2026-12-14 Mon +1w', '2026-12-14'), '2026-12-21 Mon +1w');
  assert.strictEqual(Org.shiftTimestamp('2026-12-01 Tue ++1w', '2026-12-14'), '2026-12-15 Tue ++1w');
  assert.strictEqual(Org.shiftTimestamp('2026-12-01 Tue .+3d', '2026-12-14'), '2026-12-17 Thu .+3d');
  assert.strictEqual(Org.shiftTimestamp('2026-12-01 Tue', '2026-12-14'), '2026-12-01 Tue');
  assert.deepStrictEqual(Org.expandRepeats('2026-12-01 Tue +1w', '2026-12-10', '2026-12-31'), ['2026-12-15', '2026-12-22', '2026-12-29']);
  assert.deepStrictEqual(Org.expandRepeats('2026-12-20', '2026-12-01', '2026-12-31'), ['2026-12-20']);
});
check('agenda: CLOSED cu paranteze pătrate', () => {
  const it = Org.parseAgendaItems('* DONE x\nCLOSED: [2026-12-14 Mon 10:00] SCHEDULED: <2026-12-10 Thu +1w>\n')[0];
  assert.strictEqual(it.closed, '2026-12-14 Mon 10:00'); assert.strictEqual(it.scheduled, '2026-12-10 Thu +1w');
});

check('tabel: #+ATTR_TABLE adaugă clase doar din lista permisă', () => {
  const html = Org.render('#+ATTR_TABLE: striped compact evil"x\n| a | 1 |\n');
  assert.match(html, /org-table-wrap tbl-striped tbl-compact"/); assert.doesNotMatch(html, /evil/);
});
check('imagine singură → figură cu legendă și lățime', () => {
  const html = Org.render('#+CAPTION: Schema\n#+ATTR_ORG: :width 300\n[[assets/a.png]]\n');
  assert.match(html, /<figure class="org-figure"/); assert.match(html, /width:300px/); assert.match(html, /<figcaption>Schema/);
  assert.doesNotMatch(Org.render('Text [[assets/a.png]] în rând'), /<figure/);
});
check('Dataview: TABLE/TASK/LIST, FROM, WHERE, SORT', () => {
  const DV = require('../dataview.js');
  const files = {
    'Proiecte/A.org': '#+TITLE: Alfa\n#+FILETAGS: :work:\n* TODO Raport :work:\nDEADLINE: <2026-12-20 Sun>\n* DONE Vechi\n',
    'Proiecte/B.org': '#+TITLE: Beta\n* TODO Plată\nDEADLINE: <2026-12-10 Thu>\n- [ ] subtask\n',
    'Altele.org': '#+TITLE: Gamma\n* NEXT Ceva\n'
  };
  let h = DV.run('TABLE HEADLINES todo, deadline\nFROM "Proiecte"\nWHERE todo = "TODO"\nSORT deadline ASC', files, '2026-12-14');
  assert.ok(h.indexOf('Plată') < h.indexOf('Raport')); assert.doesNotMatch(h, /Vechi|Ceva/); assert.match(h, /2 rezultate/);
  h = DV.run('TASK\nWHERE deadline <= today+7 AND deadline', files, '2026-12-14');
  assert.match(h, /Plată/); assert.match(h, /Raport/) === undefined; 
  assert.doesNotMatch(h, /subtask/);
  h = DV.run('LIST\nFROM #work', files, '2026-12-14');
  assert.match(h, /Alfa/); assert.doesNotMatch(h, /Beta|Gamma/);
  assert.match(DV.run('TABLE\nFOO bar', files), /dv-error/);
  assert.match(Org.render('#+BEGIN_DATAVIEW\nLIST\n#+END_DATAVIEW\n', { dataview: () => '<b>ok</b>' }), /org-dataview"[^>]*><b>ok/);
});

const at = (h, mi, d = 22) => new Date(2026, 11, d, h, mi).getTime();

check('mementouri: doar sarcini cu oră, nefăcute, în fereastra cerută', () => {
  const src = '* TODO Sună\nSCHEDULED: <2026-12-22 Tue 14:30>\n* DONE Gata\nSCHEDULED: <2026-12-22 Tue 14:30>\n' +
    '* TODO Fără oră\nDEADLINE: <2026-12-22 Tue>\n* Raport\nDEADLINE: <2026-12-22 Tue 9:05-10:00>\n';
  const r = Org.dueReminders(src, at(8, 0), at(15, 0));
  assert.deepStrictEqual(r.map((x) => [x.title, x.kind, x.at]), [['Sună', 'SCHEDULED', at(14, 30)], ['Raport', 'DEADLINE', at(9, 5)]]);
  assert.strictEqual(Org.dueReminders(src, at(14, 30), at(15, 0)).length, 0);
  assert.strictEqual(Org.dueReminders(src, at(8, 0), at(9, 0)).length, 0);
});

check('mementouri: repetările sună la fiecare apariție', () => {
  const src = '* TODO Pastile\nSCHEDULED: <2026-12-01 Tue 08:00 +1d>\n';
  assert.deepStrictEqual(Org.dueReminders(src, at(7, 0), at(9, 0)).map((x) => x.at), [at(8, 0)]);
});

check('mementouri: setScheduled adaugă sau înlocuiește sub titlul curent', () => {
  const when = new Date(2026, 11, 22, 14, 30);
  assert.strictEqual(Org.setScheduled('* TODO A\ntext\n', 1, when), '* TODO A\nSCHEDULED: <2026-12-22 Tue 14:30>\ntext\n');
  assert.strictEqual(Org.setScheduled('* A\nDEADLINE: <2026-12-30 Wed> SCHEDULED: <2026-12-01 Tue 08:00 +1d>\n', 0, when),
    '* A\nDEADLINE: <2026-12-30 Wed> SCHEDULED: <2026-12-22 Tue 14:30 +1d>\n');
  assert.strictEqual(Org.setScheduled('', 0, when, 'Memento'), '* TODO Memento\nSCHEDULED: <2026-12-22 Tue 14:30>\n');
});

check('arhivare: scoate subarborele și îl mută la nivelul 1', () => {
  const src = '#+TITLE: T\n* Proiect\n** DONE Pas\nSCHEDULED: <2026-12-22 Tue>\n*** detaliu\n** TODO Altul\n';
  const cut = Org.extractSubtree(src, 4 - 1);
  assert.strictEqual(cut.title, 'Pas');
  assert.strictEqual(cut.rest, '#+TITLE: T\n* Proiect\n** TODO Altul\n');
  assert.strictEqual(cut.block, '* DONE Pas\nSCHEDULED: <2026-12-22 Tue>\n** detaliu\n');
  assert.strictEqual(Org.extractSubtree('fără titluri\n', 0), null);
});

check('arhivare: notează de unde vine și adaugă la final', () => {
  const block = Org.markArchived('* DONE Pas\nCLOSED: [2026-12-22]\ntext\n', 'P.org', '2026-12-22');
  assert.strictEqual(block, '* DONE Pas\nCLOSED: [2026-12-22]\n:PROPERTIES:\n:ARCHIVED_FROM: P.org\n:ARCHIVED_AT: 2026-12-22\n:END:\ntext\n');
  assert.match(Org.markArchived('* A\n:PROPERTIES:\n:X: 1\n:END:\n', 'P.org', '2026-12-22'), /:PROPERTIES:\n:ARCHIVED_FROM: P\.org\n:ARCHIVED_AT: 2026-12-22\n:X: 1\n:END:/);
  assert.strictEqual(Org.appendBlock('* a\n\n\n', '* b\n'), '* a\n* b\n');
  assert.strictEqual(Org.appendBlock('', '* b\n'), '* b\n');
});

check('arhivare: doar sarcinile terminate fără subsarcini deschise', () => {
  const src = '* DONE A\n** DONE A1\n* DONE B\n** TODO B1\n* TODO C\n** CANCELLED C1\n';
  assert.deepStrictEqual(Org.finishedSubtrees(src), [0, 5]);
});

check('planificare: pune, mută și scoate data, păstrând ora și repetarea', () => {
  const plain = '* TODO a\ntext\n';
  assert.strictEqual(Org.planTask(plain, 0, '2026-12-23'), '* TODO a\nSCHEDULED: <2026-12-23 Wed>\ntext\n');
  const timed = '* TODO a\nDEADLINE: <2026-12-30 Wed> SCHEDULED: <2026-12-22 Tue 10:30 +1w>\n';
  assert.strictEqual(Org.planTask(timed, 0, '2026-12-24'), '* TODO a\nDEADLINE: <2026-12-30 Wed> SCHEDULED: <2026-12-24 Thu 10:30 +1w>\n');
  assert.strictEqual(Org.planTask(timed, 0, null), '* TODO a\nDEADLINE: <2026-12-30 Wed>\n');
  assert.strictEqual(Org.planTask('* TODO a\nSCHEDULED: <2026-12-22 Tue>\n', 0, null), '* TODO a\n');
  assert.strictEqual(Org.planTask(plain, 0, null), plain);
});

check('linkuri: desface file:, ::*, #, |, id: și *titlu', () => {
  const p = Org.parseLink;
  assert.deepStrictEqual(p('file:./a/N.org::*Cap'), { file: 'a/N.org', heading: '*Cap', id: '' });
  assert.deepStrictEqual(p('N#Cap'), { file: 'N', heading: 'Cap', id: '' });
  assert.deepStrictEqual(p('N|alias'), { file: 'N', heading: '', id: '' });
  assert.deepStrictEqual(p('*Local'), { file: '', heading: '*Local', id: '' });
  assert.deepStrictEqual(p('id:abc-1'), { file: '', heading: '', id: 'abc-1' });
  assert.deepStrictEqual(p('../N'), { file: 'N', heading: '', id: '' });
  assert(Org.render('[[N|Numele]]').includes('>Numele</a>'));
});

check('dataview: grupare, casete bifabile și etichete în engleză', () => {
  const Dataview = require('../dataview.js');
  const files = { 'A.org': '* TODO a1\n* DONE a2\n- [ ] caseta\n', 'b/B.org': '* TODO b1\n' };
  const out = Dataview.run('TASK\nGROUP BY file', files, '2026-12-22', 'en');
  assert(out.includes('class="dv-group"') && out.indexOf('>A<') < out.indexOf('>B<'));
  assert(out.includes('data-file="b/B.org" data-line="0" data-kind="headline"'));
  assert(out.includes('data-kind="checkbox"') && !out.includes('disabled'));
  assert(out.includes('4 results'));
  assert(Dataview.run('TABLE file', files, '2026-12-22', 'en').includes('<th>Note</th><th>File</th>'));
  assert(Dataview.run('TABLE file', files, '2026-12-22').includes('<th>Notă</th><th>Fișier</th>'));
});

check('imagini: file:, lățime ca în Obsidian; video din link și din fișier', () => {
  assert(Org.render('[[file:assets/a.png]]').includes('data-asset="assets/a.png"'));
  assert(Org.render('[[a.png][300]]').includes('style="width:300px"'));
  for (const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m5s', '[[https://youtu.be/dQw4w9WgXcQ?t=65][Demo]]', 'https://youtube.com/shorts/dQw4w9WgXcQ?t=65']) {
    const html = Org.render(u);
    assert(html.includes('youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&amp;start=65'), u);
    assert(html.includes('i.ytimg.com/vi/dQw4w9WgXcQ/'), u);
  }
  assert(Org.render('[[https://vimeo.com/12345]]').includes('player.vimeo.com/video/12345'));
  assert(Org.render('[[file:assets/c.mp4]]').includes('<video controls preload="metadata" data-asset="assets/c.mp4"'));
  assert(!Org.render('vezi https://youtu.be/dQw4w9WgXcQ azi').includes('org-video'));
  assert(!Org.render('[[javascript:alert(1)//.mp4]]').includes('<video controls preload="metadata" data-asset="https'));
});

check('semnele de calcul cu spații rămân text, nu devin cod sau bold', () => {
  for (const t of ['preț = 20 = 30', '2 * 3 * 4', 'a + b + c', 'x ~ 5 ~ y']) assert.strictEqual(Org.render(t).replace(/<\/?p[^>]*>/g, '').trim(), t);
  assert(Org.render('a = b și =cod=').includes('<code class="org-verbatim">cod</code>'));
});
check('opțiunea breaks păstrează rândurile scrise unul sub altul', () => {
  assert(Org.render('unu\ndoi\n\ntrei', { breaks: true }).includes('>unu<br>doi</p>'));
  assert(Org.render('- unu\n  doi', { breaks: true }).includes('unu<br>doi'));
  assert(Org.render('unu\ndoi').includes('>unu doi</p>'));
});

check('o repetare zilnică sau săptămânală începută acum mulți ani apare în continuare', () => {
  assert.deepStrictEqual(Org.expandRepeats('<2020-01-01 Wed +1d>', '2027-01-01', '2027-01-03'), ['2027-01-01', '2027-01-02', '2027-01-03']);
  assert.deepStrictEqual(Org.expandRepeats('<2000-01-03 Mon +2w>', '2027-01-01', '2027-01-31'), ['2027-01-11', '2027-01-25']);
  assert.deepStrictEqual(Org.expandRepeats('<2027-01-02 Sat +3d>', '2027-01-01', '2027-01-08'), ['2027-01-02', '2027-01-05', '2027-01-08']);
  assert.deepStrictEqual(Org.expandRepeats('<2027-01-02 Sat +0d>', '2027-01-01', '2027-01-08'), ['2027-01-02']);
  assert.strictEqual(Org.shiftTimestamp('<2020-01-01 Wed ++1d>', '2027-01-01'), '<2027-01-02 Sat ++1d>');
});
check('o repetare lunară din 31 revine pe 31 după februarie', () => {
  assert.deepStrictEqual(Org.expandRepeats('<2027-01-31 Sun +1m>', '2027-01-01', '2027-05-31'), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']);
  assert.deepStrictEqual(Org.expandRepeats('<2024-02-29 Thu +1y>', '2027-01-01', '2028-12-31'), ['2027-02-28', '2028-02-29']);
  assert.strictEqual(Org.shiftTimestamp('<2027-01-31 Sun ++1m>', '2027-03-05'), '<2027-03-31 Wed ++1m>');
});
check('o bară | dintr-o celulă nu rupe tabelul', () => {
  const html = Org.render(require('../tables.js').toOrg([['cmd', 'x'], ['a|b', 'c']]).join('\n'));
  assert.deepStrictEqual(html.match(/<td[^>]*>.*?<\/td>/g).map((c) => c.replace(/<[^>]+>/g, '')), ['a|b', 'c']);
  assert.strictEqual((Org.render(require('../md.js').toOrg('| a | b |\n|---|---|\n| x \\| y | z |\n', 'n.md')).match(/<td/g) || []).length, 2);
});
check('dataview: „or” și „and” din ghilimele fac parte din text', () => {
  const DV = require('../dataview.js'), files = { 'a.org': '#+TITLE: Work or Home and Away\n', 'b.org': '#+TITLE: Beta\n', 'c.org': '#+TITLE: Gamma\n' };
  const list = (w) => ['Work', 'Beta', 'Gamma'].filter((n) => DV.run('LIST\nWHERE ' + w, files, '2027-01-01', 'en').includes(n));
  assert.deepStrictEqual(list('title = "Work or Home and Away"'), ['Work']);
  assert.deepStrictEqual(list('title = "Work or Home and Away" OR title = "Beta"'), ['Work', 'Beta']);
});
check('sarcinile unui vault mare nu se recitesc la fiecare calendar', () => {
  const texts = Array.from({ length: 50 }, (_, i) => '* TODO t' + i + '\nSCHEDULED: <2026-01-01>\n');
  const first = texts.map(Org.parseAgendaItems);
  texts.forEach((t, i) => assert.strictEqual(Org.parseAgendaItems(t), first[i]));
});
console.log('\nToate cele ' + passed + ' teste au trecut.');
