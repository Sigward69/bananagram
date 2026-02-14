
const { app, BrowserWindow, desktopCapturer, session } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 400,
    minHeight: 600,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#17212b',
      symbolColor: '#ffffff',
      height: 32
    },
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false // Allow loading local resources in dev if needed
    }
  });

  // Handle getDisplayMedia source selection for Electron
  win.webContents.session.setDisplayMediaRequestHandler((request, callback) => {
    desktopCapturer.getSources({ types: ['screen', 'window'] }).then((sources) => {
      if (sources.length > 0) {
        callback({ video: sources[0], audio: 'loopback' });
      }
    });
  });

  // Load the built application
  // In development, you might want to load http://localhost:5173
  // But for the EXE build request, we load the dist file.
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  
  win.loadFile(indexPath).catch(() => {
    // Fallback for dev without build, though TSX won't work natively
    console.log("Could not find dist/index.html. Run 'npm run build' first.");
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
