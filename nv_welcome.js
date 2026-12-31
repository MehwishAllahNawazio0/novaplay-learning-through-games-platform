/* NovaPlay reusable game-entry screen: compact icon -> welcome -> name -> grade -> START GAME. Same for every game. */
(function(){
'use strict';const KEY='novaplay-student';
const GR=[['K','Kindergarten'],['1','Grade 1'],['2','Grade 2'],['3','Grade 3'],['4','Grade 4'],['5','Grade 5'],['6','Grade 6'],['7','Grade 7']];
const get=()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');return s&&typeof s.name==='string'&&s.name&&s.classLevel?s:null;}catch(e){return null;}};
const label=s=>s?(s.classLevel==='K'?'Kindergarten':s.classLevel==='PreK'?'Pre-K':'Grade '+s.classLevel):'';
const css=`.nvw{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:16px;overflow:auto;background:rgba(4,14,32,.56);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}.nvw[hidden]{display:none}.nvw-card{width:min(395px,100%);background:#f7f9fc;color:#1b2540;border-radius:24px;padding:22px 24px 22px;box-shadow:0 26px 70px #000a;font-family:'Fredoka','Nunito',sans-serif;text-align:center}.nvw-prev{width:54px;height:54px;margin:0 auto 10px;display:grid;place-items:center}.nvw-prev svg{width:100%;height:100%;display:block}.nvw-card h2{margin:0 0 6px;font-size:1.38rem;font-weight:800;color:#102247}.nvw-card p{margin:0 0 12px;color:#5b6786;font-size:.88rem;line-height:1.4}.nvw-card label{display:block;text-align:left;font-weight:700;font-size:.82rem;margin:8px 0 4px}.nvw-card input,.nvw-card select{width:100%;padding:10px 12px;border:2px solid #cfd8ea;border-radius:12px;font:600 .95rem inherit;background:#fff;color:#1b2540;box-sizing:border-box}.nvw-card input:focus,.nvw-card select:focus{outline:none;border-color:#06b6a4}.nvw-err{min-height:1.2em;color:#d62839;font-weight:700;font-size:.82rem;text-align:left;margin:6px 0 0}.nvw-go{width:100%;margin-top:12px;padding:12px;border:0;border-radius:50px;background:linear-gradient(180deg,#19e3cf,#06b6a4);color:#053b36;font:700 1rem inherit;letter-spacing:.8px;cursor:pointer;box-shadow:0 4px 0 #058a7c;transition:transform .15s}.nvw-go:hover{transform:translateY(-2px)}.nvw-go:active{transform:translateY(2px);box-shadow:0 2px 0 #058a7c}@media(max-width:420px){.nvw-card{padding:18px 16px}}`;
let ui=null;
function open(cfg){
 if(!document.getElementById('nvw-css')){const s=document.createElement('style');s.id='nvw-css';s.textContent=css;document.head.appendChild(s);}
 if(ui)ui.remove();const cur=get();
 ui=document.createElement('div');ui.className='nvw';ui.setAttribute('role','dialog');ui.setAttribute('aria-modal','true');ui.setAttribute('aria-label','Welcome to '+cfg.title);
 const card=document.createElement('form');card.className='nvw-card';card.noValidate=true;
 card.innerHTML=`<div class="nvw-prev">${cfg.icon||cfg.preview||''}</div><h2></h2><p>Enter your name and class to begin your exciting ${cfg.kind||'game'} challenge!</p><label for="nvwName">Student Name:</label><input id="nvwName" maxlength="35" autocomplete="name" placeholder="Enter your name"><label for="nvwGrade">Select Grade / Class:</label><select id="nvwGrade"><option value="">Choose your grade</option>${GR.map(g=>`<option value="${g[0]}">${g[1]}</option>`).join('')}</select><div class="nvw-err" role="alert"></div><button class="nvw-go" type="submit">START GAME</button>`;
 card.querySelector('h2').textContent='Welcome to '+cfg.title+'!';
 if(cur){card.querySelector('#nvwName').value=cur.name;card.querySelector('#nvwGrade').value=cur.classLevel;}
 card.onsubmit=e=>{e.preventDefault();const name=card.querySelector('#nvwName').value.replace(/\s+/g,' ').trim(),g=card.querySelector('#nvwGrade').value,err=card.querySelector('.nvw-err');
  if(!name){err.textContent='Please type your name to start.';return;}if(name.length<2){err.textContent='Your name looks too short. Please type your full name.';return;}if(!g){err.textContent='Please choose your grade.';return;}
  let old={};try{old=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(x){}
  const s=Object.assign(old,{name,classLevel:g});try{localStorage.setItem(KEY,JSON.stringify(s));}catch(x){}
  ui.hidden=true;cfg.onStart(s);};
 ui.appendChild(card);document.body.appendChild(ui);setTimeout(()=>card.querySelector('#nvwName').focus(),50);
}
window.NovaWelcome={open,get,label};
})();