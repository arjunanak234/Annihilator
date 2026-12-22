const { contextBridge } = require('electron'), fs = require('fs'), path = require('path');
contextBridge.exposeInMainWorld('readModel', name => {
  try { return new Uint8Array(fs.readFileSync(path.join(__dirname, 'app/models', name + '.glb'))).buffer; } catch { return null; }
});
