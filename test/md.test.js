'use strict';
/* Teste pentru importul Markdown/Obsidian -> Org Mode. Rulează: node test/md.test.js */
const assert = require('node:assert');
const Md = require('../md.js');
const Org = require('../org.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok -', name); }

check('front matter: title, author, date, tags', () => {
  const org = Md.toOrg('---\ntitle: "Nota mea"\nauthor: Eu\ndate: 2026-12-18\ntags: [proiect, idei]\n---\n\nText simplu.\n', 'fisier.md');
  assert.match(org, /^#\+TITLE: Nota mea/);
  assert.match(org, /#\+AUTHOR: Eu/);
  assert.match(org, /#\+DATE: 2026-12-18/);
  assert.match(org, /#\+FILETAGS: :proiect:idei:/);
  assert.doesNotMatch(org, /^---/m);
});

check('titlu din H1 sau din numele fișierului', () => {
  const a = Md.toOrg('# Titlu Mare\n\nCorp.\n', 'nota.md');
  assert.match(a, /^#\+TITLE: Titlu Mare/);
  assert.doesNotMatch(a, /\* Titlu Mare/);
  const b = Md.toOrg('Doar text.\n', 'Nota_mea.md');
  assert.match(b, /^#\+TITLE: Nota mea/);
});

check('titluri ATX și Setext', () => {
  const org = Md.toOrg('# Unu\n## Doi\n### Trei\n\nSetext H1\n=========\n\nSetext H2\n---------\n', 'x.md');
  assert.match(org, /^\*\* Doi$/m);
  assert.match(org, /^\*\*\* Trei$/m);
  assert.match(org, /^\* Setext H1$/m);
  assert.match(org, /^\*\* Setext H2$/m);
});

check('lista, sarcini și liste numerotate', () => {
  const org = Md.toOrg('- unu\n* doi\n+ trei\n- [ ] deschis\n- [x] închis\n1. primul\n2) al doilea\n', 'x.md');
  assert.match(org, /^- unu$/m);
  assert.match(org, /^- doi$/m);
  assert.match(org, /^- trei$/m);
  assert.match(org, /^- \[ \] deschis$/m);
  assert.match(org, /^- \[X\] închis$/m);
  assert.match(org, /^1\. primul$/m);
  assert.match(org, /^2\. al doilea$/m);
});

check('bloc de cod delimitat cu limbaj', () => {
  const org = Md.toOrg('```python\nprint("**nu** bold")\n# comentariu\n```\n', 'x.md');
  assert.match(org, /^#\+BEGIN_SRC python$/m);
  assert.match(org, /^print\("\*\*nu\*\* bold"\)$/m);
  assert.match(org, /^# comentariu$/m);
  assert.match(org, /^#\+END_SRC$/m);
  assert.doesNotMatch(org, /```/);
});

check('tabel pipe -> tabel Org cu separator', () => {
  const org = Md.toOrg('| Nume | Stare |\n| --- | :---: |\n| OrgVault | gata |\n| Notițe | lucru |\n', 'x.md');
  assert.match(org, /^\| Nume\s+\| Stare\s+\|$/m);
  assert.match(org, /^\|-+\+-+\|$/m);
  assert.match(org, /^\| OrgVault \| gata\s+\|$/m);
  const html = Org.render(org);
  assert.match(html, /org-table/);
  assert.match(html, /OrgVault/);
});

check('linkuri Obsidian, embed-uri și linkuri Markdown', () => {
  const org = Md.toOrg('Vezi [[Alta nota|alias]] și [[Alta#Titlu]].\n\n![[poza.png]] și ![[Alta|embed]].\n\n[externa](https://example.com) și [interna](Alta.md).\n', 'x.md');
  assert.match(org, /\[\[Alta nota\]\[alias\]\]/);
  assert.match(org, /\[\[Alta::\*Titlu\]\[Titlu\]\]/);
  assert.match(org, /\[\[poza\.png\]\]/);
  assert.match(org, /!\[\[Alta\|embed\]\]/);
  assert.match(org, /\[\[https:\/\/example\.com\]\[externa\]\]/);
  assert.match(org, /\[\[Alta\]\[interna\]\]/);
});

check('emphasis, cod inline și tăiere', () => {
  const org = Md.toOrg('Un **bold** și *italic* și _italic_ și ~~taiat~~ și `cod **x**`.\n', 'x.md');
  assert.match(org, /Un \*bold\* și \/italic\/ și \/italic\/ și \+taiat\+ și ~cod \*\*x\*\*~/);
});

check('citat, callout Obsidian, linie orizontală și notă de subsol', () => {
  const org = Md.toOrg('> citat pe două linii\n> continuare\n\n> [!TIP] Sfatul zilei\n> Fă backup.\n\n---\n\nText[^1].\n\n[^1]: nota mea.\n', 'x.md');
  assert.match(org, /#\+BEGIN_QUOTE/);
  assert.match(org, /#\+END_QUOTE/);
  assert.match(org, /#\+BEGIN_TIP/);
  assert.match(org, /Fă backup\./);
  assert.match(org, /^-----$/m);
  assert.match(org, /\[fn:1\]/);
});

check('imagine Markdown și randare Org validă', () => {
  const org = Md.toOrg('# Demo\n\n![logo](imagini/logo.png)\n\n- [x] gata\n', 'demo.md');
  assert.match(org, /\[\[imagini\/logo\.png\]\[logo\]\]/);
  const html = Org.render(org);
  assert.match(html, /org-title/);
  assert.match(html, /org-image/);
  assert.match(html, /org-checkbox/);
});

console.log('\nToate cele ' + passed + ' teste Markdown au trecut.');
