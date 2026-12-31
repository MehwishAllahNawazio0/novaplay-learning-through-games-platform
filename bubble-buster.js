(function(){
'use strict';
const E=window.BubbleEngine,LS=localStorage,$=id=>document.getElementById(id);
const J=(k,d)=>{try{const v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}},W=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));}catch(e){}};
let cfg=Object.assign({sfx:true,vol:.6,rm:matchMedia('(prefers-reduced-motion:reduce)').matches},J('nv-bub-cfg',{}));
let S=null,student=null,els=new Map(),last=0,raf=0,dangerAt=0,startT=0;
const PAL=[['#ff8fab','#e5195e'],['#ffd166','#f08c00'],['#7bdff2','#0b8fb0'],['#b8f2a0','#2f9e44'],['#d0a8ff','#7048e8'],['#ffa8a8','#e03131']];
/* ---------- audio: Web Audio synthesis, started only after a user gesture ---------- */
let ac=null;
function tone(f,d=.12,type='sine',f2,g=.4,delay=0){if(!cfg.sfx)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+delay,o=ac.createOscillator(),n=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(g*cfg.vol,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
const seq=(fs,d=.16,type='triangle',gap=.09)=>fs.forEach((f,i)=>tone(f,d,type,0,.4,i*gap));
const SND={click:()=>tone(600,.06,'square',0,.15),select:()=>tone(520,.09,'sine',780),right:()=>seq([659,880,1175],.14,'sine',.07),wrong:()=>tone(200,.22,'triangle',140,.3),pop:()=>tone(900,.1,'sine',300,.3),round:()=>seq([523,659,784,1046],.2,'sine',.1),speed:()=>seq([392,523],.12,'triangle',.08),danger:()=>tone(330,.25,'sine',280,.25),over:()=>seq([392,330,262,196],.3,'triangle',.18),restart:()=>seq([440,587],.12,'sine',.08)};
function syncUi(){$('bubSfx').checked=cfg.sfx;$('bubVol').value=cfg.vol;$('bubRm').checked=cfg.rm;$('bubMute').innerHTML=`<i class="fa-solid ${cfg.sfx?'fa-volume-high':'fa-volume-xmark'}"></i>`;}
const saveCfg=()=>W('nv-bub-cfg',cfg);
/* ---------- rendering ---------- */
const field=$('bubField');
const best=()=>J('nv-bub-best',0);
function geo(){const w=field.clientWidth,h=field.clientHeight,lane=(w-44)/E.LANES;return{w,h,lane,d:Math.max(34,Math.min(lane*.86,86))};}
function make(b){const el=document.createElement('button');el.type='button';el.className='bub';el.dataset.id=b.id;el.textContent=b.v;el.setAttribute('aria-label','Bubble '+b.v);el.setAttribute('aria-pressed','false');const p=PAL[b.v%PAL.length];el.style.setProperty('--c1',p[0]);el.style.setProperty('--c2',p[1]);field.appendChild(el);els.set(b.id,el);return el;}
function pos(b,g){return {x:22+(b.lane+.5+b.jx)*g.lane-g.d/2,y:b.y*g.h-g.d/2};}
function layout(){const g=geo();S.bubbles.forEach(b=>{let el=els.get(b.id)||make(b);const p=pos(b,g);el.style.width=el.style.height=g.d+'px';el.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;el.style.setProperty('--t',el.style.transform);const on=S.sel===b.id;el.classList.toggle('sel',on);el.setAttribute('aria-pressed',on);});
 const ids=new Set(S.bubbles.map(b=>b.id));els.forEach((el,id)=>{if(!ids.has(id)){el.remove();els.delete(id);}});}
function hud(){$('bubScore').textContent=S.score;$('bubRound').textContent=S.round;$('bubTarget').textContent=S.target;$('bubLeft').textContent=S.need+' pair'+(S.need===1?'':'s')+' left';$('bubBest').textContent=Math.max(best(),S.score);}
function toast(t){const e=$('bubToast');e.hidden=true;void e.offsetWidth;e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,1600);}
function float(txt,x,y){const s=document.createElement('span');s.className='bub-fl';s.textContent=txt;s.style.left=x+'px';s.style.top=y+'px';field.appendChild(s);setTimeout(()=>s.remove(),950);}
function burst(x,y,col){if(cfg.rm)return;for(let i=0;i<8;i++){const p=document.createElement('i');p.className='bub-p';p.style.left=x+'px';p.style.top=y+'px';p.style.background=col;const a=i/8*6.283;p.style.setProperty('--dx',Math.cos(a)*38+'px');p.style.setProperty('--dy',Math.sin(a)*38+'px');field.appendChild(p);setTimeout(()=>p.remove(),600);}}
/* ---------- game flow ---------- */
function handle(ev){const g=geo();ev.forEach(e=>{
 if(e.t==='select'){SND.select();}
 else if(e.t==='deselect'){SND.click();}
 else if(e.t==='wrong'){SND.wrong();[e.a,e.b].forEach(id=>{const el=els.get(id);if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');}});$('bubHint').textContent=`${e.sum} is not ${S.target}. Try another pair!`;}
 else if(e.t==='pair'){SND.right();setTimeout(SND.pop,90);let mx=0,my=0;[[e.a,e.ay,e.al],[e.b,e.by,e.bl]].forEach(([id,y,lane])=>{const el=els.get(id),x=22+(lane+.5)*g.lane,py=y*g.h;mx+=x/2;my+=py/2;if(el){els.delete(id);el.classList.add('pop');setTimeout(()=>el.remove(),380);}burst(x,py,PAL[(id)%6][0]);});float('+'+e.pts,mx-12,my-10);$('bubHint').textContent=e.streak>1?`Great! ${e.streak} in a row!`:'Correct! Nice adding!';}
 else if(e.t==='round'){setTimeout(SND.round,250);setTimeout(SND.speed,900);toast(`Round ${e.round}! +${e.bonus} bonus • Bubbles fall a bit faster`);}
 else if(e.t==='over'){over();}});}
function frame(t){raf=requestAnimationFrame(frame);if(!S){return;}const dt=last?(t-last)/1000:0;last=t;if(S.paused||S.over)return;handle(E.tick(S,dt));if(!S.over){layout();hud();const d=E.maxY(S)>.72;field.classList.toggle('danger',d);if(d&&t-dangerAt>1800){dangerAt=t;SND.danger();}}}
function begin(){S=E.create();els.forEach(e=>e.remove());els.clear();field.classList.remove('danger');startT=Date.now();last=0;$('bubHint').textContent='Tap two bubbles that add up to the target!';layout();hud();if(!raf)raf=requestAnimationFrame(frame);}
field.addEventListener('click',e=>{const b=e.target.closest('.bub');if(!b||!S||S.paused||S.over||b.classList.contains('pop'))return;handle(E.select(S,Number(b.dataset.id)));layout();hud();});
function pause(){if(!S||S.over||S.paused)return;S.paused=true;$('bubPauseOv').hidden=false;SND.click();}
function resume(){if(!S||!S.paused)return;S.paused=false;last=0;$('bubPauseOv').hidden=true;SND.click();}
$('bubPause').onclick=pause;$('bubResume').onclick=resume;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else last=0;});
$('bubRestart').onclick=()=>{if(S&&!S.over&&S.pairs+S.wrong>0&&!confirm('Start a new game? Your current score for this game will be lost.'))return;SND.restart();$('bubOverOv').hidden=true;begin();};
$('bubSet').onclick=()=>{if(S&&!S.over&&!S.paused)pause();$('bubSetOv').hidden=false;SND.click();};$('bubSetClose').onclick=()=>{$('bubSetOv').hidden=true;SND.click();};
$('bubMute').onclick=()=>{cfg.sfx=!cfg.sfx;saveCfg();syncUi();if(cfg.sfx)SND.click();};
$('bubSfx').onchange=e=>{cfg.sfx=e.target.checked;saveCfg();syncUi();SND.click();};$('bubVol').oninput=e=>{cfg.vol=Number(e.target.value);saveCfg();};$('bubRm').onchange=e=>{cfg.rm=e.target.checked;saveCfg();};
$('bubAgain').onclick=()=>{SND.restart();$('bubOverOv').hidden=true;begin();};
function over(){SND.over();field.classList.remove('danger');const prev=best(),t=Math.round((Date.now()-startT)/1000);if(S.score>prev)W('nv-bub-best',S.score);
 const h=J('nv-bub-history',[]);h.unshift({name:student.name,grade:student.classLevel,score:S.score,round:S.round,pairs:S.pairs,wrong:S.wrong,cleared:S.cleared,rounds:S.rounds,secs:t,at:new Date().toISOString()});W('nv-bub-history',h.slice(0,60));
 const rows=[['Student',student.name],['Grade',NovaWelcome.label(student)],['Final score',S.score],['Best score',Math.max(prev,S.score)],['Highest round',S.round],['Rounds completed',S.rounds],['Correct pairs',S.pairs],['Incorrect tries',S.wrong],['Bubbles cleared',S.cleared],['Time',Math.floor(t/60)+'m '+t%60+'s']];
 const box=$('bubRes');box.textContent='';rows.forEach(([k,v])=>{const d=document.createElement('div'),s=document.createElement('small');s.textContent=k;d.append(s,document.createTextNode(String(v)));box.appendChild(d);});
 const note=$('bubNote');note.textContent='Saved on this device.';const g=parseInt(student.classLevel,10);
 if(g>=1&&g<=6)fetch('/api/game-result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student_name:student.name.slice(0,40),grade:g,game:'Bubble Buster: Addition to 20',score:S.score,completed:S.rounds>0,items_count:S.cleared})}).then(r=>{if(r.ok)note.textContent='Saved on this device and on the NovaPlay server.';}).catch(()=>{});
 setTimeout(()=>{$('bubOverOv').hidden=false;},cfg.rm?50:600);}
function previewSVG(){const b=(x,y,v,c1,c2,i)=>`<defs><radialGradient id="g${i}" cx=".35" cy=".3"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="24" fill="url(#g${i})"/><ellipse cx="${x-8}" cy="${y-10}" rx="7" ry="4" fill="#fff" opacity=".7"/><text x="${x}" y="${y+8}" text-anchor="middle" font-family="Fredoka,Arial" font-weight="800" font-size="22" fill="#fff">${v}</text>`;
 return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bubble Buster preview"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#b7a2ff"/></linearGradient><pattern id="br" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#7a66b8"/><path d="M0 0H40M0 10H40M20 0V10M0 10V20M40 10V20" stroke="#4c3d85" stroke-width="2" fill="none"/></pattern></defs><rect width="320" height="200" fill="url(#sk)"/><rect x="40" y="0" width="240" height="200" fill="url(#br)" opacity=".8"/><rect x="118" y="8" width="84" height="38" rx="12" fill="#ffb703"/><text x="160" y="35" text-anchor="middle" font-family="Fredoka,Arial" font-weight="800" font-size="26" fill="#3b2100">14</text>${b(90,90,6,'#ffd166','#f08c00',1)}${b(160,125,8,'#7bdff2','#0b8fb0',2)}${b(230,80,3,'#d0a8ff','#7048e8',3)}${b(125,165,9,'#b8f2a0','#2f9e44',4)}${b(210,170,5,'#ff8fab','#e5195e',5)}<path d="M40 176H280" stroke="#ff5d6c" stroke-width="3" stroke-dasharray="8 6"/></svg>`;}
syncUi();
NovaWelcome.open({title:'Bubble Buster: Addition to 20',kind:'addition',preview:previewSVG(),onStart:s=>{student=s;$('bubWho').textContent=s.name+' • '+NovaWelcome.label(s);$('bubApp').hidden=false;SND.click();begin();}});
if(/[?&]debug/.test(location.search))window.NovaBub={S:()=>S,handle,layout,over:()=>{S.over=true;handle([{t:'over'}]);}};
})();