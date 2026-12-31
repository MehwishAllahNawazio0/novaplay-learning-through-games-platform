(function(){
'use strict';
const E=window.BBEngine,N=E.N,LS=localStorage,$=id=>document.getElementById(id);
const J=(k,d)=>{try{const v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}},W=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));}catch(e){}};
const THEMES={classic:['Classic',['#ff4d6d','#ff9f1c','#ffd23f','#2ec4b6','#3a86ff','#8338ec','#06d6a0']],pink:['Pink',['#ff8fab','#ff5d8f','#ff7aa8','#f72585','#ffb3c6','#e0529c','#ff69b4']],light:['Light Blue',['#8ecae6','#7bdff2','#48cae4','#90e0ef','#5ec8f2','#74c0fc','#a5d8ff']],pinkblue:['Pink & Blue',['#ff5d8f','#48cae4','#ff8fab','#3a86ff','#f72585','#90e0ef','#ff5d8f']],neon:['Neon',['#39ff14','#ff073a','#00e5ff','#ff00ff','#ffe600','#7df9ff','#ff6ec7']],white:['White',['#f5f5f5','#e3e3e3','#ffffff','#d6d6d6','#eeeeee','#dedede','#fafafa']],galaxy:['Galaxy',['#7b2ff7','#9d4edd','#5a189a','#c77dff','#4c1d95','#6930c3','#e0aaff']]};
let cfg=Object.assign({sfx:true,mus:false,vol:.6,theme:'classic',rm:matchMedia('(prefers-reduced-motion:reduce)').matches},J('nv-bb-cfg',{}));
const pal=i=>(THEMES[cfg.theme]||THEMES.classic)[1][i%7];
let S=null,sel=null,drag=null,busy=false,undo=[],startT=0,pauseAt=0,pausedTotal=0,student=null,cells=[],mode='classic',lvl=0;

/* ---------- audio: synthesised with Web Audio ---------- */
let ac=null,mt=null,mi=0;
function tone(f,d=.12,type='sine',f2,g=.5,delay=0){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+delay,o=ac.createOscillator(),n=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(g*cfg.vol,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
const fx=fn=>(...a)=>{if(cfg.sfx)fn(...a);},seq=(fs,d=.18,type='triangle',gap=.08)=>fs.forEach((f,i)=>tone(f,d,type,0,.5,i*gap));
const SND={click:fx(()=>tone(600,.06,'square',0,.2)),pick:fx(()=>tone(440,.09,'triangle',660)),drag:fx(()=>tone(300,.04,'sine',0,.1)),place:fx(()=>tone(220,.12,'triangle',140)),bad:fx(()=>tone(160,.18,'sawtooth',110,.3)),crush:fx(()=>{tone(180,.25,'sawtooth',50,.45);tone(900,.18,'square',200,.25);}),row:fx(()=>tone(523,.14,'sine',1046)),multi:fx(()=>seq([523,659,784,1046],.2,'sine')),combo:fx(()=>seq([784,988,1175,1568],.18)),gem:fx(()=>seq([1319,1760],.14,'sine',.07)),ach:fx(()=>seq([659,784,988,1319],.25,'triangle',.1)),win:fx(()=>seq([523,659,784,1046,1319],.3,'triangle',.12)),over:fx(()=>seq([392,330,262,196],.3,'triangle',.18)),save:fx(()=>tone(700,.1,'sine',900))};
const MEL=[523,659,784,659,587,698,880,698];
function music(){clearInterval(mt);mt=null;if(cfg.mus)mt=setInterval(()=>tone(MEL[mi++%MEL.length],.45,'triangle',0,.16),480);}
const saveCfg=()=>W('nv-bb-cfg',cfg);
function syncUi(){$('bbSfx').checked=cfg.sfx;$('bbMus').checked=cfg.mus;$('bbVol').value=cfg.vol;$('bbRm').checked=cfg.rm;$('bbMute').innerHTML=`<i class="fa-solid ${cfg.sfx||cfg.mus?'fa-volume-high':'fa-volume-xmark'}"></i>`;document.querySelectorAll('#bbThemes button').forEach(b=>b.classList.toggle('on',b.dataset.t===cfg.theme));}

/* ---------- persistence: stats, achievements, history ---------- */
const stats=()=>Object.assign({total:0,destroyed:0,lines:0,games:0,best:0,combo:0,adv:0},J('nv-bb-stats',{}));
const ACH=[['Total score','total',[1000,5000,20000]],['Destroyed blocks','destroyed',[200,1000,5000]],['Best single game','best',[300,1000,3000]],['Lines cleared','lines',[25,100,500]],['Highest combo','combo',[3,6,10]],['Games played','games',[3,10,30]],['Adventure levels','adv',[2,4,6]]],TIER=['Bronze','Silver','Gold'];
function checkAch(){const s=stats(),got=J('nv-bb-ach',{});ACH.forEach(([n,k,t])=>{const tier=t.filter(x=>s[k]>=x).length;if(tier>(got[k]||0)){got[k]=tier;SND.ach();toast('🏅 '+TIER[tier-1]+': '+n);}});W('nv-bb-ach',got);}
const best=()=>stats().best;

/* ---------- rendering ---------- */
const lines=()=>S.rows+S.cols;
function pieceHTML(p,size){if(!p)return'';const[h,w]=E.dim(p.s),on=new Set(p.s.map(x=>x[0]+','+x[1]));let o=`<div class="bb-mini" style="--pc:${size}px;grid-template-columns:repeat(${w},var(--pc))">`;for(let r=0;r<h;r++)for(let c=0;c<w;c++)o+=on.has(r+','+c)?`<i class="bb-pc" style="--c:${pal(p.c)}"></i>`:'<i class="e"></i>';return o+'</div>';}
function render(){
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const e=cells[r][c],v=S.b[r][c];e.classList.toggle('f',!!v);if(v)e.style.setProperty('--c',pal(v-1));S.g[r][c]?e.dataset.g=S.g[r][c]:delete e.dataset.g;}
 const sm=window.innerWidth<=520;
 document.querySelectorAll('[data-slot]').forEach((el,i)=>{const p=S.p[i];const big=p&&(E.dim(p.s)[0]>3||E.dim(p.s)[1]>3);el.innerHTML=pieceHTML(p,sm?(big?9:12):(big?10:14));el.classList.toggle('sel',sel===i&&!!p);el.classList.toggle('dim',!!p&&!E.anyFit(S.b,p.s));});
 document.querySelector('[data-hold]').outerHTML=S.hold?pieceHTML(S.hold,sm?9:10).replace('class="bb-mini"','class="bb-mini" data-hold'):'<div class="bb-mini" data-hold></div>';
 $('bbScore').textContent=S.score;$('bbBest').textContent=Math.max(best(),S.score);$('bbCombo').textContent='x'+S.combo;$('bbLines').textContent=lines();$('bbUndos').textContent=S.undos;$('bbUndo').disabled=!undo.length||S.undos<1;
 const adv=S.mode==='adv';$('bbObj').hidden=!adv;if(adv)$('bbObj').textContent='Level '+(S.level+1)+': '+E.objective(S).text;$('bbModeTxt').textContent=adv?'Adventure '+(S.level+1):'Classic';
}
function toast(t){const e=$('bbToast');e.hidden=true;void e.offsetWidth;e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,1100);}

/* ---------- crush particles ---------- */
let parts=[],raf=0;const fxc=$('bbFx');
function burst(list){if(cfg.rm)return;const rc=fxc.getBoundingClientRect();fxc.width=rc.width;fxc.height=rc.height;list.forEach(o=>{const b=cells[o.r][o.c].getBoundingClientRect(),cx=b.left-rc.left+b.width/2,cy=b.top-rc.top+b.height/2;for(let i=0;i<9;i++)parts.push({x:cx,y:cy,vx:(Math.random()-.5)*7,vy:(Math.random()-.8)*7,s:3+Math.random()*4,l:1,col:pal(o.col)});});if(!raf)raf=requestAnimationFrame(loop);}
function loop(){const x=fxc.getContext('2d');x.clearRect(0,0,fxc.width,fxc.height);parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.l-=.035;x.globalAlpha=Math.max(p.l,0);x.fillStyle=p.col;x.fillRect(p.x,p.y,p.s,p.s);});x.globalAlpha=1;raf=parts.length?requestAnimationFrame(loop):0;}

/* ---------- moves ---------- */
const snap=()=>{undo.push(E.snapshot(S));if(undo.length>10)undo.shift();};
function canKeepPlaying(){
 if(S.p.some(q=>q&&E.anyFit(S.b,q.s)))return true;
 if(S.hold&&S.p.some(x=>!x)&&E.anyFit(S.b,S.hold.s))return true;
 return false;
}
function doPlace(i,r,c){
 if(busy||S.over||S.paused||!S.p[i])return false;const pc=S.p[i];if(!E.fits(S.b,pc.s,r,c)){SND.bad();return false;}
 snap();const res=E.place(S,i,r,c);sel=null;
 if(S.over&&canKeepPlaying())S.over=false;
 pc.s.forEach(([a,b])=>{const e=cells[r+a][c+b];e.classList.remove('just');void e.offsetWidth;e.classList.add('just');});
 if(res.lines){busy=true;render();res.cleared.forEach(o=>{const e=cells[o.r][o.c];e.classList.add('f','clr');e.style.setProperty('--c',pal(o.col));if(o.gem)e.dataset.g=o.gem;});burst(res.cleared);
  SND.crush();res.lines>1?SND.multi():SND.row();if(S.combo>1)setTimeout(SND.combo,200);if(res.cleared.some(o=>o.gem))setTimeout(SND.gem,300);
  const msg=res.lines>=3?'BLOCK BLAST!':res.lines===2?'SUPER CLEAR!':S.combo>=3?'COMBO x'+S.combo+'!':S.combo===2?'COMBO x2!':'GREAT!';toast(msg+'  +'+res.points);$('bbGain').textContent='+'+res.points;
  setTimeout(()=>{res.cleared.forEach(o=>cells[o.r][o.c].classList.remove('clr'));busy=false;after();},cfg.rm?30:450);
 }else{$('bbGain').textContent='';SND.place();after();}
 return true;}
function after(){render();if(S.done&&!S.rec){levelDone();return;}if(S.over&&!S.rec)gameOver();}
function tryTap(i,r,c){return doPlace(i,r,c);}

/* ---------- input (drag/drop, tap & keyboard) ---------- */
function geo(){const a=cells[0][0].getBoundingClientRect(),b=cells[0][1].getBoundingClientRect();return{x0:a.left,y0:a.top,cs:a.width,pitch:b.left-a.left};}
function anchor(px,py,p){const g=geo(),[h,w]=E.dim(p.s),lift=drag.touch?g.cs*2.2:0;return{r:Math.round((py-lift-g.y0)/g.pitch-h/2),c:Math.round((px-g.x0)/g.pitch-w/2),g,lift,h,w};}
function clearPrev(){document.querySelectorAll('.bb-cell.ok,.bb-cell.bad,.bb-cell.will').forEach(e=>e.classList.remove('ok','bad','will'));}
function preview(r0,c0,p){clearPrev();if(r0==null)return false;const ok=E.fits(S.b,p.s,r0,c0);p.s.forEach(([a,b])=>{const y=r0+a,x=c0+b;if(y>=0&&y<N&&x>=0&&x<N)cells[y][x].classList.add(ok?'ok':'bad');});
 if(ok){const w=E.wouldClear(S,p.s,r0,c0);w.rows.forEach(y=>{for(let x=0;x<N;x++)cells[y][x].classList.add('will');});w.cols.forEach(x=>{for(let y=0;y<N;y++)cells[y][x].classList.add('will');});}return ok;}
document.querySelector('.bb-tray').addEventListener('pointerdown',e=>{const el=e.target.closest('[data-slot]');if(!el||busy||S.over||S.paused)return;const i=Number(el.dataset.slot);if(!S.p[i])return;e.preventDefault();sel=i;SND.pick();drag={i,x:e.clientX,y:e.clientY,moved:false,touch:e.pointerType!=='mouse',ghost:null};render();});
window.addEventListener('pointermove',e=>{if(!drag)return;const p=S.p[drag.i];if(!p)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;if(!drag.moved)SND.drag();drag.moved=true;
 const a=anchor(e.clientX,e.clientY,p);if(!drag.ghost){const gh=document.createElement('div');gh.className='bb-ghost';gh.style.gridTemplateColumns=`repeat(${a.w},${a.g.cs}px)`;const on=new Set(p.s.map(x=>x[0]+','+x[1]));for(let r=0;r<a.h;r++)for(let c=0;c<a.w;c++){const i=document.createElement('i');i.style.width=i.style.height=a.g.cs+'px';if(on.has(r+','+c)){i.className='bb-pc';i.style.setProperty('--c',pal(p.c));}gh.appendChild(i);}document.body.appendChild(gh);drag.ghost=gh;}
 drag.ghost.style.left=(e.clientX-(a.w*a.g.pitch)/2)+'px';drag.ghost.style.top=(e.clientY-a.lift-(a.h*a.g.pitch)/2)+'px';drag.ok=preview(a.r,a.c,p);drag.r=a.r;drag.c=a.c;drag.ex=e.clientX;drag.ey=e.clientY;});
function endDrag(){if(!drag)return;const d=drag;drag=null;if(d.ghost)d.ghost.remove();clearPrev();
 if(d.moved){const hb=$('bbHold').getBoundingClientRect();if(d.ex>=hb.left&&d.ex<=hb.right&&d.ey>=hb.top&&d.ey<=hb.bottom){store(d.i);}else if(d.ok)doPlace(d.i,d.r,d.c);else SND.bad();sel=null;}render();}
window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
$('bbBoard').addEventListener('click',e=>{const el=e.target.closest('.bb-cell');if(!el||sel==null||!S.p[sel])return;const[h,w]=E.dim(S.p[sel].s);tryTap(sel,Number(el.dataset.r)-Math.floor(h/2),Number(el.dataset.c)-Math.floor(w/2));});

window.addEventListener('keydown',e=>{
 if(!S||$('bbApp').hidden||!$('bbMenuOv').hidden||!$('bbSetOv').hidden||!$('bbThemeOv').hidden||!$('bbStatsOv').hidden||!$('bbOverOv').hidden||!$('bbLvlOv').hidden)return;
 if(e.key==='p'||e.key==='P'||e.key==='Escape'){S.paused?$('bbResume').click():$('bbPause').click();return;}
 if(S.paused||S.over||busy)return;
 if(['1','2','3'].includes(e.key)){const i=Number(e.key)-1;if(S.p[i]){sel=i;SND.pick();render();}return;}
 if(e.key==='h'||e.key==='H'){$('bbHold').click();return;}
 if(e.key==='z'||e.key==='Z'){$('bbUndo').click();return;}
 const active=document.activeElement;
 if(active&&active.classList.contains('bb-cell')){
  let r=Number(active.dataset.r),c=Number(active.dataset.c);
  if(e.key==='ArrowUp'){e.preventDefault();r=Math.max(0,r-1);cells[r][c].focus();}
  else if(e.key==='ArrowDown'){e.preventDefault();r=Math.min(N-1,r+1);cells[r][c].focus();}
  else if(e.key==='ArrowLeft'){e.preventDefault();c=Math.max(0,c-1);cells[r][c].focus();}
  else if(e.key==='ArrowRight'){e.preventDefault();c=Math.min(N-1,c+1);cells[r][c].focus();}
  else if((e.key==='Enter'||e.key===' ')&&sel!=null&&S.p[sel]){e.preventDefault();const[h,w]=E.dim(S.p[sel].s);tryTap(sel,r-Math.floor(h/2),c-Math.floor(w/2));}
 }
});

/* ---------- save block / skip / undo / pause / settings / themes ---------- */
function store(i){if(S.hold){toast('Save slot is full. Tap it to retrieve.');SND.bad();return;}snap();S.hold=S.p[i];S.p[i]=null;sel=null;SND.save();if(S.p.every(x=>!x)){E.newSet(S);}render();if(!canKeepPlaying()){S.over=true;after();}}
$('bbHold').onclick=()=>{if(busy||S.over||S.paused)return;if(sel!=null&&S.p[sel]){store(sel);return;}if(S.hold){const k=S.p.findIndex(x=>!x);if(k<0){toast('Place a block first to free a slot');return;}snap();S.p[k]=S.hold;S.hold=null;SND.save();render();}else toast('Drag a block here, or select one and tap SAVE');};
$('bbSkip').onclick=()=>{if(busy||S.over||S.paused)return;busy=true;snap();E.newSet(S);sel=null;SND.click();render();setTimeout(()=>{busy=false;if(!canKeepPlaying()){S.over=true;after();}},250);};
$('bbUndo').onclick=()=>{if(busy||S.over||S.paused||!undo.length||S.undos<1)return;const left=S.undos-1;E.restore(S,undo.pop());S.undos=left;sel=null;SND.click();render();};
$('bbPause').onclick=()=>{if(S.over||busy)return;S.paused=true;pauseAt=Date.now();$('bbPauseOv').hidden=false;SND.click();};
$('bbResume').onclick=()=>{S.paused=false;pausedTotal+=Date.now()-pauseAt;$('bbPauseOv').hidden=true;SND.click();};
$('bbRestart').onclick=()=>{if(confirm('Start a new run? Your current score for this run will be lost.'))begin(mode,lvl);};
$('bbMenuBtn').onclick=()=>{if(S&&!S.over&&!S.rec&&S.moves&&!confirm('Go to the menu? This run will end.'))return;showMenu();};

/* Dedicated Theme Modal */
$('bbThemeBtn').onclick=()=>{$('bbThemeOv').hidden=false;SND.click();};
$('bbThemeClose').onclick=()=>{$('bbThemeOv').hidden=true;SND.click();};
$('bbThemeX').onclick=()=>{$('bbThemeOv').hidden=true;SND.click();};

/* Dedicated Settings Modal */
$('bbSettings').onclick=()=>{$('bbSetOv').hidden=false;SND.click();};
$('bbSetClose').onclick=()=>{$('bbSetOv').hidden=true;SND.click();};
$('bbSetX').onclick=()=>{$('bbSetOv').hidden=true;SND.click();};
$('bbSetReload').onclick=()=>{if(confirm('Reload run? Your current score for this run will reset.')){$('bbSetOv').hidden=true;begin(mode,lvl);}};
$('bbSetMenu').onclick=()=>{if(S&&!S.over&&!S.rec&&S.moves&&!confirm('Go to the mode menu? This run will end.'))return;$('bbSetOv').hidden=true;showMenu();};

$('bbMute').onclick=()=>{const on=cfg.sfx||cfg.mus;cfg.sfx=cfg.mus=!on;saveCfg();syncUi();music();if(!on)SND.click();};
$('bbSfx').onchange=e=>{cfg.sfx=e.target.checked;saveCfg();syncUi();SND.click();};
$('bbMus').onchange=e=>{cfg.mus=e.target.checked;saveCfg();syncUi();music();};
$('bbVol').oninput=e=>{cfg.vol=Number(e.target.value);saveCfg();};
$('bbRm').onchange=e=>{cfg.rm=e.target.checked;saveCfg();};

/* Poki-inspired Radio Color Theme Rows */
$('bbThemes').innerHTML=Object.entries(THEMES).map(([k,v])=>`<button type="button" data-t="${k}"><span class="bb-theme-left"><span class="bb-radio-dot"></span><span>${v[0]}</span></span><span class="bb-swatches">${v[1].slice(0,4).map(c=>`<i style="background:${c}"></i>`).join('')}</span></button>`).join('');
$('bbThemes').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;cfg.theme=b.dataset.t;saveCfg();syncUi();SND.click();if(S)render();};

/* ---------- results, achievements, history ---------- */
function secs(){return Math.round((Date.now()-startT-pausedTotal)/1000);}
function record(kind){if(S.rec)return;S.rec=true;const s=stats(),t=secs();s.total+=S.score;s.destroyed+=S.destroyed;s.lines+=lines();s.games++;s.best=Math.max(s.best,S.score);s.combo=Math.max(s.combo,S.maxCombo);if(kind==='level'){const u=J('nv-bb-unl',1);if(S.level+1>=u)W('nv-bb-unl',Math.min(S.level+2,E.LEVELS.length));s.adv=Math.max(s.adv,S.level+1);}W('nv-bb-stats',s);
 const h=J('nv-bb-history',[]);h.unshift({name:student.name,grade:student.classLevel,mode:S.mode==='adv'?'Adventure '+(S.level+1):'Classic',score:S.score,lines:lines(),destroyed:S.destroyed,combo:S.maxCombo,secs:t,result:kind,at:new Date().toISOString()});W('nv-bb-history',h.slice(0,60));checkAch();
 const g=parseInt(student.classLevel,10);if(g>=1&&g<=6)fetch('/api/game-result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student_name:student.name.slice(0,40),grade:g,game:'Blocky Blast Puzzle',score:S.score,completed:kind==='level',items_count:S.destroyed})}).then(r=>{if(r.ok){const n=$('bbSaveNote');if(n)n.textContent='Saved on this device and on the NovaPlay server.';}}).catch(()=>{});}
function gameOver(){record('over');SND.over();const t=secs(),b=best(),rows=[['Student',student.name],['Grade',NovaWelcome.label(student)],['Final score',S.score],['Best score',b],['Lines cleared',lines()+' ('+S.rows+' rows, '+S.cols+' cols)'],['Blocks destroyed',S.destroyed],['Highest combo',S.maxCombo],['Time',Math.floor(t/60)+'m '+t%60+'s']];
 const box=$('bbResults');box.textContent='';rows.forEach(([k,v])=>{const d=document.createElement('div'),s=document.createElement('small');s.textContent=k;d.append(s,document.createTextNode(String(v)));box.appendChild(d);});$('bbSaveNote').textContent='Saved on this device.';$('bbRevive').hidden=S.revived;setTimeout(()=>{$('bbOverOv').hidden=false;},cfg.rm?50:500);}
$('bbRevive').onclick=()=>{if(!confirm('Revive? We clear your 4 fullest rows so you can keep playing. Your score stays. You can do this once per run.'))return;S.rec=false;if(E.revive(S)){$('bbOverOv').hidden=true;undo=[];SND.win();render();toast('Revived! Keep going!');}else{S.over=true;S.rec=true;toast('Could not revive');}};
function levelDone(){record('level');SND.win();const last=S.level>=E.LEVELS.length-1;$('bbLvlTxt').textContent=`Score ${S.score}. `+(last?'You finished every Adventure level!':'Level '+(S.level+2)+' is unlocked.');$('bbNext').hidden=last;setTimeout(()=>{$('bbLvlOv').hidden=false;},cfg.rm?50:500);}
$('bbNext').onclick=()=>{$('bbLvlOv').hidden=true;begin('adv',S.level+1);};$('bbLvlMenu').onclick=()=>{$('bbLvlOv').hidden=true;showMenu();};
$('bbAgain').onclick=()=>{$('bbOverOv').hidden=true;begin(mode,lvl);};$('bbOverMenu').onclick=()=>{$('bbOverOv').hidden=true;showMenu();};
$('bbStats').onclick=()=>{const s=stats(),got=J('nv-bb-ach',{}),box=$('bbAch');box.textContent='';
 ACH.forEach(([n,k,t])=>{const tier=got[k]||0,next=t[Math.min(tier,2)],d=document.createElement('div');d.className='bb-ach';const a=document.createElement('span'),b=document.createElement('b'),bar=document.createElement('div');a.textContent=n+(tier?' • '+TIER[tier-1]:'');b.textContent=Math.min(s[k],next)+' / '+next;bar.className='bar';const i=document.createElement('i');i.style.width=Math.min(100,s[k]/next*100)+'%';bar.appendChild(i);d.append(a,b,bar);box.appendChild(d);});
 const hb=$('bbHist');hb.textContent='';const mine=J('nv-bb-history',[]).filter(h=>h.name===student.name&&h.grade===student.classLevel).slice(0,10);if(!mine.length)hb.textContent='No games yet.';mine.forEach(h=>{const d=document.createElement('div');d.textContent=`${new Date(h.at).toLocaleDateString()} • ${h.mode} • score ${h.score} • ${h.lines} lines • combo ${h.combo}`;hb.className='bb-hist';hb.appendChild(d);});$('bbStatsOv').hidden=false;SND.click();};
$('bbStatsClose').onclick=()=>{$('bbStatsOv').hidden=true;};

/* ---------- start / menu ---------- */
function begin(m,l){mode=m;lvl=l||0;S=E.create(m,lvl);S.paused=false;S.rec=false;undo=[];sel=null;busy=false;pausedTotal=0;startT=Date.now();$('bbMenuOv').hidden=true;$('bbGain').textContent='';render();}
function showMenu(){const u=J('nv-bb-unl',1);$('bbLvls').innerHTML=E.LEVELS.map((L,i)=>`<button type="button" data-l="${i}" ${i<u?'':'disabled'}>${i<u?'Level '+(i+1):'🔒 '+(i+1)}</button>`).join('');$('bbLvls').hidden=true;$('bbMenuOv').hidden=false;}
$('bbClassic').onclick=()=>{SND.click();begin('classic');};$('bbAdv').onclick=()=>{SND.click();$('bbLvls').hidden=!$('bbLvls').hidden;};$('bbLvls').onclick=e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled){SND.click();begin('adv',Number(b.dataset.l));}};
function build(){const b=$('bbBoard');for(let r=0;r<N;r++){cells[r]=[];for(let c=0;c<N;c++){const e=document.createElement('div');e.className='bb-cell';e.dataset.r=r;e.dataset.c=c;e.tabIndex=0;e.setAttribute('role','gridcell');b.appendChild(e);cells[r][c]=e;}}}

/* Pure 56x56 Blocky Blast icon (no outer picture box) */
function previewSVG(){
 const K=THEMES.classic[1];
 const B=[[0,0,4],[1,0,4],[2,0,4],[0,1,0],[0,2,0],[1,2,2],[2,2,2],[1,1,5],[2,1,3]];
 const rects=B.map(([r,c,k])=>`<rect x="${4+c*17}" y="${4+r*17}" width="14" height="14" rx="3.5" fill="${K[k]}"/><rect x="${5.5+c*17}" y="${5.5+r*17}" width="11" height="4" rx="2" fill="#fff" opacity=".45"/>`).join('');
 return `<svg width="56" height="56" style="width:56px;height:56px;display:block;margin:0 auto;" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Blocky Blast icon">${rects}</svg>`;
}

build();syncUi();document.addEventListener('pointerdown',()=>{if(cfg.mus&&!mt)music();},{once:true});
NovaWelcome.open({title:'Blocky Blast Puzzle',kind:'block puzzle',preview:previewSVG(),onStart:s=>{student=s;$('bbWho').textContent=s.name+' • '+NovaWelcome.label(s);$('bbApp').hidden=false;SND.click();S=E.create('classic');S.rec=true;render();showMenu();}});
if(/[?&]debug/.test(location.search))window.NovaBB={S:()=>S,doPlace,cells:()=>cells,begin,store,gameOver:()=>{S.over=true;after();},revive:()=>$('bbRevive').click()};
})();