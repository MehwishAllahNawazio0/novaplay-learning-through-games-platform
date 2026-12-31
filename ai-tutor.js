/* NovaPlay AI Tutor front end. Talks only to /api/tutor/* (the AI key never reaches the browser). */
(function () {
'use strict';
const $ = id => document.getElementById(id), LS = localStorage, SKEY = 'novaplay-student';
const J = (k, d) => { try { const v = JSON.parse(LS.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
const W = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GL = { PreK: 'Pre-K', K: 'Kindergarten' }, glabel = g => GL[g] || 'Grade ' + g;
const TITLES = { ovw: 'Overview', modes: 'Learning Modes', chat: 'AI Chat', vision: 'Image Understanding', voice: 'Voice Tutor', quiz: 'Quiz Generator', docs: 'Study Documents', path: 'My Learning Path', progress: 'My Progress', res: 'Recommended Resources', hist: 'Chat History' };
const MODE = {
  teach: { icon: 'fa-book-open', name: 'Teach Me', text: 'Nova explains a topic in simple words with an everyday example, then checks you understood.', ex: ['What is photosynthesis?', 'Gravity kya hoti hai?'] },
  solve: { icon: 'fa-puzzle-piece', name: 'Help Me Solve', text: 'Nova gives hints and guiding questions step by step instead of handing you the answer.', ex: ['Help me solve 12 × 4', 'Mujhe fraction 1/2 + 1/4 samjhao'] },
  ask: { icon: 'fa-comment-dots', name: 'Ask Anything', text: 'Ask any school question and get a short, clear answer.', ex: ['Why is the sky blue?', 'Tell me about the water cycle'] }
};
const RES = [['snowman.html', 'fa-snowman', 'Make a Snowman', 'Creativity, colours and symmetry'], ['blocky_blast.html', 'fa-cubes', 'Blocky Blast Puzzle', 'Planning and spatial reasoning'], ['bubble-buster.html', 'fa-circle', 'Bubble Buster: Addition to 20', 'Addition facts within 20'], ['arithmetica.html', 'fa-calculator', 'ArithmeticA', 'Fast addition and subtraction'], ['worksheets.html', 'fa-file-lines', 'Worksheets', 'Printable and interactive, Pre-K to Class 7']];
const IMG_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const IMG_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
let student = null, view = 'ovw', conv = null, msgs = [], busy = false;
let caps = { ai_configured: true, formats: ['txt', 'docx'], max_mb: 4, image_formats: ['jpg', 'jpeg', 'png', 'webp'], max_image_mb: 4, vision: true, subjects: [] };
let docs = [], quiz = null, pendingImg = null, visionImg = null;
const imgCache = new Map();
let pref = Object.assign({ mode: 'teach', lang: 'auto', autoSpeak: false }, J('nv-tut-pref', {}));
let sid = LS.getItem('nv-tutor-id');
if (!sid || !/^[A-Za-z0-9-]{16,64}$/.test(sid)) { sid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')); try { LS.setItem('nv-tutor-id', sid); } catch (e) {} }

/* ---------- tiny DOM helper (text is always set with textContent, never innerHTML) ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const k in (props || {})) { const v = props[k]; if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v); }
  kids.flat().forEach(c => { if (c != null && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return el;
}
const ico = c => h('i', { class: 'fa-solid ' + c, 'aria-hidden': 'true' });
const clear = el => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
const empty = t => h('div', { class: 'tut-empty', text: t });

/* ---------- API ---------- */
async function api(path, opt = {}) {
  let r; try { r = await fetch('/api/tutor' + path, Object.assign({ headers: { 'Content-Type': 'application/json', 'X-NV-Student': sid } }, opt)); } catch (e) { const er = new Error('net'); er.status = 0; throw er; }
  let d = null; try { d = await r.json(); } catch (e) {}
  if (!r.ok) { const er = new Error('http'); er.status = r.status; er.code = d && typeof d.detail === 'string' ? d.detail : ''; throw er; }
  return d;
}
async function fetchPrivateImage(iid) {
  if (imgCache.has(iid)) return imgCache.get(iid);
  const r = await fetch('/api/tutor/images/' + encodeURIComponent(iid), { headers: { 'X-NV-Student': sid } });
  if (!r.ok) return null;
  const url = URL.createObjectURL(await r.blob());
  imgCache.set(iid, url);
  return url;
}
const CODE_MSG = {
  AI_NOT_CONFIGURED: 'The AI Tutor is not switched on yet on this server. Please ask the website admin to add the AI key.',
  AI_BAD_FORMAT: 'Nova could not make a good quiz this time. Please try again or change the topic.',
  UNSUPPORTED_TYPE: 'This file type is not supported.', TYPE_MISMATCH: 'This file does not match its file extension.', FILE_TOO_LARGE: 'This file is too big.',
  IMG_UNREADABLE: 'Nova could not open this picture. Please try another JPG, PNG or WEBP image.',
  NO_TEXT: 'Nova could not find readable text in this file (scanned PDFs can be uploaded as pictures in Image Understanding).',
  DOC_UNREADABLE: 'Nova could not read this file.', DOC_ENCRYPTED: 'This PDF is password protected.',
  DOC_TOO_LONG: 'This document is too long. Please upload a shorter one.', TOO_MANY_DOCS: 'You have too many documents. Please delete one first.', PDF_UNSUPPORTED: 'PDF files are not supported on this server.',
  ALREADY_SUBMITTED: 'This quiz was already submitted.', RATE_LIMITED: 'You are asking very quickly! Please wait a moment and try again.', NOT_FOUND: 'That item no longer exists.'
};
function friendly(e) {
  if (!e.status) return 'Cannot reach the AI Tutor server. Please make sure the NovaPlay server is running and try again.';
  if (CODE_MSG[e.code]) return CODE_MSG[e.code];
  if (e.status === 429) return CODE_MSG.RATE_LIMITED; if (e.status === 503) return CODE_MSG.AI_NOT_CONFIGURED;
  if (e.status === 502 || e.status === 504) return 'Nova could not reach the AI service right now. Please try again in a moment.';
  if (e.status === 422) return 'Please check what you entered and try again.'; return 'Something went wrong. Please try again.';
}
const banner = t => { const b = $('tutBanner'); b.hidden = !t; b.textContent = t || ''; };
const unreachable = () => banner('The AI Tutor server is not reachable. Start the NovaPlay server and open this page from it.');

/* ---------- student / grade ---------- */
const readStudent = () => { const s = J(SKEY, null); return s && s.classLevel && /^(PreK|K|[1-7])$/.test(String(s.classLevel)) ? s : null; };
function gate() { $('tutGate').hidden = false; $('gGrade').value = student ? student.classLevel : ''; $('gName').value = student && student.name || ''; setTimeout(() => $('gGrade').focus(), 30); }
$('gGo').onclick = () => {
  const g = $('gGrade').value; if (!g) { $('gErr').textContent = 'Please choose your grade.'; return; }
  const name = $('gName').value.replace(/\s+/g, ' ').trim().slice(0, 30), old = J(SKEY, {}) || {};
  W(SKEY, Object.assign(old, { classLevel: g }, name ? { name } : {})); student = readStudent(); $('gErr').textContent = ''; $('tutGate').hidden = true; refreshMe(); if (view === 'chat') renderChat();
};
$('tutChangeGrade').onclick = gate;
function refreshMe() { $('tutMe').textContent = (student.name ? student.name + ' • ' : '') + glabel(student.classLevel); $('ovHello').textContent = 'Hello' + (student.name ? ', ' + student.name : '') + '! I\'m Nova, your AI Tutor for ' + glabel(student.classLevel) + '.'; }

/* ---------- navigation ---------- */
function show(v) {
  if (view === 'voice' && v !== 'voice') stopVoiceSession();
  view = v; document.querySelectorAll('.tut-view').forEach(x => x.hidden = x.id !== 'v-' + v);
  document.querySelectorAll('#tutNav button').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $('tutMTitle').textContent = TITLES[v]; closeDrawer(); window.scrollTo({ top: 0 });
  ({ ovw: loadOverview, modes: renderModes, progress: loadProgress, path: loadPath, hist: loadHist, res: loadRes, docs: loadDocs, quiz: prepQuiz, voice: prepVoice, vision: prepVision, chat: () => { loadDocs(true); renderChat(); setTimeout(() => $('tutInput').focus(), 50); } }[v] || (() => {}))();
}
$('tutNav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) show(b.dataset.v); });
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) show(g.dataset.go); });
$('tutCollapse').onclick = () => { const c = $('tutShell').classList.toggle('collapsed'); W('nv-tut-collapsed', c); $('tutCollapse').setAttribute('aria-label', c ? 'Expand sidebar' : 'Collapse sidebar'); };
if (J('nv-tut-collapsed', false)) $('tutShell').classList.add('collapsed');
function openDrawer() { $('tutSide').classList.add('open'); $('tutScrim').hidden = false; $('tutMenu').setAttribute('aria-expanded', 'true'); }
function closeDrawer() { $('tutSide').classList.remove('open'); $('tutScrim').hidden = true; $('tutMenu').setAttribute('aria-expanded', 'false'); }
$('tutMenu').onclick = openDrawer; $('tutScrim').onclick = closeDrawer; document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

/* ---------- formatting ---------- */
const fmtT = iso => { const d = iso ? new Date(iso) : new Date(); return isNaN(d) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
const fmtD = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>'); }
function md(t) {
  let o = '', list = null; const close = () => { if (list) { o += '</' + list + '>'; list = null; } };
  String(t).split('\n').forEach(raw => {
    const l = raw.trimEnd(); let m; if (!l.trim()) { close(); return; }
    if (m = l.match(/^#{1,4}\s+(.*)/)) { close(); o += '<h4>' + inline(m[1]) + '</h4>'; }
    else if (m = l.match(/^\s*[-*•]\s+(.*)/)) { if (list !== 'ul') { close(); o += '<ul>'; list = 'ul'; } o += '<li>' + inline(m[1]) + '</li>'; }
    else if (m = l.match(/^\s*\d+[.)]\s+(.*)/)) { if (list !== 'ol') { close(); o += '<ol>'; list = 'ol'; } o += '<li>' + inline(m[1]) + '</li>'; }
    else { close(); o += '<p>' + inline(l) + '</p>'; }
  }); close(); return o;
}

/* ---------- 02 learning modes ---------- */
function renderModes() {
  const box = clear($('modeCards'));
  Object.keys(MODE).forEach(k => {
    const m = MODE[k], on = pref.mode === k;
    box.appendChild(h('div', { class: 'tut-card tut-modecard' + (on ? ' sel' : '') },
      h('div', { class: 'tut-modeico' }, ico(m.icon)), h('h3', { text: m.name }), h('p', { text: m.text }),
      h('div', { class: 'tut-chips' }, m.ex.map(x => h('button', { type: 'button', class: 'tut-chip', text: x, onclick: () => { setMode(k); show('chat'); $('tutInput').value = x; $('tutInput').focus(); autosize(); } }))),
      h('button', { class: 'tut-btn', type: 'button', onclick: () => { setMode(k); show('chat'); } }, on ? 'Selected: continue' : 'Use ' + m.name)));
  });
}

/* ---------- image reading & validation ---------- */
function readImageFile(file) {
  return new Promise((ok, no) => {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const mime = (file.type || '').toLowerCase();
    if (!IMG_EXTS.has(ext) && !IMG_MIMES.has(mime)) return no(new Error('Please choose a JPG, JPEG, PNG, or WEBP picture.'));
    if (file.size > caps.max_image_mb * 1024 * 1024) return no(new Error('Picture is larger than ' + caps.max_image_mb + ' MB.'));
    const fname = IMG_EXTS.has(ext) ? file.name : ('picture.' + (mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg'));
    const r = new FileReader();
    r.onload = () => {
      const dataUrl = String(r.result || ''), b64 = dataUrl.split(',')[1] || '';
      if (!b64) return no(new Error('Could not read picture.'));
      ok({ filename: fname, media_type: mime || null, data: b64, previewUrl: dataUrl, size: file.size });
    };
    r.onerror = () => no(new Error('Could not read picture in your browser.'));
    r.readAsDataURL(file);
  });
}
function renderPendingAttachment() {
  const box = clear($('tutAtt'));
  if (!pendingImg) { box.hidden = true; return; }
  box.hidden = false;
  box.appendChild(h('img', { src: pendingImg.previewUrl, alt: 'Picture ready to send' }));
  box.appendChild(h('span', { text: pendingImg.filename + ' (' + Math.max(1, Math.round(pendingImg.size / 1024)) + ' KB)' }));
  box.appendChild(h('button', { type: 'button', onclick: () => { $('tutImgFile').click(); } }, 'Replace'));
  box.appendChild(h('button', { type: 'button', onclick: () => { pendingImg = null; renderPendingAttachment(); } }, 'Remove'));
}

/* ---------- 03 workspace (chat) ---------- */
const SUGG = ['What is photosynthesis?', 'Gravity kya hoti hai?', 'Help me solve 12 × 4', 'Tell me about the water cycle'];
function updateSpeakToggle() {
  const b = $('tutAutoSpeak');
  b.classList.toggle('on', !!pref.autoSpeak);
  b.setAttribute('aria-pressed', pref.autoSpeak ? 'true' : 'false');
  clear(b).append(ico('fa-volume-high'), ' Voice reply: ' + (pref.autoSpeak ? 'On' : 'Off'));
}
$('tutAutoSpeak').onclick = () => { pref.autoSpeak = !pref.autoSpeak; W('nv-tut-pref', pref); updateSpeakToggle(); if (!pref.autoSpeak) stopSpeech(); };

function renderChat() {
  const box = clear($('tutMsgs'));
  if (!msgs.length) {
    box.appendChild(h('div', { class: 'tut-welcome' }, h('div', { class: 'tut-logo' }, ico('fa-robot')), h('h3', { text: 'Hi' + (student && student.name ? ', ' + student.name : '') + '! I\'m Nova.' }),
      h('p', { text: 'Ask a question in English, Urdu or Roman Urdu, upload a picture of homework or a diagram, or attach study notes.' }),
      h('div', { class: 'tut-chips' }, SUGG.map(s => h('button', { type: 'button', class: 'tut-chip', text: s, onclick: () => { $('tutInput').value = s; $('tutInput').focus(); } })))));
  }
  msgs.forEach(m => {
    const w = h('div', { class: 'tut-m ' + (m.role === 'user' ? 'u' : 'a') + (m.err ? ' tut-err-msg' : '') });
    const b = h('div', { class: 'tut-bub', dir: 'auto' });
    if (m.imgUrl) b.appendChild(h('img', { class: 'tut-mimg', src: m.imgUrl, alt: 'Uploaded picture' }));
    if (m.role === 'user') b.appendChild(document.createTextNode(m.content));
    else b.innerHTML = m.err ? '<p>' + esc(m.content) + '</p>' : md(m.content);
    w.appendChild(b);
    w.appendChild(h('div', { class: 'tut-time', text: (m.role === 'user' ? 'You' : 'Nova') + ' • ' + fmtT(m.at) + (m.doc ? ' • from: ' + m.doc : '') }));
    if (m.role === 'assistant' && !m.err) w.appendChild(h('div', { class: 'tut-act' },
      h('button', { type: 'button', 'aria-label': 'Listen to this answer', onclick: () => speak(m.content) }, ico('fa-volume-high'), ' Listen'),
      h('button', { type: 'button', 'aria-label': 'Pause or resume reading', onclick: pauseSpeech }, ico('fa-pause'), ' Pause / Resume'),
      h('button', { type: 'button', 'aria-label': 'Stop reading', onclick: stopSpeech }, ico('fa-stop'), ' Stop')));
    box.appendChild(w);
  });
  if (busy) box.appendChild(h('div', { class: 'tut-m a' }, h('div', { class: 'tut-bub tut-typing', 'aria-label': 'Nova is thinking' }, h('i'), h('i'), h('i'))));
  box.scrollTop = box.scrollHeight; $('tutSend').disabled = busy;
  document.querySelectorAll('#tutModes button').forEach(b => b.classList.toggle('on', b.dataset.m === pref.mode));
  $('tutLang').value = pref.lang;
  updateSpeakToggle();
  renderPendingAttachment();
}
function setMode(m) { pref.mode = m; W('nv-tut-pref', pref); if (view === 'chat') renderChat(); }
$('tutModes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
$('tutLang').onchange = e => { pref.lang = e.target.value; W('nv-tut-pref', pref); $('vcLang').value = pref.lang; };

async function send(text, opts = {}) {
  text = (text || '').trim();
  const attached = opts.image || pendingImg;
  if (busy || (!text && !attached)) return;
  if (!student) { gate(); return; }
  const speakAfter = !!opts.speakAfter || !!pref.autoSpeak;
  const shownText = text || 'Please look at this picture and explain it to me.';
  const msgObj = { role: 'user', content: shownText, at: new Date().toISOString(), imgUrl: attached ? attached.previewUrl : null };
  busy = true;
  msgs.push(msgObj);
  if (!opts.keepInput) { $('tutInput').value = ''; autosize(); }
  if (!opts.image) { pendingImg = null; renderPendingAttachment(); }
  renderChat();

  try {
    let imageId = null;
    if (attached) {
      hint('Checking and uploading picture…');
      const up = await api('/images', { method: 'POST', body: JSON.stringify({ filename: attached.filename, data: attached.data, media_type: attached.media_type }) });
      imageId = up.id;
      imgCache.set(imageId, attached.previewUrl);
      hint('');
    }
    const r = await api('/chat', { method: 'POST', body: JSON.stringify({ message: text, conversation_id: conv, mode: pref.mode, language: pref.lang, grade: String(student.classLevel), name: student.name || null, document_id: $('tutDoc').value || null, image_id: imageId }) });
    conv = r.conversation_id;
    msgs.push({ role: 'assistant', content: r.reply, at: r.created_at, doc: r.document });
    banner('');
    if (speakAfter && view === 'chat') speak(r.reply);
    busy = false; renderChat();
    return r.reply;
  } catch (e) {
    hint('');
    msgs.push({ role: 'assistant', content: friendly(e), at: new Date().toISOString(), err: true });
    if (!e.status) unreachable();
    if (!opts.keepInput && text) { $('tutInput').value = text; autosize(); }
    if (!opts.image && attached) { pendingImg = attached; }
    busy = false; renderChat();
    return null;
  }
}

$('tutForm').addEventListener('submit', e => { e.preventDefault(); send($('tutInput').value); });
$('tutInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send($('tutInput').value); } });
function autosize() { const t = $('tutInput'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 130) + 'px'; }
$('tutInput').addEventListener('input', autosize);
$('tutNew').onclick = () => { stopSpeech(); conv = null; msgs = []; pendingImg = null; renderChat(); };
const hint = t => { $('tutHint').textContent = t || ''; };

/* ---------- chat composer attachments (image upload / paste / drag-drop + quick doc upload) ---------- */
$('tutImgBtn').onclick = () => $('tutImgFile').click();
$('tutImgFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { pendingImg = await readImageFile(f); hint('Picture attached. Add a question or press Send.'); renderPendingAttachment(); }
  catch (err) { hint(err.message); }
});
$('tutDocBtn').onclick = () => $('tutChatDocFile').click();
$('tutChatDocFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (!caps.formats.includes(ext)) { hint('Unsupported document. Allowed: ' + caps.formats.join(', ').toUpperCase() + '.'); return; }
  if (f.size > caps.max_mb * 1024 * 1024) { hint('Document is bigger than ' + caps.max_mb + ' MB.'); return; }
  hint('Uploading "' + f.name + '"…');
  try {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('read')); r.readAsDataURL(f); });
    const d = await api('/documents', { method: 'POST', body: JSON.stringify({ filename: f.name, data }) });
    await loadDocs(true);
    $('tutDoc').value = d.id;
    hint('Attached "' + d.filename + '". Ask Nova anything about it.');
  } catch (er) { hint(friendly(er)); if (er.status === 0) unreachable(); }
});
$('tutInput').addEventListener('paste', async e => {
  const items = e.clipboardData && e.clipboardData.items; if (!items) return;
  for (const it of items) {
    if (it.kind === 'file' && it.type.startsWith('image/')) {
      const f = it.getAsFile(); if (!f) continue;
      e.preventDefault();
      try { pendingImg = await readImageFile(f); hint('Picture pasted. Press Send to ask Nova.'); renderPendingAttachment(); } catch (err) { hint(err.message); }
      break;
    }
  }
});
const chatbox = $('tutChatbox');
chatbox.addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); chatbox.classList.add('drag'); } });
chatbox.addEventListener('dragleave', () => chatbox.classList.remove('drag'));
chatbox.addEventListener('drop', async e => {
  chatbox.classList.remove('drag');
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return;
  if (f.type.startsWith('image/')) { e.preventDefault(); try { pendingImg = await readImageFile(f); hint('Picture attached. Press Send to ask Nova.'); renderPendingAttachment(); } catch (err) { hint(err.message); } }
});

/* ---------- image understanding workspace ---------- */
function prepVision() {
  $('visMsg').textContent = '';
}
async function pickVisionFile(f) {
  if (!f) return;
  $('visMsg').textContent = '';
  try {
    visionImg = await readImageFile(f);
    $('visImg').src = visionImg.previewUrl;
    $('visMeta').textContent = visionImg.filename + ' • ' + Math.max(1, Math.round(visionImg.size / 1024)) + ' KB';
    $('visPrev').hidden = false;
    $('visClear').hidden = false;
  } catch (err) { $('visMsg').textContent = err.message; }
}
$('visFile').addEventListener('change', e => { pickVisionFile(e.target.files[0]); e.target.value = ''; });
$('visCam').addEventListener('change', e => { pickVisionFile(e.target.files[0]); e.target.value = ''; });
$('visClear').onclick = () => { visionImg = null; $('visPrev').hidden = true; $('visClear').hidden = true; $('visImg').removeAttribute('src'); $('visMsg').textContent = ''; };
$('visChips').addEventListener('click', e => { const b = e.target.closest('[data-vp]'); if (b) { $('visPrompt').value = b.dataset.vp; $('visPrompt').focus(); } });
$('visGo').onclick = () => {
  if (!visionImg) { $('visMsg').textContent = 'Please upload or take a picture first.'; return; }
  if (!student) { gate(); return; }
  const img = visionImg, q = $('visPrompt').value.trim();
  visionImg = null; $('visPrev').hidden = true; $('visClear').hidden = true; $('visPrompt').value = ''; $('visMsg').textContent = '';
  show('chat');
  send(q, { image: img, keepInput: true });
};

/* ---------- voice output (play / pause / resume / stop / callback) ---------- */
let lastVoiceReply = '';
function speak(text, onDone) {
  const syn = window.speechSynthesis;
  if (!syn) { hint('Voice playback is not supported in this browser. You can still read the text.'); if (onDone) onDone(false); return; }
  syn.cancel();
  const clean = String(text).replace(/[*#`]/g, ''), ur = /[\u0600-\u06FF]/.test(clean);
  const v = (syn.getVoices() || []).find(x => ur ? /^ur/i.test(x.lang) : /^en/i.test(x.lang));
  if (ur && !v) { hint('No Urdu voice is installed on this device, so Nova cannot read this aloud. The text is still here.'); if (onDone) onDone(false); return; }
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = ur ? 'ur-PK' : 'en-US';
  if (v) u.voice = v;
  u.rate = .95;
  let finished = false;
  const done = ok => { if (finished) return; finished = true; hint(''); if (onDone) onDone(ok); };
  u.onend = () => done(true);
  u.onerror = () => done(false);
  hint('Reading aloud…');
  syn.speak(u);
}
function pauseSpeech() { const s = window.speechSynthesis; if (!s) return hint('Voice playback is not supported in this browser.'); if (s.speaking && !s.paused) { s.pause(); hint('Paused. Press Pause again to resume.'); } else if (s.paused) { s.resume(); hint('Reading aloud…'); } }
function stopSpeech() { if (window.speechSynthesis) speechSynthesis.cancel(); hint(''); }

/* ---------- voice input in chat ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
$('tutMic').onclick = () => {
  if (!SR) { hint('Voice input is not supported in this browser. Please type your question (Chrome or Edge works best).'); return; }
  if (rec) { rec.stop(); return; }
  stopSpeech();
  let spokenFinal = '';
  rec = new SR();
  rec.lang = pref.lang === 'ur' ? 'ur-PK' : pref.lang === 'en' ? 'en-US' : 'en-IN';
  rec.interimResults = true; rec.continuous = false;
  rec.onstart = () => { $('tutMic').classList.add('rec'); hint('Listening… speak now. Tap the microphone again to stop.'); };
  rec.onresult = e => {
    const txt = Array.from(e.results).map(r => r[0].transcript).join(' ').trim();
    $('tutInput').value = txt; autosize();
    if (e.results[e.results.length - 1]?.isFinal) spokenFinal = txt;
  };
  rec.onerror = e => hint(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'The microphone is blocked. Allow microphone access in your browser, or type your question.' : e.error === 'no-speech' ? 'I did not hear anything. Try again or type your question.' : 'Voice input stopped. You can type your question instead.');
  rec.onend = () => {
    $('tutMic').classList.remove('rec'); rec = null;
    const val = $('tutInput').value.trim();
    if (val && pref.autoSpeak && spokenFinal) { send(val, { speakAfter: true }); }
    else if (val && /^Listening/.test($('tutHint').textContent)) hint('Check the text, edit it if you want, then press Send. (Roman Urdu speech recognition depends on browser support.)');
  };
  try { rec.start(); } catch (e) { rec = null; hint('Could not start the microphone.'); }
};

/* ---------- dedicated Voice Tutor (turn-based voice conversation) ---------- */
let vcActive = false, vcLoop = false, vcRec = null;
function prepVoice() {
  $('vcLang').value = pref.lang;
  const syn = window.speechSynthesis;
  const voices = syn ? (syn.getVoices() || []) : [];
  const hasUr = voices.some(v => /^ur/i.test(v.lang));
  $('vcCaps').textContent = !SR
    ? 'Your browser does not support Speech Recognition (try Chrome or Edge on desktop/Android). You can still use text chat and audio playback.'
    : 'Browser speech support: English STT/TTS ready' + (hasUr ? ' • Urdu voice installed' : ' • No Urdu TTS voice detected on this device (Urdu answers will appear as text)') + ' • Roman Urdu speech recognition is best-effort.';
  $('vcStart').disabled = !SR;
  $('vcOnce').disabled = !SR;
}
$('vcLang').onchange = e => { pref.lang = e.target.value; W('nv-tut-pref', pref); $('tutLang').value = pref.lang; };

function setVoiceUi(stateText, subText, live) {
  $('vcState').textContent = stateText;
  $('vcSub').textContent = subText;
  $('vcRing').classList.toggle('live', !!live);
  $('vcStop').hidden = !vcActive;
  $('vcStart').hidden = vcActive;
  $('vcOnce').hidden = vcActive;
}
function appendVoiceTranscript(who, text) {
  const box = $('vcTrans');
  if (box.querySelector('.tut-small') && box.children.length === 1) clear(box);
  box.appendChild(h('p', { dir: 'auto' }, h('b', { text: who + ': ' }), document.createTextNode(text)));
  box.scrollTop = box.scrollHeight;
}
function startVoiceTurn() {
  if (!SR || !vcActive) return;
  if (vcRec) { try { vcRec.abort(); } catch (e) {} }
  let finalTxt = '';
  vcRec = new SR();
  vcRec.lang = pref.lang === 'ur' ? 'ur-PK' : pref.lang === 'en' ? 'en-US' : 'en-IN';
  vcRec.interimResults = true; vcRec.continuous = false;
  vcRec.onstart = () => setVoiceUi('Listening…', 'Speak your question clearly. Press Stop voice session anytime.', true);
  vcRec.onresult = e => {
    finalTxt = Array.from(e.results).map(r => r[0].transcript).join(' ').trim();
    if (finalTxt) $('vcSub').textContent = 'Heard: "' + finalTxt + '"';
  };
  vcRec.onerror = e => {
    const blocked = e.error === 'not-allowed' || e.error === 'service-not-allowed';
    stopVoiceSession();
    setVoiceUi(blocked ? 'Microphone blocked' : 'Voice paused', blocked ? 'Allow microphone access in your browser settings, or type in AI Chat.' : e.error === 'no-speech' ? 'I did not hear anything. Press Start to try again.' : 'Voice recognition stopped (' + e.error + ').', false);
  };
  vcRec.onend = async () => {
    vcRec = null;
    if (!vcActive) return;
    if (!finalTxt) {
      if (vcLoop) setVoiceUi('Did not catch that', 'Tap Start voice conversation to speak again.', false);
      stopVoiceSession();
      return;
    }
    appendVoiceTranscript('You', finalTxt);
    setVoiceUi('Nova is thinking…', 'Sending your question: "' + finalTxt + '"', false);
    const reply = await send(finalTxt, { keepInput: true, speakAfter: false });
    if (!vcActive) return;
    if (!reply) { stopVoiceSession(); setVoiceUi('Could not answer', 'Check the banner above or open AI Chat.', false); return; }
    lastVoiceReply = reply;
    appendVoiceTranscript('Nova', reply.replace(/[*#`]/g, ''));
    $('vcPlay').disabled = false; $('vcPause').disabled = false; $('vcMute').disabled = false;
    setVoiceUi('Nova is speaking…', 'Listen to Nova\'s answer, or press Stop voice session.', false);
    speak(reply, () => {
      if (!vcActive) return;
      if (vcLoop) setTimeout(() => { if (vcActive) startVoiceTurn(); }, 250);
      else stopVoiceSession();
    });
  };
  try { vcRec.start(); } catch (e) { stopVoiceSession(); setVoiceUi('Could not start microphone', 'Please allow microphone access and try again.', false); }
}
function stopVoiceSession() {
  vcActive = false; vcLoop = false;
  if (vcRec) { try { vcRec.abort(); } catch (e) {} vcRec = null; }
  stopSpeech();
  setVoiceUi('Ready to listen', 'Press Start voice conversation and grant microphone access to speak a question.', false);
}
$('vcStart').onclick = () => { if (!student) { gate(); return; } vcActive = true; vcLoop = true; startVoiceTurn(); };
$('vcOnce').onclick = () => { if (!student) { gate(); return; } vcActive = true; vcLoop = false; startVoiceTurn(); };
$('vcStop').onclick = stopVoiceSession;
$('vcPlay').onclick = () => { if (lastVoiceReply) speak(lastVoiceReply); };
$('vcPause').onclick = pauseSpeech;
$('vcMute').onclick = stopSpeech;

/* ---------- study documents ---------- */
async function loadDocs(quiet) {
  try { docs = await api('/documents'); } catch (e) { docs = []; if (!quiet) { if (!e.status) unreachable(); clear($('docList')).appendChild(empty(friendly(e))); } return fillDocSelects(); }
  fillDocSelects(); if (quiet === true) return;
  const box = clear($('docList'));
  if (!docs.length) { box.appendChild(empty('No documents yet. Upload a file to ask Nova questions about it or make a quiz from it.')); return; }
  docs.forEach(d => box.appendChild(h('div', { class: 'tut-row' }, ico(d.kind === 'pdf' ? 'fa-file-pdf' : d.kind === 'docx' ? 'fa-file-word' : 'fa-file-lines'), h('span', { text: d.filename }),
    h('small', { text: (d.pages ? d.pages + ' pages • ' : '') + Math.round(d.chars / 100) / 10 + 'k characters' }),
    h('button', { class: 'tut-btn tut-sm', type: 'button', onclick: () => { $('tutDoc').value = d.id; show('chat'); $('tutDoc').value = d.id; } }, 'Ask about it'),
    h('button', { class: 'tut-btn tut-sm tut-ghost', type: 'button', onclick: () => { $('tutDoc').value = d.id; show('chat'); $('tutDoc').value = d.id; send('Please summarize this document simply for my grade level.'); } }, 'Summarize'),
    h('button', { class: 'tut-btn tut-sm tut-ghost', type: 'button', onclick: () => { show('quiz'); $('qzDoc').value = d.id; } }, 'Make quiz'),
    h('button', { class: 'tut-btn tut-sm tut-del', type: 'button', 'aria-label': 'Delete ' + d.filename, onclick: () => delDoc(d) }, ico('fa-trash')))));
}
function fillDocSelects() {
  [['tutDoc', 'No document'], ['qzDoc', 'Topic only']].forEach(([id, first]) => { const s = $(id), cur = s.value; clear(s).appendChild(h('option', { value: '', text: first })); docs.forEach(d => s.appendChild(h('option', { value: d.id, text: d.filename }))); s.value = docs.some(d => d.id === cur) ? cur : ''; });
}
async function delDoc(d) {
  if (!confirm('Delete "' + d.filename + '"? This cannot be undone.')) return;
  try { await api('/documents/' + encodeURIComponent(d.id), { method: 'DELETE' }); loadDocs(); } catch (e) { $('docMsg').textContent = friendly(e); }
}
$('docFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const msg = $('docMsg'); msg.className = 'tut-hint';
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (!caps.formats.includes(ext)) { msg.textContent = 'This file type is not supported. You can upload: ' + caps.formats.join(', ').toUpperCase() + '.'; return; }
  if (f.size > caps.max_mb * 1024 * 1024) { msg.textContent = 'This file is bigger than ' + caps.max_mb + ' MB.'; return; }
  msg.textContent = 'Uploading and reading "' + f.name + '"…'; $('docDrop').classList.add('busy');
  try {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('read')); r.readAsDataURL(f); });
    const d = await api('/documents', { method: 'POST', body: JSON.stringify({ filename: f.name, data }) });
    msg.textContent = '"' + d.filename + '" is ready. Nova read ' + Math.round(d.chars / 100) / 10 + 'k characters' + (d.pages ? ' on ' + d.pages + ' pages' : '') + '.'; await loadDocs();
  } catch (er) { msg.textContent = er.status === undefined ? 'Could not read this file in your browser.' : friendly(er); if (er.status === 0) unreachable(); }
  $('docDrop').classList.remove('busy');
});

/* ---------- 04 quiz generator ---------- */
function prepQuiz() {
  const s = $('qzSubject'); if (!s.options.length) caps.subjects.forEach(x => s.appendChild(h('option', { value: x, text: x }))); loadDocs(true);
  if (!quiz) { $('qzForm').hidden = false; $('qzLoad').hidden = true; $('qzPlay').hidden = true; $('qzRes').hidden = true; }
}
$('qzSetup').addEventListener('submit', async e => {
  e.preventDefault(); if (!student) { gate(); return; }
  const body = { subject: $('qzSubject').value, topic: $('qzTopic').value.trim(), grade: String(student.classLevel), difficulty: $('qzDiff').value, count: Number($('qzCount').value), qtype: $('qzType').value, language: pref.lang, document_id: $('qzDoc').value || null };
  if (body.topic.length < 2) { banner('Please type a topic for your quiz.'); return; }
  banner(''); $('qzForm').hidden = true; $('qzLoad').hidden = false; $('qzGo').disabled = true;
  try { const q = await api('/quiz/generate', { method: 'POST', body: JSON.stringify(body) }); quiz = { id: q.quiz_id, meta: q, body }; renderQuiz(); }
  catch (er) { banner(friendly(er)); if (!er.status) unreachable(); $('qzForm').hidden = false; }
  $('qzLoad').hidden = true; $('qzGo').disabled = false;
});
function renderQuiz() {
  const box = clear($('qzPlay')); $('qzPlay').hidden = false; $('qzRes').hidden = true;
  const form = h('form', { class: 'tut-card tut-quiz', novalidate: true });
  form.appendChild(h('h3', { text: quiz.meta.subject + ': ' + quiz.meta.topic + ' (' + quiz.meta.difficulty + ')' }));
  quiz.meta.questions.forEach((q, i) => {
    const fs = h('fieldset', { class: 'tut-q' }, h('legend', { text: (i + 1) + '. ' + q.question, dir: 'auto' }));
    if (q.type === 'mcq') q.options.forEach((o, k) => fs.appendChild(h('label', { class: 'tut-opt' }, h('input', { type: 'radio', name: 'q' + i, value: String(k) }), h('span', { text: o, dir: 'auto' }))));
    else if (q.type === 'tf') ['True', 'False'].forEach(o => fs.appendChild(h('label', { class: 'tut-opt' }, h('input', { type: 'radio', name: 'q' + i, value: o }), h('span', { text: o }))));
    else fs.appendChild(h('input', { type: 'text', name: 'q' + i, class: 'tut-fill', maxlength: 80, placeholder: 'Type your answer', 'aria-label': 'Answer for question ' + (i + 1), dir: 'auto', autocomplete: 'off' }));
    form.appendChild(fs);
  });
  form.appendChild(h('div', { class: 'tut-formact' }, h('button', { class: 'tut-btn', type: 'submit', id: 'qzSubmit' }, ico('fa-check'), ' Submit answers'), h('button', { class: 'tut-btn tut-ghost', type: 'button', onclick: resetQuiz }, 'Cancel')));
  form.addEventListener('submit', submitQuiz); box.appendChild(form);
}
function resetQuiz() { quiz = null; $('qzPlay').hidden = true; $('qzRes').hidden = true; $('qzForm').hidden = false; }
async function submitQuiz(e) {
  e.preventDefault(); const form = e.target, qs = quiz.meta.questions;
  const answers = qs.map((q, i) => { const el = form.elements['q' + i]; if (q.type === 'fill') return el.value.trim() || null; const c = form.querySelector('input[name="q' + i + '"]:checked'); return !c ? null : q.type === 'mcq' ? Number(c.value) : c.value === 'True'; });
  const left = answers.filter(a => a === null).length;
  if (left && !confirm(left + ' question' + (left > 1 ? 's are' : ' is') + ' not answered. Submit anyway? Unanswered questions count as wrong.')) return;
  $('qzSubmit').disabled = true;
  try { const r = await api('/quiz/' + encodeURIComponent(quiz.id) + '/submit', { method: 'POST', body: JSON.stringify({ answers }) }); renderResults(r); }
  catch (er) { banner(friendly(er)); $('qzSubmit').disabled = false; }
}
function renderResults(r) {
  $('qzPlay').hidden = true; const box = clear($('qzRes')); $('qzRes').hidden = false; banner('');
  const msg = r.percent === 100 ? 'Perfect score! Amazing work!' : r.percent >= 80 ? 'Great job! You really know this.' : r.percent >= 60 ? 'Good effort! A little more practice will help.' : 'Nice try! Let\'s practise this topic again together.';
  box.appendChild(h('div', { class: 'tut-card tut-score' }, h('div', { class: 'tut-ring', style: '--p:' + r.percent }, h('b', { text: r.percent + '%' })), h('div', {}, h('h3', { text: r.score + ' out of ' + r.total + ' correct' }), h('p', { text: msg }),
    h('div', { class: 'tut-cta' }, h('button', { class: 'tut-btn', type: 'button', onclick: resetQuiz }, ico('fa-rotate'), ' New quiz'),
      r.percent < 80 ? h('button', { class: 'tut-btn tut-ghost', type: 'button', onclick: () => practiseAgain(r.percent) }, 'Practise this topic again') : null,
      h('button', { class: 'tut-btn tut-ghost', type: 'button', onclick: () => { quiz = null; show('path'); } }, 'See my learning path')))));
  r.results.forEach(x => box.appendChild(h('div', { class: 'tut-card tut-review ' + (x.correct ? 'ok' : 'no') }, h('div', { class: 'tut-rv' }, ico(x.correct ? 'fa-circle-check' : 'fa-circle-xmark'), h('b', { text: x.n + '. ' + (x.correct ? 'Correct' : 'Not quite') })),
    h('p', { text: x.question, dir: 'auto' }), h('p', { class: 'tut-small', dir: 'auto', text: 'Your answer: ' + (x.your_answer == null ? 'not answered' : x.your_answer) + (x.correct ? '' : '  •  Right answer: ' + x.right_answer) }), x.explanation ? h('p', { class: 'tut-expl', dir: 'auto', text: x.explanation }) : null)));
  const back = quiz; quiz = Object.assign({}, back, { done: true });
}
function practiseAgain(pct) { const b = quiz.body; quiz = null; resetQuiz(); $('qzSubject').value = b.subject; $('qzTopic').value = b.topic; $('qzDiff').value = pct < 60 ? 'easy' : b.difficulty; window.scrollTo({ top: 0 }); }

/* ---------- 05 learning path ---------- */
async function loadPath() {
  const box = clear($('pathBody'));
  let p; try { p = await api('/path'); banner(''); } catch (e) { if (!e.status) unreachable(); box.appendChild(empty(friendly(e))); return; }
  if (!p.has_data) { box.appendChild(h('div', { class: 'tut-card tut-center' }, h('h3', { text: 'Your path starts with your first quiz' }), h('p', { text: 'Nova builds your learning path from your real quiz results, so there is nothing here yet. Take a short quiz to begin.' }), h('button', { class: 'tut-btn', type: 'button', onclick: () => show('quiz') }, ico('fa-circle-question'), ' Take a quiz'))); return; }
  const chip = (x, cls) => h('span', { class: 'tut-tag ' + cls, text: x.subject + ': ' + x.topic + ' • ' + x.percent + '%' });
  box.appendChild(h('div', { class: 'tut-grid' }, h('div', { class: 'tut-card' }, h('h3', { text: 'Needs practice' }), p.weak.length ? h('div', { class: 'tut-tags' }, p.weak.map(x => chip(x, 'bad'))) : h('p', { class: 'tut-small', text: 'Nothing below 60% in your latest quizzes. Well done!' })),
    h('div', { class: 'tut-card' }, h('h3', { text: 'Going well' }), p.strong.length ? h('div', { class: 'tut-tags' }, p.strong.map(x => chip(x, 'good'))) : h('p', { class: 'tut-small', text: 'Score 80% or more on a quiz to see strengths here.' }))));
  const steps = h('div', { class: 'tut-card', style: 'margin-top:14px' }, h('h3', { text: 'Your next steps' }));
  if (!p.steps.length) steps.appendChild(h('p', { class: 'tut-small', text: 'Keep taking quizzes: scores between 60% and 79% are on track, and Nova will suggest steps once a topic needs practice or is ready for a harder level.' }));
  p.steps.forEach((s, i) => steps.appendChild(h('div', { class: 'tut-row' }, h('span', { class: 'tut-num', text: String(i + 1) }), h('span', { text: s.reason }),
    h('button', { class: 'tut-btn tut-sm', type: 'button', onclick: () => { show('quiz'); $('qzSubject').value = s.subject; $('qzTopic').value = s.topic; $('qzDiff').value = s.next_difficulty; } }, 'Start quiz'))));
  box.appendChild(steps);
  if (p.games.length) box.appendChild(h('div', { class: 'tut-card', style: 'margin-top:14px' }, h('h3', { text: 'Games and worksheets to practise' }), h('div', { class: 'tut-tags' }, p.games.map(g => h('a', { class: 'tut-tag link', href: g.href, text: g.title })))));
}

/* ---------- 06 progress / overview / history / resources ---------- */
const stat = (n, l) => h('div', { class: 'tut-stat' }, h('b', { text: String(n) }), h('small', { text: l }));
async function getStats() { try { const s = await api('/stats'); banner(''); return s; } catch (e) { if (!e.status) unreachable(); return null; } }
async function loadOverview() {
  const s = await getStats(), st = clear($('ovStats')), rc = clear($('ovRecent'));
  if (!s) { st.appendChild(empty('Activity will appear here when the server is connected.')); return; }
  [[s.conversations, 'chats'], [s.questions, 'questions'], [s.quizzes, 'quizzes']].forEach(x => st.appendChild(stat(x[0], x[1])));
  if (!s.recent.length) rc.appendChild(empty('No chats yet. Say hello to Nova!'));
  s.recent.slice(0, 3).forEach(c => rc.appendChild(h('div', { class: 'tut-row' }, h('span', { text: c.title }), h('small', { text: fmtD(c.updated_at) }), h('button', { class: 'tut-btn tut-sm', type: 'button', onclick: () => openConv(c.id) }, 'Open'))));
}
async function loadProgress() {
  const s = await getStats(), b = clear($('pgBody')); if (!s) { b.appendChild(empty('Progress will appear here when the server is connected.')); return; }
  if (!s.questions && !s.quizzes && !s.documents) { b.appendChild(empty('You have not used Nova yet. Ask a question or take a quiz and your progress will show up here.')); return; }
  b.appendChild(h('div', { class: 'tut-card' }, h('div', { class: 'tut-stats tut-stats5' }, stat(s.conversations, 'conversations'), stat(s.questions, 'questions asked'), stat(s.quizzes, 'quizzes done'), stat(s.avg_percent == null ? '–' : s.avg_percent + '%', 'average quiz score'), stat(s.active_days, 'days active'))));
  const bar = (label, pct, text) => h('div', { class: 'tut-bar' }, h('span', { text: label }), h('div', { class: 'tut-track', role: 'img', 'aria-label': label + ' ' + text }, h('i', { style: 'width:' + Math.max(3, pct) + '%' })), h('b', { text }));
  b.appendChild(h('div', { class: 'tut-grid', style: 'margin-top:14px' },
    h('div', { class: 'tut-card' }, h('h3', { text: 'Quiz scores by subject' }), s.by_subject.length ? s.by_subject.map(x => bar(x.subject, x.percent, x.percent + '% (' + x.quizzes + ')')) : h('p', { class: 'tut-small', text: 'Take a quiz to see subject scores.' })),
    h('div', { class: 'tut-card' }, h('h3', { text: 'How you learn with Nova' }), (() => { const N = { teach: 'Teach Me', solve: 'Help Me Solve', ask: 'Ask Anything' }, vals = Object.values(s.by_mode), mx = Math.max(1, ...vals); return vals.length ? Object.keys(s.by_mode).map(k => bar(N[k] || k, s.by_mode[k] / mx * 100, String(s.by_mode[k]))) : h('p', { class: 'tut-small', text: 'Ask Nova something to see this.' }); })())));
  if (s.recent_quizzes.length) b.appendChild(h('div', { class: 'tut-card', style: 'margin-top:14px' }, h('h3', { text: 'Recent quizzes' }), s.recent_quizzes.map(q => h('div', { class: 'tut-row' }, h('span', { text: q.subject + ': ' + q.topic }), h('small', { text: q.difficulty + ' • ' + fmtD(q.created_at) }), h('b', { text: q.score + '/' + q.total })))));
}
async function openConv(id) {
  try {
    const r = await api('/conversations/' + encodeURIComponent(id));
    conv = r.conversation.id; pref.mode = r.conversation.mode;
    msgs = r.messages.map(m => ({ role: m.role, content: m.content, at: m.created_at, image_id: m.image_id, imgUrl: null }));
    await Promise.all(msgs.filter(m => m.image_id).map(async m => { m.imgUrl = await fetchPrivateImage(m.image_id); }));
    show('chat');
  } catch (e) { banner(friendly(e)); }
}
async function loadHist() {
  const b = clear($('histBody'));
  try { const l = await api('/conversations'); banner(''); if (!l.length) b.appendChild(empty('No saved chats yet.'));
    l.forEach(c => b.appendChild(h('div', { class: 'tut-row' }, ico('fa-comment'), h('span', { text: c.title }), h('small', { text: fmtD(c.updated_at) }), h('button', { class: 'tut-btn tut-sm', type: 'button', onclick: () => openConv(c.id) }, 'Open'),
      h('button', { class: 'tut-btn tut-sm tut-del', type: 'button', 'aria-label': 'Delete chat ' + c.title, onclick: async () => { if (!confirm('Delete this chat? This cannot be undone.')) return; try { await api('/conversations/' + encodeURIComponent(c.id), { method: 'DELETE' }); if (conv === c.id) { conv = null; msgs = []; } loadHist(); } catch (e) { banner(friendly(e)); } } }, ico('fa-trash')))));
  } catch (e) { if (!e.status) unreachable(); b.appendChild(empty(friendly(e))); }
}
function loadRes() { clear($('resBody')); RES.forEach(r => $('resBody').appendChild(h('a', { class: 'tut-card tut-res', href: r[0] }, h('div', { class: 'tut-modeico' }, ico(r[1])), h('h3', { text: r[2] }), h('p', { text: r[3] })))); }

/* ---------- boot ---------- */
if (location.protocol === 'file:') banner('Open this page through the NovaPlay server (for example http://127.0.0.1:8000/ai-tutor.html) so the AI Tutor can connect.');
(async () => {
  try { caps = await api('/status'); if (!caps.ai_configured) banner('The AI key is not set on this server yet, so Nova cannot answer. Ask the website admin to add it.'); $('docTypes').textContent = caps.formats.map(x => x.toUpperCase()).join(', ') + ' • up to ' + caps.max_mb + ' MB'; $('docFile').accept = caps.formats.map(x => '.' + x).join(','); $('tutChatDocFile').accept = $('docFile').accept; $('docFile').hidden = false; $('docFile').className = 'visually-hidden'; }
  catch (e) { $('docTypes').textContent = 'TXT, DOCX'; $('docFile').className = 'visually-hidden'; $('docFile').hidden = false; }
})();
student = readStudent(); if (student) refreshMe(); else gate();
show('ovw');
if (/[?&]debug/.test(location.search)) window.NovaTutor = { st: () => ({ conv, msgs, pref, view, student, quiz }), md, send, show };
})();

