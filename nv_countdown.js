/* Optional polish for Blocky Blast: 3-2-1-GO countdown whenever a mode is started from the menu. */
(function(){
'use strict';const menu=document.getElementById('bbMenuOv'),app=document.getElementById('bbApp');
if(!menu||!app||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const st=document.createElement('style');st.textContent='.nvcd{position:fixed;inset:0;z-index:2500;display:grid;place-items:center;background:rgba(3,8,24,.55);backdrop-filter:blur(3px)}.nvcd b{font:400 clamp(4rem,18vw,8rem) "Titan One",sans-serif;color:#ffd23f;text-shadow:0 6px 0 #c97400,0 0 30px #ffd23f88;animation:nvcdpop .65s ease-out}@keyframes nvcdpop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}';document.head.appendChild(st);
let armed=false;
new MutationObserver(()=>{if(!menu.hidden){armed=true;return;}if(armed&&!app.hidden){armed=false;run();}}).observe(menu,{attributes:true,attributeFilter:['hidden']});
function run(){const o=document.createElement('div');o.className='nvcd';document.body.appendChild(o);const s=['3','2','1','GO!'];let i=0;(function step(){if(i>=s.length){o.remove();return;}o.innerHTML='<b>'+s[i++]+'</b>';setTimeout(step,i===4?500:650);})();}
})();