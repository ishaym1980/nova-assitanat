const { app, BrowserWindow, ipcMain, screen, Tray, Menu } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const fs = require('fs');

const Database = require('better-sqlite3');
const db = new Database(path.join(app.getPath('userData'), 'chats.db'));
console.log('✅ DB opened at:', app.getPath('userData')); // ← add this
// Create table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS chats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prompt TEXT NOT NULL,
    response TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);




let mainWindow;
let tray;
let settingsWindow; // global

// Create the main window and tray when the app is ready
function openMemoryWindow(){

const memoryWindow = new BrowserWindow({

width:600,
height:700,
title:"AI Memory",

webPreferences:{
preload: path.join(__dirname,'preload.js')
}

})

memoryWindow.loadFile('memory.html')

}




function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
// Create the browser window with specified options
  mainWindow = new BrowserWindow({
    width: 520,
    height: 480,
  
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    show: false, // <-- important: start hidden
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
// Load the HTML file for the renderer process
  mainWindow.loadFile('index.html');

  // Position bottom-right
  mainWindow.setBounds({
    x: width - 540,
    y: height - 500,
    width: 520,
    height: 480,
  });
}

function createTray() {
  // Make sure you have a valid icon path (16x16 or 32x32 PNG)
 const iconPath = path.join(__dirname, 'tray_icon.png');
  tray = new Tray(iconPath);

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Assistant', click: () => slideInWindow(mainWindow) },
    { label: 'Hide Assistant', click: () => slideOutWindow(mainWindow) },
    { type: 'separator' },
    { label: 'Settings', click: () => openSettingsWindow() }, // <-- new
    {label: "View Memory",click: () => {openMemoryWindow()}},
    { label: 'Quit', click: () => app.quit() }
  ]);

  tray.setToolTip('AI Avatar Assistant');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow.isVisible()) slideOutWindow(mainWindow);
    else slideInWindow(mainWindow);
  });
}
// Create the main window and tray when the app is ready
function slideInWindow(win) {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
  const winWidth = win.getBounds().width;
  const winHeight = win.getBounds().height;

  // Start off-screen
  let x = screenWidth - winWidth;
  let y = screenHeight; // below the screen
  win.setBounds({ x, y, width: winWidth, height: winHeight });
  win.show();

  // Animate upwards
  const targetY = screenHeight - winHeight - 20; // 20px margin from bottom
  const step = 4; // pixels per frame
  const interval = setInterval(() => {
    if (y <= targetY) {
      clearInterval(interval);
      win.setBounds({ x, y: targetY, width: winWidth, height: winHeight });
    } else {
      y -= step;
      win.setBounds({ x, y, width: winWidth, height: winHeight });
    }
  }, 10); // 10ms per frame
}

function slideOutWindow(win) {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
  const bounds = win.getBounds();
  let x = bounds.x;
  let y = bounds.y;

  const interval = setInterval(() => {
    if (y >= screenHeight) {
      clearInterval(interval);
      win.hide(); // finally hide the window
    } else {
      y += 10; // same step as slide-in
      win.setBounds({ x, y, width: bounds.width, height: bounds.height });
    }
  }, 5);
}
// Create the main window and tray when the app is ready
app.whenReady().then(() => {
  createWindow();
  createTray();

  // Optional: hide dock icon on macOS
  if (process.platform === 'darwin') app.dock.hide();
});
//DB HANDLERS
ipcMain.handle('save-chat', (event, { prompt, response }) => {
  console.log('Saving to DB:', { prompt, response });
   console.log('🔵 save-chat called');
  console.log('  prompt:', prompt);
  console.log('  response:', response);
  try {
    const stmt = db.prepare('INSERT INTO chats (prompt, response) VALUES (?, ?)');
    stmt.run(prompt, response);
    const result = stmt.run(prompt, response);
    console.log('✅ Insert result:', result);
    return { success: true };
  } catch (err) {
    console.error('DB insert error:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('get-chats', () => {
  try {
    return db.prepare('SELECT * FROM chats ORDER BY created_at DESC').all();
  } catch (err) {
    console.error('DB fetch error:', err);
    return [];
  }
});
//HANDEL AI RESPONSE AND CALL PIPER
ipcMain.on('speak-text', (event, text) => {
console.log("AI RESPONSE:", text);
  const escapedText = text.replace(/["']/g, ''); // sanitize input
  const timestamp = Date.now();
  const wavPath = path.join(__dirname, `output_${timestamp}.wav`);

  const piperCmd = `echo "${escapedText}" | "C:\\Users\\ishay\\Documents\\New project\\ai_avatar_agent\\tts\\piper-win\\piper.exe" --model "C:\\Users\\ishay\\Documents\\New project\\ai_avatar_agent\\tts\\piper-win\\voice\\voiceen_GB-jenny_dioco-medium.onnx" --output_file "${wavPath}"`;

  exec(piperCmd, (err, stdout, stderr) => {
    if (err) {
      console.error('Piper error:', stderr);
      return;
      
    }
  console.log('WAV file created:', wavPath);
  mainWindow.webContents.send('audio-ready', wavPath);

  });
});


function openSettingsWindow() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 400,
    height: 500,
    resizable: true,
    title: 'Settings',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    }
  });

  settingsWindow.loadFile('settings.html'); // we’ll create this file
  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}
// Quit when all windows closed (Windows / Linux)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});