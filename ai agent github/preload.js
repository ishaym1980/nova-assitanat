// window.addEventListener('DOMContentLoaded', () => {
//   // No specific preload logic needed for now
// });
// const { contextBridge, ipcRenderer } = require('electron');

// contextBridge.exposeInMainWorld('electronAPI', {
//   speakText: (text) => ipcRenderer.send('speak-text', text),

//   onAudioReady: (callback) =>
//     ipcRenderer.on('audio-ready', (event, path) => callback(path)),

//   deleteFile: (path) => ipcRenderer.send('delete-audio', path)
// });

// contextBridge.exposeInMainWorld('electronAPI', {

// getMemory: () => ipcRenderer.invoke('get-memory'),

// speakText: (text) => ipcRenderer.send('speak-text', text)

// })