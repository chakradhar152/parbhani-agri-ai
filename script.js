// Frontend demo logic (works with server endpoints if available)
// Note: Replace ADMIN_TOKEN before using server upload in production.
const filesEl = document.getElementById('files');
const uploadBtn = document.getElementById('upload');
const fileInput = document.getElementById('file');
const titleInput = document.getElementById('title');
const searchInput = document.getElementById('search');
const messagesEl = document.getElementById('messages');
const sendBtn = document.getElementById('send');
const msgInput = document.getElementById('msg');

const ADMIN_TOKEN = 'REPLACE_WITH_ADMIN_TOKEN';

// load files from server or fallback to localStorage
async function loadFiles(){
  try{
    const r = await fetch('/api/files');
    if(!r.ok) throw new Error('no api');
    const js = await r.json(); renderFiles(js.files || []);
  }catch(e){
    const arr = JSON.parse(localStorage.getItem('notes_files')||'[]'); renderFiles(arr);
  }
}

function renderFiles(list){
  filesEl.innerHTML = '';
  if(!list.length) filesEl.innerHTML = '<li class="small">कोणतीही फाईल उपलब्ध नाही.</li>';
  list.forEach((f,idx)=>{
    const li = document.createElement('li');
    const name = f.name || f.title || 'File';
    const url = f.url || f.data || '#';
    li.innerHTML = `<div><strong>${f.title||name}</strong><div class="small">${name}</div></div><div><a href="${url}" target="_blank">Download</a> <button class="del" data-idx="${idx}">डिलीट</button></div>`;
    filesEl.appendChild(li);
  });
}

uploadBtn.addEventListener('click', async ()=>{
  const file = fileInput.files[0];
  const title = titleInput.value || (file && file.name) || 'Untitled';
  if(!file){alert('कृपया एक फाईल निवडा');return}
  try{
    const fd = new FormData(); fd.append('file', file); fd.append('title', title);
    const r = await fetch('/api/upload',{method:'POST', headers:{'x-admin-token':ADMIN_TOKEN}, body:fd});
    if(r.ok){ alert('Upload successful'); loadFiles(); return; }
    throw new Error('server upload failed');
  }catch(err){
    if(file.size>10*1024*1024){alert('फाईल 10MB पेक्षा मोठी आहे — छोट्या फाईल वापरा');return}
    const reader = new FileReader();
    reader.onload = ()=>{
      const arr = JSON.parse(localStorage.getItem('notes_files')||'[]');
      arr.unshift({title, name:file.name, size:file.size, data:reader.result, uploaded:Date.now()});
      localStorage.setItem('notes_files', JSON.stringify(arr));
      fileInput.value=''; titleInput.value=''; loadFiles();
    }
    reader.readAsDataURL(file);
  }
});

filesEl.addEventListener('click', e=>{
  if(e.target.classList.contains('del')){
    const idx = +e.target.dataset.idx;
    const arr = JSON.parse(localStorage.getItem('notes_files')||'[]');
    arr.splice(idx,1); localStorage.setItem('notes_files',JSON.stringify(arr)); loadFiles();
  }
});

searchInput.addEventListener('input', ()=>{
  const q = searchInput.value.toLowerCase();
  const arr = JSON.parse(localStorage.getItem('notes_files')||'[]');
  const filtered = arr.filter(f=> (f.title+f.name).toLowerCase().includes(q));
  renderFiles(filtered);
});

// Chat functions
async function sendMessage(){
  const text = msgInput.value.trim(); if(!text) return;
  appendMessage(text,'user'); msgInput.value='';
  try{
    const res = await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text})});
    if(res.ok){ const js = await res.json(); appendMessage(js.reply || js.answer || 'माझ्याकडे उत्तर नाही','bot'); return; }
    throw new Error('api failed');
  }catch(err){
    appendMessage('Demo उत्तर: तुमचा प्रश्न "'+text+'" मिळाला. (Backend न जोडल्यास हा स्थानिक उत्तर आहे.)','bot');
  }
}

function appendMessage(text, who){
  const div = document.createElement('div'); div.className = 'message ' + (who==='user' ? 'user' : 'bot');
  div.innerHTML = `<div>${escapeHtml(text)}</div>`;
  messagesEl.appendChild(div); messagesEl.scrollTop = messagesEl.scrollHeight;
}
function escapeHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
sendBtn.addEventListener('click', sendMessage);
msgInput.addEventListener('keydown', e=>{ if(e.key==='Enter') sendMessage(); });

loadFiles();
