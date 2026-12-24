const { app, BrowserWindow, Menu, ipcMain, dialog, safeStorage } = require('electron');
const fs = require('fs'), path = require('path');
const LOG = path.join(app.getPath('appData'), 'Annihilator', 'annihilator.log');
function log(msg) {
  try {
    fs.mkdirSync(path.dirname(LOG), { recursive: true });
    if (fs.existsSync(LOG) && fs.statSync(LOG).size > 1e6) fs.renameSync(LOG, LOG + '.old');
    fs.appendFileSync(LOG, `${new Date().toLocaleString('sv-SE')}  ${msg}\n`);
  } catch {}
}
const started = Date.now();
let reason = 'ditutup pemain';
process.on('uncaughtException', e => { log('ERROR main: ' + e.stack); reason = 'error'; app.exit(1); });
app.whenReady().then(() => {
  log(`MULAI v${app.getVersion()}`);
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: 1280, height: 800, fullscreen: true, icon: path.join(__dirname, 'app/icon.png'), backgroundColor: '#000',
    webPreferences: { preload: __dirname + '/preload.js', sandbox: false, devTools: false, backgroundThrottling: false } });
  w.setTitle(`Annihilator v${app.getVersion()}`);
  w.on('page-title-updated', e => e.preventDefault());
  // save & high score dienkripsi dengan kunci akun Windows (DPAPI): diubah atau disalin ke PC lain = tidak terbaca
  const SAVE = path.join(app.getPath('userData'), 'save.dat');
  ipcMain.on('load', e => { try { e.returnValue = safeStorage.decryptString(fs.readFileSync(SAVE)); } catch { e.returnValue = null; } });
  ipcMain.on('save', (e, s) => { try { if (safeStorage.isEncryptionAvailable()) fs.writeFileSync(SAVE, safeStorage.encryptString(s)); } catch (err) { log('ERROR simpan: ' + err.message); } e.returnValue = null; });
  let beat = Date.now(), errors = 0;
  ipcMain.on('beat', () => beat = Date.now());
  w.webContents.on('console-message', e => { if (e.level === 'error' && errors++ < 20) log(`ERROR game: ${e.message} (${path.basename(e.sourceId || '')}:${e.lineNumber})`); });
  w.webContents.on('render-process-gone', (e, d) => { log('CRASH tampilan: ' + d.reason); reason = 'crash'; app.quit(); });
  app.on('child-process-gone', (e, d) => log(`CRASH ${d.type}: ${d.reason}`));
  setInterval(() => {
    if (w.isMinimized() || !w.isVisible()) return void (beat = Date.now());
    if (Date.now() - beat < 30000) return;
    reason = 'macet 30 detik';
    log('MACET: game tidak merespons 30 detik, keluar otomatis');
    log(`KELUAR (${reason})`);
    dialog.showErrorBox('Annihilator macet', 'Game ditutup otomatis. Log ada di:\n' + LOG);
    app.exit(1);
  }, 2000);
  w.loadFile('app/index.html');
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
});
app.on('will-quit', () => log(`KELUAR (${reason}), lama main ${Math.round((Date.now() - started) / 1000)} detik`));
app.on('window-all-closed', () => app.quit());
