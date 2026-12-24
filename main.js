const { app, BrowserWindow, Menu } = require('electron');
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: 1280, height: 800, backgroundColor: '#000',
    webPreferences: { preload: __dirname + '/preload.js', sandbox: false } });
  w.setTitle(`Annihilator v${app.getVersion()}`);
  w.on('page-title-updated', e => e.preventDefault());
  w.loadFile('app/index.html');
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
});
app.on('window-all-closed', () => app.quit());
