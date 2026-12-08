const { contextBridge } = require('electron');

// Expose safe APIs to the renderer process if needed
contextBridge.exposeInMainWorld('electronAPI', {
  // Example API:
  // doSomething: () => ipcRenderer.send('do-something'),
});
