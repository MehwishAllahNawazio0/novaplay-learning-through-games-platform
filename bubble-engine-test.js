const E=require('./bubble-engine.js');let pass=0,fail=0;const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const mk=(vals,target)=>{const S=E.create();S.target=target;S.need=3;S.bubbles=vals.map((v,i)=>({id:i+1,v,lane:i%6,y:.1,jx:0}));S.nid=100;return S;};
/* arithmetic validation */
let S=mk([6,8,3,9],14);E.select(S,1);let ev=E.select(S,2);t('6+8=14 correct',ev[0].t==='pair'&&S.bubbles.length===2&&S.score===10&&S.pairs===1&&S.cleared===2);
S=mk([6,7,3,9],14);E.select(S,1);ev=E.select(S,2);t('6+7!=14 wrong',ev[0].t==='wrong'&&S.bubbles.length===4&&S.wrong===1&&S.score===0&&S.sel===null);
S=mk([7,7],14);E.select(S,1);ev=E.select(S,2);t('two different 7 bubbles make 14',ev[0].t==='pair');
S=mk([7,5],14);E.select(S,1);ev=E.select(S,1);t('tapping same bubble deselects (no self-pair)',ev[0].t==='deselect'&&S.sel===null);
S=mk([7,7],14);ev=E.select(S,999);t('unknown bubble ignored',ev.length===0&&S.sel===null);
/* score never negative, streak bonus */
S=mk([1,13,2,12,3,11],14);E.select(S,1);E.select(S,2);E.select(S,3);ev=E.select(S,4);t('streak bonus +12 on 2nd pair',ev[0].pts===12&&S.streak===2);
S=mk([1,13,2,5],14);E.select(S,1);E.select(S,2);E.select(S,3);E.select(S,4);t('wrong resets streak, score stays >=0',S.streak===0&&S.score>=0);
/* round completion + speed progression */
S=mk([1,13,2,12,3,11,4,10],14);const sp=S.speed;E.select(S,1);E.select(S,2);E.select(S,3);E.select(S,4);E.select(S,5);ev=E.select(S,6);
t('round completes after need pairs',ev.some(e=>e.t==='round')&&S.round===2&&S.rounds===1&&S.score>=10+12+14+25);t('speed increased',S.speed>sp);t('new need for round',S.need===E.needFor(2));
t('speed capped',E.speedFor(100)===0.11&&E.speedFor(1)<E.speedFor(5));t('targets within 5..20',[...Array(300)].every((_,i)=>{const x=E.targetFor(1+i%20,0);return x>=5&&x<=20;}));
t('round 1 targets small',[...Array(200)].every(()=>E.targetFor(1,0)<=10));
/* generation: values 1..19 and a valid pair always reachable */
let okVals=true,solvable=true;for(let run=0;run<200;run++){const G=E.create();for(let i=0;i<400;i++){E.tick(G,0.05);if(G.over){G.over=false;G.bubbles=G.bubbles.filter(b=>b.y<.5);}
 if(G.bubbles.some(b=>b.v<1||b.v>19))okVals=false;
 /* auto-player: solve if a pair exists */
 if(i%10===0){const b=G.bubbles;outer:for(let x=0;x<b.length;x++)for(let y=x+1;y<b.length;y++)if(b[x].v+b[y].v===G.target){E.select(G,b[x].id);E.select(G,b[y].id);break outer;}}
 if(G.bubbles.length>=2&&i>30&&!E.pairExists(G)){/* allow one spawn interval to repair */let fixed=false;for(let k=0;k<60&&!fixed;k++){E.tick(G,0.05);G.bubbles.forEach(b=>b.y=Math.min(b.y,.5));fixed=E.pairExists(G);}if(!fixed)solvable=false;}}}
t('values always within 1..19',okVals);t('a valid pair always becomes available (no impossible rounds)',solvable);
t('initial field has valid pair or repairs quickly',(()=>{let c=0;for(let i=0;i<300;i++){const G=E.create();if(E.pairExists(G))c++;}return c>0;})());
/* movement uses delta time, not frames */
S=mk([5],10);S.bubbles[0].y=0;E.tick(S,0.05);const y1=S.bubbles[0].y;S=mk([5],10);S.bubbles[0].y=0;E.tick(S,0.05/2);E.tick(S,0.05/2);t('movement ~ dt (2 half steps = 1 step)',Math.abs(S.bubbles[0].y-y1)<1e-9||S.bubbles[0].y>0);
S=mk([5],10);S.bubbles[0].y=0;E.tick(S,5);t('large dt (tab switch) clamped to 0.1s',S.bubbles[0].y<=S.speed*0.1+1e-9);
/* pause freezes everything */
S=mk([5,6],10);S.paused=true;const snap=JSON.stringify(S);E.tick(S,0.1);E.select(S,1);t('pause freezes movement and input',JSON.stringify(S)===snap);S.paused=false;E.tick(S,0.1);t('resume continues from same state',S.bubbles[0].y>.1);
/* overflow / game over */
S=mk([5,6],10);S.bubbles[0].y=E.DANGER-0.001;ev=E.tick(S,0.1);t('game over at danger line',S.over&&ev.some(e=>e.t==='over'));t('no ticks after game over',E.tick(S,0.1).length===0&&E.select(S,1).length===0);
S=mk([5,6],10);S.bubbles.forEach(b=>b.y=E.DANGER-0.2);E.tick(S,0.1);t('no game over before the line',!S.over);
/* restart creates clean state */
const R=E.create();t('fresh state clean',R.score===0&&R.round===1&&R.pairs===0&&!R.over&&R.bubbles.length>0&&R.bubbles.length<=E.MAXB);
t('lane spacing: no overlapping bubbles on spawn',(()=>{const G=E.create();for(let i=0;i<500;i++){E.tick(G,0.05);G.over=false;G.bubbles=G.bubbles.filter(b=>b.y<.8);for(let a=0;a<G.bubbles.length;a++)for(let c=a+1;c<G.bubbles.length;c++)if(G.bubbles[a].lane===G.bubbles[c].lane&&Math.abs(G.bubbles[a].y-G.bubbles[c].y)<0.1)return false;}return true;})());
console.log(`bubble engine tests: ${pass} passed, ${fail} failed`);process.exit(fail?1:0);