const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

let backendProcess = null;

function startBackend() {
  const isDev = process.env.NODE_ENV === 'development';
  let jarPath = '';

  if (isDev) {
    const mvnwPath = path.join(__dirname, '../../backend/mvnw.cmd');
    console.log('Starting backend via Maven:', mvnwPath);
    backendProcess = spawn('cmd.exe', ['/c', mvnwPath, 'spring-boot:run'], {
      cwd: path.join(__dirname, '../../backend')
    });
  } else {
    jarPath = path.join(process.resourcesPath, 'backend', 'backend-0.0.1-SNAPSHOT.jar');
    console.log('Starting backend JAR at:', jarPath);
    backendProcess = spawn('java', ['-jar', jarPath]);
  }

  backendProcess.stdout.on('data', (data) => {
    console.log(`[Backend]: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`[Backend ERROR]: ${data}`);
  });
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Ciprés Stock',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    // We can hide menu bar if we want it to feel more like a native app
    autoHideMenuBar: true,
  });

  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    // In development mode, load the Vite dev server URL
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // In production mode, load the built HTML file
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  console.log(`Starting Ciprés Stock App v${app.getVersion()}`);
  startBackend();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

function killBackend() {
  if (backendProcess) {
    console.log('Killing backend process tree synchronously...');
    try {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', backendProcess.pid, '/f', '/t']);
      } else {
        backendProcess.kill('SIGKILL');
      }
    } catch (e) {
      console.error('Error killing backend process:', e);
    }
    backendProcess = null;
  }
}

app.on('before-quit', () => {
  console.log('App quitting, calling synchronous backend cleanup...');
  killBackend();
});

app.on('window-all-closed', () => {
  console.log('All windows closed, cleaning up processes...');
  killBackend();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

