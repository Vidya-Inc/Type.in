const path = require('path');
const { app, BrowserWindow, screen, shell } = require('electron');

function createMainWindow() {
  const { width: workWidth, height: workHeight } = screen.getPrimaryDisplay().workAreaSize;

  // Fit comfortably inside any Windows display (e.g. 1366x768 laptops or 1080p/4K desktops)
  const targetWidth = Math.min(460, Math.max(340, workWidth - 32));
  const targetHeight = Math.min(820, Math.max(560, workHeight - 48));

  const win = new BrowserWindow({
    width: targetWidth,
    height: targetHeight,
    minWidth: 320,
    minHeight: 540,
    title: 'TYPE IN',
    backgroundColor: '#0D0B0F',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => {
    win.show();
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
