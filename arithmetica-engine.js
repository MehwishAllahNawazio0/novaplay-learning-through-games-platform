/* ArithmeticA engine: pure logic. Time is advanced only by tick(dt) so pause/resume is exact. */
(function(root){
'use strict';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
/* per grade: allowed operations, add/sub max (start,end), multiply/divide table max (start,end) */
const BANDS={PreK:{ops:['+'],as:[3,5],md:[0,0]},K:{ops:['+','-'],as:[5,10],md:[0,0]},'1':{ops:['+','-'],as:[10,20],md:[0,0]},'2':{ops:['+','-'],as:[20,100],md:[0,0]},'3':{ops:['+','-','×'],as:[100,1000],md:[5,10]},'4':{ops:['+','-','×','÷'],as:[100,1000],md:[8,12]},'5':{ops:['+','-','×','÷'],as:[1000,10000],md:[10,12]},'6':{ops:['+','-','×','÷'],as:[1000,10000],md:[12,15]},'7':{ops:['+','-','×','÷'],as:[1000,10000],md:[12,20]}};
const MODES={practice:{time:0},challenge:{time:20,max:30},timed:{time:60}};
const LEVEL_SIZE=10;
const band=g=>BANDS[String(g)]||BANDS['2'];
const scale=(r,level)=>Math.round(r[0]+(r[1]-r[0])*Math.min(1,(level-1)/9));
const optCount=level=>level<2?2:level<4?3:4;
function question(grade,level){
 const B=band(grade),op=B.ops[rnd(0,B.ops.length-1)],am=Math.max(2,scale(B.as,level)),mm=Math.max(2,scale(B.md,level));let a,b,ans;
 if(op==='+'){a=rnd(0,am);b=rnd(0,am);ans=a+b;}
 else if(op==='-'){a=rnd(0,am);b=rnd(0,a);ans=a-b;}
 else if(op==='×'){a=rnd(1,mm);b=rnd(1,mm);ans=a*b;}
 else{b=rnd(1,mm);ans=rnd(1,mm);a=b*ans;}
 const n=optCount(level)-1,cand=shuf([ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,op==='×'?ans+a:ans+3,op==='×'?ans-b:ans-3]).filter(v=>v>=0&&v!==ans);
 const set=new Set();cand.forEach(v=>{if(set.size<n)set.add(v);});
 let guard=0;while(set.size<n&&guard++<200){const v=ans+rnd(-Math.max(5,Math.ceil(ans*.25)),Math.max(5,Math.ceil(ans*.25)));if(v>=0&&v!==ans)set.add(v);}
 return{a,b,op,answer:ans,text:`${a} ${op} ${b} = ?`,options:shuf([ans,...set])};}
function create(mode,grade){mode=MODES[mode]?mode:'practice';const S={mode,grade:String(grade),level:1,progress:0,score:0,correct:0,wrong:0,streak:0,maxStreak:0,levelsDone:0,time:MODES[mode].time,qElapsed:0,totalTime:0,sumTime:0,over:false,paused:false,q:null,wrongIdx:[]};S.q=question(S.grade,1);return S;}
const stars=S=>Math.floor(S.progress/2);
function tick(S,dt){const ev=[];if(S.over||S.paused)return ev;dt=Math.min(Math.max(dt,0),0.1);S.totalTime+=dt;S.qElapsed+=dt;
 if(S.mode!=='practice'){S.time-=dt;if(S.time<=0){S.time=0;S.over=true;ev.push({t:'over'});}}return ev;}
function answer(S,idx){const ev=[];if(S.over||S.paused||!S.q||S.wrongIdx.includes(idx)||idx<0||idx>=S.q.options.length)return ev;
 if(S.q.options[idx]===S.q.answer){
  S.correct++;S.streak++;S.maxStreak=Math.max(S.maxStreak,S.streak);S.sumTime+=S.qElapsed;
  const pts=10+(S.qElapsed<2?10:S.qElapsed<4?5:0)+Math.min(S.streak-1,4)*2;S.score+=pts;S.progress++;
  let add=0;if(S.mode==='challenge'){add=S.qElapsed<2.5?3:S.qElapsed<5?2:1;S.time=Math.min(S.time+add,MODES.challenge.max);}
  ev.push({t:'right',idx,pts,add,streak:S.streak,stars:stars(S)});
  if(S.progress>=LEVEL_SIZE){S.level++;S.progress=0;S.levelsDone++;if(S.mode==='challenge')S.time=Math.min(S.time+5,MODES.challenge.max);ev.push({t:'level',level:S.level});}
  S.q=question(S.grade,S.level);S.qElapsed=0;S.wrongIdx=[];
 }else{S.wrong++;S.streak=0;S.wrongIdx.push(idx);ev.push({t:'wrong',idx});
  if(S.mode==='challenge'){S.time-=3;if(S.time<=0){S.time=0;S.over=true;ev.push({t:'over'});}}}
 return ev;}
const acc=S=>S.correct+S.wrong?Math.round(S.correct/(S.correct+S.wrong)*100):0;
const api={BANDS,MODES,LEVEL_SIZE,band,question,create,tick,answer,stars,acc,optCount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AriEngine=api;
})(typeof window!=='undefined'?window:globalThis);
