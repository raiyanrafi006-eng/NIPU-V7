// script.js
// Simple frontend that calls /api/chat to get responses.
// Persona config (non-romantic, friendly). You can change displayName and preferredName.
const CONFIG = {
  displayName: "NIPU",
  languageFallback: "bn", // 'bn' or 'en'
  preferredName: "SAMIN", // used only for friendly references; avoid romantic lines
};

const chatEl = document.getElementById('chat');
const inputEl = document.getElementById('input');
const sendBtn = document.getElementById('send');

function appendMessage(text, who='bot'){
  const wrapper = document.createElement('div');
  wrapper.className = 'message ' + (who === 'user' ? 'user' : 'bot');
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = (who === 'bot' ? `<strong>${CONFIG.displayName}:</strong> ` : `<strong>You:</strong> `) + text;
  wrapper.appendChild(bubble);
  chatEl.appendChild(wrapper);
  chatEl.scrollTop = chatEl.scrollHeight;
}

// Basic TTS using Web Speech API (female-like voice if available)
function speak(text, lang='bn'){
  if(!('speechSynthesis' in window)) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
  // try to pick a female voice
  const voices = speechSynthesis.getVoices();
  const female = voices.find(v => /female|woman|zira|samantha|alloy/i.test(v.name)) || voices[0];
  if(female) utter.voice = female;
  utter.rate = 1;
  speechSynthesis.cancel();
  speechSynthesis.speak(utter);
}

async function sendMessage(text){
  appendMessage(text, 'user');
  appendMessage('Typing...', 'bot');
  try {
    const res = await fetch('/api/chat', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({message:text, preferredName: CONFIG.preferredName})
    });
    const data = await res.json();
    // replace last bot "Typing..." bubble
    const botBubbles = chatEl.querySelectorAll('.message.bot .bubble');
    const lastBubble = botBubbles[botBubbles.length - 1];
    if(data && data.reply){
      lastBubble.innerHTML = `<strong>${CONFIG.displayName}:</strong> ${data.reply}`;
      // speak in appropriate language if requested
      const lang = data.lang || CONFIG.languageFallback;
      speak(data.reply, lang);
    } else {
      lastBubble.innerHTML = `<strong>${CONFIG.displayName}:</strong> Sorry, something went wrong.`;
    }
  } catch(err){
    console.error(err);
    const botBubbles = chatEl.querySelectorAll('.message.bot .bubble');
    const lastBubble = botBubbles[botBubbles.length - 1];
    lastBubble.innerHTML = `<strong>${CONFIG.displayName}:</strong> Network error.`;
  }
}

sendBtn.addEventListener('click', ()=> {
  const v = inputEl.value.trim();
  if(!v) return;
  inputEl.value = '';
  sendMessage(v);
});

inputEl.addEventListener('keydown', (e)=> {
  if(e.key === 'Enter') sendBtn.click();
});

// Quick actions
document.querySelectorAll('.quick-actions button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const action = btn.dataset.action;
    if(action === 'coffee') sendMessage('Let\'s take a coffee break. Recommend something light.');
    if(action === 'joke') sendMessage('Tell me a light joke.');
    if(action === 'goodnight') sendMessage('Good night message.');
  });
});