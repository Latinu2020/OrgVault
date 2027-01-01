/* OrgVault — proces principal Electron (aplicația .exe): fereastră principală,
   vault pe folder real, Git/GitHub sync, sticky notes plutitoare, export PDF. */
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, Tray, globalShortcut, screen, Notification, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { autoSync } = require('./gitsync');
const gdrive = require('./gdrive');
const { execFile } = require('child_process');
const OrgZip = require('../zip.js');

// Permite testelor E2E un profil izolat (localStorage separat).
if (process.env.ORGVAULT_USER_DATA) {
  try { app.setPath('userData', process.env.ORGVAULT_USER_DATA); } catch (e) { /* ignore */ }
}

// O singură instanță: a doua ar porni pe același profil, fără vault și fără sticky notes.
const firstInstance = app.requestSingleInstanceLock();
if (!firstInstance) app.quit();
app.on('second-instance', (event, argv) => {
  if (!isQuitting && !argv.includes('--startup-stickies')) showMain();
});

// Linkurile se deschid în browserul sistemului; ferestrele aplicației nu părăsesc niciodată pagina lor.
function openOutside(url) { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url).catch(() => {}); }
app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: 'deny' }; });
  contents.on('will-navigate', (ev, url) => {
    if (url.split('#')[0] === contents.getURL().split('#')[0]) return;
    ev.preventDefault();
    openOutside(url);
  });
});

let mainWindow = null;
let tray = null;
let isQuitting = false;
const startHidden = process.argv.includes('--startup-stickies');
let vaultRoot = null;
let vaultWatcher = null;
let vaultWatchTimer = null;
let knownNotes = new Set(); // notele și tablele văzute la ultima citire a folderului
const stickyWindows = new Map();
const stickyPayloads = new Map();
const notifiedDeadlines = new Set();
let stickyShortcut = 'Ctrl+Alt+S';

const STICKY_BG = { yellow: '#fff3a8', blue: '#cfe8ff', green: '#d6f5cf', pink: '#ffd9e6', orange: '#ffe3c2', purple: '#e9dcff', mint: '#d2f4ee', dark: '#2b2b26' };
const STICKY_COLLAPSED_H = 60; // bara de mutare (16) + antetul (42)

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
      sandbox: true,
      backgroundThrottling: false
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
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}

// limba aleasă în aplicație, pentru meniul din tray, dialoguri și mesaje
let uiLang = 'ro';
const tr = (ro, en) => (uiLang === 'en' ? en : ro);
ipcMain.on('app:language', (event, value) => { uiLang = value === 'en' ? 'en' : 'ro'; refreshTrayMenu(); });

function refreshTrayMenu() {
  if (!tray) return;
  const template = [
    { label: tr('Deschide OrgVault', 'Open OrgVault'), click: () => showMain() },
    { label: tr('Sticky nou', 'New sticky'), click: () => { showMain(); sendToMain('app:command', { action: 'new-sticky' }); } },
    { label: tr('Captură rapidă', 'Quick capture'), click: () => { showMain(); sendToMain('app:command', { action: 'capture' }); } }
  ];
  const openStickies = [];
  stickyWindows.forEach((win, id) => {
    if (win && !win.isDestroyed()) {
      const p = stickyPayloads.get(id) || {};
      openStickies.push({ label: p.title || 'Sticky', click: () => { if (!win.isDestroyed()) { win.show(); win.focus(); } } });
    }
  });
  if (openStickies.length) {
    template.push(
      { type: 'separator' },
      { label: 'Stickies (' + openStickies.length + ')', enabled: false },
      ...openStickies,
      { label: tr('Ascunde toate stickies', 'Hide all stickies'), click: () => stickyWindows.forEach(w => { if (w && !w.isDestroyed()) w.hide(); }) }
    );
  }
  template.push(
    { type: 'separator' },
    { label: tr('Ieșire completă', 'Quit OrgVault'), click: () => { isQuitting = true; app.quit(); } }
  );
  tray.setContextMenu(Menu.buildFromTemplate(template));
}

function createTray() {
  if (tray) return;
  tray = new Tray(ICON);
  tray.setToolTip('OrgVault');
  refreshTrayMenu();
  tray.on('double-click', () => showMain());
}

function sendToMain(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, payload);
}

/* ---------------- controale de fereastră ---------------- */
ipcMain.on('window:show', () => showMain());
// Memento ca notificare de sistem: rămâne în centrul de notificări; click deschide nota.
const liveReminders = new Set(); // referință, altfel click-ul se pierde
ipcMain.on('reminder:notify', (event, data) => {
  if (!Notification.isSupported() || !data) return;
  const n = new Notification({
    title: String(data.title || 'OrgVault').slice(0, 120),
    body: String(data.body || '').slice(0, 300),
    icon: ICON, silent: !!data.silent, timeoutType: 'never'
  });
  liveReminders.add(n);
  n.on('click', () => { showMain(); if (!event.sender.isDestroyed()) event.sender.send('reminder:open', data.id); liveReminders.delete(n); });
  n.on('failed', () => liveReminders.delete(n));
  n.show();
});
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
  if (!vaultRoot) throw new Error(tr('Niciun folder vault deschis', 'No vault folder open'));
  const target = path.resolve(vaultRoot, String(rel || ''));
  if (target !== vaultRoot && !target.startsWith(vaultRoot + path.sep)) {
    throw new Error(tr('Cale în afara vaultului', 'Path outside the vault'));
  }
  return target;
}

// restul codului împarte liniile doar după \n
const readNote = async (file) => (await fs.promises.readFile(file, 'utf8')).replace(/\r\n/g, '\n');
async function scanVault(root) {
  const files = [];
  const folders = [];
  async function walk(dir) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { folders.push(path.relative(root, full).split(path.sep).join('/')); await walk(full); }
      else if (entry.isFile() && /\.(org|canvas)$/i.test(entry.name)) {
        const content = await readNote(full);
        files.push({ path: path.relative(root, full).split(path.sep).join('/'), content });
      }
    }
  }
  await walk(root);
  knownNotes = new Set(files.map((f) => f.path));
  return { root, files, folders };
}
// Citește doar fișierele modificate; null când trebuie recitit tot folderul (fișier nou sau redenumit).
async function readChanged(root, names) {
  const files = [];
  for (const rel of names) {
    if (!knownNotes.has(rel)) return null;
    try { files.push({ path: rel, content: await readNote(path.join(root, rel)) }); }
    catch (e) {
      if (e.code !== 'ENOENT') return null;
      files.push({ path: rel, content: null });
    }
  }
  files.forEach((f) => { if (f.content === null) knownNotes.delete(f.path); });
  return { root, files, partial: true };
}

function syncLinkedStickies(data) {
  if (!data || !data.files) return;
  const root = path.resolve((data && data.root) || vaultRoot || '');
  stickyWindows.forEach((win, id) => {
    if (!win || win.isDestroyed()) return;
    const p = stickyPayloads.get(id);
    if (!p || !p.filePath) return;
    const fp = path.resolve(p.filePath);
    if (fp !== root && !fp.startsWith(root + path.sep)) return;
    const rel = path.relative(root, fp).split(path.sep).join('/');
    const file = data.files.find(f => f && f.path === rel);
    if (!file || typeof file.content !== 'string' || file.content === p.body) return;
    p.body = file.content;
    win.webContents.send('sticky:external-update', { body: file.content });
  });
}

async function setVaultRoot(root) {
  vaultRoot = path.resolve(root);
  if (vaultWatcher) { try { vaultWatcher.close(); } catch (e) { /* ignore */ } vaultWatcher = null; }
  try {
    let changed = new Set(), everything = false;
    clearTimeout(vaultWatchTimer);
    vaultWatcher = fs.watch(vaultRoot, { recursive: true }, (type, name) => {
      const rel = name ? String(name).split(path.sep).join('/') : '';
      if (rel.split('/').some((s) => s.startsWith('.') || s === 'node_modules')) return; // nici scanVault nu le citește
      if (/\.(org|canvas)$/i.test(rel)) changed.add(rel);
      else if (rel && type === 'change') return; // atașament modificat sau folderul unui fișier salvat
      else everything = true;
      clearTimeout(vaultWatchTimer);
      vaultWatchTimer = setTimeout(async () => {
        const names = [...changed], all = everything;
        changed = new Set(); everything = false;
        try {
          const data = (!all && await readChanged(vaultRoot, names)) || await scanVault(vaultRoot);
          syncLinkedStickies(data);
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
    title: tr('Alege folderul vault', 'Choose vault folder'),
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled || !result.filePaths.length) return null;
  await setVaultRoot(result.filePaths[0]);
  return scanVault(vaultRoot);
});

// Vault nou: un subfolder cu numele ales; un folder existent doar se deschide.
ipcMain.handle('vault:create', async (event, payload) => {
  const name = String((payload && payload.name) || '').trim();
  if (!name || /[\\/:*?"<>|]/.test(name) || /^\.|[. ]$/.test(name)) throw new Error(tr('Nume de folder nevalid', 'Invalid folder name'));
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(parent, {
    title: tr('Unde creez vaultul?', 'Where should the vault go?'),
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled || !result.filePaths.length) return null;
  const root = path.join(result.filePaths[0], name);
  await fs.promises.mkdir(root, { recursive: true });
  await setVaultRoot(root);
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

ipcMain.handle('vault:mkdir', async (event, payload) => {
  await fs.promises.mkdir(safeVaultPath(payload.relPath), { recursive: true });
  return true;
});

// Șterge doar foldere goale; orice fișier rămas (ex. atașament) păstrează folderul.
ipcMain.handle('vault:rmdir', async (event, payload) => {
  const top = safeVaultPath(payload.relPath);
  if (top === path.resolve(vaultRoot)) return false;
  async function prune(dir) {
    for (const entry of await fs.promises.readdir(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) await prune(path.join(dir, entry.name));
    }
    await fs.promises.rmdir(dir).catch((e) => { if (e.code !== 'ENOTEMPTY' && e.code !== 'EEXIST') throw e; });
  }
  await prune(top).catch((e) => { if (e.code !== 'ENOENT') throw e; });
  return true;
});

ipcMain.handle('vault:write', async (event, payload) => {
  const target = safeVaultPath(payload.relPath);
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  await writeNote(target, payload.content || '');
  return true;
});
// Fișier temporar, apoi redenumire: o întrerupere la scriere nu lasă o notiță pe jumătate.
async function writeNote(target, text) {
  const file = await fs.promises.realpath(target).catch(() => target); // un link simbolic rămâne link
  const tmp = path.join(path.dirname(file), '.ov-' + crypto.randomBytes(6).toString('hex') + '.tmp');
  try {
    await fs.promises.writeFile(tmp, text, { encoding: 'utf8', flush: true });
    await fs.promises.rename(tmp, file);
  } catch (e) {
    await fs.promises.rm(tmp, { force: true }).catch(() => {});
    await fs.promises.writeFile(file, text, 'utf8'); // pe Windows, un fișier deschis în alt program nu poate fi înlocuit
  }
}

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
  if (st.size > 25 * 1024 * 1024) throw new Error(tr('Fișier prea mare', 'File too large'));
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
  const original = safeVaultPath(rel);
  let to = original;
  for (let n = 1; fs.existsSync(to); n++) to = original.replace(/(\.[^.\\/]+)?$/, ' (restaurat' + (n > 1 ? ' ' + n : '') + ')$1');
  await fs.promises.mkdir(path.dirname(to), { recursive: true });
  await fs.promises.rename(from, to);
  return path.relative(vaultRoot, to).split(path.sep).join('/');
});
// Backup: tot vaultul (fără .git, .trash, node_modules) într-un .zip ales de utilizator.
const vaultFiles = () => walkFiles(vaultRoot, vaultRoot, new Set(['.git', '.trash', 'node_modules']), []);
async function backupEntries(list, extra) {
  const entries = [];
  for (const f of list) entries.push({ name: f.rel, data: await fs.promises.readFile(f.full) });
  for (const e of Array.isArray(extra) ? extra : []) entries.push({ name: String(e.name), data: String(e.data) });
  return entries;
}
// Backup automat: o copie pe zi pentru fiecare vault, în datele aplicației (nu în vault, ca să nu ajungă în Git).
const KEEP_BACKUPS = 7;
const AUTO_BACKUP_MAX = 300 * 1024 * 1024;
const backupDir = () => path.join(app.getPath('userData'), 'backups',
  path.basename(vaultRoot) + '-' + crypto.createHash('sha1').update(vaultRoot).digest('hex').slice(0, 8));
ipcMain.handle('vault:auto-backup', async (event, extra) => {
  if (!vaultRoot) return null;
  const now = new Date(), two = n => String(n).padStart(2, '0');
  const day = now.getFullYear() + '-' + two(now.getMonth() + 1) + '-' + two(now.getDate());
  const dir = backupDir(), target = path.join(dir, 'OrgVault-backup-' + day + '.zip');
  if (fs.existsSync(target)) return { created: false, day };
  let list = await vaultFiles();
  if (!list.length) return null; // un folder golit sau deconectat nu împinge afară copiile bune
  let size = 0;
  for (const f of list) size += (await fs.promises.stat(f.full)).size;
  // shortcut: zip-ul se face în memorie; peste limită intră doar notele și tablele, schimbă dacă zip.js scrie direct pe disc
  const notesOnly = size > AUTO_BACKUP_MAX;
  if (notesOnly) list = list.filter(f => /\.(org|canvas)$/i.test(f.rel));
  const data = Buffer.from(OrgZip.zip(await backupEntries(list, extra)));
  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.writeFile(target + '.tmp', data);
  await fs.promises.rename(target + '.tmp', target); // o întrerupere nu lasă un zip pe jumătate
  const old = (await fs.promises.readdir(dir)).filter(n => /^OrgVault-backup-\d{4}-\d{2}-\d{2}\.zip$/.test(n)).sort().slice(0, -KEEP_BACKUPS);
  for (const n of old) await fs.promises.unlink(path.join(dir, n));
  return { created: true, day, notesOnly };
});
ipcMain.handle('vault:open-backups', async () => {
  if (!vaultRoot) return false;
  await fs.promises.mkdir(backupDir(), { recursive: true });
  return (await shell.openPath(backupDir())) === '';
});
ipcMain.handle('vault:backup', async (event, extra) => {
  if (!vaultRoot) throw new Error(tr('Niciun folder vault deschis', 'No vault folder open'));
  const parent = BrowserWindow.fromWebContents(event.sender);
  const day = new Date().toISOString().slice(0, 10);
  const result = await dialog.showSaveDialog(parent, {
    title: 'Backup vault (.zip)',
    defaultPath: 'OrgVault-backup-' + day + '.zip',
    filters: [{ name: 'ZIP (.zip)', extensions: ['zip'] }]
  });
  if (result.canceled || !result.filePath) return null;
  const entries = await backupEntries(await vaultFiles(), extra);
  await fs.promises.writeFile(result.filePath, Buffer.from(OrgZip.zip(entries)));
  return { path: result.filePath, count: entries.length };
});
ipcMain.handle('file:save-binary', async (event, payload) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(parent, {
    title: tr('Salvează', 'Save'),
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

// Atașamentele se deschid cu aplicația sistemului doar pentru tipuri care nu pot executa cod.
ipcMain.handle('vault:find-asset', async (event, payload) => {
  for (const rel of payload.candidates || []) {
    try { if ((await fs.promises.stat(safeVaultPath(rel))).isFile()) return rel; } catch (e) { /* următorul */ }
  }
  return null;
});

ipcMain.handle('vault:list-media', async () => {
  const root = safeVaultPath('');
  const out = [];
  async function walk(dir) {
    for (const entry of await fs.promises.readdir(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && /\.(png|jpe?g|gif|svg|webp|bmp|mp4|webm|mov|m4v)$/i.test(entry.name)) out.push(path.relative(root, full).split(path.sep).join('/'));
    }
  }
  await walk(root);
  return out.sort();
});

ipcMain.handle('vault:open-attachment', async (event, payload) => {
  const target = safeVaultPath(payload.relPath);
  if (!/\.(pdf|docx|xlsx|pptx|odt|ods|odp|csv|png|jpe?g|gif|webp|bmp|mp3|wav|m4a|ogg|mp4|webm|mov)$/i.test(target)) return false;
  return (await shell.openPath(target)) === '';
});

ipcMain.handle('file:save-as', async (event, payload) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(parent, {
    title: tr('Salvează ca', 'Save as'),
    defaultPath: (payload && payload.suggestedName) || 'nota.org',
    filters: [
      { name: 'Org Mode (.org)', extensions: ['org'] },
      { name: 'Text (.txt)', extensions: ['txt'] }
    ]
  });
  if (result.canceled || !result.filePath) return null;
  if (!/\.(org|txt)$/i.test(result.filePath)) {
    throw new Error(tr('Alege un fișier .org sau .txt', 'Choose a .org or .txt file'));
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
// Operațiile Git care modifică depozitul rulează pe rând (manual și automat).
let gitQueue = Promise.resolve();
function gitHandle(channel, fn) {
  ipcMain.handle(channel, (event, payload) => {
    const run = gitQueue.then(() => fn(event, payload));
    gitQueue = run.catch(() => {});
    return run;
  });
}
function runGit(args) {
  return new Promise((resolve, reject) => {
    // quotepath: altfel Git scrie „Ședință.org” ca "\310\230edin..." și fișierul nu mai e găsit
    execFile('git', ['-c', 'core.quotepath=false', ...args], {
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

async function gitCommitAll(message) {
  await runGit(['add', '-A']);
  try { return (await runGit(['commit', '-m', message])).stdout.split('\n')[0] || ''; }
  catch (e) { if (/nothing to commit|no changes added/i.test(e.output || '')) return null; throw e; }
}
// Întâi commit, apoi pull: cu --autostash, un conflict lăsa marcajele <<<<<<< în notă, iar Git raporta succes.
async function gitPullInternal(steps, message) {
  const st = await gitStatusData();
  if (st.conflicts.length) throw new Error('OV_CONFLICT:' + st.conflicts.join('|'));
  if (st.branch === 'HEAD') throw new Error(tr('HEAD detașat', 'Detached HEAD'));
  const done = await gitCommitAll(message);
  steps.push(done === null ? tr('nimic de commitat', 'nothing to commit') : 'commit ✓ ' + done);
  if (!st.remote) { steps.push(tr('fără remote origin — fără pull', 'no origin remote — pull skipped')); return; }
  await runGit(['fetch', 'origin']);
  steps.push('fetch ✓');
  let hasUpstream = true;
  try { await runGit(['rev-parse', '--abbrev-ref', '@{u}']); } catch (e) { hasUpstream = false; }
  if (hasUpstream) {
    try { await runGit(['pull', '--no-rebase', '--no-edit']); }
    catch (e) {
      const c = await conflictFiles();
      if (c.length) throw new Error('OV_CONFLICT:' + c.join('|'));
      throw e;
    }
    steps.push('pull ✓');
  } else {
    steps.push(tr('fără upstream configurat — fără pull', 'no upstream configured — pull skipped'));
  }
}

ipcMain.handle('git:status', async () => gitStatusData());
gitHandle('git:init', async () => {
  if (!vaultRoot) throw new Error(tr('Niciun folder vault deschis', 'No vault folder open'));
  try { await runGit(['init']); } catch (e) { throw gitError(e); }
  return gitStatusData();
});
gitHandle('git:autosync', async () => autoSync(vaultRoot));
gitHandle('git:pull', async () => {
  const steps = [];
  try { await gitPullInternal(steps, 'OrgVault sync'); }
  catch (e) { throw gitError(e); }
  return { steps: steps.join('\n'), status: await gitStatusData() };
});
gitHandle('git:sync', async (event, payload) => {
  if (!vaultRoot) throw new Error(tr('Niciun folder vault deschis', 'No vault folder open'));
  const steps = [];
  try {
    const before = await gitStatusData();
    if (!before.isRepo) throw new Error(tr('Nu este depozit git. Inițializează mai întâi.', 'Not a git repository. Initialize it first.'));
    if (before.branch === 'HEAD') throw new Error(tr('HEAD detașat', 'Detached HEAD'));
    let merged = false;
    if (mergeInProgress()) {
      const c = await conflictFiles();
      if (c.length) throw new Error('OV_CONFLICT:' + c.join('|'));
      await runGit(['add', '-A']);
      await runGit(['commit', '--no-edit']);
      steps.push('merge ✓');
      merged = true;
    }
    if (!merged) await gitPullInternal(steps, (payload && payload.message) || 'OrgVault sync');
    await runGit(['push', '-u', 'origin', before.branch]);
    steps.push('push ✓ ' + before.branch);
  } catch (e) { throw gitError(e); }
  return { steps: steps.join('\n'), status: await gitStatusData() };
});
// Rezolvare conflict pe fișier: local (ours), remote (theirs) sau ambele (păstrează ambele variante).
gitHandle('git:resolve', async (event, payload) => {
  const file = String((payload && payload.path) || '');
  const abs = safeVaultPath(file);
  try {
    // varianta aleasă poate fi o ștergere: atunci nu există ce prelua, notița se șterge
    const side = { local: '2', remote: '3' }[payload.choice];
    const stages = (await runGit(['ls-files', '-u', '--', file])).stdout.split('\n').filter(Boolean).map((l) => l.split(/\s/)[2]);
    if (side && stages.length && !stages.includes(side)) {
      await runGit(['rm', '-q', '--', file]);
      return gitStatusData();
    }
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
gitHandle('git:commit', async (event, payload) => {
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

/* ---------------- Google Drive ---------------- */
// Datele stau în profilul aplicației, nu în vault: autentificarea criptată și, pentru fiecare vault, folderul legat.
const driveFile = (name) => path.join(app.getPath('userData'), 'gdrive', name + '.json');
const driveLinkFile = (root) => driveFile(crypto.createHash('sha1').update(root).digest('hex').slice(0, 16));
async function readDriveJson(file) {
  try { return JSON.parse(await fs.promises.readFile(file, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return null; throw e; }
}
async function writeDriveJson(file, data) {
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  await fs.promises.writeFile(file + '.tmp', JSON.stringify(data));
  await fs.promises.rename(file + '.tmp', file);
}
let driveClient = null, driveSignIn = null;
async function openDrive() {
  if (driveClient) return driveClient;
  const saved = await readDriveJson(driveFile('auth'));
  let secret = null;
  try { secret = JSON.parse(safeStorage.decryptString(Buffer.from(saved.secret, 'base64'))); } catch (e) { /* neconectat sau alt cont Windows */ }
  if (!secret) throw Object.assign(new Error(tr('Google Drive nu este conectat', 'Google Drive is not connected')), { code: 'auth' });
  return (driveClient = gdrive.createDrive(Object.assign({ clientId: saved.clientId }, secret)));
}
// Erorile ajung în interfață ca { error, message }, ca să poată fi explicate.
const driveSafe = (fn) => async (event, payload) => {
  try { return await fn(payload || {}); } catch (e) { return { error: e.code || 'error', message: String(e.message || e).slice(-300) }; }
};
async function driveStatus() {
  const saved = await readDriveJson(driveFile('auth')), link = vaultRoot ? await readDriveJson(driveLinkFile(vaultRoot)) : null;
  return { connected: !!saved, clientId: saved ? saved.clientId : '', folder: link ? link.folderName : '' };
}
ipcMain.handle('gdrive:status', driveSafe(driveStatus));
ipcMain.handle('gdrive:connect', driveSafe(async ({ clientId, clientSecret }) => {
  if (!safeStorage.isEncryptionAvailable()) throw new Error(tr('Windows nu poate cripta datele de conectare', 'The system cannot encrypt the sign-in data'));
  if (driveSignIn) driveSignIn.abort();
  const mine = driveSignIn = new AbortController();
  const timer = setTimeout(() => mine.abort(), 5 * 60000);
  try {
    const refreshToken = await gdrive.signIn({ clientId, clientSecret, signal: mine.signal, openUrl: (url) => shell.openExternal(url),
      doneText: tr('Gata. Poți închide pagina și te poți întoarce în OrgVault.', 'Done. You can close this page and return to OrgVault.') });
    const secret = safeStorage.encryptString(JSON.stringify({ clientSecret, refreshToken })).toString('base64');
    await writeDriveJson(driveFile('auth'), { clientId, secret });
    driveClient = null;
  } finally { clearTimeout(timer); if (driveSignIn === mine) driveSignIn = null; }
  showMain();
  return driveStatus();
}));
ipcMain.handle('gdrive:cancel', () => { if (driveSignIn) driveSignIn.abort(); });
ipcMain.handle('gdrive:console', () => shell.openExternal('https://console.cloud.google.com/auth/clients'));
ipcMain.handle('gdrive:folders', driveSafe(async () => ({ folders: await gdrive.topFolders(await openDrive()) })));
ipcMain.handle('gdrive:create-folder', driveSafe(async ({ name }) => {
  if (!gdrive.safeName(name)) throw new Error(tr('Nume de folder nevalid', 'Invalid folder name'));
  const f = await (await openDrive()).mkdir(name);
  return { id: f.id, name: f.name };
}));
// Rulează la rând cu Git: ambele scriu în același folder.
gitHandle('gdrive:link', driveSafe(async ({ root, id, name }) => {
  if (!root || root !== vaultRoot) throw new Error(tr('Deschide întâi un folder vault', 'Open a vault folder first'));
  if (id) await writeDriveJson(driveLinkFile(root), { folderId: String(id), folderName: String(name), files: {} });
  else await fs.promises.rm(driveLinkFile(root), { force: true });
  return driveStatus();
}));
gitHandle('gdrive:disconnect', driveSafe(async () => {
  driveClient = null;
  await fs.promises.rm(driveFile('auth'), { force: true });
  return driveStatus();
}));
gitHandle('gdrive:sync', driveSafe(async ({ force }) => {
  const root = vaultRoot, file = root && driveLinkFile(root), link = root && await readDriveJson(file);
  if (!link) return { state: 'nolink' };
  const drive = await openDrive();
  try { return await gdrive.syncVault({ root, link, drive, force: force === true }); }
  finally { await writeDriveJson(file, link); }
}));

/* ---------------- sticky notes (ferestre plutitoare) ---------------- */
function clampStickyBounds(data) {
  const w = Math.max(240, Number(data.w) || 340);
  const expandedH = Math.max(160, Number(data.h) || 400);
  const h = data.collapsed ? STICKY_COLLAPSED_H : expandedH;
  const hasPos = typeof data.x === 'number' && typeof data.y === 'number';
  let area = screen.getPrimaryDisplay().workArea;
  if (hasPos) {
    const visible = screen.getAllDisplays().some(d => {
      const a = d.workArea;
      return data.x + 40 >= a.x && data.x + 20 <= a.x + a.width && data.y >= a.y - 10 && data.y <= a.y + a.height - 20;
    });
    if (visible) area = screen.getDisplayMatching({ x: data.x, y: data.y, width: w, height: h }).workArea;
  }
  let x = hasPos ? data.x : area.x + Math.round((area.width - w) / 2);
  let y = hasPos ? data.y : area.y + Math.round((area.height - h) / 2);
  x = Math.max(area.x, Math.min(area.x + Math.max(0, area.width - w), x));
  y = Math.max(area.y, Math.min(area.y + Math.max(0, area.height - h), y));
  return { x, y, w, expandedH, h };
}

function checkStickyDeadline(data) {
  try {
    if (!Notification.isSupported()) return;
    const text = String(data.body || '');
    const m = /(?:DEADLINE|SCHEDULED):\s*<(\d{4})-(\d{2})-(\d{2})/.exec(text);
    if (!m || /^[^>]*\d{1,2}:\d{2}/.test(text.slice(m.index + m[0].length))) return;
    const when = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59).getTime();
    const now = Date.now();
    if (when < now - 86400000 || when > now + 86400000) return;
    const key = data.id + '|' + m[1] + '-' + m[2] + '-' + m[3];
    if (notifiedDeadlines.has(key)) return;
    notifiedDeadlines.add(key);
    const ro = (data.lang || 'ro') !== 'en';
    new Notification({
      title: (ro ? 'Termen apropiat: ' : 'Deadline soon: ') + (data.title || 'Sticky'),
      body: text.slice(0, 180),
      icon: ICON
    }).show();
  } catch (e) { /* notificările pot fi dezactivate */ }
}

function createStickyWindow(data) {
  const existing = stickyWindows.get(data.id);
  if (existing && !existing.isDestroyed()) { existing.show(); existing.focus(); return existing; }
  const b = clampStickyBounds(data);
  const cur0 = JSON.parse(JSON.stringify(data));
  cur0.x = b.x; cur0.y = b.y; cur0.w = b.w; cur0.h = b.expandedH; cur0.collapsed = !!data.collapsed;
  stickyPayloads.set(data.id, cur0);
  const win = new BrowserWindow({
    width: b.w,
    height: b.h,
    x: b.x,
    y: b.y,
    show: false,
    frame: false,
    maximizable: false,
    backgroundColor: STICKY_BG[cur0.color] || '#fff3a8',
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
  if (typeof data.opacity === 'number') {
    try { win.setOpacity(Math.max(0.35, Math.min(1, data.opacity))); } catch (e) { /* ignore */ }
  }
  win.once('ready-to-show', () => { if (!win.isDestroyed()) win.show(); });
  win.loadFile(path.join(__dirname, '..', 'sticky.html'), { query: { id: data.id, lang: data.lang || 'ro' } });

  let moveTimer = null, resizeTimer = null;
  const boundsChanged = () => {
    if (win.isDestroyed()) return;
    let b2 = win.getBounds();
    const area = screen.getDisplayMatching(b2).workArea;
    const SNAP = 16;
    let nx = b2.x, ny = b2.y;
    if (Math.abs(b2.x - area.x) <= SNAP) nx = area.x;
    else if (Math.abs(b2.x + b2.width - (area.x + area.width)) <= SNAP) nx = area.x + area.width - b2.width;
    if (Math.abs(b2.y - area.y) <= SNAP) ny = area.y;
    else if (Math.abs(b2.y + b2.height - (area.y + area.height)) <= SNAP) ny = area.y + area.height - b2.height;
    if (nx !== b2.x || ny !== b2.y) {
      win.setBounds({ x: nx, y: ny, width: b2.width, height: b2.height });
      b2 = win.getBounds();
    }
    const cur = stickyPayloads.get(data.id) || {};
    cur.x = b2.x; cur.y = b2.y; cur.w = b2.width;
    if (!cur.collapsed) cur.h = b2.height;
    stickyPayloads.set(data.id, cur);
    sendToMain('sticky:changed-main', Object.assign({ type: 'changed' }, cur));
  };
  win.on('move', () => { clearTimeout(moveTimer); moveTimer = setTimeout(boundsChanged, 350); });
  win.on('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(boundsChanged, 350); });
  win.on('closed', () => {
    stickyWindows.delete(data.id);
    stickyPayloads.delete(data.id);
    sendToMain('sticky:changed-main', { type: 'closed', id: data.id });
    refreshTrayMenu();
  });

  win.webContents.on('context-menu', (ev, params) => {
    const payload = stickyPayloads.get(data.id) || cur0;
    const ro = (payload.lang || data.lang || 'ro') !== 'en';
    const template = [];
    if (params.isEditable) {
      template.push(
        { role: 'cut', label: ro ? 'Taie' : 'Cut' },
        { role: 'copy', label: ro ? 'Copiază' : 'Copy' },
        { role: 'paste', label: ro ? 'Lipește' : 'Paste' },
        { role: 'selectAll', label: ro ? 'Selectează tot' : 'Select all' },
        { type: 'separator' }
      );
    }
    template.push(
      { label: ro ? 'Fixat deasupra' : 'Always on top', type: 'checkbox', checked: payload.alwaysOnTop !== false, click: () => win.webContents.send('sticky:menu', { action: 'toggle-pin' }) },
      { label: payload.locked ? (ro ? 'Deblochează notița' : 'Unlock note') : (ro ? 'Blochează notița (doar citire)' : 'Lock note (read-only)'), click: () => win.webContents.send('sticky:menu', { action: 'toggle-lock' }) },
      { label: ro ? 'Următoarea culoare' : 'Next colour', click: () => win.webContents.send('sticky:menu', { action: 'cycle-color' }) },
      { label: ro ? 'Opacitate' : 'Opacity', click: () => win.webContents.send('sticky:menu', { action: 'cycle-opacity' }) },
      { label: ro ? 'Restrânge / extinde' : 'Collapse / expand', click: () => win.webContents.send('sticky:menu', { action: 'toggle-collapse' }) },
      { label: ro ? 'Trimite în Inbox.org' : 'Send to Inbox.org', click: () => win.webContents.send('sticky:menu', { action: 'append-inbox' }) },
      { type: 'separator' },
      { label: ro ? 'Închide sticky' : 'Close sticky', click: () => win.webContents.send('sticky:menu', { action: 'close' }) }
    );
    Menu.buildFromTemplate(template).popup({ window: win });
  });
  refreshTrayMenu();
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
  const prev = stickyPayloads.get(data.id) || {};
  const merged = JSON.parse(JSON.stringify(data));
  // Geometria ferestrei este controlată de procesul principal (snap, collapse, monitoare).
  if (prev.x !== undefined) { merged.x = prev.x; merged.y = prev.y; merged.w = prev.w; }
  if (prev.h !== undefined) merged.h = prev.h;
  merged.collapsed = !!data.collapsed;
  stickyPayloads.set(data.id, merged);
  sendToMain('sticky:changed-main', Object.assign({ type: 'changed' }, merged));
  if (merged.collapsed !== !!prev.collapsed || merged.title !== prev.title) refreshTrayMenu();
  checkStickyDeadline(merged);
  return true;
});
ipcMain.on('sticky:set-always-top', (event, payload) => {
  const win = stickyWindows.get(payload && payload.id);
  if (win && !win.isDestroyed()) win.setAlwaysOnTop(!!payload.on);
  const cur = stickyPayloads.get(payload && payload.id);
  if (cur) cur.alwaysOnTop = !!payload.on;
});
ipcMain.on('sticky:set-collapsed', (event, payload) => {
  const win = stickyWindows.get(payload && payload.id);
  if (!win || win.isDestroyed()) return;
  const cur = stickyPayloads.get(payload.id) || {};
  cur.collapsed = !!payload.collapsed;
  stickyPayloads.set(payload.id, cur);
  const b = win.getBounds();
  const targetH = payload.collapsed ? STICKY_COLLAPSED_H : Math.max(160, Number(payload.height) || Number(cur.h) || 400);
  win.setSize(b.width, targetH);
});
ipcMain.on('sticky:set-opacity', (event, payload) => {
  const win = stickyWindows.get(payload && payload.id);
  if (win && !win.isDestroyed()) {
    try { win.setOpacity(Math.max(0.35, Math.min(1, Number(payload.opacity) || 1))); } catch (e) { /* ignore */ }
  }
  const cur = stickyPayloads.get(payload && payload.id);
  if (cur) cur.opacity = Number(payload.opacity) || 1;
});
ipcMain.handle('sticky:choose-file', async (event, data) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const suggested = String((data && data.title) || 'sticky').replace(/[\\/:*?"<>|]/g, '-').trim() || 'sticky';
  const result = await dialog.showSaveDialog(parent, {
    title: tr('Salvează sticky în fișier', 'Save sticky to file'),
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
ipcMain.handle('sticky:choose-existing', async (event) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(parent, {
    title: tr('Leagă un fișier existent', 'Link an existing file'),
    properties: ['openFile'],
    filters: [
      { name: 'Org / Text', extensions: ['org', 'txt'] }
    ]
  });
  if (result.canceled || !result.filePaths || !result.filePaths.length) return null;
  const filePath = result.filePaths[0];
  const content = await fs.promises.readFile(filePath, 'utf8');
  return { path: filePath, label: path.basename(filePath), content: content };
});
ipcMain.handle('sticky:write-file', async (event, payload) => {
  const filePath = payload && payload.path;
  if (!filePath || !/\.(org|txt)$/i.test(filePath)) {
    throw new Error(tr('Fișier invalid', 'Invalid file'));
  }
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, (payload && payload.content) || '', 'utf8');
  return true;
});
ipcMain.handle('sticky:promote', async (event, data) => {
  if (!vaultRoot) return { error: 'no-vault' };
  try {
    const dir = path.join(vaultRoot, 'Stickies');
    await fs.promises.mkdir(dir, { recursive: true });
    const base = String((data && data.title) || 'Sticky').replace(/[\\/:*?"<>|]/g, '-').replace(/\.org$/i, '').trim() || 'Sticky';
    let file = path.join(dir, base + '.org'), k = 2;
    while (fs.existsSync(file)) file = path.join(dir, base + ' ' + (k++) + '.org');
    await fs.promises.writeFile(file, (data && data.body) || '', 'utf8');
    return { path: file, label: 'Stickies/' + path.basename(file) };
  } catch (e) {
    return { error: String(e && e.message || e).slice(0, 100) };
  }
});
ipcMain.handle('sticky:append-inbox', async (event, data) => {
  if (!vaultRoot) return { error: 'no-vault' };
  try {
    const file = path.join(vaultRoot, 'Inbox.org');
    let exists = true;
    try { await fs.promises.access(file); } catch (e) { exists = false; }
    const title = String((data && data.title) || 'Sticky').trim() || 'Sticky';
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate()) + ' ' + p(now.getHours()) + ':' + p(now.getMinutes());
    const block = (exists ? '' : '#+TITLE: Inbox\n\n') + '* ' + title + '\n:CREATED: [' + stamp + ']\n' + String((data && data.body) || '').trim() + '\n\n';
    await fs.promises.appendFile(file, block, 'utf8');
    return { label: 'Inbox.org' };
  } catch (e) {
    return { error: String(e && e.message || e).slice(0, 100) };
  }
});

function registerStickyShortcut(accel) {
  const next = String(accel || '').trim();
  if (!next) return false;
  try { globalShortcut.unregister(stickyShortcut); } catch (e) { /* ignore */ }
  let ok = false;
  try {
    ok = globalShortcut.register(next, () => sendToMain('app:command', { action: 'new-sticky' }));
  } catch (e) { ok = false; }
  if (ok) stickyShortcut = next;
  else { try { globalShortcut.register(stickyShortcut, () => sendToMain('app:command', { action: 'new-sticky' })); } catch (e) { /* ignore */ } }
  return ok;
}
ipcMain.handle('app:set-sticky-shortcut', (event, accel) => registerStickyShortcut(accel));

/* ---------------- export PDF ---------------- */
ipcMain.handle('export:pdf', async (event, payload) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(parent, {
    title: 'Export PDF',
    defaultPath: (payload && payload.defaultName ? payload.defaultName : 'OrgVault') + '.pdf',
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (result.canceled || !result.filePath) return false;

  return withExportPage(payload && payload.html, async (contents) => {
    const size = pageInches(payload.pageSize);
    const data = await contents.printToPDF(size ? {
      printBackground: true, pageSize: size, margins: { top: 0, bottom: 0, left: 0, right: 0 }
    } : {
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0.7, bottom: 0.8, left: 0.65, right: 0.65 },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-size:8px;color:#8a90a0;padding:0 0.65in;display:flex;justify-content:space-between"><span class="title"></span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
    });
    await fs.promises.writeFile(result.filePath, data);
    return true;
  });
});

// O pagină de canvas are mărimea ei, în inch.
function pageInches(size) {
  const ok = (n) => typeof n === 'number' && n > 0 && n <= 201;
  return size && ok(size.width) && ok(size.height) ? { width: size.width, height: size.height } : null;
}
// Pagina exportată se deschide într-o fereastră ascunsă, fără scripturi.
async function withExportPage(html, run) {
  const win = new BrowserWindow({
    show: false,
    width: 900,
    height: 1200,
    webPreferences: { offscreen: true, sandbox: true, javascript: false }
  });
  // fișier temporar, nu URL data: (acela e limitat la 2 MB, iar imaginile îl depășesc)
  const dir = await fs.promises.mkdtemp(path.join(app.getPath('temp'), 'orgvault-pdf-'));
  try {
    const page = path.join(dir, 'export.html');
    await fs.promises.writeFile(page, html || '', 'utf8');
    await win.loadFile(page);
    return await run(win.webContents);
  } finally {
    win.destroy();
    fs.promises.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
ipcMain.handle('export:print', (event, payload) => withExportPage(payload && payload.html, (contents) => new Promise((resolve, reject) => {
  const size = pageInches(payload.pageSize);
  contents.print({
    printBackground: true, margins: { marginType: 'none' },
    pageSize: payload.paper === 'A3' ? 'A3' : 'A4', landscape: !!size && size.width > size.height
  }, (ok, reason) => {
    if (ok) resolve(true);
    else if (/cancel/i.test(reason || '')) resolve(false);
    else reject(new Error(reason || 'print'));
  });
})));

function allowVideoEmbeds() {
  const { session } = require('electron');
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['https://www.youtube-nocookie.com/embed/*'] },
    (details, callback) => callback({ requestHeaders: { ...details.requestHeaders, Referer: 'https://github.com/Latinu2020/OrgVault' } })
  );
}
app.whenReady().then(allowVideoEmbeds);

app.whenReady().then(() => {
  if (!firstInstance) return;
  app.setAppUserModelId('app.orgvault.desktop'); // necesar pentru notificări Windows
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
    registerStickyShortcut('Ctrl+Alt+S');
  } catch (e) { /* ocupată: ignorăm */ }
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// La ieșire, fereastra trimite întâi ce a rămas nesincronizat; fără răspuns în 20 de secunde, ieșim oricum.
const QUIT_WAIT = 20000;
let quitPhase = '';
function finishQuit() {
  if (quitPhase === 'done') return;
  quitPhase = 'done';
  app.quit();
}
ipcMain.on('app:quit-ready', () => { if (quitPhase === 'waiting') finishQuit(); });
app.on('before-quit', (event) => {
  isQuitting = true;
  if (quitPhase !== 'done' && mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isCrashed()) {
    event.preventDefault();
    if (quitPhase) return;
    quitPhase = 'waiting';
    mainWindow.hide();
    if (tray) tray.setToolTip(tr('OrgVault: se sincronizează înainte de ieșire…', 'OrgVault: syncing before quitting…'));
    setTimeout(finishQuit, QUIT_WAIT);
    sendToMain('app:quitting');
    return;
  }
  if (tray) { try { tray.destroy(); } catch (e) { /* ignore */ } tray = null; }
});
app.on('will-quit', () => {
  try { globalShortcut.unregisterAll(); } catch (e) { /* ignore */ }
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
