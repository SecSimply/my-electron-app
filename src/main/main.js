if (require('electron-squirrel-startup')) require('electron').app.quit()

const { app, BrowserWindow, ipcMain, session } = require('electron')
const path = require('path')
const { exec } = require('child_process')

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
].join('; ')

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  })

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [CSP],
      },
    })
  })

  win.loadFile(path.join(__dirname, '../renderer/index.html'))
}

app.whenReady().then(() => {
  ipcMain.handle('app:versions', () => ({
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  }))

  ipcMain.handle('network:proxy', () =>
    session.defaultSession.resolveProxy('https://google.com')
  )

  ipcMain.handle('network:ping', () => new Promise((resolve) => {
    const cmd = process.platform === 'win32'
      ? 'ping -n 4 google.com'
      : 'ping -c 4 google.com'
    exec(cmd, { timeout: 10000 }, (error, stdout, stderr) => {
      resolve({ ok: !error, output: stdout || stderr || error.message })
    })
  }))

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
