'use strict';
/* Teste pentru Google Drive, cu un Drive simulat în memorie. Rulează: node test/gdrive.test.js */
const assert = require('node:assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { signIn, createDrive, topFolders, syncVault, safeName } = require('../electron/gdrive.js');

const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const FOLDER = 'application/vnd.google-apps.folder';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ov-drive-'));
let passed = 0;
async function check(name, fn) { await fn(); passed++; console.log('ok -', name); }

function fakeDrive() {
  const files = new Map(), uploads = new Map(), hidden = new Set(), queue = [];
  let n = 0, revoked = false, offline = false, hook = null;
  const reply = (data, status = 200, headers = {}) => new Response(Buffer.isBuffer(data) ? data : JSON.stringify(data), { status, headers });
  const inTrash = (f) => !!f && (f.trashed || (f.parents || []).some((p) => inTrash(files.get(p))));
  const view = (f) => ({ id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents, trashed: inTrash(f), md5Checksum: f.body ? md5(f.body) : undefined });
  const add = (name, parent, body) => { const f = { id: 'file' + String(++n).padStart(6, '0'), name, parents: [parent || 'root'], mimeType: body == null ? FOLDER : 'application/octet-stream', body: body == null ? null : Buffer.from(body) }; files.set(f.id, f); return f; };
  const api = async (url, opt = {}) => {
    if (offline) throw new TypeError('fetch failed');
    const u = new URL(url), method = opt.method || 'GET';
    if (u.host === 'oauth2.googleapis.com') return revoked ? reply({ error: 'invalid_grant' }, 400) : reply({ access_token: 'acc', refresh_token: 'ref', expires_in: 3600 });
    assert.strictEqual(opt.headers.authorization, 'Bearer acc');
    if (queue.length) return queue.shift();
    if (hook) await hook(method, u);
    if (u.host === 'upload.test') {
      const p = uploads.get(u.pathname), f = p.id ? files.get(p.id) : add(p.name, p.parents[0], '');
      f.body = Buffer.from(opt.body); return reply(view(f));
    }
    const id = u.pathname.split('/files/')[1];
    if (u.pathname.startsWith('/upload/')) {
      const key = '/' + (++n); uploads.set(key, Object.assign({ id }, JSON.parse(opt.body)));
      return reply({}, 200, { location: 'https://upload.test' + key });
    }
    if (!id && method === 'GET') {
      const all = [...files.values()].filter((f) => !inTrash(f) && !hidden.has(f.id) && (!u.searchParams.get('q').includes('mimeType') || f.mimeType === FOLDER));
      const at = Number(u.searchParams.get('pageToken') || 0); // pagini mici, ca să fie parcurse toate
      return reply({ files: all.slice(at, at + 2).map(view), nextPageToken: at + 2 < all.length ? String(at + 2) : undefined });
    }
    if (!id) { const d = JSON.parse(opt.body); return reply(view(add(d.name, d.parents && d.parents[0]))); }
    const f = files.get(id);
    if (!f) return reply({ error: { message: 'nu' } }, 404);
    if (method === 'PATCH') { Object.assign(f, JSON.parse(opt.body)); return reply(view(f)); }
    return u.searchParams.get('alt') === 'media' ? reply(f.body) : reply(view(f));
  };
  const paths = () => { const p = (f) => (files.get(f.parents[0]) ? p(files.get(f.parents[0])) + '/' : '') + f.name; return [...files.values()].filter((f) => f.body && !inTrash(f)).map(p).sort(); };
  return { files, hidden, queue, add, paths, api, byName: (x) => [...files.values()].find((f) => f.name === x && !inTrash(f)),
    set revoked(v) { revoked = v; }, set offline(v) { offline = v; }, set hook(v) { hook = v; } };
}

(async () => {
  let id = 0;
  // două calculatoare legate de același folder
  async function setup() {
    const g = fakeDrive(), folder = g.add('Notes');
    const pc = () => {
      const root = path.join(tmp, 'pc' + (++id)); fs.mkdirSync(root);
      const link = { folderId: folder.id, files: {} }, drive = createDrive({ clientId: 'c', clientSecret: 's', refreshToken: 'r', fetch: g.api, wait: async () => {} });
      return { root, link, drive, sync: (o) => syncVault(Object.assign({ root, link, drive }, o)),
        write: (f, c) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), c); },
        read: (f) => fs.readFileSync(path.join(root, f), 'utf8'), rm: (f) => fs.rmSync(path.join(root, f)), has: (f) => fs.existsSync(path.join(root, f)),
        list: () => fs.readdirSync(root, { recursive: true }).map(String).filter((f) => !f.startsWith('.') && fs.statSync(path.join(root, f)).isFile()).sort() };
    };
    return { g, folder, a: pc(), b: pc() };
  }
  const ok = async (p) => { const r = await p; assert.strictEqual(r.state, 'ok', r.message); return r; };

  await check('autentificarea: PKCE, state verificat, cod schimbat pe token', async () => {
    let sent, url;
    const token = await signIn({ clientId: 'cid', clientSecret: 'sec',
      openUrl: async (u) => {
        url = new URL(u); const back = url.searchParams.get('redirect_uri');
        assert.strictEqual((await fetch(back + '/?state=gresit&code=rau')).status, 404);
        await fetch(back + '/?code=bun&state=' + url.searchParams.get('state'));
      },
      fetch: async (u, o) => { sent = new URLSearchParams(o.body); return new Response(JSON.stringify({ refresh_token: 'R', access_token: 'A' })); } });
    assert.strictEqual(token, 'R');
    assert.strictEqual(sent.get('code'), 'bun');
    assert.strictEqual(url.searchParams.get('code_challenge'), crypto.createHash('sha256').update(sent.get('code_verifier')).digest('base64url'));
    assert.strictEqual(url.searchParams.get('scope'), 'https://www.googleapis.com/auth/drive.file');
    const stop = new AbortController();
    await assert.rejects(signIn({ clientId: 'c', clientSecret: 's', signal: stop.signal, openUrl: async () => stop.abort() }), { code: 'cancelled' });
  });

  await check('trimite, aduce, modifică și șterge între două calculatoare', async () => {
    const { g, a, b } = await setup();
    a.write('Data/unu.org', '* unu'); a.write('Data/sub/doi.org', '* doi'); a.write('poza.png', Buffer.from([1, 2, 255])); a.write('.git/config', 'x');
    assert((await ok(a.sync())).pushed);
    assert.deepStrictEqual(g.paths(), ['Notes/Data/sub/doi.org', 'Notes/Data/unu.org', 'Notes/poza.png']);
    assert((await ok(b.sync())).pulled);
    assert.deepStrictEqual(b.list(), a.list());
    b.write('Data/unu.org', '* unu modificat'); await ok(b.sync()); await ok(a.sync());
    assert.strictEqual(a.read('Data/unu.org'), '* unu modificat');
    a.rm('Data/unu.org'); await ok(a.sync()); await ok(b.sync());
    assert(!b.has('Data/unu.org'));
    assert(fs.readdirSync(path.join(b.root, '.trash')).length, 'recuperabil din coș');
    const quiet = await ok(a.sync());
    assert(!quiet.pulled && !quiet.pushed, 'fără modificări nu face nimic');
    assert.strictEqual([...g.files.values()].filter((f) => f.name === 'Data').length, 1);
  });

  await check('modificat pe ambele: rămân ambele versiuni', async () => {
    const { a, b } = await setup();
    a.write('n.org', 'baza'); await ok(a.sync()); await ok(b.sync());
    a.write('n.org', 'de pe A'); b.write('n.org', 'de pe B!');
    await ok(a.sync());
    assert.deepStrictEqual((await ok(b.sync())).conflicts, ['n.org']);
    await ok(b.sync()); await ok(a.sync());
    for (const pc of [a, b]) {
      assert.strictEqual(pc.list().length, 2);
      assert.deepStrictEqual(pc.list().map(pc.read).sort(), ['de pe A', 'de pe B!']);
      assert.strictEqual(pc.read('n.org'), 'de pe B!');
    }
  });

  await check('prima legare a două foldere pline le unește fără pierderi', async () => {
    const { a, b } = await setup();
    a.write('la-fel.org', 'x'); b.write('la-fel.org', 'x'); a.write('dif.org', '1'); b.write('dif.org', '22'); b.write('doar-b.org', 'b');
    await ok(a.sync()); await ok(b.sync()); await ok(b.sync()); await ok(a.sync());
    assert.strictEqual(a.list().length, 4);
    assert.deepStrictEqual(a.list(), b.list());
  });

  await check('șters într-o parte și modificat în cealaltă: rămâne modificarea', async () => {
    const { a, b } = await setup();
    a.write('n.org', '1'); await ok(a.sync()); await ok(b.sync());
    a.rm('n.org'); b.write('n.org', '22'); await ok(b.sync()); await ok(a.sync());
    assert.strictEqual(a.read('n.org'), '22');
    a.write('n.org', '333'); b.rm('n.org'); await ok(b.sync()); await ok(a.sync()); await ok(b.sync());
    assert.strictEqual(b.read('n.org'), '333');
  });

  await check('ștergerile în masă și folderul dispărut opresc sincronizarea', async () => {
    const { g, folder, a } = await setup();
    for (let i = 0; i < 6; i++) a.write(i + '.org', 'n' + i);
    await ok(a.sync());
    for (let i = 0; i < 6; i++) a.rm(i + '.org');
    const r = await a.sync();
    assert.strictEqual(r.state, 'guard'); assert.strictEqual(r.deletions, 6); assert.strictEqual(g.paths().length, 6);
    await ok(a.sync({ force: true })); assert.strictEqual(g.paths().length, 0);
    a.write('n.org', 'x'); await ok(a.sync());
    folder.trashed = true;
    assert.strictEqual((await a.sync()).state, 'nofolder'); assert(a.has('n.org'));
  });

  await check('o listă Drive rămasă în urmă nu șterge note', async () => {
    const { g, a } = await setup();
    a.write('n.org', '1'); await ok(a.sync());
    g.hidden.add(g.byName('n.org').id); await ok(a.sync());
    assert(a.has('n.org'));
    a.write('n.org', '22'); await ok(a.sync());
    assert.strictEqual(g.byName('n.org').body.toString(), '22');
  });

  await check('nota modificată în timpul sincronizării nu se pierde', async () => {
    const { g, a, b } = await setup();
    a.write('n.org', '1'); await ok(a.sync()); await ok(b.sync());
    b.write('n.org', 'din B'); await ok(b.sync());
    g.hook = (m, u) => { if (u.searchParams.get('alt') === 'media') a.write('n.org', 'scris acum'); };
    await ok(a.sync()); g.hook = null;
    assert.strictEqual(a.read('n.org'), 'scris acum');
    await ok(a.sync());
    assert.deepStrictEqual(a.list().map(a.read).sort(), ['din B', 'scris acum']);
    a.write('n.org', 'local'); const f = g.byName('n.org');
    g.hook = (m, u) => { if (m === 'GET' && u.pathname.endsWith(f.id)) f.body = Buffer.from('alt PC'); };
    await ok(a.sync()); g.hook = null;
    assert.strictEqual(f.body.toString(), 'alt PC', 'nu suprascrie o modificare nevăzută');
  });

  await check('nume periculoase din Drive nu ajung pe disc', async () => {
    const { g, folder, a } = await setup();
    for (const n of ['../afara.org', '..', '.git', 'a:b.org', 'x\\y.org', 'CON.org', 'final.', '']) { assert(!safeName(n), n); g.add(n, folder.id, 'rau'); }
    g.add('config', g.add('.git', folder.id).id, 'rau');
    await ok(a.sync());
    assert.deepStrictEqual(fs.readdirSync(a.root), []);
    assert(!fs.existsSync(path.join(tmp, 'afara.org')));
  });

  await check('două fișiere cu același nume în Drive rămân amândouă; copia identică pleacă în coș', async () => {
    const { g, folder, a } = await setup();
    g.add('n.org', folder.id, '1'); g.add('n.org', folder.id, '2'); g.add('n.org', folder.id, '1');
    await ok(a.sync());
    assert.deepStrictEqual(a.list().map(a.read).sort(), ['1', '2']);
    assert.strictEqual(g.paths().length, 2);
  });

  await check('fără rețea, acces revocat și limită temporară', async () => {
    const { g, a } = await setup();
    a.write('n.org', '1');
    g.offline = true; assert.strictEqual((await a.sync()).state, 'offline'); g.offline = false;
    g.queue.push(new Response('{"error":{"errors":[{"reason":"userRateLimitExceeded"}]}}', { status: 403 }));
    await ok(a.sync());
    const fresh = createDrive({ clientId: 'c', clientSecret: 's', refreshToken: 'r', fetch: g.api });
    g.revoked = true; assert.strictEqual((await a.sync({ drive: fresh })).state, 'auth');
  });

  await check('se pot lega doar folderele de sus', async () => {
    const { g, folder, a } = await setup();
    g.add('Sub', folder.id); g.add('Altul');
    assert.deepStrictEqual((await topFolders(a.drive)).map((f) => f.name), ['Notes', 'Altul']);
  });

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\nToate cele ' + passed + ' teste Google Drive au trecut.');
})().catch((e) => { console.error(e); process.exit(1); });
