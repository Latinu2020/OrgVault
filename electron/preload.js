/* OrgVault — pod sigur între Electron și paginile aplicației */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('orgvaultElectron', {
  isElectron: true,
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  exportPDF: (html, defaultName) => ipcRenderer.invoke('export:pdf', { html, defaultName }),

  // Vault pe folder real
  selectVault: () => ipcRenderer.invoke('vault:select'),
  openVault: (root) => ipcRenderer.invoke('vault:open', { root }),
  writeVaultFile: (relPath, content) => ipcRenderer.invoke('vault:write', { relPath, content }),
  writeBinary: (relPath, base64) => ipcRenderer.invoke('vault:write-binary', { relPath, base64 }),
  saveAsFile: (content, suggestedName) => ipcRenderer.invoke('file:save-as', { content, suggestedName }),
  setStartupStickies: (enabled) => ipcRenderer.invoke('app:set-startup', enabled),
  getStartupStickies: () => ipcRenderer.invoke('app:get-startup'),
  onAppCommand: (cb) => ipcRenderer.on('app:command', (event, payload) => cb(payload)),
  renameVaultFile: (from, to) => ipcRenderer.invoke('vault:rename', { from, to }),
  deleteVaultFile: (relPath) => ipcRenderer.invoke('vault:delete', { relPath }),
  onVaultChanged: (cb) => ipcRenderer.on('vault:changed', (event, payload) => cb(payload)),

  // Git / GitHub
  gitStatus: () => ipcRenderer.invoke('git:status'),
  gitInit: () => ipcRenderer.invoke('git:init'),
  gitPull: () => ipcRenderer.invoke('git:pull'),
  gitSync: (message) => ipcRenderer.invoke('git:sync', { message }),
  openRemote: () => ipcRenderer.invoke('git:open-remote'),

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
  setCollapsed: (id, collapsed, height) => ipcRenderer.send('sticky:set-collapsed', { id, collapsed, height })
});
