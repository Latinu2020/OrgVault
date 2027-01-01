'use strict';
/* Teste pentru sincronizarea automată, cu depozite Git reale. Rulează: node test/gitsync.test.js */
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { autoSync } = require('../electron/gitsync.js');

Object.assign(process.env, { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ov-sync-'));
const git = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: 'pipe' }).toString();
const write = (d, f, c) => fs.writeFileSync(path.join(d, f), c);
const read = (d, f) => fs.readFileSync(path.join(d, f), 'utf8').replace(/\r\n/g, '\n');
let passed = 0;
async function check(name, fn) { await fn(); passed++; console.log('ok -', name); }

(async () => {
  const remote = path.join(tmp, 'remote.git'), a = path.join(tmp, 'a'), b = path.join(tmp, 'b'), plain = path.join(tmp, 'plain');
  git(tmp, 'init', '--bare', '-b', 'main', remote);
  fs.mkdirSync(plain);
  fs.mkdirSync(a); git(a, 'init', '-b', 'main'); git(a, 'config', 'core.autocrlf', 'false');

  await check('fără depozit sau fără remote nu face nimic', async () => {
    assert.strictEqual((await autoSync(plain)).state, 'norepo');
    assert.strictEqual((await autoSync(a)).state, 'noremote');
  });
  git(a, 'remote', 'add', 'origin', remote);

  await check('prima sincronizare trimite notițele', async () => {
    write(a, 'n.org', '* unu\n');
    const r = await autoSync(a);
    assert.strictEqual(r.state, 'ok'); assert(r.pushed);
    git(tmp, 'clone', remote, b); git(b, 'config', 'core.autocrlf', 'false');
    assert.strictEqual(read(b, 'n.org'), '* unu\n');
  });

  await check('aduce modificările de pe alt dispozitiv și le trimite pe ale sale', async () => {
    write(b, 'b.org', '* de pe b\n');
    assert.strictEqual((await autoSync(b)).state, 'ok');
    write(a, 'a.org', '* de pe a\n');
    const r = await autoSync(a);
    assert.strictEqual(r.state, 'ok'); assert(r.pulled && r.pushed);
    assert.strictEqual(read(a, 'b.org'), '* de pe b\n');
    const again = await autoSync(a);
    assert(!again.pulled && !again.pushed, 'nimic de făcut');
  });

  await check('la conflict se oprește și nu suprascrie nimic', async () => {
    await autoSync(b);
    write(b, 'n.org', '* varianta b\n'); await autoSync(b);
    write(a, 'n.org', '* varianta a\n');
    const r = await autoSync(a);
    assert.strictEqual(r.state, 'conflict'); assert.deepStrictEqual(r.files, ['n.org']);
    const text = read(a, 'n.org');
    assert(text.includes('varianta a') && text.includes('varianta b'), 'ambele variante rămân');
    assert.strictEqual((await autoSync(a)).state, 'conflict');
    assert.strictEqual(read(b, 'n.org'), '* varianta b\n');
    git(a, 'merge', '--abort');
  });

  await check('un conflict într-o notă cu diacritice are numele ei adevărat', async () => {
    git(a, 'fetch'); git(a, 'reset', '--hard', 'origin/main');
    write(b, 'Ședință.org', '* b\n'); await autoSync(b);
    write(a, 'Ședință.org', '* a\n');
    assert.deepStrictEqual((await autoSync(a)).files, ['Ședință.org']);
    git(a, 'merge', '--abort');
  });

  await check('fără conexiune păstrează modificările local', async () => {
    git(b, 'remote', 'set-url', 'origin', path.join(tmp, 'lipsa.git'));
    write(b, 'off.org', '* offline\n');
    assert.strictEqual((await autoSync(b)).state, 'offline');
    assert.strictEqual(git(b, 'status', '--porcelain'), '');
  });

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\nToate cele ' + passed + ' teste de sincronizare au trecut.');
})().catch((e) => { console.error(e); process.exit(1); });
