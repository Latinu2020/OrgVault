/* Teste E2E pentru aplicația Electron (Playwright + profil izolat).
   Rulează: npm run test:e2e */
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawn } = require('child_process');
const { _electron: electron } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function waitUntil(fn, message, timeout = 10000) {
  const started = Date.now();
  let lastErr = null;
  while (Date.now() - started < timeout) {
    try {
      const val = await fn();
      if (val) return val;
    } catch (e) { lastErr = e; }
    await sleep(120);
  }
  throw new Error('Timeout: ' + message + (lastErr ? ' (' + lastErr.message + ')' : ''));
}

(async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orgvault-e2e-'));
  const vaultDir = path.join(tmpDir, 'vault');
  const userData = path.join(tmpDir, 'userdata');
  fs.mkdirSync(vaultDir, { recursive: true });
  const alphaPath = path.join(vaultDir, 'Alpha.org');
  fs.writeFileSync(alphaPath, '* Alpha\nHello world\n- [ ] unu\nHello again\n', 'utf8');

  let electronApp = null;
  let passed = 0;
  const check = (msg) => { passed++; console.log('ok - ' + msg); };

  try {
    const args = [ROOT, '--no-sandbox', '--disable-gpu'];
    const envFor = (profile) => Object.assign({}, process.env, { ORGVAULT_USER_DATA: profile, ELECTRON_DISABLE_SECURITY_WARNINGS: 'true' });
    electronApp = await electron.launch({ args, env: envFor(userData), timeout: 60000 });

    const mainPage = await electronApp.firstWindow({ timeout: 30000 });
    const consoleErrors = [];
    mainPage.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    mainPage.on('pageerror', err => consoleErrors.push(String(err)));

    await mainPage.waitForSelector('#fileList', { state: 'attached', timeout: 20000 });
    await mainPage.evaluate((root) => {
      localStorage.setItem('orgvault.lang', 'en');
      localStorage.setItem('orgvault.vaultRoot', root);
    }, vaultDir);
    await mainPage.reload();
    await mainPage.waitForSelector('#fileList', { state: 'attached', timeout: 20000 });
    await waitUntil(async () => (await mainPage.locator('#fileList .file-item').count()) > 0, 'seed files load');
    if (!(await mainPage.locator('#fileList').isVisible())) await mainPage.click('#ribbonFiles');
    await mainPage.waitForSelector('#fileList .file-item', { timeout: 10000 });

    const findFile = (name) => mainPage.locator('#fileList .file-item', { hasText: name }).first();
    await waitUntil(() => findFile('Alpha').count(), 'Alpha appears in the file tree');
    await findFile('Alpha').click();
    await waitUntil(async () => (await mainPage.locator('#preview').textContent()).includes('Hello world'), 'Alpha.org is rendered');
    check('Electron starts, opens the vault and renders a note');

    // ---- Caută și înlocuiește în notă + Anulează ----
    await mainPage.keyboard.press('Control+e');
    await mainPage.waitForSelector('#editor:visible');
    await mainPage.fill('#editor', '* Alpha\nHello world\n- [ ] unu\nHello again\n');
    await mainPage.keyboard.press('Control+h');
    await mainPage.waitForSelector('#replaceFind');
    await mainPage.fill('#replaceFind', 'Hello');
    await mainPage.fill('#replaceWith', 'Salut');
    await waitUntil(async () => (await mainPage.locator('#replaceCount').textContent()).includes('2'), 'replace preview shows 2 matches');
    await mainPage.click('#replaceApplyBtn');
    await waitUntil(async () => (await mainPage.inputValue('#editor')).includes('Salut world'), 'note is replaced');
    await waitUntil(() => mainPage.locator('.toast-action').count(), 'undo toast is shown');
    await mainPage.locator('.toast-action').last().click();
    await waitUntil(async () => (await mainPage.inputValue('#editor')).includes('Hello world'), 'replace undo restores the note');
    await waitUntil(() => fs.readFileSync(alphaPath, 'utf8').includes('Hello world'), 'replace undo writes the restored file');
    check('Find & replace works in the note and Undo restores the previous version');

    // ---- Ștergere + Anulează ----
    await mainPage.fill('#editor', '* Alpha\nHello world\n- [ ] unu\nHello again\nExtra line before delete\n');
    await waitUntil(() => fs.readFileSync(alphaPath, 'utf8').includes('Extra line before delete'), 'edit is written before delete');
    await mainPage.click('#noteMenuBtn');
    await mainPage.click('#menuDeleteBtn');
    await mainPage.waitForSelector('#promptOk:visible');
    await mainPage.click('#promptOk');
    await waitUntil(() => !fs.existsSync(alphaPath), 'file is deleted from disk');
    await waitUntil(async () => (await mainPage.locator('.toast').filter({ hasText: 'Deleted' }).count()) > 0, 'delete toast is shown');
    await mainPage.locator('.toast').filter({ hasText: 'Deleted' }).locator('.toast-action').click();
    await waitUntil(() => fs.existsSync(alphaPath), 'deleted file is restored on disk');
    await waitUntil(async () => (await mainPage.locator('#fileList .file-item').filter({ hasText: 'Alpha' }).count()) > 0, 'restored file is back in the tree');
    check('Delete can be undone from the toast and restores the file');

    // ---- Istoric versiuni: modal, previzualizare, restaurare ----
    await findFile('Alpha').click();
    await mainPage.click('#noteMenuBtn');
    await mainPage.click('#menuHistoryBtn');
    await mainPage.waitForSelector('.history-item');
    const historyCount = await mainPage.locator('.history-item').count();
    assert(historyCount >= 2, 'expected at least 2 history snapshots, got ' + historyCount);
    await mainPage.locator('.history-item').first().locator('button', { hasText: 'Preview' }).click();
    await mainPage.waitForSelector('.history-preview:visible');
    await mainPage.locator('.history-item').last().locator('button', { hasText: 'Restore' }).click();
    await mainPage.waitForSelector('#modalOverlay', { state: 'hidden' });
    await waitUntil(() => !fs.readFileSync(alphaPath, 'utf8').includes('Extra line before delete'), 'older version is restored on disk');
    assert(fs.readFileSync(alphaPath, 'utf8').includes('Hello world'));
    check('Version history lists snapshots, previews them and restores a version');

    // ---- Sticky notes: fereastră, opțiuni, promovare, sync, collapse ----
    const stickyWinPromise = electronApp.waitForEvent('window', { timeout: 15000 });
    await mainPage.click('#ribbonSticky');
    const stickyPage = await stickyWinPromise;
    const stickyErrors = [];
    stickyPage.on('console', msg => { if (msg.type() === 'error') stickyErrors.push(msg.text()); });
    stickyPage.on('pageerror', err => stickyErrors.push(String(err)));
    await stickyPage.waitForSelector('#stickyEditor');
    await waitUntil(async () => (await stickyPage.getAttribute('html', 'lang')) === 'en', 'sticky window uses the app language');
    assert.strictEqual(await stickyPage.inputValue('#stickyTitle'), 'Sticky note');
    assert((await stickyPage.inputValue('#stickyEditor')).includes('Quick note'));
    check('Sticky window opens, is localized and starts with default content');

    const initialColor = await stickyPage.evaluate(() => document.body.getAttribute('data-color'));
    assert.strictEqual(initialColor, 'yellow');
    await stickyPage.click('#stickyColor');
    await stickyPage.click('#stickyPalette [data-color="blue"]');
    assert.strictEqual(await stickyPage.evaluate(() => document.body.getAttribute('data-color')), 'blue');
    await stickyPage.click('#stickyLock');
    assert.strictEqual(await stickyPage.evaluate(() => document.getElementById('stickyEditor').readOnly), true);
    assert.strictEqual(await stickyPage.evaluate(() => document.getElementById('stickyTitle').readOnly), true);
    await stickyPage.click('#stickyLock');
    assert.strictEqual(await stickyPage.evaluate(() => document.getElementById('stickyEditor').readOnly), false);
    check('Sticky colour cycle and read-only lock work');

    await stickyPage.fill('#stickyEditor', '* E2E Sticky\n- [ ] one\n- [x] two\n');
    await stickyPage.fill('#stickyTitle', 'E2E Sticky');
    await waitUntil(async () => (await stickyPage.locator('#stickyProgress').textContent()).includes('1/2'), 'sticky progress is 1/2');
    await sleep(600);
    await stickyPage.click('#stickyPromoteBtn');
    const promoted = path.join(vaultDir, 'Stickies', 'E2E Sticky.org');
    // fișierul apare pe disc înainte să fie scris complet: așteptăm conținutul
    await waitUntil(() => fs.readFileSync(promoted, 'utf8').includes('E2E Sticky'), 'sticky promoted to vault file');
    await waitUntil(() => findFile('E2E Sticky').count(), 'promoted sticky appears in the main vault tree');
    check('Sticky progress and promote-to-vault work');

    fs.writeFileSync(promoted, '* Sync din exterior\n- [x] done\n', 'utf8');
    await waitUntil(async () => (await stickyPage.inputValue('#stickyEditor')).includes('Sync din exterior'), 'sticky receives external vault change');
    await waitUntil(async () => (await stickyPage.locator('#stickyProgress').textContent()).includes('1/1'), 'sticky progress updates after external change');
    check('Changes in the vault reach the linked sticky window (two-way sync)');

    const getStickyBounds = () => electronApp.evaluate(({ BrowserWindow }) => {
      const wins = BrowserWindow.getAllWindows().filter(w => !w.isDestroyed()).map(w => ({ title: w.getTitle(), bounds: w.getBounds() }));
      wins.sort((a, b) => a.bounds.width - b.bounds.width);
      return wins[0].bounds;
    });
    const before = await getStickyBounds();
    assert(before.height >= 160, 'expanded sticky should start tall, got ' + before.height);
    await stickyPage.click('#stickyCollapse');
    await sleep(800);
    const collapsed = await getStickyBounds();
    assert(collapsed.height <= 60, 'collapsed sticky should be a title bar, got ' + collapsed.height);
    await stickyPage.click('#stickyCollapse');
    await sleep(800);
    const expanded = await getStickyBounds();
    assert(expanded.height >= 160, 'expanded sticky should return to its tall height, got ' + expanded.height);
    check('Sticky collapse/expand keeps the expanded height (boundsChanged regression fixed)');

    const stickyClosePromise = stickyPage.waitForEvent('close', { timeout: 10000 });
    await stickyPage.click('#stickyClose');
    await stickyClosePromise;
    check('Sticky window closes cleanly');

    const zipPath = path.join(tmpDir, 'backup.zip');
    await electronApp.evaluate(({ dialog }, t) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: t }); }, zipPath);
    await mainPage.click('#ribbonSettings');
    await mainPage.click('.settings-nav [data-sec="vault"]');
    await mainPage.click('#modalBody button:has-text("Create backup")');
    await waitUntil(async () => fs.existsSync(zipPath) && fs.readFileSync(zipPath).includes('Alpha.org'), 'backup zip written');
    assert(fs.readFileSync(zipPath).includes('_sticky-notes/'), 'backup includes sticky notes');
    await mainPage.keyboard.press('Escape');
    check('Vault backup includes sticky notes');

    // ---- backup automat: o copie pe zi, ultimele 7 ----
    const backups = path.join(userData, 'backups');
    const zips = () => { const d = fs.existsSync(backups) ? fs.readdirSync(backups) : []; return d.length ? fs.readdirSync(path.join(backups, d[0])).sort() : []; };
    await waitUntil(async () => zips().length === 1, 'automatic backup at start');
    const zipDir = path.join(backups, fs.readdirSync(backups)[0]), today = zips()[0];
    assert(fs.readFileSync(path.join(zipDir, today)).includes('Alpha.org'));
    const runBackup = () => mainPage.evaluate(() => window.orgvaultElectron.autoBackup([{ name: '_sticky-notes/x.org', data: 'x' }]));
    assert.strictEqual((await runBackup()).created, false, 'one backup a day');
    fs.unlinkSync(path.join(zipDir, today));
    for (let i = 1; i <= 9; i++) fs.writeFileSync(path.join(zipDir, 'OrgVault-backup-2020-01-0' + i + '.zip'), 'old');
    fs.writeFileSync(path.join(zipDir, 'al meu.zip'), 'keep');
    assert.strictEqual((await runBackup()).created, true);
    assert.deepStrictEqual(zips().filter((n) => /^OrgVault/.test(n)), [4, 5, 6, 7, 8, 9].map((i) => 'OrgVault-backup-2020-01-0' + i + '.zip').concat(today));
    assert(zips().includes('al meu.zip'), 'other files are never deleted');
    assert(fs.readFileSync(path.join(zipDir, today)).includes('_sticky-notes/x.org'));
    check('A daily backup is made automatically and the last 7 are kept');

    // ---- foldere reale pe disc ----
    await mainPage.click('#newFolderBtn');
    await mainPage.fill('#promptInput', 'Proiecte/Gol');
    await mainPage.click('#promptOk');
    await waitUntil(() => fs.existsSync(path.join(vaultDir, 'Proiecte', 'Gol')), 'folder is created on disk');
    await mainPage.reload();
    await waitUntil(async () => (await mainPage.locator('#fileList summary[data-path="Proiecte/Gol/"]').count()) === 1, 'empty folder is listed after reload');
    check('Folders are created on disk and listed even when empty');

    // ---- imagine dintr-un vault pe disc, într-o notă din subfolder ----
    fs.mkdirSync(path.join(vaultDir, 'Foto', 'img'), { recursive: true });
    fs.writeFileSync(path.join(vaultDir, 'Foto', 'img', 'a b.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDK+mmZwAAAABJRU5ErkJggg==', 'base64'));
    fs.writeFileSync(path.join(vaultDir, 'Foto', 'Album.org'), '[[file:img/a b.png]]\n');
    await mainPage.reload();
    await mainPage.locator('#fileList summary[data-path="Foto/"]').waitFor({ state: 'attached' });
    await mainPage.evaluate(() => { document.querySelectorAll('#fileList details').forEach((d) => { d.open = true; }); document.querySelector('#fileList .file-item[title="Foto/Album.org"]').click(); });
    await waitUntil(() => mainPage.evaluate(() => { const i = document.querySelector('#preview img.org-image'); return !!i && i.naturalWidth === 2; }), 'picture loads from the note folder');
    check('Pictures in the vault are shown, also relative to the note folder');

    // ---- export PDF al unei note mari (peste limita unui URL de 2 MB) ----
    const pdfPath = path.join(tmpDir, 'mare.pdf');
    await electronApp.evaluate(({ dialog }, target) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: target }); }, pdfPath);
    const exported = await mainPage.evaluate(() => window.orgvaultElectron.exportPDF(
      '<!doctype html><meta charset="utf-8"><title>Mare</title><body><p>start</p><!--' + 'x'.repeat(3 * 1024 * 1024) + '--></body>', 'mare'));
    assert.strictEqual(exported, true);
    assert.strictEqual(fs.readFileSync(pdfPath).slice(0, 5).toString(), '%PDF-');
    check('PDF export works for a note larger than 2 MB');

    // ---- canvas pe disc ----
    const boardPath = path.join(vaultDir, 'Board.canvas');
    const card = { id: 'a', type: 'text', text: 'de pe disc', x: 0, y: 0, width: 220, height: 120 };
    fs.writeFileSync(boardPath, JSON.stringify({ nodes: [card], edges: [] }), 'utf8');
    const readBoard = () => JSON.parse(fs.readFileSync(boardPath, 'utf8'));
    await waitUntil(() => findFile('Board').count(), 'the canvas appears in the tree');
    await findFile('Board').click();
    const cardEl = mainPage.locator('.cv-node[data-id="a"]');
    await cardEl.waitFor();
    const box = await cardEl.boundingBox();
    await mainPage.mouse.move(box.x + 40, box.y + 20);
    await mainPage.mouse.down();
    await mainPage.mouse.move(box.x + 140, box.y + 80, { steps: 6 });
    await mainPage.mouse.up();
    await waitUntil(() => readBoard().nodes[0].x !== 0, 'the move reaches the disk');
    await sleep(900);
    fs.writeFileSync(boardPath, JSON.stringify({ nodes: [Object.assign({}, card, { text: 'schimbat afară' })], edges: [] }), 'utf8');
    await waitUntil(async () => (await cardEl.textContent()).includes('schimbat afară'), 'an outside change shows on the open board');
    // cât timp scrii într-un card, o schimbare din afară nu îți ia textul
    await cardEl.dblclick();
    await mainPage.keyboard.press('Control+a');
    await mainPage.keyboard.type('tastat aici');
    await sleep(900);
    fs.writeFileSync(boardPath, JSON.stringify({ nodes: [Object.assign({}, card, { text: 'altceva' })], edges: [] }), 'utf8');
    await sleep(1500);
    assert.strictEqual(await mainPage.inputValue('.cv textarea'), 'tastat aici');
    await mainPage.keyboard.type('!');
    await waitUntil(() => readBoard().nodes[0].text === 'tastat aici!', 'typed text is saved');
    await mainPage.keyboard.press('Escape');
    // imaginile din vault se aleg dintr-o listă, iar cardul ia proporția imaginii
    fs.mkdirSync(path.join(vaultDir, 'poze'), { recursive: true });
    fs.writeFileSync(path.join(vaultDir, 'poze', 'mic.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
    await mainPage.locator('.cv-dock .cv-add').nth(2).click();
    await mainPage.fill('.cv-picker-input', 'mic');
    await mainPage.locator('.cv-picker-row').first().click();
    await waitUntil(() => readBoard().nodes.some((n) => n.file === 'poze/mic.png' && n.width === n.height), 'the picture is on the board');
    await waitUntil(() => mainPage.locator('.cv-media img').count(), 'the picture is shown');
    // toată tabla în PDF: o singură pagină, text adevărat, chiar dacă o parte nu se vede pe ecran
    fs.writeFileSync(boardPath, JSON.stringify({ nodes: [card, { id: 'z', type: 'text', text: 'departe', x: 3000, y: 1200, width: 220, height: 120 },
      { id: 'p', type: 'file', file: 'poze/mic.png', x: 400, y: 0, width: 200, height: 200 }], edges: [{ id: 'e', fromNode: 'a', toNode: 'z' }] }), 'utf8');
    await waitUntil(() => mainPage.locator('.cv-node[data-id="z"]').count(), 'the far card is on the board');
    const pdfBox = (file) => (fs.readFileSync(file).toString('latin1').match(/\/MediaBox\s*\[[^\]]*\]/g) || []).map((m) => m.match(/[\d.]+/g).map(Number));
    for (const [paper, fits] of [['board', (w, h) => w > 3220 * 0.75 && w < 3500 * 0.75 && h > 1320 * 0.75], ['A4', (w, h) => Math.abs(w - 842) < 3 && Math.abs(h - 595) < 3]]) {
      const target = path.join(tmpDir, 'tabla-' + paper + '.pdf');
      await electronApp.evaluate(({ dialog }, t) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: t }); }, target);
      await mainPage.click('.cv-export');
      await mainPage.check('input[name="boardPaper"][value="' + paper + '"]');
      await mainPage.click('#boardExportGo');
      await waitUntil(() => fs.existsSync(target) && fs.statSync(target).size > 1000 && mainPage.locator('#modalOverlay').isHidden(), 'the board PDF is written');
      const boxes = pdfBox(target);
      assert.strictEqual(boxes.length, 1, paper + ': one page');
      assert(fits(boxes[0][2], boxes[0][3]), paper + ' ' + boxes[0]);
    }
    const png = path.join(tmpDir, 'tabla.png');
    await electronApp.evaluate(({ dialog }, t) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: t }); }, png);
    await mainPage.click('.cv-export');
    await mainPage.check('input[name="boardFormat"][value="png"]');
    await mainPage.click('#boardExportGo');
    await waitUntil(() => fs.existsSync(png) && fs.statSync(png).size > 1000, 'the board picture is written');
    assert(fs.readFileSync(png).readUInt32BE(16) > 6400);
    check('A whole board is exported to PDF and PNG');
    await findFile('Board').click({ button: 'right' });
    await mainPage.locator('.ctx-item.danger').click();
    await mainPage.click('#promptOk');
    await waitUntil(() => !fs.existsSync(boardPath), 'the canvas leaves the vault');
    const trash = path.join(vaultDir, '.trash');
    assert(fs.readdirSync(trash).some((d) => fs.existsSync(path.join(trash, d, 'Board.canvas'))), 'deleted canvas is in .trash');
    check('Canvas files are read, saved, reloaded and trashed on disk');

    // o tablă ștearsă din afară nu reapare goală din scrierea în așteptare
    const ghost = path.join(vaultDir, 'Fantoma.canvas');
    fs.writeFileSync(ghost, JSON.stringify({ nodes: [card], edges: [] }), 'utf8');
    await waitUntil(() => findFile('Fantoma').count(), 'second canvas appears');
    await findFile('Fantoma').click();
    await cardEl.dblclick();
    await mainPage.keyboard.type('x');
    fs.rmSync(ghost);
    await sleep(2000);
    assert(!fs.existsSync(ghost) || fs.readFileSync(ghost, 'utf8').includes('nodes'), 'no empty ghost file');
    check('A canvas removed outside does not come back empty');

    // ---- scrieri în așteptare, sfârșituri de linie Windows, coș, a doua pornire ----
    const disk = (f) => fs.readFileSync(path.join(vaultDir, f), 'utf8');
    const type = (text) => mainPage.evaluate((v) => { const e = document.getElementById('editor'); e.value = v; e.dispatchEvent(new Event('input')); }, text);
    fs.writeFileSync(path.join(vaultDir, 'First.org'), '* First\n');
    fs.writeFileSync(path.join(vaultDir, 'Second.org'), '* Second\n');
    fs.writeFileSync(path.join(vaultDir, 'Windows.org'), '* TODO Pay rent\r\nSCHEDULED: <2027-01-01>\r\n');
    await waitUntil(() => findFile('Windows').count(), 'the new notes appear');
    await findFile('First').click();
    await type('* First edited\n');
    await findFile('Second').click();
    await type('* Second edited\n');
    await waitUntil(() => disk('First.org') === '* First edited\n' && disk('Second.org') === '* Second edited\n', 'both edits reach the disk');
    await type('* Second again\n');
    await findFile('Second').click({ button: 'right' });
    await mainPage.getByText('Rename', { exact: false }).last().click();
    await mainPage.evaluate(() => { document.getElementById('promptInput').value = 'Third'; document.getElementById('promptOk').click(); });
    await waitUntil(() => disk('Third.org') === '* Second again\n', 'the last edit follows the new name');
    await sleep(800);
    assert(!fs.existsSync(path.join(vaultDir, 'Second.org')), 'the old name does not come back');
    check('Edits made just before switching or renaming a note are saved');

    await mainPage.click('#ribbonKanban');
    await mainPage.click('#modalBody .kb-bar .seg button:nth-child(2)');
    await waitUntil(async () => (await mainPage.textContent('#modalBody')).includes('Pay rent'), 'task from a CRLF note');
    await mainPage.keyboard.press('Escape');
    assert(disk('Windows.org').includes('\r\n'), 'reading does not rewrite the file');
    check('Tasks are found in notes with Windows line endings');

    // salvarea proprie aduce înapoi doar fișierul ei; modificările din afară se văd în continuare, și după înlocuirea fișierului
    await mainPage.evaluate(() => { window.__seen = []; window.orgvaultElectron.onVaultChanged((d) => window.__seen.push([!!d.partial, d.files.length, d.files[0] && d.files[0].path])); });
    await findFile('First').click();
    await type('* First again\n');
    await waitUntil(() => mainPage.evaluate(() => window.__seen.length), 'the save is noticed');
    assert.deepStrictEqual((await mainPage.evaluate(() => window.__seen))[0], [true, 1, 'First.org']);
    await sleep(600);
    fs.writeFileSync(path.join(vaultDir, 'First.org'), '* First from Emacs\n');
    await waitUntil(async () => (await mainPage.inputValue('#editor')) === '* First from Emacs\n', 'an outside edit is shown');
    fs.writeFileSync(path.join(vaultDir, 'Third.org'), '* Third from Emacs\n');
    await sleep(1200);
    await findFile('Third').click();
    assert.strictEqual(await mainPage.inputValue('#editor'), '* Third from Emacs\n');
    fs.unlinkSync(path.join(vaultDir, 'Third.org'));
    await waitUntil(async () => !(await findFile('Third').count()), 'an outside deletion is shown');
    assert.deepStrictEqual(fs.readdirSync(vaultDir).filter((f) => f.startsWith('.ov-')), [], 'no temporary files stay');
    check('A save reads back one file; outside edits and deletions are still seen');

    await electronApp.evaluate(({ shell }) => { global.__opened = []; global.__open = shell.openExternal; shell.openExternal = async (u) => { global.__opened.push(u); }; });
    await findFile('First').click();
    await type('[[https://example.com/a][site]]\n');
    await mainPage.waitForSelector('#preview a[href="https://example.com/a"]', { state: 'attached' });
    await mainPage.evaluate(() => document.querySelector('#preview a[href="https://example.com/a"]').click());
    await mainPage.evaluate(() => { location.href = 'https://example.com/b'; });
    await waitUntil(async () => (await electronApp.evaluate(() => global.__opened.length)) === 2, 'links go to the browser');
    assert.deepStrictEqual(await electronApp.evaluate(() => global.__opened), ['https://example.com/a', 'https://example.com/b']);
    assert(mainPage.url().includes('index.html') && !electronApp.windows().some((w) => w.url().includes('example.com')));
    await electronApp.evaluate(({ shell }) => { shell.openExternal = global.__open; });
    check('Web links open in the system browser, never inside the app');

    const restored = await mainPage.evaluate(async () => {
      const b = window.orgvaultElectron, out = [];
      for (const text of ['one', 'two']) {
        await b.writeVaultFile('Bin.org', text);
        await b.deleteVaultFile('Bin.org');
        const id = (await b.trashList()).find((x) => x.rel === 'Bin.org').id;
        await b.writeVaultFile('Bin.org', 'current');
        out.push(await b.trashRestore(id));
      }
      return out;
    });
    assert.deepStrictEqual(restored.map(disk), ['one', 'two']);
    assert.strictEqual(disk('Bin.org'), 'current');
    check('Restoring twice from the trash keeps both versions');

    await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes('index.html')).hide());
    const second = spawn(await electronApp.evaluate(() => process.execPath), args, { env: envFor(userData), stdio: 'ignore' });
    try { await waitUntil(() => second.exitCode !== null, 'the second copy closes by itself', 20000); } finally { second.kill(); }
    await waitUntil(() => electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes('index.html')).isVisible()), 'the open window comes back');
    check('Starting the app again shows the window that is already open');

    // ---- sincronizare automată cu un depozit Git real ----
    const remote = path.join(tmpDir, 'remote.git');
    const git = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: 'pipe' }).toString();
    git(tmpDir, 'init', '--bare', '-b', 'main', remote);
    git(vaultDir, 'init', '-b', 'main');
    git(vaultDir, 'config', 'user.name', 'e2e');
    git(vaultDir, 'config', 'user.email', 'e2e@example.invalid');
    git(vaultDir, 'remote', 'add', 'origin', remote);
    await mainPage.evaluate(() => localStorage.setItem('orgvault.autosync', '1'));
    await mainPage.reload();
    await waitUntil(async () => (await mainPage.locator('#syncStatus').textContent()).includes('synced'), 'auto-sync runs at start', 30000);
    assert(git(remote, 'log', '--oneline', 'main').includes('OrgVault auto'), 'notes reached the remote');
    check('Auto-sync sends the vault to the Git remote');

    // ---- Commit & Push și Pull manuale, cu modificări pe ambele calculatoare ----
    await mainPage.evaluate(() => localStorage.setItem('orgvault.autosync', '0'));
    await mainPage.reload();
    await waitUntil(() => findFile('Alpha').count(), 'vault reopens');
    const other = path.join(tmpDir, 'other');
    git(tmpDir, 'clone', remote, other);
    git(other, 'config', 'user.name', 'e2e');
    git(other, 'config', 'user.email', 'e2e@example.invalid');
    const api = (fn, ...a) => mainPage.evaluate(([f, x]) => window.orgvaultElectron[f](...x).then((r) => r, (e) => ({ error: String(e) })), [fn, a]);
    const lf = (s) => s.replace(/\r\n/g, '\n');
    const CLASH = 'Ședință.org';
    fs.writeFileSync(path.join(vaultDir, CLASH), '* start\n');
    assert(!(await api('gitSync', 'start')).error);
    git(other, 'pull');
    const fromOther = (text) => { fs.writeFileSync(path.join(other, CLASH), text); git(other, 'commit', '-am', 'other'); git(other, 'push'); };
    fromOther('* other\n');
    fs.writeFileSync(path.join(vaultDir, CLASH), '* mine\n');
    assert((await api('gitSync', 'mine')).error.includes('OV_CONFLICT:' + CLASH), 'the conflict is reported');
    assert((await api('gitSync', 'again')).error.includes('OV_CONFLICT'), 'and stays until it is resolved');
    assert.strictEqual(git(remote, 'show', 'main:' + CLASH), '* other\n', 'nothing broken is sent');
    let state = await api('gitResolve', CLASH, 'local');
    assert(!state.error && !state.conflicts.length, JSON.stringify(state));
    assert.strictEqual(lf(disk(CLASH)), '* mine\n', '“local” is the version from this computer');
    assert(!(await api('gitSync', 'done')).error);
    assert.strictEqual(git(remote, 'show', 'main:' + CLASH), '* mine\n');
    check('Commit & Push stops at a conflict and never sends conflict markers');

    git(other, 'pull');
    git(other, 'rm', CLASH); git(other, 'commit', '-m', 'delete'); git(other, 'push');
    fs.writeFileSync(path.join(vaultDir, CLASH), '* mine 2\n');
    assert((await api('gitPull')).error.includes('OV_CONFLICT:' + CLASH));
    state = await api('gitResolve', CLASH, 'remote');
    assert(!state.error && !state.conflicts.length, JSON.stringify(state));
    assert(!fs.existsSync(path.join(vaultDir, CLASH)), 'the deletion is accepted');
    assert(!(await api('gitSync', 'deleted')).error);
    check('A note deleted on the other computer can be resolved');
    await mainPage.reload();
    await waitUntil(() => findFile('Alpha').count(), 'vault reopens');

    // ---- Google Drive, prin procesul principal real; doar serviciul Google este simulat ----
    await electronApp.evaluate(({ shell, safeStorage }) => {
      const files = global.__drive = [], real = global.fetch, FOLDER = 'application/vnd.google-apps.folder';
      if (process.platform === 'linux') safeStorage.setUsePlainTextEncryption(true); // fără keyring în CI
      const hash = (b) => process.getBuiltinModule('crypto').createHash('md5').update(b).digest('hex');
      const view = (f) => ({ id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents, trashed: !!f.trashed, md5Checksum: f.body ? hash(f.body) : undefined });
      const add = (d) => { const f = Object.assign({ id: 'id' + files.length, parents: ['root'] }, d); files.push(f); return f; };
      shell.openExternal = async (u) => { const q = new URL(u).searchParams; await real(q.get('redirect_uri') + '/?code=c&state=' + q.get('state')); };
      global.fetch = async (url, opt = {}) => {
        const u = new URL(url), id = u.pathname.split('/files/')[1], json = (d, h) => new Response(JSON.stringify(d), { headers: h });
        if (u.host === 'oauth2.googleapis.com') return json({ access_token: 'a', refresh_token: 'r', expires_in: 3600 });
        if (u.host === 'up.test') { const d = JSON.parse(u.searchParams.get('d')), body = Buffer.from(opt.body); const old = files.find((f) => f.id === d.id); return json(view(old ? Object.assign(old, { body }) : add(Object.assign(d, { body, mimeType: 'x' })))); }
        if (u.pathname.startsWith('/upload/')) return json({}, { location: 'https://up.test/?d=' + encodeURIComponent(JSON.stringify(Object.assign(id ? { id } : {}, JSON.parse(opt.body)))) });
        if (opt.method === 'POST') return json(view(add(JSON.parse(opt.body))));
        const f = files.find((x) => x.id === id);
        if (opt.method === 'PATCH') return json(view(Object.assign(f, JSON.parse(opt.body))));
        if (f) return u.searchParams.get('alt') ? new Response(f.body) : json(view(f));
        return json({ files: files.filter((x) => !x.trashed && (!u.searchParams.get('q').includes('mimeType') || x.mimeType === FOLDER)).map(view) });
      };
    });
    const inDrive = (name) => electronApp.evaluate((_, name) => { const f = global.__drive.find((x) => x.name === name && !x.trashed); return f ? f.body.toString() : null; }, name);
    await mainPage.click('#ribbonSettings');
    await mainPage.click('.settings-nav [data-sec="vault"]');
    await mainPage.click('#driveBtn');
    await mainPage.fill('#driveId', '1-a.apps.googleusercontent.com');
    await mainPage.fill('#driveSecret', 'SECRET-VALUE');
    await mainPage.click('#driveConnect');
    await mainPage.waitForSelector('#driveCreate', { timeout: 20000 });
    await mainPage.click('#driveCreate');
    await waitUntil(async () => (await mainPage.locator('#driveStatus').textContent()).includes('synced'), 'Drive sync finishes', 30000);
    assert.strictEqual(await inDrive('Alpha.org'), fs.readFileSync(alphaPath, 'utf8'));
    assert.strictEqual(await inDrive('config'), null, '.git stays local');
    await electronApp.evaluate(() => { global.__drive.find((x) => x.name === 'Alpha.org').body = Buffer.from('* From another computer\n'); });
    await mainPage.click('#driveSync');
    await waitUntil(() => fs.readFileSync(alphaPath, 'utf8') === '* From another computer\n', 'remote change reaches the disk');
    const stored = fs.readdirSync(path.join(userData, 'gdrive')).map((f) => fs.readFileSync(path.join(userData, 'gdrive', f), 'utf8')).join('');
    assert(!stored.includes('SECRET-VALUE'), 'the secret is not stored in clear');
    await mainPage.keyboard.press('Escape');
    check('Google Drive: sign in, link a folder, send and receive notes');

    assert.deepStrictEqual(consoleErrors, [], 'main window console errors: ' + consoleErrors.join(' | '));
    assert.deepStrictEqual(stickyErrors, [], 'sticky window console errors: ' + stickyErrors.join(' | '));
    check('No renderer console errors');

    // ---- ieșire imediat după o modificare: ajunge în Drive înainte să se închidă ----
    const sentFile = path.join(tmpDir, 'sent.txt');
    await electronApp.evaluate(({ app }, out) => {
      app.on('will-quit', () => process.getBuiltinModule('fs').writeFileSync(out, global.__drive.find((x) => x.name === 'Alpha.org').body));
    }, sentFile);
    await findFile('Alpha').click();
    await mainPage.evaluate(() => { const e = document.getElementById('editor'); e.value = '* Written just before quitting\n'; e.dispatchEvent(new Event('input')); });
    const closed = new Promise((r) => electronApp.process().once('exit', r));
    await electronApp.evaluate(({ app }) => { app.quit(); });
    await closed;
    assert.strictEqual(fs.readFileSync(sentFile, 'utf8'), '* Written just before quitting\n');
    check('Quitting right after an edit still sends it to Drive');

    // ---- la fel, fără nicio sincronizare ----
    const plainDir = path.join(tmpDir, 'plain');
    fs.mkdirSync(plainDir);
    fs.writeFileSync(path.join(plainDir, 'Solo.org'), '* Solo\n');
    electronApp = await electron.launch({ args, env: envFor(path.join(tmpDir, 'userdata2')), timeout: 60000 });
    const solo = await electronApp.firstWindow({ timeout: 30000 });
    await solo.waitForSelector('#fileList', { state: 'attached', timeout: 20000 });
    await solo.evaluate((root) => localStorage.setItem('orgvault.vaultRoot', root), plainDir);
    await solo.reload();
    await waitUntil(async () => (await solo.inputValue('#editor')) === '* Solo\n', 'the plain vault opens');
    await solo.evaluate(() => { const e = document.getElementById('editor'); e.value = '* Last words\n'; e.dispatchEvent(new Event('input')); });
    const soloClosed = new Promise((r) => electronApp.process().once('exit', r));
    await electronApp.evaluate(({ app }) => { app.quit(); });
    await soloClosed;
    assert.strictEqual(fs.readFileSync(path.join(plainDir, 'Solo.org'), 'utf8'), '* Last words\n');
    check('Quitting right after an edit saves it without any sync');

    console.log('\nToate cele ' + passed + ' verificări E2E au trecut.');
  } finally {
    if (electronApp) {
      try { await electronApp.evaluate(({ app }) => { app.quit(); }); } catch (e) { /* process may exit */ }
      try { await electronApp.close(); } catch (e) { /* already closed */ }
    }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) { /* locked files on Windows */ }
  }
})().catch(err => {
  console.error('✕ E2E failed:', err && err.stack || err);
  process.exit(1);
});
