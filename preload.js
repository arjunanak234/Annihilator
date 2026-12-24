const { contextBridge, ipcRenderer } = require('electron'), fs = require('fs'), path = require('path');
contextBridge.exposeInMainWorld('readModel', name => {
  try { return new Uint8Array(fs.readFileSync(path.join(__dirname, 'app/models', name + '.glb'))).buffer; } catch { return null; }
});
contextBridge.exposeInMainWorld('store', { load: () => ipcRenderer.sendSync('load'), save: s => ipcRenderer.sendSync('save', s) });
let last = 0;
contextBridge.exposeInMainWorld('beat', () => { if (Date.now() - last > 1000) { last = Date.now(); ipcRenderer.send('beat'); } });
