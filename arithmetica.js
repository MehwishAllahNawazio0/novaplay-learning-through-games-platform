(function(){
'use strict';
const E=window.AriEngine,LS=localStorage,$=id=>document.getElementById(id);
const J=(k,d)=>{try{const v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}},W=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));}catch(e){}};
let cfg=Object.assign({sfx:true,vol:.6,rm:matchMedia('(prefers-reduced-motion:reduce)').matches},J('nv-ari-cfg',{}));
let S=null,student=null,raf=0,last=0,lock=false,lastSec=-1,started=false;
const MODE_NAME={practice:'Practice',challenge:'Challenge',timed:'Timed 60s'};
/* ---------- audio: Web Audio synthesis, only after a user gesture ---------- */
let ac=null;
function tone(f,d=.12,type='sine',f2,g=.4,delay=0){if(!cfg.sfx)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+delay,o=ac.createOscillator(),n=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(g*cfg.vol,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
const seq=(fs,d=.16,type='triangle',gap=.09)=>fs.forEach((f,i)=>tone(f,d,type,0,.4,i*gap));
const SND={click:()=>tone(600,.06,'square',0,.15),right:()=>seq([659,880],.14,'sine',.08),wrong:()=>tone(190,.22,'triangle',130,.3),star:()=>tone(1175,.12,'sine',1568,.25),level:()=>seq([523,659,784,1046,1319],.2,'triangle',.1),tick:()=>tone(880,.05,'square',0,.12),over:()=>seq([392,330,262,196],.3,'triangle',.18),restart:()=>seq([440,587],.12,'sine',.08)};
const saveCfg=()=>W('nv-ari-cfg',cfg);
function syncUi(){$('ariSfx').checked=cfg.sfx;$('ariVol').value=cfg.vol;$('ariRm').checked=cfg.rm;$('ariMute').innerHTML=`<i class="fa-solid ${cfg.sfx?'fa-volume-high':'fa-volume-xmark'}"></i>`;}
/* ---------- rendering ---------- */
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function renderQ(){const q=S.q;$('ariEq').textContent=q.text;const box=$('ariOpts');box.textContent='';q.options.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.className='ari-opt';b.dataset.i=i;b.textContent=v;b.setAttribute('aria-label','Answer '+v);box.appendChild(b);});$('ariFb').textContent='';lock=false;}
function renderHud(){$('ariLevel').textContent='Level '+S.level;$('ariBar').style.width=S.progress*10+'%';$('ariBarBox').setAttribute('aria-valuenow',S.progress);document.querySelectorAll('#ariStars b').forEach((s,i)=>s.classList.toggle('on',i<E.stars(S)));$('ariScore').textContent='Score '+S.score;
 const t=$('ariTime');if(S.mode==='practice'){t.textContent='Practice • no timer';t.classList.remove('low');}else{t.textContent='⏱ '+fmt(S.time);t.classList.toggle('low',S.time<=5);}}
function float(txt){const s=document.createElement('span');s.className='ari-fl';s.textContent=txt;s.style.left='50%';s.style.top='44%';document.getElementById('ariApp').querySelector('.ari-board').appendChild(s);setTimeout(()=>s.remove(),950);}
/* ---------- flow ---------- */
function handle(ev,btn){ev.forEach(e=>{
 if(e.t==='right'){SND.right();lock=true;if(btn)btn.classList.add('good');float('+'+e.pts+(e.add?'  ⏱+'+e.add+'s':''));$('ariFb').textContent=e.streak>=3?`Super! ${e.streak} in a row!`:pick(['Correct!','Nice one!','Well done!','Great adding!']);
  if(e.stars>0&&e.stars!==(handle.prev||0))setTimeout(SND.star,120);}
 else if(e.t==='wrong'){SND.wrong();if(btn){btn.classList.add('bad');btn.disabled=true;}$('ariFb').textContent='Not quite. Try again!';}
 else if(e.t==='level'){setTimeout(SND.level,260);$('ariFb').textContent='⭐ Level '+e.level+'! New challenge!';}
 else if(e.t==='over'){finish(true);}});}
const pick=a=>a[Math.floor(Math.random()*a.length)];
$('ariOpts').addEventListener('click',e=>{const b=e.target.closest('.ari-opt');if(!b||!S||S.paused||S.over||lock||b.disabled)return;const idx=Number(b.dataset.i),before=E.stars(S);handle.prev=before;const ev=E.answer(S,idx);handle(ev,b);renderHud();
 if(ev.some(x=>x.t==='right')&&!S.over){setTimeout(()=>{if(S&&!S.over){renderQ();renderHud();}},cfg.rm?60:450);}});
window.addEventListener('keydown',e=>{if(!S||$('ariApp').hidden||S.over)return;if(e.key==='Escape'||e.key==='p'||e.key==='P'){S.paused?$('ariResume').click():$('ariPause').click();return;}if(S.paused||lock)return;const n=Number(e.key);if(n>=1&&n<=4){const b=$('ariOpts').children[n-1];if(b)b.click();}});
function frame(t){raf=requestAnimationFrame(frame);const dt=last?(t-last)/1000:0;last=t;if(!S||S.paused||S.over)return;const ev=E.tick(S,dt);if(S.mode!=='practice'){const sec=Math.ceil(S.time);if(sec!==lastSec){lastSec=sec;if(sec<=5&&sec>0)SND.tick();}renderHud();}handle(ev);}
function start(mode){S=E.create(mode,student.classLevel);started=true;lock=false;lastSec=-1;last=0;$('ariMenuOv').hidden=true;$('ariOverOv').hidden=true;$('ariMode').textContent=MODE_NAME[mode];renderQ();renderHud();if(!raf)raf=requestAnimationFrame(frame);}
function pause(){if(!S||S.over||S.paused)return;S.paused=true;$('ariPauseOv').hidden=false;SND.click();}
function resume(){if(!S||!S.paused)return;S.paused=false;last=0;$('ariPauseOv').hidden=true;SND.click();}
$('ariPause').onclick=pause;$('ariResume').onclick=resume;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else last=0;});
$('ariRestart').onclick=()=>{if(S&&!S.over&&S.correct+S.wrong>0&&!confirm('Start again? Your current score for this game will be lost.'))return;SND.restart();start(S?S.mode:'practice');};
$('ariSet').onclick=()=>{if(S&&!S.over&&!S.paused)pause();$('ariSetOv').hidden=false;SND.click();};$('ariSetClose').onclick=()=>{$('ariSetOv').hidden=true;SND.click();};
$('ariMute').onclick=()=>{cfg.sfx=!cfg.sfx;saveCfg();syncUi();if(cfg.sfx)SND.click();};$('ariSfx').onchange=e=>{cfg.sfx=e.target.checked;saveCfg();syncUi();SND.click();};$('ariVol').oninput=e=>{cfg.vol=Number(e.target.value);saveCfg();};$('ariRm').onchange=e=>{cfg.rm=e.target.checked;saveCfg();};
$('ariExit').onclick=()=>{if(!S)return;if(S.mode==='practice'){if(S.correct+S.wrong>0){finish(false);}else showMenu();return;}if(S.over)return;if(S.correct+S.wrong>0&&!confirm('Leave this game? Your score will not be saved.'))return;S.paused=true;showMenu();};
function showMenu(){$('ariOverOv').hidden=true;$('ariPauseOv').hidden=true;$('ariMenuOv').hidden=false;}
document.querySelectorAll('#ariMenuOv [data-m]').forEach(b=>b.onclick=()=>{SND.click();start(b.dataset.m);});
$('ariAgain').onclick=()=>{SND.restart();start(S.mode);};$('ariOverMenu').onclick=showMenu;
/* ---------- results ---------- */
function finish(timeUp){if(!S||S.recorded)return;S.recorded=true;S.over=true;SND.over();const bests=J('nv-ari-best',{}),prev=bests[S.mode]||0;if(S.score>prev){bests[S.mode]=S.score;W('nv-ari-best',bests);}
 const h=J('nv-ari-history',[]);const t=Math.round(S.totalTime),avg=S.correct?(S.sumTime/S.correct).toFixed(1)+'s':'-';
 h.unshift({name:student.name,grade:student.classLevel,mode:S.mode,score:S.score,level:S.level,correct:S.correct,wrong:S.wrong,acc:E.acc(S),secs:t,at:new Date().toISOString()});W('nv-ari-history',h.slice(0,60));
 $('ariOverT').textContent=timeUp?"Time's up!":'Nice practice!';
 const rows=[['Student',student.name],['Grade',NovaWelcome.label(student)],['Mode',MODE_NAME[S.mode]],['Score',S.score],['Best score',Math.max(prev,S.score)],['Level reached',S.level],['Correct',S.correct],['Incorrect tries',S.wrong],['Accuracy',E.acc(S)+'%'],['Average time',avg],['Best streak',S.maxStreak],['Time played',Math.floor(t/60)+'m '+t%60+'s']];
 const box=$('ariRes');box.textContent='';rows.forEach(([k,v])=>{const d=document.createElement('div'),s=document.createElement('small');s.textContent=k;d.append(s,document.createTextNode(String(v)));box.appendChild(d);});
 const note=$('ariNote');note.textContent='Saved on this device.';const g=parseInt(student.classLevel,10);
 if(g>=1&&g<=6)fetch('/api/game-result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student_name:student.name.slice(0,40),grade:g,game:'ArithmeticA',score:S.score,completed:true,items_count:S.correct})}).then(r=>{if(r.ok)note.textContent='Saved on this device and on the NovaPlay server.';}).catch(()=>{});
 setTimeout(()=>{$('ariOverOv').hidden=false;},cfg.rm?50:500);}

/* Small glossy 2x2 arithmetic icon (+ - x ÷) */
function previewSVG(){
 return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ArithmeticA icon">
  <defs>
    <linearGradient id="ag1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#2563eb"/></linearGradient>
    <linearGradient id="ag2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>
    <linearGradient id="ag3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#059669"/></linearGradient>
    <linearGradient id="ag4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#db2777"/></linearGradient>
  </defs>
  <rect x="4" y="4" width="26" height="26" rx="7" fill="url(#ag1)"/>
  <rect x="34" y="4" width="26" height="26" rx="7" fill="url(#ag2)"/>
  <rect x="4" y="34" width="26" height="26" rx="7" fill="url(#ag3)"/>
  <rect x="34" y="34" width="26" height="26" rx="7" fill="url(#ag4)"/>
  <path d="M17 11v12M11 17h12" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M41 17h12" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M12.5 42.5l9 9M21.5 42.5l-9 9" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M41 47h12" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="47" cy="41.5" r="2.1" fill="#fff"/>
  <circle cx="47" cy="52.5" r="2.1" fill="#fff"/>
</svg>`;}

syncUi();
NovaWelcome.open({title:'ArithmeticA',kind:'math',preview:previewSVG(),onStart:s=>{student=s;$('ariWho').textContent=s.name+' • '+NovaWelcome.label(s);$('ariApp').hidden=false;SND.click();showMenu();}});
if(!document.getElementById('ari-nvw-fix')){const st=document.createElement('style');st.id='ari-nvw-fix';st.textContent=`.nvw{background:rgba(4,14,32,.56)!important;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}.nvw-card{width:min(395px,100%)!important;padding:22px 24px!important}.nvw-prev{width:54px!important;height:54px!important;aspect-ratio:1!important;border-radius:0!important;box-shadow:none!important;margin:0 auto 10px!important}.nvw-card h2{font-size:1.38rem!important;margin:0 0 6px!important}.nvw-card p{font-size:.88rem!important;margin:0 0 12px!important}.nvw-card label{font-size:.82rem!important;margin:8px 0 4px!important}.nvw-card input,.nvw-card select{padding:10px 12px!important;font-size:.95rem!important}.nvw-go{margin-top:12px!important;padding:12px!important;border-radius:50px!important;font-size:1rem!important}`;document.head.appendChild(st);}
if(/[?&]debug/.test(location.search))window.NovaAri={S:()=>S,start,finish};
})();