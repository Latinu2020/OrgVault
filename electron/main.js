/* OrgVault — proces principal Electron (aplicația .exe): fereastră principală,
   vault pe folder real, Git/GitHub sync, sticky notes plutitoare, export PDF. */
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, Tray, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const OrgZip = require('../zip.js');

let mainWindow = null;
let tray = null;
let isQuitting = false;
const startHidden = process.argv.includes('--startup-stickies');
let vaultRoot = null;
let vaultWatcher = null;
let vaultWatchTimer = null;
const stickyWindows = new Map();
const stickyPayloads = new Map();

const ICON = path.join(__dirname, 'icon.png');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    show: !startHidden,
    frame: false,
    backgroundColor: '#1e1e1e',
    title: 'OrgVault',
    icon: ICON,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'index.html'));
  // Închiderea ferestrei principale o ascunde în tray — stickies rămân deschise.
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

function showMain() {
  if (!mainWindow || mainWindow.isDestroyed()) { createWindow(); return; }
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  if (tray) return;
  tray = new Tray(ICON);
  tray.setToolTip('OrgVault');
  const menu = Menu.buildFromTemplate([
    { label: 'Deschide OrgVault / Open OrgVault', click: () => showMain() },
    { label: 'Sticky nou / New sticky', click: () => { showMain(); sendToMain('app:command', { action: 'new-sticky' }); } },
    { label: 'Captură rapidă / Quick capture', click: () => { showMain(); sendToMain('app:command', { action: 'capture' }); } },
    { type: 'separator' },
    { label: 'Ieșire completă / Quit OrgVault', click: () => { isQuitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu);
  tray.on('double-click', () => showMain());
}

function sendToMain(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, payload);
}

/* ---------------- controale de fereastră ---------------- */
ipcMain.on('window:minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.minimize();
});
ipcMain.on('window:toggle-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  if (win.isMaximized()) win.unmaximize();
  else win.maximize();
});
ipcMain.on('window:close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.close();
});

/* ---------------- vault pe folder ---------------- */
function safeVaultPath(rel) {
  if (!vaultRoot) throw new Error('Niciun folder vault deschis / No vault folder open');
  const target = path.resolve(vaultRoot, String(rel || ''));
  if (target !== vaultRoot && !target.startsWith(vaultRoot + path.sep)) {
    throw new Error('Cale în afara vaultului / Path outside the vault');
  }
  return target;
}

async function scanVault(root) {
  const files = [];
  async function walk(dir) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && /\.org$/i.test(entry.name)) {
        const content = await fs.promises.readFile(full, 'utf8');
        files.push({ path: path.relative(root, full).split(path.sep).join('/'), content });
      }
    }
  }
  await walk(root);
  return { root, files };
}

async function setVaultRoot(root) {
  vaultRoot = path.resolve(root);
  if (vaultWatcher) { try { vaultWatcher.close(); } catch (e) { /* ignore */ } vaultWatcher = null; }
  try {
    vaultWatcher = fs.watch(vaultRoot, { recursive: true }, () => {
      clearTimeout(vaultWatchTimer);
      vaultWatchTimer = setTimeout(async () => {
        try {
          const data = await scanVault(vaultRoot);
          sendToMain('vault:changed', data);
        } catch (e) { /* folder șters temporar */ }
      }, 450);
    });
    vaultWatcher.on('error', () => {});
  } catch (e) { /* watch indisponibil: refresh manual rămâne */ }
}

ipcMain.handle('vault:select', async (event) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(parent, {
    title: 'Alege folderul vault / Choose vault folder',
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled || !result.filePaths.length) return null;
  await setVaultRoot(result.filePaths[0]);
  return scanVault(vaultRoot);
});

ipcMain.handle('vault:open', async (event, payload) => {
  const root = payload && payload.root;
  if (!root) return null;
  try {
    const st = await fs.promises.stat(root);
    if (!st.isDirectory()) return null;
  } catch (e) { return null; }
  await setVaultRoot(root);
  return scanVault(vaultRoot);
});

ipcMain.handle('vault:write', async (event, payload) => {
  const target = safeVaultPath(payload.relPath);
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  await fs.promises.writeFile(target, payload.content || '', 'utf8');
  return true;
});

ipcMain.handle('vault:rename', async (event, payload) => {
  const from = safeVaultPath(payload.from);
  const to = safeVaultPath(payload.to);
  await fs.promises.mkdir(path.dirname(to), { recursive: true });
  await fs.promises.rename(from, to);
  return true;
});

// Ștergerea mută fișierul în .trash/<timp>/<cale> (recuperabil din Setări), nu îl șterge definitiv.
ipcMain.handle('vault:delete', async (event, payload) => {
  const target = safeVaultPath(payload.relPath);
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const dest = safeVaultPath('.trash/' + stamp + '/' + String(payload.relPath).replace(/^\/+/, ''));
  try {
    await fs.promises.mkdir(path.dirname(dest), { recursive: true });
    await fs.promises.rename(target, dest);
  } catch (e) { if (e.code !== 'ENOENT') throw e; }
  return true;
});
async function walkFiles(dir, base, skip, out) {
  for (const entry of await fs.promises.readdir(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walkFiles(full, base, skip, out);
    else if (entry.isFile()) out.push({ full, rel: path.relative(base, full).split(path.sep).join('/') });
  }
  return out;
}
ipcMain.handle('vault:read-binary', async (event, payload) => {
  const target = safeVaultPath(payload.relPath);
  const st = await fs.promises.stat(target);
  if (st.size > 25 * 1024 * 1024) throw new Error('Fișier prea mare / File too large');
  return (await fs.promises.readFile(target)).toString('base64');
});
ipcMain.handle('vault:trash-list', async () => {
  if (!vaultRoot) return [];
  const root = path.join(vaultRoot, '.trash');
  try {
    const all = await walkFiles(root, root, new Set(), []);
    return all.map((f) => { const i = f.rel.indexOf('/'); return { id: f.rel, stamp: f.rel.slice(0, i), rel: f.rel.slice(i + 1) }; })
      .sort((a, b) => (a.stamp < b.stamp ? 1 : -1)).slice(0, 200);
  } catch (e) { return []; }
});
ipcMain.handle('vault:trash-restore', async (event, payload) => {
  const from = safeVaultPath('.trash/' + String(payload.id));
  const rel = String(payload.id).slice(String(payload.id).indexOf('/') + 1);
  let to = safeVaultPath(rel);
  if (fs.existsSync(to)) to = to.replace(/(\.[^.\\/]+)?$/, ' (restaurat)$1');
  await fs.promises.mkdir(path.dirname(to), { recursive: true });
  await fs.promises.rename(from, to);
  return path.relative(vaultRoot, to).split(path.sep).join('/');
});
// Backup: tot vaultul (fără .git, .trash, node_modules) într-un .zip ales de utilizator.
ipcMain.handle('vault:backup', async (event) => {
  if (!vaultRoot) throw new Error('Niciun folder vault deschis / No vault folder open');
  const parent = BrowserWindow.fromWebContents(event.sender);
  const day = new Date().toISOString().slice(0, 10);
  const result = await dialog.showSaveDialog(parent, {
    title: 'Backup vault (.zip)',
    defaultPath: 'OrgVault-backup-' + day + '.zip',
    filters: [{ name: 'ZIP (.zip)', extensions: ['zip'] }]
  });
  if (result.canceled || !result.filePath) return null;
  const list = await walkFiles(vaultRoot, vaultRoot, new Set(['.git', '.trash', 'node_modules']), []);
  const entries = [];
  for (const f of list) entries.push({ name: f.rel, data: await fs.promises.readFile(f.full) });
  await fs.promises.writeFile(result.filePath, Buffer.from(OrgZip.zip(entries)));
  return { path: result.filePath, count: entries.length };
});
ipcMain.handle('file:save-binary', async (event, payload) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(parent, {
    title: 'Salvează / Save',
    defaultPath: payload.suggestedName || 'document',
    filters: payload.filters || []
  });
  if (result.canceled || !result.filePath) return null;
  await fs.promises.writeFile(result.filePath, Buffer.from(payload.bytes));
  return { path: result.filePath };
});

/* ---------------- atașamente binare + Save As + pornire la login ---------------- */
ipcMain.handle('vault:write-binary', async (event, payload) => {
  const target = safeVaultPath(payload.relPath);
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  await fs.promises.writeFile(target, Buffer.from(payload.base64 || '', 'base64'));
  return true;
});

ipcMain.handle('file:save-as', async (event, payload) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(parent, {
    title: 'Salvează ca / Save as',
    defaultPath: (payload && payload.suggestedName) || 'nota.org',
    filters: [
      { name: 'Org Mode (.org)', extensions: ['org'] },
      { name: 'Text (.txt)', extensions: ['txt'] }
    ]
  });
  if (result.canceled || !result.filePath) return null;
  if (!/\.(org|txt)$/i.test(result.filePath)) {
    throw new Error('Alege un fișier .org sau .txt / Choose a .org or .txt file');
  }
  await fs.promises.writeFile(result.filePath, (payload && payload.content) || '', 'utf8');
  return { path: result.filePath };
});

ipcMain.handle('app:get-startup', async () => {
  try { return !!(app.getLoginItemSettings && app.getLoginItemSettings().openAtLogin); }
  catch (e) { return false; }
});
ipcMain.handle('app:set-startup', async (event, enabled) => {
  const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
  app.setLoginItemSettings({
    openAtLogin: !!enabled,
    path: exePath,
    args: enabled ? ['--startup-stickies'] : []
  });
  try { return !!(app.getLoginItemSettings && app.getLoginItemSettings().openAtLogin); }
  catch (e) { return !!enabled; }
});

/* ---------------- Git / GitHub ---------------- */
function runGit(args) {
  return new Promise((resolve, reject) => {
    execFile('git', args, {
      cwd: vaultRoot,
      timeout: 120000,
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024
    }, (err, stdout, stderr) => {
      const out = (stdout || '') + (stderr || '');
      if (err) { err.output = out; err.stdout = stdout || ''; err.stderr = stderr || ''; reject(err); }
      else resolve({ stdout: stdout || '', stderr: stderr || '', output: out });
    });
  });
}
function gitError(err) {
  const e = new Error(((err && (err.output || err.message)) || String(err)).trim().slice(-700));
  return e;
}

async function conflictFiles() {
  try { return (await runGit(['diff', '--name-only', '--diff-filter=U'])).stdout.split('\n').map((s) => s.trim()).filter(Boolean); }
  catch (e) { return []; }
}
function mergeInProgress() { return !!vaultRoot && fs.existsSync(path.join(vaultRoot, '.git', 'MERGE_HEAD')); }

async function gitStatusData() {
  if (!vaultRoot) return { isRepo: false, root: null };
  try { await runGit(['rev-parse', '--is-inside-work-tree']); }
  catch (e) { return { isRepo: false, root: vaultRoot }; }
  let branch = '—';
  try { branch = (await runGit(['rev-parse', '--abbrev-ref', 'HEAD'])).stdout.trim() || branch; } catch (e) { /* ignore */ }
  let remote = null;
  try { remote = (await runGit(['remote', 'get-url', 'origin'])).stdout.trim() || null; } catch (e) { /* fără remote */ }
  let ahead = 0, behind = 0;
  const changes = [];
  try {
    const out = (await runGit(['status', '--porcelain=v1', '--branch'])).stdout;
    const lines = out.split('\n');
    const header = lines[0] || '';
    const ma = /ahead (\d+)/.exec(header); if (ma) ahead = parseInt(ma[1], 10);
    const mb = /behind (\d+)/.exec(header); if (mb) behind = parseInt(mb[1], 10);
    for (const line of lines.slice(1)) {
      if (!line.trim()) continue;
      changes.push({ code: line.slice(0, 2).trim(), path: line.slice(3).trim().replace(/^"|"$/g, '') });
    }
  } catch (e) { /* status eșuat */ }
  return { isRepo: true, root: vaultRoot, branch, remote, ahead, behind, changes, conflicts: await conflictFiles(), merging: mergeInProgress() };
}

async function gitPullInternal(steps) {
  const st = await gitStatusData();
  if (!st.remote) { steps.push('fără remote origin — skip pull'); return; }
  await runGit(['fetch', 'origin']);
  steps.push('fetch ✓');
  let hasUpstream = true;
  try { await runGit(['rev-parse', '--abbrev-ref', '@{u}']); } catch (e) { hasUpstream = false; }
  if (hasUpstream) {
    try { await runGit(['pull', '--no-rebase', '--no-edit', '--autostash']); }
    catch (e) {
      const c = await conflictFiles();
      if (c.length) throw new Error('OV_CONFLICT:' + c.join('|'));
      throw e;
    }
    steps.push('pull ✓');
  } else {
    steps.push('fără upstream configurat — skip pull');
  }
}

ipcMain.handle('git:status', async () => gitStatusData());
ipcMain.handle('git:init', async () => {
  if (!vaultRoot) throw new Error('Niciun folder vault deschis / No vault folder open');
  try { await runGit(['init']); } catch (e) { throw gitError(e); }
  return gitStatusData();
});
ipcMain.handle('git:pull', async () => {
  const steps = [];
  try { await gitPullInternal(steps); }
  catch (e) { throw gitError(e); }
  return { steps: steps.join('\n'), status: await gitStatusData() };
});
ipcMain.handle('git:sync', async (event, payload) => {
  if (!vaultRoot) throw new Error('Niciun folder vault deschis / No vault folder open');
  const steps = [];
  try {
    const before = await gitStatusData();
    if (!before.isRepo) throw new Error('Nu este depozit git. Inițializează mai întâi / Not a git repository. Initialize it first.');
    if (before.branch === 'HEAD') throw new Error('HEAD detașat / Detached HEAD');
    let merged = false;
    if (mergeInProgress()) {
      const c = await conflictFiles();
      if (c.length) throw new Error('OV_CONFLICT:' + c.join('|'));
      await runGit(['add', '-A']);
      await runGit(['commit', '--no-edit']);
      steps.push('merge ✓');
      merged = true;
    }
    if (!merged) await gitPullInternal(steps);
    await runGit(['add', '-A']);
    try {
      const c = await runGit(['commit', '-m', (payload && payload.message) || 'OrgVault sync']);
      steps.push('commit ✓ ' + (c.stdout.split('\n')[0] || ''));
    } catch (e) {
      if (/nothing to commit|no changes added/i.test(e.output || '')) steps.push('nimic de commitat');
      else throw e;
    }
    await runGit(['push', '-u', 'origin', before.branch]);
    steps.push('push ✓ ' + before.branch);
  } catch (e) { throw gitError(e); }
  return { steps: steps.join('\n'), status: await gitStatusData() };
});
// Rezolvare conflict pe fișier: local (ours), remote (theirs) sau ambele (păstrează ambele variante).
ipcMain.handle('git:resolve', async (event, payload) => {
  const file = String((payload && payload.path) || '');
  const abs = safeVaultPath(file);
  try {
    if (payload.choice === 'local') await runGit(['checkout', '--ours', '--', file]);
    else if (payload.choice === 'remote') await runGit(['checkout', '--theirs', '--', file]);
    else {
      const txt = await fs.promises.readFile(abs, 'utf8');
      const out = txt.replace(/^<<<<<<<[^\n]*\n([\s\S]*?)^=======\r?\n([\s\S]*?)^>>>>>>>[^\n]*(?:\n|$)/gm, (m, a, b) => a + b);
      await fs.promises.writeFile(abs, out, 'utf8');
    }
    await runGit(['add', '--', file]);
  } catch (e) { throw gitError(e); }
  return gitStatusData();
});
// Commit local automat (fără rețea, deci fără conflicte); sare peste dacă e merge în curs.
ipcMain.handle('git:commit', async (event, payload) => {
  const st = await gitStatusData();
  if (!st.isRepo || st.merging || st.conflicts.length || !st.changes.length) return st;
  try {
    await runGit(['add', '-A']);
    await runGit(['commit', '-m', (payload && payload.message) || 'OrgVault auto-commit']);
  } catch (e) { if (!/nothing to commit/i.test(e.output || '')) throw gitError(e); }
  return gitStatusData();
});
ipcMain.handle('git:open-remote', async () => {
  const st = await gitStatusData();
  if (!st.remote) return false;
  let url = st.remote.trim();
  const scp = /^git@([^:]+):(.+)$/.exec(url);
  if (scp) url = 'https://' + scp[1] + '/' + scp[2];
  else if (/^ssh:\/\//.test(url)) url = url.replace(/^ssh:\/\/(git@)/, 'https://').replace(/:([0-9]+)\//, '/');
  url = url.replace(/\.git$/, '');
  await shell.openExternal(url);
  return true;
});

/* ---------------- sticky notes (ferestre plutitoare) ---------------- */
function createStickyWindow(data) {
  const existing = stickyWindows.get(data.id);
  if (existing && !existing.isDestroyed()) { existing.focus(); return existing; }
  stickyPayloads.set(data.id, JSON.parse(JSON.stringify(data)));
  const win = new BrowserWindow({
    width: data.w || 340,
    height: data.collapsed ? 52 : (data.h || 400),
    x: typeof data.x === 'number' ? data.x : undefined,
    y: typeof data.y === 'number' ? data.y : undefined,
    frame: false,
    backgroundColor: '#2b2b26',
    alwaysOnTop: data.alwaysOnTop !== false,
    skipTaskbar: false,
    title: data.title || 'OrgVault Sticky',
    icon: ICON,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  stickyWindows.set(data.id, win);
  win.loadFile(path.join(__dirname, '..', 'sticky.html'), { query: { id: data.id } });

  let moveTimer = null, resizeTimer = null;
  const boundsChanged = () => {
    const b = win.getBounds();
    const cur = stickyPayloads.get(data.id) || {};
    Object.assign(cur, { x: b.x, y: b.y, w: b.width, h: b.height });
    stickyPayloads.set(data.id, cur);
    sendToMain('sticky:changed-main', Object.assign({ type: 'changed' }, cur));
  };
  win.on('move', () => { clearTimeout(moveTimer); moveTimer = setTimeout(boundsChanged, 400); });
  win.on('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(boundsChanged, 400); });
  win.on('closed', () => {
    stickyWindows.delete(data.id);
    sendToMain('sticky:changed-main', { type: 'closed', id: data.id });
  });
  return win;
}

ipcMain.handle('sticky:open', (event, data) => {
  if (!data || !data.id) return false;
  createStickyWindow(data);
  return true;
});
ipcMain.on('sticky:close-window', (event, payload) => {
  const win = stickyWindows.get(payload && payload.id);
  if (win && !win.isDestroyed()) win.close();
});
ipcMain.handle('sticky:get', (event, id) => stickyPayloads.get(id) || null);
ipcMain.handle('sticky:save', (event, data) => {
  if (!data || !data.id) return false;
  stickyPayloads.set(data.id, JSON.parse(JSON.stringify(data)));
  sendToMain('sticky:changed-main', Object.assign({ type: 'changed' }, data));
  return true;
});
ipcMain.on('sticky:set-always-top', (event, payload) => {
  const win = stickyWindows.get(payload && payload.id);
  if (win && !win.isDestroyed()) win.setAlwaysOnTop(!!payload.on);
});
ipcMain.on('sticky:set-collapsed', (event, payload) => {
  const win = stickyWindows.get(payload && payload.id);
  if (!win || win.isDestroyed()) return;
  const b = win.getBounds();
  win.setSize(b.width, payload.collapsed ? 52 : (payload.height || 400));
});
ipcMain.handle('sticky:choose-file', async (event, data) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const suggested = String((data && data.title) || 'sticky').replace(/[\\/:*?"<>|]/g, '-').trim() || 'sticky';
  const result = await dialog.showSaveDialog(parent, {
    title: 'Salvează sticky în fișier / Save sticky to file',
    defaultPath: suggested + '.org',
    filters: [
      { name: 'Org Mode (.org)', extensions: ['org'] },
      { name: 'Text (.txt)', extensions: ['txt'] }
    ]
  });
  if (result.canceled || !result.filePath) return null;
  await fs.promises.writeFile(result.filePath, (data && data.body) || '', 'utf8');
  const cur = stickyPayloads.get(data.id) || data;
  cur.filePath = result.filePath;
  cur.fileLabel = path.basename(result.filePath);
  stickyPayloads.set(data.id, cur);
  sendToMain('sticky:changed-main', Object.assign({ type: 'changed' }, cur));
  return { path: result.filePath, label: cur.fileLabel };
});
ipcMain.handle('sticky:write-file', async (event, payload) => {
  const filePath = payload && payload.path;
  if (!filePath || !/\.(org|txt)$/i.test(filePath)) {
    throw new Error('Fișier invalid / Invalid file');
  }
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, (payload && payload.content) || '', 'utf8');
  return true;
});

/* ---------------- export PDF ---------------- */
ipcMain.handle('export:pdf', async (event, payload) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(parent, {
    title: 'Export PDF',
    defaultPath: (payload && payload.defaultName ? payload.defaultName : 'OrgVault') + '.pdf',
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (result.canceled || !result.filePath) return false;

  const pdfWindow = new BrowserWindow({
    show: false,
    width: 900,
    height: 1200,
    webPreferences: { offscreen: true, sandbox: true }
  });
  try {
    const url = 'data:text/html;charset=utf-8,' + encodeURIComponent(payload.html || '');
    await pdfWindow.loadURL(url);
    const data = await pdfWindow.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { marginType: 'default' }
    });
    await fs.promises.writeFile(result.filePath, data);
    return true;
  } finally {
    pdfWindow.destroy();
  }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  createTray();
  try {
    globalShortcut.register('CommandOrControl+Alt+N', () => {
      showMain();
      sendToMain('app:command', { action: 'capture' });
    });
  } catch (e) { /* scurtătura poate fi ocupată: ignorăm */ }
  try {
    // Sticky nou de oriunde, fără să aduci fereastra principală în față.
    globalShortcut.register('CommandOrControl+Alt+S', () => {
      sendToMain('app:command', { action: 'new-sticky' });
    });
  } catch (e) { /* ocupată: ignorăm */ }
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  if (tray) { try { tray.destroy(); } catch (e) { /* ignore */ } tray = null; }
});
app.on('will-quit', () => {
  try { globalShortcut.unregisterAll(); } catch (e) { /* ignore */ }
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
