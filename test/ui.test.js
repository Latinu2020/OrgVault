/* Teste de interfață în browser: prima pornire, butoane unice, texte. */
const fs = require('node:fs');
const os = require('node:os');
const assert = require('assert');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright-core');

// Servită ca http://localhost (interceptat): pe file:// Chromium citește uneori localStorage gol după reîncărcare.
const URL_APP = 'http://localhost:4599/index.html';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];
  let passed = 0;
  const check = (m) => { passed++; console.log('ok - ' + m); };
  const open = async (init) => {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 850 } });
    await ctx.route('http://localhost:4599/**', (route) => {
      const file = path.join(__dirname, '..', decodeURIComponent(new URL(route.request().url()).pathname));
      return fs.existsSync(file) ? route.fulfill({ path: file, contentType: TYPES[path.extname(file)] }) : route.fulfill({ status: 404, body: '' });
    });
    await ctx.route(/ytimg\.com|youtube-nocookie\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    if (init) await page.addInitScript(init);
    await page.goto(URL_APP);
    return page;
  };
  const visible = (page, sel) => page.locator(sel).isVisible();

  try {
    let page = await open();
    assert(await visible(page, '#welcome'), 'welcome on first launch');
    assert(await visible(page, '#welcomeOpen'));
    assert(await visible(page, '#welcomeCreate'));
    assert(await page.evaluate(() => {
      const b = document.getElementById('titlebar').getBoundingClientRect();
      const hit = document.elementFromPoint(b.width - 20, b.height / 2);
      return !document.getElementById('titlebar').closest('[inert]') && !(hit && hit.closest('#welcome'));
    }), 'window controls stay usable');
    await page.click('#welcomeExample');
    assert(!(await visible(page, '#welcome')));
    await page.reload();
    assert(!(await visible(page, '#welcome')), 'not shown twice');
    check('Welcome screen appears only on first launch');

    page = await open(() => { delete window.showDirectoryPicker; });
    assert(!(await visible(page, '#welcomeOpen')) && !(await visible(page, '#welcomeCreate')));
    assert(await visible(page, '#welcomeExample'));
    check('Without folder access only the example is offered');

    page = await open(() => {
      localStorage.setItem('orgvault.v1', JSON.stringify({ files: { 'A.org': '* a' }, active: 'A.org', panels: { left: false, right: false } }));
      window.showDirectoryPicker = () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' }));
    });
    assert(!(await visible(page, '#welcome')), 'existing users are not interrupted');
    for (const gone of ['#agendaBtn', '#graphBtn', '#langRo', '#newTabBtn', '#viewScmBtn', '#ribbonHelp', '#rpTabLinks', '#rpTabTags', '#ribbonExportHtml', '#ribbonExportPdf', '#downloadBtn']) {
      assert.strictEqual(await page.locator(gone).count(), 0, gone + ' removed');
    }
    assert(!(await visible(page, '#viewSwitchBtn')));
    check('Each action has a single visible button');

    for (const id of ['#rpPaneNote #outline', '#rpPaneNote #backlinks', '#rpPaneNote #tagCloud']) assert.strictEqual(await page.locator(id).count(), 1, id);
    assert.strictEqual(await page.locator('.rp-tab').count(), 2);
    await page.click('#themeBtn');
    assert(await visible(page, '#themePop'));
    await page.keyboard.press('Escape');
    await page.click('#ribbonScm');
    assert(await visible(page, '#scmView'));
    await page.click('#ribbonFiles');
    assert(await visible(page, '#explorerView'));
    check('Panels: note and calendar tabs, theme and Git from the ribbon');

    await page.click('#fileMenuBtn');
    assert(await visible(page, '#fileMenu'));
    for (const id of ['#openFolderMenuBtn', '#importOrgLabel', '#openFolderLabel']) assert(await visible(page, id), id);
    await page.keyboard.press('Escape');
    assert(!(await visible(page, '#fileMenu')));
    const download = page.waitForEvent('download');
    await page.click('#noteMenuBtn');
    await page.click('#menuDownloadBtn');
    assert.strictEqual((await download).suggestedFilename(), 'A.org');
    check('File menu works and download stays in the note menu');

    assert((await page.textContent('#hintText')).includes('browser'));
    await page.click('#ribbonAbout');
    assert((await page.textContent('#modalBody')).includes('Licența Apache 2.0 · © 2026 Florin Rotaru'));
    await page.keyboard.press('Escape');
    await page.click('#ribbonLang');
    assert.strictEqual(await page.getAttribute('[data-fmt="bold"]', 'title'), 'Bold (Ctrl+B)');
    await page.click('#ribbonAbout');
    const about = await page.textContent('#modalBody');
    assert(about.includes('Apache License 2.0 · © 2026 Florin Rotaru') && !/Versiunea|nota se deschide/.test(about), 'About is in one language');
    check('Text follows the language');

    page = await open();
    await page.evaluate(() => {
      window.__made = [];
      const file = { kind: 'file', getFile: async () => ({ text: async () => '* x' }), createWritable: async () => ({ write: async () => {}, close: async () => {} }) };
      const dir = { name: 'Notes', values: async function* () {}, getFileHandle: async () => file };
      window.showDirectoryPicker = async () => ({ name: 'Docs', getDirectoryHandle: async (n) => { window.__made.push(n); return dir; } });
    });
    await page.click('#welcomeCreate');
    await page.fill('#promptInput', '../bad');
    await page.click('#promptOk');
    assert(await visible(page, '#welcome'));
    assert.deepStrictEqual(await page.evaluate(() => window.__made), []);
    await page.click('#welcomeCreate');
    await page.fill('#promptInput', 'Notes');
    await page.click('#promptOk');
    await page.waitForSelector('#welcome', { state: 'hidden' });
    assert.deepStrictEqual(await page.evaluate(() => window.__made), ['Notes']);
    check('Create vault makes a named folder and rejects bad names');

    // ---- sticky notes ----
    const ctx = await browser.newContext({ viewport: { width: 360, height: 600 } });
    const st = await ctx.newPage();
    st.on('pageerror', (e) => errors.push(String(e)));
    await st.addInitScript(() => {
      window.orgvaultSticky = { get: async () => ({ id: '1', title: 'T', body: '- [x] gata\n- [ ] cu *tare*\n', color: 'yellow', mode: 'render' }),
        save: async (d) => { window.__saved = d; }, writeFile: async () => {}, closeWindow() {}, setAlwaysOnTop() {}, setCollapsed() {}, setOpacity() {} };
    });
    await st.goto(pathToFileURL(path.join(__dirname, '..', 'sticky.html')).href + '?id=1&lang=en');
    await st.waitForSelector('#stickyPreview strong');
    const color = (sel) => st.locator(sel).first().evaluate((e) => getComputedStyle(e).color);
    const paper = await st.evaluate(() => getComputedStyle(document.body).getPropertyValue('--st').trim());
    assert.strictEqual(paper, '#3b3410');
    assert.strictEqual(await color('#stickyPreview strong'), 'rgb(59, 52, 16)');
    assert.strictEqual(await color('#stickyPreview .org-task.done span'), 'rgb(59, 52, 16)');
    check('Sticky rendering stays readable on the note colour');

    // bara de mutare: pe toată lățimea, separată de câmpul de redenumire
    const grip = await st.evaluate(() => {
      const g = document.querySelector('.sticky-drag');
      if (!g) return null;
      const r = g.getBoundingClientRect();
      return { w: r.width, h: r.height, above: r.bottom <= document.getElementById('stickyTitle').getBoundingClientRect().top,
        region: getComputedStyle(g).getPropertyValue('-webkit-app-region') || getComputedStyle(g).getPropertyValue('app-region') };
    });
    assert(grip && grip.w === 360 && grip.h >= 14 && grip.above, 'sticky has its own drag bar: ' + JSON.stringify(grip));
    assert.strictEqual(grip.region, 'drag');
    check('Sticky window has a drag bar separate from rename');

    const web = await open(() => { delete window.showDirectoryPicker; });
    await web.click('#welcomeExample');
    await web.click('#ribbonSticky');
    const widgetBox = () => web.locator('.sticky-widget').boundingBox();
    const from = await widgetBox();
    await web.mouse.move(from.x + from.width / 2, from.y + 7);
    await web.mouse.down();
    await web.mouse.move(from.x + from.width / 2 + 90, from.y + 57, { steps: 5 });
    await web.mouse.up();
    const to = await widgetBox();
    assert.deepStrictEqual([Math.round(to.x - from.x), Math.round(to.y - from.y)], [90, 50]);
    check('Browser sticky is dragged by its bar');

    await st.click('#stickyColor');
    await st.click('#stickyPalette [data-color="green"]');
    assert.strictEqual(await st.getAttribute('body', 'data-color'), 'green');
    assert(!(await visible(st, '#stickyPalette')));
    check('Sticky colour is picked from a palette');

    await st.keyboard.press('Control+e');
    const set = (v) => st.evaluate((v) => { const e = document.getElementById('stickyEditor'); e.value = v; e.focus(); e.setSelectionRange(v.length, v.length); }, v);
    await set('- [x] unu');
    await st.keyboard.press('Enter');
    assert.strictEqual(await st.inputValue('#stickyEditor'), '- [x] unu\n- [ ] ');
    await st.keyboard.press('Enter');
    assert.strictEqual(await st.inputValue('#stickyEditor'), '- [x] unu\n');
    await set('- [ ] doi');
    await st.keyboard.press('Control+Enter');
    assert.strictEqual(await st.inputValue('#stickyEditor'), '- [X] doi');
    await set('abc');
    await st.evaluate(() => document.getElementById('stickyEditor').setSelectionRange(0, 3));
    await st.keyboard.press('Control+b');
    assert.strictEqual(await st.inputValue('#stickyEditor'), '*abc*');
    await st.click('#stickyLock');
    await set('- [ ] x');
    await st.keyboard.press('Control+Enter');
    assert.strictEqual(await st.inputValue('#stickyEditor'), '- [ ] x');
    check('Sticky editing shortcuts work and respect the lock');

    await st.click('#stickyLock');
    await set('* TODO apel');
    await st.click('#stickyRemindBtn');
    await st.fill('#stickyRemindAt', '2026-12-22T14:30');
    await st.click('#stickyRemindOk');
    assert.strictEqual(await st.inputValue('#stickyEditor'), '* TODO apel\nSCHEDULED: <2026-12-22 Tue 14:30>');
    check('Sticky reminder sets the date and time');

    // ---- mementouri ----
    page = await open(() => {
      window.__notes = [];
      window.Notification = class { static permission = 'granted'; constructor(title, o) { window.__notes.push([title, o.body]); } };
    });
    await page.clock.install({ time: new Date(2026, 11, 22, 14, 0) });
    await page.reload();
    await page.evaluate(() => { const w = document.getElementById('welcome'); if (!w.hidden) document.getElementById('welcomeExample').click(); });
    await page.keyboard.press('Control+e');
    await page.fill('#editor', '* TODO Sună la bancă\n');
    await page.click('#reminderBtn');
    await page.fill('#promptInput', '2026-12-22T14:30');
    await page.click('#promptOk');
    assert((await page.inputValue('#editor')).includes('SCHEDULED: <2026-12-22 Tue 14:30>'));
    assert.deepStrictEqual(await page.evaluate(() => window.__notes), []);
    await page.clock.fastForward('31:00');
    await page.clock.runFor(30000);
    assert.strictEqual((await page.evaluate(() => window.__notes)).length, 1, 'one notification');
    assert((await page.evaluate(() => window.__notes[0][0])).includes('Sună la bancă'));
    await page.clock.runFor(60000);
    assert.strictEqual(await page.evaluate(() => window.__notes.length), 1, 'not repeated');
    check('A task with a time sends one notification');

    // ---- arhivare și mutare ----
    const vault = (files, active) => ({ files, active, panels: { left: false, right: false } });
    const seed = vault({ 'P.org': '* DONE gata\n* TODO rămâne\n* TODO mută-mă\n', 'Q.org': '* q\n' }, 'P.org');
    page = await open('if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(seed)) + ')');
    const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('orgvault.v1')).files);
    await page.click('#noteMenuBtn');
    await page.click('#menuArchiveBtn');
    let f = await store();
    assert.strictEqual(f['P.org'], '* TODO rămâne\n* TODO mută-mă\n');
    assert(f['Arhiva.org'].includes('* DONE gata\n:PROPERTIES:\n:ARCHIVED_FROM: P.org'));
    await page.click('#ribbonKanban');
    await page.getByText('Tot vault-ul').click();
    assert(!(await page.textContent('#modalBody')).includes('gata'), 'archived tasks leave the board');
    await page.click('#modalClose');
    check('Finished tasks are archived and leave the board');

    await page.locator('#outline button', { hasText: 'mută-mă' }).click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Mută în altă notă…' }).click();
    await page.fill('#promptInput', 'Q');
    await page.click('#promptOk');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['Q.org'].includes('mută-mă'));
    f = await store();
    assert.strictEqual(f['Q.org'], '* q\n* TODO mută-mă\n');
    assert.strictEqual(f['P.org'], '* TODO rămâne\n');
    await page.locator('.toast-action', { hasText: 'Anulează' }).last().click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['Q.org'] === '* q\n');
    assert.strictEqual((await store())['P.org'], '* TODO rămâne\n* TODO mută-mă\n');
    check('A task can be moved to another note and the move undone');

    // ---- amânare memento ----
    page = await open(() => { window.Notification = class { static permission = 'granted'; constructor() { window.__n = (window.__n || 0) + 1; } }; });
    await page.clock.install({ time: new Date(2026, 11, 22, 14, 0) });
    await page.reload();
    await page.evaluate(() => { const w = document.getElementById('welcome'); if (!w.hidden) document.getElementById('welcomeExample').click(); });
    await page.keyboard.press('Control+e');
    await page.fill('#editor', '* TODO apel\nSCHEDULED: <2026-12-22 Tue 14:01>\n');
    await page.clock.runFor(90000);
    assert.strictEqual(await page.evaluate(() => window.__n), 1);
    await page.clock.runFor(120000);
    await page.getByRole('button', { name: '+10 min' }).click();
    await page.clock.runFor(9 * 60000);
    assert.strictEqual(await page.evaluate(() => window.__n), 1, 'not early');
    await page.clock.runFor(2 * 60000);
    assert.strictEqual(await page.evaluate(() => window.__n), 2, 'rings again');
    check('A reminder stays on screen and can be snoozed');

    // ---- sincronizare automată (puntea desktop este simulată) ----
    page = await open(() => {
      localStorage.setItem('orgvault.vaultRoot', '/v');
      localStorage.setItem('orgvault.autosync', '1');
      window.__sync = 0; window.__state = 'ok';
      window.orgvaultElectron = { openVault: async () => ({ root: '/v', files: [{ path: 'A.org', content: '* a\n' }] }), writeVaultFile: async () => true,
        gitStatus: async () => ({ isRepo: false }), gitAutoSync: async () => { window.__sync++; return { state: window.__state, files: ['A.org'], pulled: false }; },
        minimize() {}, toggleMaximize() {}, close() {} };
    });
    await page.clock.install({ time: new Date(2026, 11, 22, 14, 0) });
    await page.reload();
    await page.waitForFunction(() => window.__sync === 1);
    assert((await page.textContent('#syncStatus')).includes('sincronizat'));
    await page.keyboard.press('Control+e');
    await page.fill('#editor', '* a\nb\n');
    await page.clock.runFor(30000);
    assert.strictEqual(await page.evaluate(() => window.__sync), 1, 'waits while typing');
    await page.clock.runFor(35000);
    assert.strictEqual(await page.evaluate(() => window.__sync), 2, 'syncs after a minute of quiet');
    await page.evaluate(() => { window.__state = 'conflict'; });
    await page.clock.runFor(5 * 60000);
    assert((await page.textContent('#syncStatus')).includes('conflict'));
    check('Auto-sync runs at start, after editing and reports conflicts');

    // cu folder, notele sunt pe disc, dar sticky notes doar în memorie
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    const typeMore = async () => { await page.fill('#editor', '* a\nc\n'); await page.clock.runFor(1500); return page.textContent('#saveStatus'); };
    assert(!/Nesalvat|Not saved/.test(await typeMore()), 'no stickies: the note is on disk');
    await page.evaluate(() => document.getElementById('ribbonSticky').click());
    assert(/Nesalvat|Not saved/.test(await typeMore()), await page.textContent('#saveStatus'));
    check('A full storage is reported when sticky notes exist');

    page = await open(() => {
      localStorage.setItem('orgvault.vaultRoot', '/v');
      localStorage.setItem('orgvault.autosync', '1');
      window.__disk = '* a\n'; window.__slow = false;
      window.orgvaultElectron = { openVault: async () => ({ root: '/v', files: [{ path: 'A.org', content: window.__disk }] }),
        writeVaultFile: async (rel, c) => { window.__disk = c; return true; }, gitStatus: async () => ({ isRepo: false }),
        gitAutoSync: () => new Promise((done) => { if (!window.__slow) return done({ state: 'ok' }); window.__finish = () => { window.__disk = '* a\n* de pe telefon\n'; done({ state: 'ok', pulled: true }); }; }),
        minimize() {}, toggleMaximize() {}, close() {} };
    });
    await page.clock.install({ time: new Date(2026, 11, 22, 14, 0) });
    await page.reload();
    await page.waitForSelector('#editor', { state: 'attached' });
    await page.keyboard.press('Control+e');
    await page.evaluate(() => { window.__slow = true; });
    await page.clock.runFor(5 * 60000 + 1000);
    await page.fill('#editor', '* a\n* scris acum\n');
    await page.clock.runFor(3000);
    assert.strictEqual(await page.evaluate(() => window.__disk), '* a\n', 'no write while syncing');
    await page.evaluate(() => window.__finish());
    await page.clock.runFor(3000);
    assert.strictEqual(await page.inputValue('#editor'), '* a\n* scris acum\n');
    assert.strictEqual(await page.evaluate(() => window.__disk), '* a\n* scris acum\n');
    assert((await page.evaluate(() => localStorage.getItem('orgvault.history.v1'))).includes('de pe telefon'), 'other version is kept');
    assert((await page.textContent('#toasts')).includes('Istoric'));
    check('Typing during a sync loses neither version');

    // ---- temă, fonturi, sunet și notificare ----
    page = await open(() => {
      window.__tones = 0;
      window.AudioContext = class { constructor() { this.currentTime = 0; this.destination = {}; } resume() {}
        createOscillator() { return { frequency: {}, connect() {}, start() { window.__tones++; }, stop() {} }; }
        createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } };
      window.__sent = [];
      window.orgvaultElectron = { notify: (d) => window.__sent.push(d), onReminderOpen: (cb) => { window.__open = cb; }, showWindow() {}, minimize() {}, toggleMaximize() {}, close() {} };
    });
    await page.clock.install({ time: new Date(2026, 11, 22, 14, 0) });
    await page.reload();
    await page.evaluate(() => { const w = document.getElementById('welcome'); if (!w.hidden) document.getElementById('welcomeExample').click(); });
    assert.strictEqual(await page.getAttribute('html', 'data-theme'), 'obsidian');
    const fontOk = () => page.evaluate(async () => (await document.fonts.load('14px "Inter Variable"', 'șț')).length > 0);
    assert(await fontOk(), 'bundled font loads, with Romanian letters');
    assert((await page.evaluate(() => getComputedStyle(document.body).fontFamily)).includes('Inter Variable'));
    await page.click('#ribbonSettings');
    await page.selectOption('#fontSelect', 'nunito');
    assert((await page.evaluate(() => getComputedStyle(document.body).fontFamily)).includes('Nunito Sans Variable'));
    await page.click('.settings-nav [data-sec="notes"]');
    assert.strictEqual(await page.locator('.settings-sec:visible').count(), 1, 'one section at a time');
    assert.strictEqual(await page.locator('#soundChk').evaluate((e) => e.offsetWidth), 36, 'switch');
    await page.click('#testNotifyBtn');
    assert(await page.evaluate(() => window.__tones) > 0, 'chime');
    assert.strictEqual(await page.evaluate(() => window.__sent.length), 1);
    assert.strictEqual(await page.evaluate(() => window.__sent[0].silent), true, 'no second system sound');
    await page.uncheck('#soundChk');
    await page.evaluate(() => { window.__tones = 0; });
    await page.click('#testNotifyBtn');
    assert.strictEqual(await page.evaluate(() => window.__tones), 0);
    await page.click('#modalClose');
    check('New theme, bundled fonts, reminder sound and system notification');

    // ---- planificare și kanban ----
    const tasks = '* TODO veche\nSCHEDULED: <2026-12-20 Sun>\n* TODO de azi :lucru:\nSCHEDULED: <2026-12-22 Tue 16:00>\n* TODO [#A] liberă\n- [X] x\n- [ ] y\n* DONE gata\n';
    const s2 = { files: { 'T.org': tasks }, active: 'T.org', panels: { left: false, right: false } };
    page = await open('if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(s2)) + ')');
    await page.clock.install({ time: new Date(2026, 11, 22, 9, 0) });
    await page.reload();
    const text = () => page.evaluate(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['T.org']);
    const col = (id) => page.locator('#modalBody .plan-col[data-bucket="' + id + '"] .kb-title').allTextContents();
    await page.click('#ribbonPlan');
    assert.deepStrictEqual(await col('late'), ['veche']);
    assert.deepStrictEqual(await col('today'), ['de azi']);
    assert.deepStrictEqual(await col('none'), ['liberă']);
    await page.locator('.plan-col[data-bucket="none"] .kb-card').getByRole('button', { name: 'Mâine' }).click();
    assert((await text()).includes('* TODO [#A] liberă\nSCHEDULED: <2026-12-23 Wed>'));
    assert.deepStrictEqual(await col('tomorrow'), ['liberă']);
    await page.locator('.plan-col[data-bucket="late"] .kb-card').dragTo(page.locator('.plan-col[data-bucket="today"]'));
    assert((await text()).includes('* TODO veche\nSCHEDULED: <2026-12-22 Tue>'));
    check('Planning view schedules tasks by button and drag');

    await page.click('#modalClose');
    await page.click('#ribbonKanban');
    await page.fill('#kbSearch', 'lucru');
    assert.deepStrictEqual(await page.locator('#modalBody .kb-card .kb-title').allTextContents(), ['de azi']);
    await page.fill('#kbSearch', '');
    const card = page.locator('.kb-card', { hasText: 'liberă' });
    assert((await card.textContent()).includes('1/2'), 'checklist progress');
    await card.getByRole('button', { name: 'Mută la dreapta' }).click();
    assert((await text()).includes('* DOING [#A] liberă'));
    check('Kanban can search, shows progress and moves cards with buttons');

    // ---- export ----
    page = await open();
    await page.evaluate(() => { document.getElementById('welcomeExample').click(); });
    await page.click('#ribbonFiles').catch(() => {});
    const exportVia = async (label) => {
      const [dl] = await Promise.all([page.waitForEvent('download'), (async () => {
        await page.click('#noteMenuBtn'); await page.click(label);
      })()]);
      return require('fs').readFileSync(await dl.path()).toString('latin1');
    };
    const html = await exportVia('#menuExportHtmlBtn');
    assert(html.includes('@page{size:A4}') && html.includes('break-after:avoid'));
    const docx = await exportVia('#menuExportWordBtn');
    assert(docx.includes('word/footer1.xml') && docx.includes('NUMPAGES'));
    check('HTML and Word exports carry page layout and numbering');
    page = await open(() => localStorage.setItem('orgvault.v1', JSON.stringify({ files: { 'P.org': "[[Ana's & co.png]]\n", "Ana's & co.png": 'data:image/png;base64,QUJD' }, active: 'P.org' })));
    assert((await exportVia('#menuExportHtmlBtn')).includes('src="data:image/png;base64,QUJD"'));
    check('Exports include pictures with an apostrophe in the name');

    // ---- linkuri, foldere, numărătoare ----
    const lf = { files: { 'A.org': '- [[id:abc-123]]\n- [[Tinta#Capitol]]\n- [[Tinta|alias]]\n- [[*Local]]\n- [[file:Proiecte/Tinta.org]]\n* Local\n', 'Proiecte/Tinta.org': '* Capitol\n:PROPERTIES:\n:ID: abc-123\n:END:\n' }, active: 'A.org', tabs: ['A.org'], panels: { left: false, right: false } };
    page = await open('if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(lf)) + ')');
    const openA = () => page.locator('#fileList .file-item[title="A.org"]').click();
    for (const [i, want] of [[0, 'Tinta'], [1, 'Tinta'], [2, 'Tinta'], [3, 'A'], [4, 'Tinta']]) {
      await openA();
      await page.locator('#preview a.org-link').nth(i).click();
      await page.waitForTimeout(80);
      assert.strictEqual(await page.title(), 'OrgVault — ' + want, 'link ' + i);
      assert(await page.locator('#promptOverlay').isHidden(), 'link ' + i + ' does not offer to create a note');
    }
    await openA();
    await page.keyboard.press('Control+e');
    const at = await page.evaluate(() => { const e = document.getElementById('editor'); const i = e.value.indexOf('Tinta|'); e.focus(); e.setSelectionRange(i, i); return i; });
    assert(at > 0);
    await page.dispatchEvent('#editor', 'click', { ctrlKey: true });
    assert.strictEqual(await page.title(), 'OrgVault — Tinta');
    check('Every link form opens its note, also with Ctrl+click in the editor');

    assert.strictEqual(await page.textContent('#vaultStats'), '2 notițe · 1 folder');
    await page.click('#newFolderBtn');
    await page.fill('#promptInput', 'Arhivă/2027');
    await page.click('#promptOk');
    assert.strictEqual(await page.locator('#fileList summary[data-path="Arhivă/2027/"]').count(), 1);
    assert.strictEqual(await page.textContent('#vaultStats'), '2 notițe · 3 foldere');
    assert((await page.evaluate(() => JSON.parse(localStorage.getItem('orgvault.v1')).folders)).includes('Arhivă/2027/'), 'empty folder is saved');
    await page.reload();
    await page.locator('#fileList summary[data-path="Arhivă/"]').waitFor({ state: 'attached', timeout: 5000 });
    await page.locator('#fileList summary[data-path="Arhivă/"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Șterge folderul' }).click();
    await page.click('#promptOk');
    await page.waitForFunction(() => document.getElementById('vaultStats').textContent === '2 notițe · 1 folder');
    check('Empty folders can be created, persist and be deleted; notes are counted');

    // ---- dataview și graf ----
    const gv = { files: { 'A.org': '#+BEGIN_DATAVIEW\nTASK\nFROM "B"\n#+END_DATAVIEW\n#+BEGIN_DATAVIEW\nTABLE tasks\n#+END_DATAVIEW\n[[B]]\n', 'p/B.org': '* TODO unu\n* TODO doi\n', 'C.org': '* c\n', 'D.org': '* d\n', 'E.org': '* e\n', 'F.org': '* f\n' }, active: 'A.org', tabs: ['A.org'], panels: { left: false, right: false } };
    page = await open('if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(gv)) + ')');
    await page.locator('#preview .dv-check').first().click();
    assert((await page.evaluate(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['p/B.org'])).includes('* DONE unu'));
    const names = () => page.locator('#preview .dv-table tbody tr:visible td:first-child').allTextContents();
    await page.locator('#preview .dv-table th', { hasText: 'Deschise' }).click();
    await page.locator('#preview .dv-table th', { hasText: 'Deschise' }).click();
    assert.strictEqual((await names())[0], 'B', 'sorted by column, descending');
    await page.fill('#preview .dv-filter', 'C');
    assert.deepStrictEqual(await names(), ['C']);
    assert.strictEqual(await page.locator('.table-toolbar:visible').count(), 0);
    check('Dataview tasks can be ticked and tables sorted and filtered');

    await page.click('#ribbonGraph');
    const nodes = () => page.locator('#modalBody .graph-node:visible').count();
    assert.strictEqual(await nodes(), 6);
    await page.check('#graphLocal');
    assert.strictEqual(await nodes(), 2);
    await page.uncheck('#graphLocal');
    await page.uncheck('#graphOrphans');
    assert.strictEqual(await nodes(), 2);
    await page.check('#graphOrphans');
    await page.fill('#graphSearch', 'C');
    assert.strictEqual(await page.locator('#modalBody .graph-node.dim').count(), 5);
    await page.fill('#graphSearch', '');
    const circle = page.locator('#modalBody .graph-node[data-name="C.org"] circle');
    const before = await circle.getAttribute('cx');
    const box = await circle.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    await page.mouse.move(box.x + 80, box.y + 40, { steps: 4 }); await page.mouse.up();
    assert.notStrictEqual(await circle.getAttribute('cx'), before, 'node dragged');
    assert(!(await page.locator('#modalOverlay').isHidden()), 'dragging does not open the note');
    await page.locator('#modalBody .graph-node[data-name="C.org"] circle').click();
    assert.strictEqual(await page.title(), 'OrgVault — C');
    check('Graph filters, searches, drags and opens notes');

    await page.click('#ribbonGraph');
    const dotColors = await page.locator('#modalBody .graph-legend i').evaluateAll((l) => l.map((d) => d.style.backgroundColor || d.style.background));
    const fill = (n) => page.locator('#modalBody .graph-node[data-name="' + n + '"] circle').evaluate((c) => c.style.fill);
    assert.strictEqual(await fill('D.org'), dotColors[0], 'root colour matches the legend');
    assert.strictEqual(await fill('p/B.org'), dotColors[1], 'folder colour matches the legend');
    await page.keyboard.press('Escape');

    const rn = { files: { 'A.org': '[[file:p/B.org]] [[B::*unu][x]] [[B#unu]] [[B|y]]', 'p/B.org': '* unu\n' }, active: 'p/B.org', tabs: ['p/B.org'] };
    page = await open('if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(rn)) + ')');
    await page.keyboard.press('F2');
    await page.fill('#promptInput', 'p/Z');
    await page.click('#promptOk');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['p/Z.org'] != null);
    assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['A.org']), '[[file:p/Z.org]] [[Z::*unu][x]] [[Z#unu]] [[Z|y]]');
    check('Renaming a note keeps every link form pointing to it');

    // ---- imagini, video, import de folder, calendar ----
    const md = { files: { 'A.org': '* TODO Predare\nSCHEDULED: <2027-01-05 Tue 10:00>\n\nhttps://youtu.be/dQw4w9WgXcQ\n' }, active: 'A.org', tabs: ['A.org'], panels: { left: false, right: false } };
    page = await open('if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(md)) + ')');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDK+mmZwAAAABJRU5ErkJggg==', 'base64');
    await page.setInputFiles('#insertImage', { name: 'poza mea.png', mimeType: 'image/png', buffer: png });
    await page.waitForFunction(() => { const i = document.querySelector('#preview img.org-image'); return i && i.naturalWidth === 2; });
    assert.strictEqual(await page.title(), 'OrgVault — A');
    await page.click('#preview img.org-image');
    assert.strictEqual(await page.locator('.lightbox img').count(), 1);
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.locator('.lightbox').count(), 0);
    await page.evaluate((b64) => {
      const dt = new DataTransfer();
      dt.items.add(new File([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], 'lipita.png', { type: 'image/png' }));
      document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    }, png.toString('base64'));
    await page.waitForFunction(() => document.querySelectorAll('#preview img.org-image').length === 2);
    assert.strictEqual(await page.locator('#outgoingLinks', { hasText: 'assets/' }).count(), 0, 'pictures are not listed as note links');
    check('Pictures can be inserted or pasted, previewed and enlarged');

    await page.click('#preview .org-video-play');
    assert.strictEqual(await page.locator('#preview .org-video iframe').getAttribute('src'), 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1');
    assert(await page.evaluate(async () => {
      const pictures = () => document.querySelectorAll('#preview img.org-image').length, before = pictures();
      const dt = new DataTransfer();
      dt.items.add(new File(['x'], 'alta.png', { type: 'image/png' }));
      document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      while (pictures() === before) await new Promise((r) => setTimeout(r, 1));
      document.querySelector('#preview .org-video-play').click();
      await new Promise((r) => setTimeout(r, 400));
      return !!document.querySelector('#preview .org-video iframe');
    }), 'the player stays after a picture is pasted');
    check('A YouTube link shows a preview and plays in the note');

    const obsRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'obs-'));
    const dir = path.join(obsRoot, 'Obsidian');
    fs.mkdirSync(path.join(dir, 'Proiecte', 'img'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.obsidian'));
    fs.writeFileSync(path.join(dir, '.obsidian', 'x.json'), '{}');
    fs.writeFileSync(path.join(dir, 'Proiecte', 'Casa.md'), '# Casa\n\n![[plan.png|200]]\n');
    fs.writeFileSync(path.join(dir, 'Proiecte', 'img', 'plan.png'), png);
    await page.setInputFiles('#importFolder', dir);
    await page.waitForFunction(() => { const i = document.querySelector('#preview img.org-image'); return document.title === 'OrgVault — Casa' && i && i.naturalWidth === 2; });
    assert.strictEqual(await page.locator('#fileList summary[data-path="Obsidian/Proiecte/"]').count(), 1);
    assert.strictEqual(await page.locator('#preview img.org-image').evaluate((i) => i.style.width), '200px');
    fs.rmSync(obsRoot, { recursive: true, force: true });
    check('Importing an Obsidian folder keeps folders and pictures');

    await page.keyboard.press('Control+e');
    await page.evaluate(() => {
      const e = document.getElementById('editor'); e.value = '|a|bbbbbb|\n|-\n|cccc|d|\n'; e.focus(); e.setSelectionRange(e.value.length, e.value.length); e.dispatchEvent(new Event('input'));
    });
    await page.click('#alignTablesBtn');
    assert.strictEqual(await page.inputValue('#editor'), '| a    | bbbbbb |\n|------+--------|\n| cccc | d      |\n');
    await page.evaluate(() => {
      const dt = new DataTransfer(); dt.setData('text/plain', 'Nume\tSumă\nUșă\t1200\n'); dt.setData('text/html', '<table></table>');
      const e = document.getElementById('editor'); e.value = ''; e.focus(); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    });
    assert.strictEqual(await page.inputValue('#editor'), '| Nume | Sumă |\n|------+------|\n| Ușă  | 1200 |\n');
    await page.setInputFiles('#insertImage', { name: 't.csv', mimeType: 'text/csv', buffer: Buffer.from('x;y\n1;2\n') });
    await page.waitForFunction(() => document.getElementById('editor').value.includes('| 1   | 2   |'));
    check('Tables align, paste from Excel and load from CSV');
    await page.keyboard.press('Control+e');

    await page.click('#ribbonPlan');
    const [icsFile] = await Promise.all([page.waitForEvent('download'), page.click('.plan-ics')]);
    const ics = fs.readFileSync(await icsFile.path(), 'utf8');
    assert(ics.includes('DTSTART:20270105T100000') && ics.includes('SUMMARY:Predare'));
    await page.keyboard.press('Escape');
    check('Dated tasks export to an .ics calendar');

    // ---- o singură limbă ----
    const two = { files: { 'A.org': '* x\n' }, active: 'A.org', tabs: ['A.org'], panels: { left: true, right: true } };
    page = await open('localStorage.setItem("orgvault.lang", "en"); if (!localStorage.getItem("orgvault.v1")) localStorage.setItem("orgvault.v1", ' + JSON.stringify(JSON.stringify(two)) + ')');
    const leftovers = () => page.evaluate(() => {
      const bad = /[ăâîșțĂÂÎȘȚ]|\b(Editeaz|Cauta|Sterge|Salveaza|Titlu|element|Linkuri|Dosar)\b| \/ (Edit|Close|Search|Theme|Settings|Save|Collapse)/;
      const out = [];
      document.querySelectorAll('[title],[aria-label],[placeholder]').forEach((e) => { if (e.closest('#preview,#fileList .file-row')) return; ['title', 'aria-label', 'placeholder'].forEach((a) => { if (bad.test(e.getAttribute(a) || '')) out.push(e.getAttribute(a)); }); });
      document.querySelectorAll('button,label,.slash-item,.side-heading,h2,h3').forEach((e) => { if (e.getClientRects().length && bad.test(e.textContent)) out.push(e.textContent.trim()); });
      return out;
    });
    assert.deepStrictEqual(await leftovers(), []);
    await page.keyboard.press('Control+e');
    await page.click('#editor'); await page.keyboard.press('Control+End'); await page.keyboard.type('/');
    assert.deepStrictEqual(await leftovers(), []);
    check('The English interface has no Romanian left in it');

    // ---- canvas: fișiere ----
    page = await open(() => { delete window.showDirectoryPicker; });
    await page.click('#welcomeExample');
    await page.click('#ribbonFiles');
    const canvasData = () => page.evaluate(() => JSON.parse(localStorage.getItem('orgvault.v1')));
    await page.click('#fileMenuBtn');
    await page.click('#newCanvasBtn');
    assert(await visible(page, '#canvasHost'));
    assert(!(await visible(page, '#workspace')) && !(await visible(page, '#topbar')));
    assert.strictEqual(await page.locator('#tabs .tab.active .tab-title').textContent(), 'Canvas');
    assert.strictEqual(await page.locator('.file-item[title="Canvas.canvas"]').count(), 1);
    await page.click('#fileMenuBtn');
    await page.click('#newCanvasBtn');
    assert.deepStrictEqual(Object.keys((await canvasData()).canvases).sort(), ['Canvas 2.canvas', 'Canvas.canvas']);
    await page.reload();
    assert(await visible(page, '#canvasHost'), 'canvas open again after reload');
    await page.locator('.file-item[title$=".org"]').first().click();
    assert(!(await visible(page, '#canvasHost')) && await visible(page, '#workspace'));
    await page.fill('#search', 'canvas');
    await page.waitForTimeout(250);
    assert.strictEqual(await page.locator('#searchResults button').count(), 0, 'canvas is not a note');
    await page.fill('#search', '');
    await page.waitForTimeout(250);
    await page.locator('.file-item[title="Canvas 2.canvas"]').click({ button: 'right' });
    await page.click('.ctx-item:has-text("Rename")').catch(() => page.click('.ctx-item:has-text("Redenumește")'));
    await page.fill('#promptInput', 'Idei');
    await page.click('#promptOk');
    await page.waitForFunction(() => !!document.querySelector('.file-item[title="Idei.canvas"]'));
    await page.locator('.file-item[title="Idei.canvas"]').click({ button: 'right' });
    await page.locator('.ctx-item.danger').click();
    await page.click('#promptOk');
    await page.waitForFunction(() => !document.querySelector('.file-item[title="Idei.canvas"]'));
    await page.locator('.toast button').first().click();
    await page.waitForFunction(() => !!document.querySelector('.file-item[title="Idei.canvas"]'));
    check('Canvases are created, listed, renamed, deleted and restored');

    await page.evaluate(() => {
      const st = JSON.parse(localStorage.getItem('orgvault.v1'));
      st.canvases['Stricat.canvas'] = '{';
      localStorage.setItem('orgvault.v1', JSON.stringify(st));
    });
    await page.reload();
    await page.locator('.file-item[title="Stricat.canvas"]').click();
    assert(await visible(page, '.canvas-error'));
    assert.strictEqual((await canvasData()).canvases['Stricat.canvas'], '{');
    check('A broken canvas shows an error and is left untouched');

    // ---- canvas: afișare și mutare ----
    const openBoard = async (doc) => {
      await page.evaluate((doc) => {
        const st = JSON.parse(localStorage.getItem('orgvault.v1'));
        st.canvases = { 'Board.canvas': JSON.stringify(doc) }; st.files['A.org'] = '#+TITLE: A\n\n* Titlu din nota\n';
        st.activeCanvas = 'Board.canvas'; st.tabs = ['Board.canvas'];
        localStorage.setItem('orgvault.v1', JSON.stringify(st));
      }, doc);
      await page.reload();
      await page.waitForSelector('#canvasHost .cv');
    };
    const saved = async () => JSON.parse((await canvasData()).canvases['Board.canvas']);
    const nodeOf = async (id) => (await saved()).nodes.find((n) => n.id === id);
    const cvCard = (id) => page.locator('.cv-node[data-id="' + id + '"]');
    const dragBy = async (x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 6 }); await page.mouse.up(); };
    const rect = (x, y, width, height) => ({ x, y, width, height });
    await openBoard({ nodes: [
      { id: 'g', type: 'group', label: 'Grup', ...rect(280, 180, 300, 200) },
      { id: 't', type: 'text', text: 'Salut **tare**\n\n<img src=x onerror="window.__pwn=1">\n\n[rau](javascript:window.__pwn=2)', ...rect(0, 0, 220, 140) },
      { id: 'f', type: 'file', file: 'A.org', ...rect(300, 0, 220, 120) },
      { id: 'l', type: 'link', url: 'https://example.com', ...rect(0, 220, 220, 100) },
      { id: 'm', type: 'file', file: 'nu.org', ...rect(300, 220, 200, 100) }],
      edges: [{ id: 'e', fromNode: 't', fromSide: 'right', toNode: 'f', toSide: 'left', label: 'vezi', color: '4' }] });
    assert.strictEqual(await page.locator('.cv-node').count(), 5);
    assert.strictEqual(await page.locator('path.cv-edge').count(), 1);
    assert.strictEqual(await cvCard('t').locator('strong').textContent(), 'tare');
    assert(!(await cvCard('t').textContent()).includes('Notă importată'));
    assert((await cvCard('f').textContent()).includes('Titlu din nota'));
    assert((await cvCard('m').getAttribute('class')).includes('cv-missing'));
    for (const a of await cvCard('t').locator('a').all()) { assert(!String(await a.getAttribute('href')).startsWith('javascript:')); await a.click(); }
    assert.strictEqual(await page.evaluate(() => window.__pwn), undefined);
    check('Canvas shows text, note, link, group and arrows safely');

    await openBoard(await saved());
    let b = await cvCard('l').boundingBox();
    await dragBy(b.x + 60, b.y + 15, 90, 50);
    assert.deepStrictEqual([(await nodeOf('l')).x, (await nodeOf('l')).y], [90, 270]);
    b = await cvCard('l').locator('.cv-resize').boundingBox();
    await dragBy(b.x + b.width / 2, b.y + b.height / 2, 40, 20);
    assert.deepStrictEqual([(await nodeOf('l')).width, (await nodeOf('l')).height], [260, 120]);
    b = await cvCard('g').boundingBox();
    await dragBy(b.x + b.width - 30, b.y + b.height - 8, -20, 10);
    assert.deepStrictEqual([(await nodeOf('g')).x, (await nodeOf('m')).x, (await nodeOf('m')).y, (await nodeOf('t')).x], [260, 280, 230, 0]);
    const scale = () => page.getAttribute('.cv', 'data-scale').then(Number);
    b = await page.locator('.cv').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    const k0 = await scale();
    await page.keyboard.down('Control'); await page.mouse.wheel(0, -300); await page.keyboard.up('Control');
    await page.waitForFunction((k) => Number(document.querySelector('.cv').dataset.scale) > k, k0);
    for (let i = 0; i < 8; i++) await page.mouse.wheel(0, 500);
    await page.click('.cv-fit');
    const area = await page.locator('.cv').boundingBox();
    for (const c of await page.locator('.cv-node').all()) {
      const r = await c.boundingBox();
      assert(r.x >= area.x && r.y >= area.y && r.x + r.width <= area.x + area.width + 1 && r.y + r.height <= area.y + area.height + 1, 'fit shows every card');
    }
    check('Canvas cards are moved, resized, grouped, zoomed and fitted with the mouse');

    // ---- canvas: editare ----
    await page.evaluate(() => localStorage.setItem('orgvault.lang', 'en'));
    await openBoard({ nodes: [], edges: [] });
    for (const label of ['Text', 'Note', 'Picture', 'Link', 'Group']) assert.strictEqual(await page.locator('.cv-dock button[aria-label="' + label + '"]').count(), 1, label);
    assert(await visible(page, '.cv-hint'), 'an empty board says how to start');
    let area2 = await page.locator('.cv').boundingBox();
    await page.mouse.dblclick(area2.x + 150, area2.y + 150);
    await page.keyboard.type('unu doi');
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.locator('.cv textarea').count(), 0);
    let made = (await saved()).nodes;
    assert.deepStrictEqual([made.length, made[0].type, made[0].text], [1, 'text', 'unu doi']);
    const idOne = made[0].id;
    // în editare, tragerea selectează text și nu mută cardul
    await cvCard(idOne).dblclick();
    let t = await page.locator('.cv textarea').boundingBox();
    await dragBy(t.x + 5, t.y + 12, 60, 0);
    assert((await page.evaluate(() => document.activeElement.selectionEnd - document.activeElement.selectionStart)) > 0);
    await page.keyboard.press('Escape');
    assert.strictEqual((await nodeOf(idOne)).x, made[0].x);
    await page.mouse.dblclick(area2.x + 600, area2.y + 150);
    await page.keyboard.type('trei');
    await page.mouse.click(area2.x + 450, area2.y + 450);
    const idTwo = (await saved()).nodes[1].id;
    check('Canvas text cards are written with a double click');

    // săgeată trasă din punctul de pe margine
    await cvCard(idOne).hover();
    t = await cvCard(idOne).locator('.cv-port-right').boundingBox();
    let dest = await cvCard(idTwo).boundingBox();
    await page.mouse.move(t.x + 6, t.y + 6); await page.mouse.down();
    await page.mouse.move(dest.x + 10, dest.y + dest.height / 2, { steps: 8 }); await page.mouse.up();
    let edge = (await saved()).edges[0];
    assert.deepStrictEqual([edge.fromNode, edge.fromSide, edge.toNode, edge.toSide], [idOne, 'right', idTwo, 'left']);
    const hit = await page.evaluate(() => { const p = document.querySelector('.cv-edge'); const q = p.getPointAtLength(p.getTotalLength() / 2); const m = p.getScreenCTM(); return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }; });
    await page.mouse.dblclick(hit.x, hit.y);
    await page.fill('#promptInput', 'duce la');
    await page.click('#promptOk');
    await page.waitForSelector('.cv-edge-label');
    assert.strictEqual((await saved()).edges[0].label, 'duce la');
    await cvCard(idOne).click({ position: { x: 20, y: 20 } });
    await page.click('.cv-paint'); await page.click('.cv-color[data-color="3"]');
    assert.strictEqual((await nodeOf(idOne)).color, '3');
    check('Canvas arrows are drawn, labelled and cards coloured');

    // alte carduri: notă, link, grup, notă trasă din explorator
    await page.click('.cv-dock button[aria-label="Note"]');
    await page.fill('.cv-picker-input', 'a');
    assert.strictEqual(await page.locator('.cv-picker-row.cv-on .cv-picker-name').textContent(), 'A');
    await page.keyboard.press('Enter');
    await page.click('.cv-dock button[aria-label="Link"]');
    await page.fill('#promptInput', 'example.com'); await page.click('#promptOk');
    await page.click('.cv-dock button[aria-label="Group"]');
    await page.waitForFunction(() => document.querySelectorAll('.cv-node').length === 5);
    assert.deepStrictEqual((await saved()).nodes.map((n) => n.type).sort(), ['file', 'group', 'link', 'text', 'text']);
    assert.strictEqual((await saved()).nodes.find((n) => n.type === 'file').file, 'A.org');
    assert.strictEqual((await saved()).nodes.find((n) => n.type === 'link').url, 'https://example.com');
    await page.locator('.file-item[title="A.org"]').dragTo(page.locator('.cv'), { targetPosition: { x: 80, y: 80 } });
    assert.strictEqual((await saved()).nodes.filter((n) => n.file === 'A.org').length, 2);
    // imagine trasă din calculator: copiată în vault și pusă pe tablă
    await page.evaluate(() => {
      const dt = new DataTransfer();
      dt.items.add(new File([new Uint8Array([137, 80, 78, 71])], 'poza.png', { type: 'image/png' }));
      const cv = document.querySelector('.cv'), r = cv.getBoundingClientRect();
      cv.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.x + 100, clientY: r.y + 300 }));
    });
    await page.waitForFunction(() => /assets\/[^"]*poza\.png/.test(localStorage.getItem('orgvault.v1')) && document.querySelectorAll('.cv-node').length === 7);
    check('Canvas takes notes, links, groups and pictures');

    // ---- canvas: aspect și lucru rapid ----
    await openBoard({ nodes: [], edges: [] });
    area2 = await page.locator('.cv').boundingBox();
    await page.mouse.dblclick(area2.x + 200, area2.y + 200);
    const face = (sel) => page.evaluate((sel) => { const c = getComputedStyle(document.querySelector(sel)); return [c.fontFamily, c.fontSize, c.lineHeight, c.paddingLeft, c.color]; }, sel);
    const writing = await face('.cv textarea');
    await page.keyboard.type('lapte\npâine\nouă\nmere\npere\nprune\nnuci\nmiere');
    await page.keyboard.press('Escape');
    assert.deepStrictEqual(await face('.cv-text .cv-body'), writing, 'text looks the same while writing and after');
    assert.strictEqual((await page.locator('.cv-text .cv-body').innerText()).trim().split('\n').length, 8, 'lines stay on their own rows');
    assert(await page.evaluate(() => { const b = document.querySelector('.cv-text .cv-body'); return b.scrollHeight <= b.clientHeight + 2; }), 'the card grew with the text');
    check('Text written in a card keeps its rows, font and size');

    const three = { nodes: [
      { id: 'a', type: 'text', text: '- [ ] unu\n- [x] doi', ...rect(0, 0, 160, 100), color: '1' }, { id: 'b', type: 'text', text: 'b', ...rect(230, 40, 160, 100) },
      { id: 'c', type: 'text', text: 'c', ...rect(37, 220, 160, 100), color: '#ffee88' }], edges: [{ id: 'e', fromNode: 'a', fromSide: 'right', toNode: 'b', toSide: 'left' }] };
    await openBoard(three);
    const bg = (id) => cvCard(id).evaluate((n) => getComputedStyle(n).backgroundColor);
    assert.notStrictEqual(await bg('a'), await bg('b'), 'a coloured card is tinted');
    assert.strictEqual(await cvCard('a').locator('.cv-body').evaluate((n) => getComputedStyle(n).backgroundColor), 'rgba(0, 0, 0, 0)');
    await cvCard('a').locator('input[type=checkbox]').first().click();
    assert.strictEqual((await nodeOf('a')).text, '- [x] unu\n- [x] doi');
    // prinderea la margine: 34 px spre stânga ajunge la 37 (aliniat cu a), cu Alt rămâne exact
    b = await cvCard('c').boundingBox();
    await dragBy(b.x + 80, b.y + 80, -34, 0);
    assert.strictEqual((await nodeOf('c')).x, 0);
    await page.keyboard.press('Control+z');
    await page.keyboard.down('Alt'); await dragBy(b.x + 80, b.y + 80, -34, 0); await page.keyboard.up('Alt');
    assert.strictEqual((await nodeOf('c')).x, 3);
    check('Cards snap into line with the others');

    await page.keyboard.press('Control+a');
    assert.strictEqual(await page.locator('.cv-node.cv-selected').count(), 3);
    await page.click('.cv-align'); await page.click('.cv-align-column');
    const column = (await saved()).nodes;
    assert.strictEqual(new Set(column.map((n) => n.x)).size, 1);
    await page.click('.cv-wrap');
    assert.strictEqual((await saved()).nodes[0].type, 'group');
    await page.keyboard.press('Control+d');
    assert.deepStrictEqual([(await saved()).nodes.length, (await saved()).edges.length], [8, 2]);
    await page.keyboard.press('Control+z');
    await page.keyboard.press('Control+a'); await page.keyboard.press('Control+c'); await page.keyboard.press('Control+v');
    assert.strictEqual((await saved()).nodes.length, 8, 'copy and paste');
    check('Cards are aligned, grouped, duplicated, copied and pasted');

    // săgeată lăsată pe gol: card nou legat; meniul săgeții schimbă direcția
    await openBoard(three);
    await cvCard('c').hover();
    t = await cvCard('c').locator('.cv-port-right').boundingBox();
    await page.mouse.move(t.x + 7, t.y + 7); await page.mouse.down(); await page.mouse.move(t.x + 150, t.y + 20, { steps: 6 }); await page.mouse.up();
    await page.keyboard.type('nou'); await page.keyboard.press('Escape');
    let grown = await saved();
    assert.deepStrictEqual([grown.nodes[3].text, grown.edges[1].fromNode, grown.edges[1].toNode], ['nou', 'c', grown.nodes[3].id]);
    const midOf = () => page.evaluate(() => { const p = document.querySelector('.cv-edge'); const q = p.getPointAtLength(p.getTotalLength() / 2); const m = p.getScreenCTM(); return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }; });
    const mid = await midOf();
    await page.mouse.click(mid.x, mid.y);
    await page.click('.cv-direction'); await page.locator('.cv-dir').nth(2).click();
    assert.strictEqual((await saved()).edges[0].fromEnd, 'arrow');
    // butonul de jos se trage pe tablă
    const dockGroup = await page.locator('.cv-dock button[aria-label="Group"]').boundingBox();
    await dragBy(dockGroup.x + 20, dockGroup.y + 20, 150, -200);
    grown = await saved();
    assert.deepStrictEqual([grown.nodes.length, grown.nodes[0].type], [5, 'group']);
    check('An arrow dropped on empty space makes a linked card');

    // click dreapta: card text → notă
    await cvCard('b').click({ button: 'right', position: { x: 20, y: 20 } });
    await page.click('.ctx-item:has-text("Turn into a note")');
    await page.fill('#promptInput', 'Din card'); await page.click('#promptOk');
    await page.waitForFunction(() => !!document.querySelector('.file-item[title="Din card.org"]'));
    assert.deepStrictEqual([(await nodeOf('b')).type, (await nodeOf('b')).file, (await nodeOf('b')).text], ['file', 'Din card.org', undefined]);
    // tastele nu șterg carduri când focusul e pe un buton din afara tablei
    await cvCard('c').click({ position: { x: 20, y: 70 } });
    await page.focus('#ribbonSettings'); await page.keyboard.press('Delete');
    assert((await nodeOf('c')), 'Delete outside the board leaves cards alone');
    check('A text card becomes a note from the right-click menu');

    // ---- căutare și filtru ----
    await openBoard({ nodes: [
      { id: 'g', type: 'group', label: 'Buget', ...rect(-40, -40, 300, 200) }, { id: 'a', type: 'text', text: 'Hotel în Braşov', ...rect(0, 0, 200, 100), color: '1' },
      { id: 'b', type: 'text', text: 'hotel la mare', ...rect(2600, 900, 200, 100), color: '4' }, { id: 'c', type: 'text', text: 'altceva', ...rect(600, 0, 200, 100), color: '1' },
      { id: 'n', type: 'file', file: 'A.org', ...rect(900, 300, 200, 150) }], edges: [{ id: 'e', fromNode: 'a', toNode: 'b' }] });
    const shown = () => page.evaluate(() => Array.from(document.querySelectorAll('.cv-node:not(.cv-dim)')).map((n) => n.dataset.id).sort().join());
    const inView = async (id) => { await page.waitForTimeout(350); const q = await cvCard(id).boundingBox(), r = await page.locator('.cv').boundingBox(); return q.x >= r.x && q.y >= r.y && q.x + q.width <= r.x + r.width && q.y + q.height <= r.y + r.height && q.width > 90; };
    await page.locator('.cv').focus();
    await page.keyboard.press('Control+f');
    await page.keyboard.type('hotel');
    assert.strictEqual(await page.locator('.cv-find-count').textContent(), '1 / 2');
    assert.strictEqual(await shown(), 'a,b,g', 'the card keeps its group');
    assert(await inView('a'));
    await page.keyboard.press('Enter');
    assert.strictEqual(await page.locator('.cv-find-count').textContent(), '2 / 2');
    assert(await inView('b'), 'goes to the next card, however far');
    await page.fill('.cv-find-input', 'brasov');
    assert.strictEqual(await shown(), 'a,g', 'accents do not matter');
    await page.fill('.cv-find-input', 'titlu din nota');
    assert.strictEqual(await shown(), 'n', 'text of the notes on the board counts');
    await page.fill('.cv-find-input', '');
    assert.strictEqual(await page.locator('.cv-find .cv-color').count(), 3, 'only the colours used on the board, plus none');
    await page.click('.cv-find .cv-color[data-color="1"]');
    assert.strictEqual(await shown(), 'a,c,g');
    await page.locator('.cv').focus(); await page.keyboard.press('Control+a');
    assert.strictEqual(await page.locator('.cv-node.cv-selected').count(), 3, 'select all takes only what is shown');
    await page.click('.cv-find-close');
    assert.strictEqual(await page.locator('.cv-dim').count(), 0);
    assert.strictEqual((await saved()).nodes.length, 5, 'filtering changes nothing in the file');
    // și din căutarea generală, cu saltul la card
    await page.fill('#search', 'la mare');
    await page.click('.search-hit:has-text("Board.canvas")');
    assert.strictEqual(await page.inputValue('.cv-find-input'), 'la mare');
    assert(await inView('b'));
    await page.fill('#search', '');
    check('Cards are found by text and filtered by colour');

    // ---- harta mică ----
    await page.click('.cv-find-close');
    assert(await visible(page, '.cv-map'), 'part of the board is off screen');
    const map = await page.locator('.cv-map').boundingBox();
    await page.click('.cv-zoom');
    await page.mouse.click(map.x + 14, map.y + map.height / 2 - 10);
    await page.waitForTimeout(50);
    b = await cvCard('g').boundingBox();
    assert(b.x > 0 && b.x < 1400 && b.y > -300 && b.y < 850, 'a click on the map goes there: ' + JSON.stringify(b));
    await page.keyboard.press('Shift+Digit1');
    assert(!(await visible(page, '.cv-map')), 'no map when everything is visible');
    check('A small map shows where you are on a big board');

    // ---- prezentare ----
    await page.click('.cv-present-start');
    assert(!(await visible(page, '.cv-dock')) && !(await visible(page, '.cv-controls')), 'tools are hidden');
    assert.strictEqual(await page.locator('.cv-show-count').textContent(), '1 / 2');
    await page.keyboard.press('ArrowRight');
    assert.strictEqual(await page.locator('.cv-show-count').textContent(), '2 / 2');
    assert.strictEqual(await shown(), 'a,g');
    b = await cvCard('a').boundingBox();
    await dragBy(b.x + 60, b.y + 60, 80, 40);
    await page.keyboard.press('Delete');
    assert.strictEqual((await nodeOf('a')).x, 0, 'nothing is moved or deleted while presenting');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.cv-present') && !document.fullscreenElement);
    assert(await visible(page, '.cv-dock'));
    assert.strictEqual(await page.locator('.cv-dim').count(), 0);
    check('A board is presented group by group');

    // ---- șabloane ----
    await openBoard({ nodes: [], edges: [] });
    assert.strictEqual(await page.locator('.cv-template').count(), 3);
    await page.click('.cv-template:has-text("Columns")');
    assert.strictEqual((await saved()).nodes.filter((n) => n.type === 'group').length, 3);
    assert(!(await visible(page, '.cv-templates')));
    await page.keyboard.press('Control+z');
    assert.strictEqual((await saved()).nodes.length, 0);
    assert(await visible(page, '.cv-templates'));
    check('An empty board starts from a template');

    // ---- o salvare care nu reușește nu se declară „Saved” ----
    await openBoard({ nodes: [{ id: 'a', type: 'text', text: 'a', ...rect(0, 0, 200, 100) }], edges: [] });
    await page.evaluate(() => { const real = Storage.prototype.setItem; window.__full = real; Storage.prototype.setItem = function (k, v) { if (k === 'orgvault.v1') throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); }; });
    b = await cvCard('a').boundingBox();
    await dragBy(b.x + 80, b.y + 50, 100, 40);
    assert(/Not saved/.test(await page.locator('#saveStatus').textContent()), await page.locator('#saveStatus').textContent());
    await page.evaluate(() => { Storage.prototype.setItem = window.__full; });
    check('A failed save is reported, not shown as saved');

    // ---- coduri duble sau lipsă: toate cardurile rămân pe tablă ----
    const bare = (text, x) => ({ type: 'text', text, ...rect(x, 0, 200, 100) });
    await openBoard({ nodes: [{ id: 'a', ...bare('unu', 0) }, { id: 'a', ...bare('doi', 300) }, bare('trei', 600), bare('patru', 900)], edges: [] });
    assert.deepStrictEqual(await page.locator('.cv-node .cv-body').allTextContents(), ['unu', 'doi', 'trei', 'patru']);
    await page.locator('.cv-node', { hasText: 'doi' }).dblclick({ position: { x: 100, y: 70 } });
    assert.strictEqual(await page.locator('.cv-editor').inputValue(), 'doi', 'the card that was clicked is the one edited');
    await page.keyboard.press('Escape');
    check('Cards with a repeated or missing id all stay on the board');

    // ---- literele încă nesalvate ajung în memorie la închidere ----
    await openBoard({ nodes: [{ id: 'a', ...bare('', 0) }], edges: [] });
    await cvCard('a').dblclick({ position: { x: 100, y: 70 } });
    await page.keyboard.type('nesalvat');
    await page.reload(); await page.waitForSelector('#canvasHost .cv');
    assert.strictEqual((await nodeOf('a')).text, 'nesalvat');
    check('Closing right after typing keeps the text');

    // ---- fluență: o editare redesenează doar cardul editat ----
    await openBoard({ nodes: [{ id: 'a', type: 'text', text: '- [ ] unu', ...rect(0, 0, 200, 100) }, { id: 'b', type: 'text', text: 'b', ...rect(300, 0, 200, 100) }], edges: [] });
    await page.evaluate(() => { window.__b = document.querySelector('.cv-node[data-id="b"]'); });
    const same = () => page.evaluate(() => window.__b.isConnected);
    await cvCard('a').locator('input[type=checkbox]').click();
    assert.strictEqual((await nodeOf('a')).text, '- [x] unu');
    assert(await same(), 'ticking a task leaves the other cards alone');
    await cvCard('a').dblclick({ position: { x: 150, y: 70 } });
    await page.keyboard.press('Control+a'); await page.keyboard.type('nou'); await page.keyboard.press('Escape');
    assert.strictEqual(await cvCard('a').locator('.cv-body').textContent(), 'nou');
    assert(await same(), 'writing in a card leaves the other cards alone');
    area2 = await page.locator('.cv').boundingBox();
    await page.mouse.dblclick(area2.x + 100, area2.y + 100); await page.keyboard.type('al treilea'); await page.keyboard.press('Escape');
    assert(await same() && (await page.locator('.cv-node').count()) === 3, 'a new card is added without redrawing');
    await page.reload(); await page.waitForSelector('#canvasHost .cv');
    assert((await saved()).nodes.some((n) => n.text === 'al treilea'), 'a reload right after typing loses nothing');
    check('Editing one card does not redraw the whole board');

    // ---- export: toată tabla sau doar selecția ----
    await openBoard({ nodes: [
      { id: 'g', type: 'group', label: 'Grupul', ...rect(-40, -40, 300, 200), color: '5' }, { id: 'a', type: 'text', text: '**Primul** card', ...rect(0, 0, 200, 100), color: '1' },
      { id: 'b', type: 'text', text: 'Al doilea', ...rect(2600, 900, 200, 100) }, { id: 'n', type: 'file', file: 'A.org', ...rect(500, 0, 200, 150) }],
    edges: [{ id: 'e', fromNode: 'a', fromSide: 'right', toNode: 'b', toSide: 'left', label: 'drum' }] });
    const pngOf = async () => {
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#boardExportGo')]);
      const data = fs.readFileSync(await dl.path());
      assert.strictEqual(data.slice(1, 4).toString(), 'PNG');
      const size = [data.readUInt32BE(16), data.readUInt32BE(20)];
      const ink = await page.evaluate(async ([b64, k]) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        const px = (a, b) => Array.from(x.getImageData(a, b, 1, 1).data);
        const count = (l, t, w, h) => { const d = x.getImageData(l, t, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300) n++; return n; };
        return { corner: px(2, 2), end: px(im.width - 1, im.height - 1), last: count(im.width - 470 * k, im.height - 270 * k, 440 * k, 230 * k) };
      }, [data.toString('base64'), 1]);
      return { name: dl.suggestedFilename(), size, ink };
    };
    await page.click('.cv-export');
    assert.strictEqual(await page.locator('#boardExportWhat').count(), 0, 'nothing selected: the whole board');
    await page.check('input[name="boardFormat"][value="png"]');
    assert(!(await visible(page, '#boardExportPaper')), 'a picture has no paper size');
    const all = await pngOf();
    assert.strictEqual(all.name, 'Board.png');
    assert(all.size[0] >= 2840 * 2 && all.size[1] >= 1040 * 2, 'the whole board, also what is off screen: ' + all.size);
    assert.deepStrictEqual([all.ink.corner, all.ink.end], [[255, 255, 255, 255], [255, 255, 255, 255]], 'white up to the edges');
    assert(all.ink.last > 50, 'the last card has readable dark text');
    // selecția: grupul vine cu cardurile lui
    await cvCard('g').locator('.cv-group-label').click({ button: 'right' });
    await page.click('.ctx-item:has-text("Export selection")');
    assert(await page.locator('input[name="boardWhat"][value="selection"]').isChecked());
    await page.check('input[name="boardFormat"][value="png"]');
    await page.check('input[name="boardLook"][value="theme"]');
    const part = await pngOf();
    assert(part.size[0] < 900 && part.size[1] < 700, 'only the group: ' + part.size);
    assert(part.ink.corner[0] < 80, 'theme background');
    check('A board or a selection is exported as a picture');

    // PDF în browser: foaia pregătită ajunge în fereastra de tipărire
    await page.evaluate(() => { window.print = () => { window.__wrongPrint = true; }; window.__printed = null; document.addEventListener('load', (ev) => { const frame = ev.target; if (frame.tagName !== 'IFRAME') return; frame.contentWindow.print = () => {
      const d = frame.contentDocument, w = d.querySelector('.cv-world').getBoundingClientRect(), cs = Array.from(d.querySelectorAll('.cv-node')).map((n) => n.getBoundingClientRect());
      window.__printed = { page: Array.from(d.querySelectorAll('style')).map((s) => s.textContent).join('').match(/@page\{[^}]*\}/)[0], cards: cs.length, wires: d.querySelectorAll('.cv-edge').length, ports: d.querySelectorAll('.cv-port,.cv-handle').length,
        scripts: d.querySelectorAll('script').length, left: Math.min(...cs.map((c) => c.left)), right: Math.max(...cs.map((c) => c.right)), text: d.body.innerText, w: d.body.getBoundingClientRect().width, h: d.body.getBoundingClientRect().height, world: w.width };
    }; }, true); });
    await page.keyboard.press('Escape'); await page.mouse.click(area2.x + 30, area2.y + area2.height - 30);
    await page.click('.cv-export');
    await page.check('input[name="boardFormat"][value="pdf"]');
    await page.check('input[name="boardPaper"][value="A4"]');
    await page.check('input[name="boardLook"][value="white"]');
    await page.click('#boardExportGo');
    await page.waitForFunction(() => window.__printed);
    const sheet = await page.evaluate(() => window.__printed);
    assert.deepStrictEqual([sheet.cards, sheet.wires, sheet.ports, sheet.scripts], [4, 1, 0, 0]);
    assert(/297mm 210mm/.test(sheet.page), sheet.page);
    assert(sheet.left > 30 && sheet.right < sheet.w - 30, 'the board fits inside the sheet');
    assert(sheet.text.includes('Primul') && sheet.text.includes('Al doilea') && sheet.text.includes('Titlu din nota') && sheet.text.includes('Grupul'));
    assert(!(await page.evaluate(() => window.__wrongPrint)), 'the note behind the board is not printed');
    check('A board is laid out on one sheet for PDF and printing');

    // selecție cu dreptunghi și ștergere
    await openBoard({ nodes: [
      { id: 'a', type: 'text', text: 'a', ...rect(0, 0, 160, 100) }, { id: 'b', type: 'text', text: 'b', ...rect(220, 0, 160, 100) },
      { id: 'c', type: 'text', text: 'c', ...rect(0, 300, 160, 100) }], edges: [{ id: 'e', fromNode: 'a', toNode: 'c' }] });
    const first = await cvCard('a').boundingBox(), second = await cvCard('b').boundingBox();
    await dragBy(first.x - 30, first.y - 30, second.x + second.width - first.x + 40, 80);
    assert.strictEqual(await page.locator('.cv-node.cv-selected').count(), 2);
    await page.keyboard.press('Delete');
    assert.deepStrictEqual([(await saved()).nodes.map((n) => n.id), (await saved()).edges], [['c'], []]);
    check('Canvas selects with a rectangle and deletes');

    // ---- canvas: anulare, redenumire, schimbări din afară ----
    await openBoard({ nodes: [{ id: 'a', type: 'text', text: 'ține', ...rect(0, 0, 200, 100) }, { id: 'f', type: 'file', file: 'A.org', ...rect(260, 0, 220, 120) }], edges: [] });
    await cvCard('a').click({ position: { x: 20, y: 20 } });
    await page.keyboard.press('Delete');
    assert.strictEqual((await saved()).nodes.length, 1);
    await page.keyboard.press('Control+z');
    assert.strictEqual((await saved()).nodes.length, 2);
    await page.keyboard.press('Control+y');
    assert.strictEqual((await saved()).nodes.length, 1);
    await page.keyboard.press('Control+z');
    await cvCard('a').dblclick();
    await page.keyboard.type(' minte');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+z');
    assert.strictEqual((await nodeOf('a')).text, 'ține');
    check('Canvas changes can be undone and redone');

    await page.click('#ribbonFiles').catch(() => {});
    if (!(await visible(page, '.file-item[title="A.org"]'))) await page.click('#ribbonFiles');
    await page.locator('.file-item[title="A.org"]').click({ button: 'right' });
    await page.click('.ctx-item:has-text("Rename")');
    await page.fill('#promptInput', 'B');
    await page.click('#promptOk');
    await page.waitForFunction(() => !!document.querySelector('.file-item[title="B.org"]'));
    assert.strictEqual((await nodeOf('f')).file, 'B.org');
    await page.locator('#tabs .tab[data-name="Board.canvas"]').click();
    assert(!(await cvCard('f').getAttribute('class')).includes('cv-missing'));
    check('Renaming a note updates the canvas cards that show it');

    // pornire direct pe tablă: nota din spate rămâne întreagă
    await openBoard({ nodes: [], edges: [] });
    const behind = await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('orgvault.v1')); return { name: st.active, text: st.files[st.active] }; });
    assert(behind.text.length > 0);
    if (!(await visible(page, '.file-item[title="Board.canvas"]'))) await page.click('#ribbonFiles');
    await page.locator('.file-item[title="Board.canvas"]').click({ button: 'right' });
    await page.click('.ctx-item:has-text("Rename")');
    await page.fill('#promptInput', 'Alta');
    await page.click('#promptOk');
    await page.waitForFunction(() => !!document.querySelector('.file-item[title="Alta.canvas"]'));
    const other = await page.evaluate((keep) => Object.keys(JSON.parse(localStorage.getItem('orgvault.v1')).files).find((n) => n !== keep), behind.name);
    await page.locator('.file-item[title="' + other + '"]').click({ button: 'right' });
    await page.click('.ctx-item:has-text("Rename")');
    await page.fill('#promptInput', 'Redenumita');
    await page.click('#promptOk');
    await page.waitForFunction(() => !!document.querySelector('.file-item[title="Redenumita.org"]'));
    assert.strictEqual((await canvasData()).files[behind.name], behind.text, 'the note behind the board is not emptied');
    check('Starting on a board keeps the note behind it intact');

    // pe tablă, lipirea și comenzile de notă nu modifică pe ascuns nota din spate
    await openBoard({ nodes: [], edges: [] });
    const hidden = await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('orgvault.v1')); return { name: st.active, text: st.files[st.active] }; });
    await page.evaluate(() => {
      const dt = new DataTransfer(); dt.setData('text/plain', 'a\tb\nc\td');
      document.querySelector('.cv').dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
    });
    await page.waitForTimeout(700);
    assert.strictEqual((await canvasData()).files[hidden.name], hidden.text, 'paste on a board leaves the hidden note alone');
    await page.keyboard.press('Control+h');
    await page.waitForSelector('#replaceFind');
    assert(!(await visible(page, '#canvasHost')), 'find and replace shows the note it works on');
    await page.keyboard.press('Escape');
    check('Nothing edits a note hidden behind a board');
    // backup-ul din browser cuprinde și tablele
    await openBoard({ nodes: [], edges: [] });
    await page.evaluate(() => { window.__zipped = []; const z = window.OrgZip.zip; window.OrgZip.zip = (e) => { window.__zipped = e.map((x) => x.name); return z(e); }; });
    await page.click('#ribbonSettings');
    await page.click('.settings-nav [data-sec="vault"]');
    await page.click('#modalBody button:has-text("Backup"), #modalBody button:has-text(".zip")');
    await page.waitForFunction(() => window.__zipped.length > 0);
    assert((await page.evaluate(() => window.__zipped)).includes('Board.canvas'), 'backup includes canvases');
    assert(await page.locator('#autoBackupChk').isDisabled(), 'daily backup needs the desktop app');
    check('Browser backup includes canvases');
    // și sticky notes, care altfel stau doar în memoria aplicației (două cu același titlu rămân două)
    await page.keyboard.press('Escape');
    await page.click('#ribbonSticky'); await page.click('#ribbonSticky');
    await page.evaluate(() => { window.__zipped = []; });
    await page.click('#ribbonSettings');
    await page.click('.settings-nav [data-sec="vault"]');
    await page.click('#modalBody button:has-text("Backup"), #modalBody button:has-text(".zip")');
    await page.waitForFunction(() => window.__zipped.length > 0);
    const kept = (await page.evaluate(() => window.__zipped)).filter((n) => n.startsWith('_sticky-notes/'));
    assert.strictEqual(new Set(kept.map((n) => n.toLowerCase())).size, 2, kept.join());
    await page.keyboard.press('Escape');
    check('Browser backup includes sticky notes');

    // Ctrl+E apoi Ctrl+H: cursorul ajunge imediat unde trebuie și nu mai e mutat după aceea (altfel textul scris repede intră în alt câmp)
    const focus = await page.evaluate(async () => {
      const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, ctrlKey: true, bubbles: true, cancelable: true }));
      const id = () => document.activeElement.id, out = [];
      key('h'); document.getElementById('modalClose').click(); // închide tabla deschisă, arată nota
      document.querySelector('[data-view="preview"]').click();
      key('e'); out.push(id());
      key('h'); out.push(id());
      document.getElementById('replaceWith').focus();
      await new Promise((r) => setTimeout(r, 120));
      return out.concat(id());
    });
    assert.deepStrictEqual(focus, ['editor', 'replaceFind', 'replaceWith']);
    await page.keyboard.press('Escape');
    check('Find and replace takes the cursor at once and never moves it back');

    // textele de sincronizare numesc și GitLab, în ambele limbi
    for (const lg of ['ro', 'en']) {
      await page.evaluate((lg) => localStorage.setItem('orgvault.lang', lg), lg);
      await page.reload();
      const texts = await page.evaluate(() => [
        document.getElementById('gitHeading').textContent, document.getElementById('gitRemoteBtn').textContent,
        document.getElementById('ribbonScm').title, document.getElementById('gitStatusBar').title]);
      for (const text of texts) assert(/GitLab/i.test(text), lg + ': ' + text);
    }
    check('Git sync texts mention GitLab as well as GitHub');

    // tema Obsidian: căutarea e o iconiță care se deschide la focus
    page = await open(() => localStorage.setItem('orgvault.v1', JSON.stringify({ files: { 'A.org': '* a' }, active: 'A.org', panels: { left: true, right: false } })));
    if (!(await visible(page, '#newNoteBtn'))) await page.click('#ribbonFiles');
    const width = () => page.locator('#search').evaluate((e) => e.offsetWidth);
    assert(await width() < 40, 'collapsed search');
    await page.click('#ribbonSearch');
    assert(await width() > 150, 'search opens');
    await page.fill('#search', 'zzz');
    await page.focus('#newNoteBtn');
    assert(await width() > 150, 'stays open while it has text');
    assert.strictEqual(await page.locator('#newNoteBtn').evaluate((e) => e.offsetWidth), 28);
    await page.evaluate(() => document.getElementById('app').classList.add('left-collapsed'));
    await page.setViewportSize({ width: 1000, height: 700 });
    assert(await page.locator('#main').evaluate((e) => e.offsetWidth) > 900, 'the note fills a narrow window');
    check('Obsidian theme: compact explorer toolbar, search opens on use');

    // Google Drive: conectare, folder, sincronizare, confirmarea ștergerilor
    page = await open(() => {
      localStorage.setItem('orgvault.lang', 'en');
      localStorage.setItem('orgvault.vaultRoot', 'C:\\Users\\x\\Notes');
      window.__calls = []; window.__st = { connected: false, clientId: '', folder: '' }; window.__results = [];
      const log = (n, r) => async (...a) => { window.__calls.push([n, ...a]); return typeof r === 'function' ? r(...a) : r; };
      window.__reads = 0;
      window.orgvaultElectron = { openVault: async () => { window.__reads++; return { root: 'C:\\Users\\x\\Notes', files: [{ path: 'A.org', content: '* a\n' }] }; }, writeVaultFile: async () => true,
        gitStatus: async () => ({ isRepo: false }), minimize() {}, toggleMaximize() {}, close() {}, setLanguage() {},
        drive: { status: async () => Object.assign({}, window.__st), cancel: log('cancel'), openConsole: log('console'),
          connect: log('connect', (id) => { if (window.__deny) return { error: 'auth', message: 'no' }; Object.assign(window.__st, { connected: true, clientId: id }); return window.__st; }),
          folders: async () => ({ folders: [{ id: 'f1', name: 'Old notes' }] }), createFolder: log('create', (name) => ({ id: 'f2', name })),
          link: log('link', (root, id, name) => { window.__st.folder = id ? name : ''; return window.__st; }), disconnect: log('disconnect', () => { window.__st.connected = false; return window.__st; }),
          sync: log('sync', () => window.__results.shift() || { state: 'ok' }) } };
    });
    await page.waitForFunction(() => window.__reads === 1);
    assert(!(await visible(page, '#driveStatus')));
    await page.click('#ribbonSettings');
    await page.click('.settings-nav [data-sec="vault"]');
    await page.click('#driveBtn');
    await page.fill('#driveId', 'gresit');
    await page.click('#driveConnect');
    const calls = (n) => page.evaluate((n) => window.__calls.filter((c) => c[0] === n), n);
    assert.strictEqual((await calls('connect')).length, 0, 'bad ID is caught before the browser opens');
    await page.fill('#driveId', '1-a.apps.googleusercontent.com');
    await page.fill('#driveSecret', 'sec');
    await page.click('#driveConnect');
    await page.waitForSelector('#driveCreate');
    assert.strictEqual(await page.inputValue('#driveName'), 'Notes', 'suggests the vault name');
    await page.evaluate(() => { window.__results = [{ state: 'ok', pulled: true }]; });
    await page.click('#driveCreate');
    await page.waitForSelector('#driveSync');
    await page.waitForFunction(() => /synced/.test(document.getElementById('driveStatus').textContent));
    assert.deepStrictEqual((await calls('link'))[0], ['link', 'C:\\Users\\x\\Notes', 'f2', 'Notes']);
    await page.waitForFunction(() => window.__reads === 2);
    assert(!(await visible(page, '#driveForce')));
    await page.evaluate(() => { window.__results = [{ state: 'guard', deletions: 9 }]; });
    await page.click('#driveSync');
    await page.waitForSelector('#driveForce');
    assert((await page.textContent('#driveState')).includes('9 files'));
    await page.click('#driveForce');
    await page.waitForSelector('#driveForce', { state: 'hidden' });
    assert.strictEqual((await calls('sync')).pop()[1], true, 'confirmed deletions');
    await page.click('#driveUnlink');
    await page.click('.drive-folders button');
    await page.waitForSelector('#driveOff');
    assert.strictEqual((await calls('link')).pop()[2], 'f1');
    await page.evaluate(() => { window.__results = [{ error: 'auth', message: 'expired' }]; });
    await page.waitForFunction(() => /synced/.test(document.getElementById('driveStatus').textContent));
    await page.click('#driveSync');
    await page.waitForFunction(() => /sign in again/.test(document.getElementById('driveStatus').title));
    await page.keyboard.press('Escape');
    await page.click('#driveStatus');
    await page.waitForSelector('#driveConnect');
    assert.strictEqual(await page.inputValue('#driveId'), '1-a.apps.googleusercontent.com');
    check('Google Drive: sign in, choose the folder, sync, confirm mass deletions, sign in again');

    page = await open(() => {
      localStorage.setItem('orgvault.lang', 'en');
      localStorage.setItem('orgvault.v1', JSON.stringify({ files: { 'A.org': '* A\n:PROPERTIES:\n:ID: abc\n:END:\n', 'Empty.org': '', 'Plan.org': '* precious\n' }, active: 'A.org', panels: { left: false, right: false } }));
    });
    const noteItem = (name) => page.locator('#fileList .file-item', { hasText: name }).first();
    const fromMenu = async (name, label) => { await noteItem(name).click({ button: 'right' }); await page.locator('.ctx-menu button', { hasText: label }).first().click(); };
    await page.click('#preview .org-properties td');
    await page.click('#promptCancel');
    assert((await page.inputValue('#editor')).includes(':ID: abc'), 'Cancel changes nothing');
    await page.click('#preview .org-properties td');
    await page.fill('#promptInput', '$& x');
    await page.click('#promptOk');
    assert((await page.inputValue('#editor')).includes(':ID: $& x\n'));
    check('Cancel leaves a property as it was');

    await fromMenu('A', 'New note next to it');
    await page.fill('#promptInput', 'plan');
    await page.click('#promptOk');
    assert.strictEqual(await page.inputValue('#editor'), '* precious\n', 'opens the note that has the name');
    await fromMenu('A', 'Rename');
    await page.fill('#promptInput', 'PLAN');
    await page.click('#promptOk');
    await page.click('#promptOk');
    assert.deepStrictEqual((await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('orgvault.v1')).files))).sort(), ['A.org', 'Empty.org', 'Plan.org']);
    await fromMenu('Plan', 'Rename');
    await page.fill('#promptInput', 'plan');
    await page.click('#promptOk');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['plan.org'] === '* precious\n');
    check('Names that differ only in capitals never replace a note');

    await noteItem('Empty').click();
    assert.strictEqual(await page.inputValue('#editor'), '');
    await fromMenu('Empty', 'Rename');
    await page.fill('#promptInput', 'Blank');
    await page.click('#promptOk');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('orgvault.v1')).files['Blank.org'] === '');
    await fromMenu('Blank', 'Delete');
    await page.click('#promptOk');
    await page.waitForFunction(() => !('Blank.org' in JSON.parse(localStorage.getItem('orgvault.v1')).files));
    check('Empty notes can be opened, renamed and deleted');

    assert.deepStrictEqual(errors, []);
    console.log('\nToate cele ' + passed + ' verificări UI au trecut.');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('✕ UI failed:', e.stack || e); process.exit(1); });
