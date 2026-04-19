// console.log('✅ renderer.js loaded');

// async function askAI() {
//   console.log('✅ renderer.js loaded');
//   try{
//   const prompt = document.getElementById('promptInput').value;
//   const resBox = document.getElementById('response');
//   const { ipcRenderer } = require('electron');
//   const fs = require('fs');



// /*
// http://localhost:5678/webhook-test/ask-avatar
// http://localhost:11434/api/generate
// */

// function handleResponse(text) {
//   // Send the text to main.js to process with Piper
//   ipcRenderer.send('speak-text', text);
// }
// /*
// "http://localhost:5678/webhook/ask-avatar"
// http://localhost:11434/api/generate
// */


// const response = await fetch('http://localhost:5678/webhook/ask-avatar', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json'
//     },
//     body: JSON.stringify({
//       //model: 'phi3',   // Make sure you have phi3 downloaded (`ollama pull phi3`)
//       prompt: prompt,
//       stream: false
//     })
//   });


//   const data = await response.json(); 
// console.log('🟡 Raw API response:', JSON.stringify(data)); // ← add this
//   resBox.innerText = data[0].output

//   // Send text to Piper for speech
//   const responseText = Array.isArray(data) ? data[0].output : data.output;
//   //console.log(JSON.stringify(data))
//   handleResponse(responseText);

//   // ✅ Save to DB — this was missing entirely
//   const result = await ipcRenderer.invoke('save-chat', {
//     prompt: prompt,
//     response: responseText
//   });
//   console.log('💾 DB save result:', result);
//   console.log('DB save result:', result);
// }
// catch (err) {
//     console.error('❌ askAI crashed:', err); // ← THIS WILL CATCH ANY SILENT CRASH
//   }
// // ipcRenderer.on('audio-ready', (event, wavPath) => {
// //   const audio = new Audio(wavPath + `?t=${Date.now()}`); 
// //   audio.play();
// //   audio.addEventListener('ended', () => {
// //     const fs = require('fs');
// //     console.log('Audio finished playing. Deleting file...');
// //     fs.unlink(wavPath, (err) => {
// //       if (err) {
// //         console.error('Error deleting wav file:', err);
// //       } else {
// // //         console.log('WAV file deleted:', wavPath);
// // //       }
// // //     });
// // //   });

// // });
// document.getElementById("startVoice").addEventListener("click", () => {
//   startVoiceRecognition();
// });

// }
