const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getVersions: () => ipcRenderer.invoke('app:versions'),
  getProxy:    () => ipcRenderer.invoke('network:proxy'),
  ping:        () => ipcRenderer.invoke('network:ping'),
})
