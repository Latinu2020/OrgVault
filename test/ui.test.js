/* Teste de interfață în browser: prima pornire, butoane unice, texte. */
const assert = require('assert');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright-core');

const URL_APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];
  let passed = 0;
  const check = (m) => { passed++; console.log('ok - ' + m); };
  const open = async (init) => {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 850 } });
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
    await page.click('#ribbonLang');
    assert.strictEqual(await page.getAttribute('[data-fmt="bold"]', 'title'), 'Bold (Ctrl+B)');
    await page.click('#ribbonAbout');
    const about = await page.textContent('#modalBody');
    assert(about.includes('MIT') && !/Versiunea|nota se deschide/.test(about), 'About is in one language');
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
    assert.strictEqual(await page.getAttribute('html', 'data-theme'), 'nord-night');
    const fontOk = () => page.evaluate(async () => (await document.fonts.load('14px "Inter Variable"', 'șț')).length > 0);
    assert(await fontOk(), 'bundled font loads, with Romanian letters');
    assert((await page.evaluate(() => getComputedStyle(document.body).fontFamily)).includes('Inter Variable'));
    await page.click('#ribbonSettings');
    await page.selectOption('#fontSelect', 'nunito');
    assert((await page.evaluate(() => getComputedStyle(document.body).fontFamily)).includes('Nunito Sans Variable'));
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

    assert.deepStrictEqual(errors, []);
    console.log('\nToate cele ' + passed + ' verificări UI au trecut.');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('✕ UI failed:', e.stack || e); process.exit(1); });
