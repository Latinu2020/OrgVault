'use strict';
/* Google Drive: autentificare în browser și sincronizarea unui vault cu un folder.
   Compară trei stări (local, Drive, ultima comună); nu șterge definitiv și nu suprascrie o modificare nevăzută. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const API = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const TOKEN = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/drive.file'; // doar fișierele create de aplicație
const FOLDER = 'application/vnd.google-apps.folder';
const FIELDS = 'id,name,mimeType,parents,md5Checksum,trashed';

const md5 = (buf) => crypto.createHash('md5').update(buf).digest('hex');
const keyOf = (rel) => rel.normalize('NFC').toLowerCase(); // Windows nu deosebește literele mari
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function fail(code, message) { const e = new Error(message || code); e.code = code; return e; }

// Un nume din Drive devine cale pe disc: acceptăm doar nume sigure pe Windows.
function safeName(name) {
  return !!name && !/^\.|[\\/:*?"<>|\x00-\x1f]|[. ]$/.test(name) && name !== 'node_modules' && !/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name);
}

/* ---------------- autentificare ---------------- */
async function tokenRequest(doFetch, params) {
  let res;
  try {
    res = await doFetch(TOKEN, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params).toString(), signal: AbortSignal.timeout(30000) });
  } catch (e) { throw fail('offline', e.message); }
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status >= 500) throw fail('offline', 'HTTP ' + res.status);
  throw fail('auth', data.error_description || data.error || 'HTTP ' + res.status);
}

// Deschide pagina Google în browserul sistemului și așteaptă răspunsul pe un port local. Întoarce refresh token-ul.
async function signIn({ clientId, clientSecret, openUrl, fetch: doFetch = fetch, signal, doneText = 'OK' }) {
  const verifier = crypto.randomBytes(48).toString('base64url');
  const state = crypto.randomBytes(16).toString('hex');
  const server = http.createServer();
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const redirect = 'http://127.0.0.1:' + server.address().port;
    const answer = new Promise((resolve, reject) => {
      server.on('request', (req, res) => {
        const q = new URL(req.url, redirect).searchParams;
        if (q.get('state') !== state) { res.writeHead(404).end(); return; }
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', connection: 'close' }).end('<!doctype html><meta charset="utf-8"><title>OrgVault</title><p>' + doneText);
        if (q.get('code')) resolve(q.get('code')); else reject(fail('auth', q.get('error') || 'no code'));
      });
      if (signal) signal.addEventListener('abort', () => reject(fail('cancelled')), { once: true });
    });
    answer.catch(() => {}); // anulată înainte să ajungem la await
    await openUrl('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: clientId, redirect_uri: redirect, response_type: 'code', scope: SCOPE, state,
      code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
      access_type: 'offline', prompt: 'consent'
    }));
    const code = await answer;
    const tokens = await tokenRequest(doFetch, { client_id: clientId, client_secret: clientSecret, code, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: redirect });
    if (!tokens.refresh_token) throw fail('auth', 'no refresh token');
    return tokens.refresh_token;
  } finally { server.close(); }
}

/* ---------------- apeluri Drive ---------------- */
function createDrive({ clientId, clientSecret, refreshToken, fetch: doFetch = fetch, wait = sleep }) {
  let access = null, expires = 0, refreshing = null;
  async function token() {
    if (access && Date.now() < expires) return access;
    refreshing = refreshing || tokenRequest(doFetch, { client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token' })
      .then((t) => { access = t.access_token; expires = Date.now() + (t.expires_in - 60) * 1000; return access; })
      .finally(() => { refreshing = null; });
    return refreshing;
  }
  async function call(url, opt = {}) {
    const size = opt.body && opt.body.length || 0;
    for (let attempt = 0; ; attempt++) {
      const headers = Object.assign({ authorization: 'Bearer ' + await token() }, opt.headers);
      let res, reason = '', body;
      try {
        res = await doFetch(url, Object.assign({}, opt, { headers, signal: AbortSignal.timeout(opt.raw ? 30 * 60000 : 60000 + Math.round(size / 50)) }));
        // corpul se citește tot aici: o întrerupere la jumătate este tot „offline”
        body = Buffer.from(await res.arrayBuffer());
      } catch (e) { throw fail('offline', e.message); }
      if (res.ok) return { res, body };
      try { const e = JSON.parse(body.toString()).error; reason = e.errors && e.errors[0] && e.errors[0].reason || e.message || ''; } catch (e) { /* răspuns fără JSON */ }
      const limited = res.status === 429 || (res.status === 403 && /rateLimit/i.test(reason));
      if (attempt < 4 && (limited || res.status >= 500)) { await wait(1000 * 2 ** attempt); continue; }
      if (attempt < 1 && res.status === 401) { access = null; continue; }
      if (res.status === 401) throw fail('auth', reason);
      if (res.status === 404) throw fail('missing', url);
      if (/storageQuota/i.test(reason)) throw fail('quota', reason);
      throw fail(limited || res.status >= 500 ? 'offline' : 'error', 'Google Drive ' + res.status + ' ' + reason);
    }
  }
  const json = async (url, opt) => JSON.parse((await call(url, opt)).body.toString() || '{}');
  const send = (method, url, data) => json(url, { method, headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(data) });

  return {
    async list(extra) {
      const out = [];
      let page = '';
      do {
        const r = await json(API + '?' + new URLSearchParams(Object.assign({ q: 'trashed=false' + (extra || ''), spaces: 'drive', pageSize: '1000', orderBy: 'createdTime', fields: 'nextPageToken,files(' + FIELDS + ')' }, page ? { pageToken: page } : {})));
        out.push(...r.files);
        page = r.nextPageToken;
      } while (page);
      return out;
    },
    // null dacă nu mai există sau e în coș
    get: (id) => json(API + '/' + encodeURIComponent(id) + '?fields=' + FIELDS).then((f) => (f.trashed ? null : f), (e) => { if (e.code === 'missing') return null; throw e; }),
    download: async (id) => (await call(API + '/' + encodeURIComponent(id) + '?alt=media', { raw: true })).body,
    mkdir: (name, parent) => send('POST', API + '?fields=' + FIELDS, Object.assign({ name, mimeType: FOLDER }, parent ? { parents: [parent] } : {})),
    patch: (id, data) => send('PATCH', API + '/' + encodeURIComponent(id) + '?fields=' + FIELDS, data),
    // shortcut: fișierul se trimite dintr-o bucată, din memorie; treci pe bucăți dacă apar atașamente de sute de MB
    async upload(buf, { id, name, parent }) {
      const start = await call((id ? UPLOAD + '/' + encodeURIComponent(id) : UPLOAD) + '?uploadType=resumable&fields=' + FIELDS, {
        method: id ? 'PATCH' : 'POST', headers: { 'content-type': 'application/json; charset=utf-8', 'x-upload-content-type': 'application/octet-stream' },
        body: JSON.stringify(id ? {} : { name, parents: [parent] })
      });
      return json(start.res.headers.get('location'), { method: 'PUT', headers: { 'content-type': 'application/octet-stream' }, body: buf });
    }
  };
}

// Folderele pe care le poți lega: cele fără părinte vizibil aplicației.
async function topFolders(drive) {
  const all = await drive.list(" and mimeType='" + FOLDER + "'"), ids = new Set(all.map((f) => f.id));
  return all.filter((f) => !(f.parents || []).some((p) => ids.has(p))).map((f) => ({ id: f.id, name: f.name }));
}

/* ---------------- sincronizare ---------------- */
async function scanLocal(root, base) {
  const out = new Map();
  async function walk(dir, prefix) {
    for (const entry of await fs.promises.readdir(dir, { withFileTypes: true })) {
      if (!safeName(entry.name)) continue;
      const rel = prefix + entry.name, full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full, rel + '/');
      else if (entry.isFile()) {
        const st = await fs.promises.stat(full), old = base[keyOf(rel)];
        const same = old && old.size === st.size && old.mtime === st.mtimeMs;
        out.set(keyOf(rel), { rel, size: st.size, mtime: st.mtimeMs, md5: same ? old.md5 : md5(await fs.promises.readFile(full)) });
      }
    }
  }
  await walk(root, '');
  return out;
}

async function scanRemote(drive, rootId) {
  const all = await drive.list(), children = new Map();
  for (const f of all) for (const p of f.parents || []) { if (!children.has(p)) children.set(p, []); children.get(p).push(f); }
  const files = new Map(), dirs = new Map([['', rootId]]);
  async function walk(id, prefix) {
    for (const f of children.get(id) || []) {
      if (!safeName(f.name)) continue;
      let rel = prefix + f.name;
      if (f.mimeType === FOLDER) {
        if (!dirs.has(keyOf(rel))) dirs.set(keyOf(rel), f.id);
        await walk(f.id, rel + '/');
      } else if (f.md5Checksum) { // documentele Google nu au conținut de copiat
        const twin = files.get(keyOf(rel));
        // Drive permite două fișiere cu același nume (două calculatoare le-au creat deodată)
        if (twin && twin.md5 === f.md5Checksum) { await drive.patch(f.id, { trashed: true }); continue; }
        if (twin) {
          const name = f.name.replace(/(\.[^.]+)?$/, ' (Drive ' + f.id.slice(-6) + ')$1');
          await drive.patch(f.id, { name });
          rel = prefix + name;
        }
        files.set(keyOf(rel), { rel, id: f.id, md5: f.md5Checksum });
      }
    }
  }
  await walk(rootId, '');
  return { files, dirs };
}

async function pool(items, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < items.length) await fn(items[next++]); }));
}

/* link = { folderId, files: { cheie: { rel, id, md5, size, mtime } } }; link.files se actualizează pe loc. */
async function syncVault({ root, link, drive, force = false, now = new Date() }) {
  const result = { state: 'ok', pulled: false, pushed: false, conflicts: [], deletions: 0, message: '' };
  const stop = (e) => Object.assign(result, { state: ['auth', 'offline', 'quota', 'nofolder', 'guard'].includes(e.code) ? e.code : 'error', message: String(e.message || '').slice(-300) });
  const base = link.files;
  try {
    if (!(await drive.get(link.folderId))) return stop(fail('nofolder'));
    const { files: remote, dirs } = await scanRemote(drive, link.folderId);
    const local = await scanLocal(root, base);

    // Lista Drive poate rămâne în urmă: un fișier absent se consideră șters doar dacă și citirea directă spune la fel.
    const listed = new Set([...remote.values()].map((r) => r.id));
    await pool(Object.keys(base).filter((k) => !remote.has(k) && !listed.has(base[k].id)), async (k) => {
      const f = await drive.get(base[k].id);
      if (f) remote.set(k, { rel: base[k].rel, id: f.id, md5: f.md5Checksum });
    });

    const removals = [], others = [];
    for (const key of new Set([...local.keys(), ...remote.keys(), ...Object.keys(base)])) {
      const l = local.get(key), r = remote.get(key), b = base[key];
      if (!l && !r) delete base[key];
      else if (l && r && l.md5 === r.md5) base[key] = Object.assign({ id: r.id }, l);
      else if (l && !r && b && l.md5 === b.md5) removals.push(() => trashLocal(key, l));
      else if (!l && r && b && r.md5 === b.md5) removals.push(() => trashRemote(key, r));
      else if (!r) others.push(() => uploadNew(key, l));
      else if (!l) others.push(() => download(key, r, null));
      else if (b && r.md5 === b.md5) others.push(() => uploadOver(key, l, r));
      else if (b && l.md5 === b.md5) others.push(() => download(key, r, l));
      else others.push(() => conflict(key, l, r));
    }
    result.deletions = removals.length;
    if (!force && removals.length >= 5 && removals.length > Object.keys(base).length / 2) return stop(fail('guard'));

    const full = (rel) => path.join(root, ...rel.split('/'));
    const readLocal = (rel) => fs.promises.readFile(full(rel)).catch((e) => { if (e.code === 'ENOENT') return null; throw e; });
    // fișierul de pe disc e încă cel comparat? altfel îl lăsăm pentru trecerea următoare
    const unchanged = async (rel, l) => { const buf = await readLocal(rel); return l ? !!buf && md5(buf) === l.md5 : !buf; };
    async function remember(key, rel, id, sum) {
      const st = await fs.promises.stat(full(rel));
      base[key] = { rel, id, md5: sum, size: st.size, mtime: st.mtimeMs };
    }
    async function writeLocal(rel, buf) {
      const target = full(rel), tmp = path.join(path.dirname(target), '.ov-' + crypto.randomBytes(6).toString('hex') + '.tmp');
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      try { await fs.promises.writeFile(tmp, buf); await fs.promises.rename(tmp, target); }
      catch (e) { await fs.promises.rm(tmp, { force: true }); throw e; }
      result.pulled = true;
    }
    const pendingDirs = new Map();
    function dirId(rel) {
      const key = keyOf(rel);
      if (dirs.has(key)) return Promise.resolve(dirs.get(key));
      if (!pendingDirs.has(key)) {
        const cut = rel.lastIndexOf('/');
        pendingDirs.set(key, dirId(cut < 0 ? '' : rel.slice(0, cut)).then((parent) => drive.mkdir(rel.slice(cut + 1), parent)).then((d) => d.id));
      }
      return pendingDirs.get(key);
    }

    async function trashLocal(key, l) {
      if (!(await unchanged(l.rel, l))) return;
      const dest = path.join(root, '.trash', now.toISOString().replace(/[-:T]/g, '').slice(0, 14), ...l.rel.split('/'));
      await fs.promises.mkdir(path.dirname(dest), { recursive: true });
      await fs.promises.rename(full(l.rel), dest);
      delete base[key]; result.pulled = true;
    }
    async function trashRemote(key, r) {
      const fresh = await drive.get(r.id);
      if (fresh && fresh.md5Checksum !== r.md5) return;
      if (!(await unchanged(r.rel, null))) return;
      if (fresh) await drive.patch(r.id, { trashed: true });
      delete base[key]; result.pushed = true;
    }
    async function uploadNew(key, l) {
      const buf = await readLocal(l.rel);
      if (!buf) return;
      const cut = l.rel.lastIndexOf('/');
      const f = await drive.upload(buf, { name: l.rel.slice(cut + 1), parent: await dirId(cut < 0 ? '' : l.rel.slice(0, cut)) });
      base[key] = Object.assign({}, l, { id: f.id, md5: md5(buf), mtime: 0 }); // mtime 0: recitit data viitoare, dacă s-a schimbat în timpul trimiterii
      result.pushed = true;
    }
    async function uploadOver(key, l, r) {
      const fresh = await drive.get(r.id);
      if (!fresh || fresh.md5Checksum !== r.md5) return; // schimbat între timp pe alt calculator
      const buf = await readLocal(l.rel);
      if (!buf) return;
      await drive.upload(buf, { id: r.id });
      base[key] = Object.assign({}, l, { id: r.id, md5: md5(buf), mtime: 0 });
      result.pushed = true;
    }
    async function download(key, r, l) {
      const buf = await drive.download(r.id), rel = l ? l.rel : r.rel;
      if (!(await unchanged(rel, l))) return;
      if (!l || md5(buf) !== l.md5) await writeLocal(rel, buf);
      await remember(key, rel, r.id, md5(buf));
    }
    async function conflict(key, l, r) {
      const buf = await drive.download(r.id), sum = md5(buf);
      if (sum !== l.md5) {
        const stamp = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace('T', ' ').replace(':', '-');
        const name = (n) => l.rel.replace(/(\.[^./]+)?$/, ' (Drive ' + stamp + (n ? ' ' + n : '') + ')$1');
        let n = 0;
        while (fs.existsSync(full(name(n)))) n++;
        await writeLocal(name(n), buf);
        result.conflicts.push(l.rel);
      }
      // versiunea din Drive e salvată alături: de acum e starea comună, iar a noastră se trimite peste ea
      base[key] = Object.assign({}, l, { id: r.id, md5: sum, mtime: 0 });
      await uploadOver(key, l, { id: r.id, md5: sum });
    }

    let firstError = null;
    const run = async (op) => {
      try { await op(); }
      catch (e) {
        if (['auth', 'offline', 'quota'].includes(e.code)) throw e;
        firstError = firstError || e; // un fișier blocat nu oprește restul
      }
    };
    await pool(removals, run); // întâi ștergerile: o redenumire este ștergere + fișier nou
    await pool(others, run);
    return firstError ? stop(firstError) : result;
  } catch (e) { return stop(e); }
}

module.exports = { signIn, createDrive, topFolders, syncVault, safeName };
