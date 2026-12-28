/* OrgVault — pod sigur între Electron și paginile aplicației */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('orgvaultElectron', {
  isElectron: true,
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  showWindow: () => ipcRenderer.send('window:show'),
  notify: (data) => ipcRenderer.send('reminder:notify', data),
  onReminderOpen: (cb) => ipcRenderer.on('reminder:open', (event, id) => cb(id)),
  exportPDF: (html, defaultName, pageSize) => ipcRenderer.invoke('export:pdf', { html, defaultName, pageSize }),
  printPage: (html, pageSize, paper) => ipcRenderer.invoke('export:print', { html, pageSize, paper }),

  // Vault pe folder real
  selectVault: () => ipcRenderer.invoke('vault:select'),
  makeFolder: (relPath) => ipcRenderer.invoke('vault:mkdir', { relPath }),
  removeEmptyFolder: (relPath) => ipcRenderer.invoke('vault:rmdir', { relPath }),
  createVault: (name) => ipcRenderer.invoke('vault:create', { name }),
  openVault: (root) => ipcRenderer.invoke('vault:open', { root }),
  writeVaultFile: (relPath, content) => ipcRenderer.invoke('vault:write', { relPath, content }),
  setLanguage: (lang) => ipcRenderer.send('app:language', lang),
  findAsset: (candidates) => ipcRenderer.invoke('vault:find-asset', { candidates }),
  listMedia: () => ipcRenderer.invoke('vault:list-media'),
  openAttachment: (relPath) => ipcRenderer.invoke('vault:open-attachment', { relPath }),
  writeBinary: (relPath, base64) => ipcRenderer.invoke('vault:write-binary', { relPath, base64 }),
  saveAsFile: (content, suggestedName) => ipcRenderer.invoke('file:save-as', { content, suggestedName }),
  setStartupStickies: (enabled) => ipcRenderer.invoke('app:set-startup', enabled),
  getStartupStickies: () => ipcRenderer.invoke('app:get-startup'),
  setStickyShortcut: (accel) => ipcRenderer.invoke('app:set-sticky-shortcut', accel),
  onQuitting: (cb) => ipcRenderer.on('app:quitting', () => cb().catch(() => {}).then(() => ipcRenderer.send('app:quit-ready'))),
  onAppCommand: (cb) => ipcRenderer.on('app:command', (event, payload) => cb(payload)),
  renameVaultFile: (from, to) => ipcRenderer.invoke('vault:rename', { from, to }),
  deleteVaultFile: (relPath) => ipcRenderer.invoke('vault:delete', { relPath }),
  readBinary: (relPath) => ipcRenderer.invoke('vault:read-binary', { relPath }),
  trashList: () => ipcRenderer.invoke('vault:trash-list'),
  trashRestore: (id) => ipcRenderer.invoke('vault:trash-restore', { id }),
  autoBackup: (extra) => ipcRenderer.invoke('vault:auto-backup', extra),
  openBackups: () => ipcRenderer.invoke('vault:open-backups'),
  backupVault: (extra) => ipcRenderer.invoke('vault:backup', extra),
  saveBinary: (bytes, suggestedName, filters) => ipcRenderer.invoke('file:save-binary', { bytes, suggestedName, filters }),
  onVaultChanged: (cb) => ipcRenderer.on('vault:changed', (event, payload) => cb(payload)),

  // Git / GitHub
  gitStatus: () => ipcRenderer.invoke('git:status'),
  gitAutoSync: () => ipcRenderer.invoke('git:autosync'),
  gitInit: () => ipcRenderer.invoke('git:init'),
  gitPull: () => ipcRenderer.invoke('git:pull'),
  gitSync: (message) => ipcRenderer.invoke('git:sync', { message }),
  gitResolve: (path, choice) => ipcRenderer.invoke('git:resolve', { path, choice }),
  gitCommit: (message) => ipcRenderer.invoke('git:commit', { message }),
  openRemote: () => ipcRenderer.invoke('git:open-remote'),

  // Google Drive
  drive: {
    status: () => ipcRenderer.invoke('gdrive:status'),
    connect: (clientId, clientSecret) => ipcRenderer.invoke('gdrive:connect', { clientId, clientSecret }),
    cancel: () => ipcRenderer.invoke('gdrive:cancel'),
    openConsole: () => ipcRenderer.invoke('gdrive:console'),
    folders: () => ipcRenderer.invoke('gdrive:folders'),
    createFolder: (name) => ipcRenderer.invoke('gdrive:create-folder', { name }),
    link: (root, id, name) => ipcRenderer.invoke('gdrive:link', { root, id, name }),
    disconnect: () => ipcRenderer.invoke('gdrive:disconnect'),
    sync: (force) => ipcRenderer.invoke('gdrive:sync', { force })
  },

  // Sticky notes
  openSticky: (data) => ipcRenderer.invoke('sticky:open', data),
  closeSticky: (id) => ipcRenderer.send('sticky:close-window', { id }),
  onStickyChanged: (cb) => ipcRenderer.on('sticky:changed-main', (event, payload) => cb(payload))
});

/* API folosit doar de fereastra sticky (sticky.html) */
contextBridge.exposeInMainWorld('orgvaultSticky', {
  get: (id) => ipcRenderer.invoke('sticky:get', id),
  save: (data) => ipcRenderer.invoke('sticky:save', data),
  chooseFile: (data) => ipcRenderer.invoke('sticky:choose-file', data),
  writeFile: (path, content) => ipcRenderer.invoke('sticky:write-file', { path, content }),
  closeWindow: (id) => ipcRenderer.send('sticky:close-window', { id }),
  setAlwaysOnTop: (id, on) => ipcRenderer.send('sticky:set-always-top', { id, on }),
  setCollapsed: (id, collapsed, height) => ipcRenderer.send('sticky:set-collapsed', { id, collapsed, height }),
  setOpacity: (id, opacity) => ipcRenderer.send('sticky:set-opacity', { id, opacity }),
  chooseExisting: () => ipcRenderer.invoke('sticky:choose-existing'),
  promote: (data) => ipcRenderer.invoke('sticky:promote', data),
  appendInbox: (data) => ipcRenderer.invoke('sticky:append-inbox', data),
  onMenuCommand: (cb) => ipcRenderer.on('sticky:menu', (event, payload) => cb(payload)),
  onExternalUpdate: (cb) => ipcRenderer.on('sticky:external-update', (event, payload) => cb(payload))
});
