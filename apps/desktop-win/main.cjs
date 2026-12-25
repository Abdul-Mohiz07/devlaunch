const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { randomBytes } = require('crypto');

const sessionToken = randomBytes(32).toString('hex');

let mainWindow = null;
let serverInstance = null;

async function startEmbeddedServer() {
  const userDataDir = app.getPath('userData');
  process.env.DEVLAUNCH_DB_PATH = path.join(userDataDir, 'devlaunch.db');
  process.env.DEVLAUNCH_STATIC_DIR = path.join(__dirname, 'assets', 'web');

  const serverDist = path.join(__dirname, 'assets', 'server');
  const { getDb } = await import(`file://${path.join(serverDist, 'db', 'schema.js').replace(/\\/g, '/')}`);
  const { seedDatabase } = await import(`file://${path.join(serverDist, 'db', 'seed.js').replace(/\\/g, '/')}`);
  const { createApp } = await import(`file://${path.join(serverDist, 'app.js').replace(/\\/g, '/')}`);

  const db = getDb(process.env.DEVLAUNCH_DB_PATH);
  seedDatabase(db);
  const expressApp = createApp(db, { sessionToken });

  return new Promise((resolve) => {
    serverInstance = expressApp.listen(0, '127.0.0.1', () => {
      const addr = serverInstance.address();
      resolve(addr.port);
    });
  });
}

function createWindow(port) {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'DevLaunch — IT & Engineering Career Launch Ecosystem',
    backgroundColor: '#060913',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}/#token=${sessionToken}`);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  const port = await startEmbeddedServer();
  createWindow(port);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow(port);
    }
  });
});

app.on('window-all-closed', () => {
  if (serverInstance) {
    serverInstance.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
