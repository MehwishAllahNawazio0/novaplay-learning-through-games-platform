/* Bubble Buster engine: pure logic (no DOM). Positions: y is a fraction of field height, 0=top, DANGER=overflow line. */
(function(root){
'use strict';
const LANES=6,DANGER=0.88,MAXB=10;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const targetFor=(round,prev)=>{const lo=Math.min(5+round-1,13),hi=Math.max(lo,Math.min(8+Math.ceil(round*1.5),20));let t,n=0;do{t=rnd(lo,hi);}while(t===prev&&n++<10);return t;};
const speedFor=r=>Math.min(0.045+0.006*(r-1),0.11);
const needFor=r=>Math.min(3+Math.floor((r-1)/2),6);
const spawnEvery=r=>Math.max(1.1,1.7-0.07*(r-1));
function pairExists(S){const b=S.bubbles;for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)if(b[i].v+b[j].v===S.target)return true;return false;}
function spawn(S,y){
 const free=[];for(let l=0;l<LANES;l++)if(!S.bubbles.some(b=>b.lane===l&&Math.abs(b.y-y)<0.16))free.push(l);
 if(!free.length||S.bubbles.length>=MAXB)return null;
 const T=S.target,needPair=!pairExists(S);let v;
 const comps=S.bubbles.map(b=>T-b.v).filter(c=>c>=1&&c<=19);
 if(comps.length&&(needPair||Math.random()<0.45))v=comps[rnd(0,comps.length-1)];
 else if(needPair)v=rnd(1,Math.min(19,T-1));
 else v=rnd(1,19);
 const b={id:S.nid++,v,lane:free[rnd(0,free.length-1)],y,jx:(Math.random()-.5)*.3};S.bubbles.push(b);return b;}
function create(){const S={round:1,target:0,need:0,speed:0,score:0,pairs:0,wrong:0,cleared:0,streak:0,maxStreak:0,rounds:0,over:false,paused:false,sel:null,bubbles:[],nid:1,timer:0,time:0};
 S.target=targetFor(1,0);S.need=needFor(1);S.speed=speedFor(1);for(let i=0;i<4;i++)spawn(S,0.06+i*0.17);return S;}
const maxY=S=>S.bubbles.reduce((m,b)=>Math.max(m,b.y),0);
function tick(S,dt){const ev=[];if(S.over||S.paused)return ev;dt=Math.min(Math.max(dt,0),0.1);S.time+=dt;
 S.bubbles.forEach(b=>b.y+=S.speed*dt);S.timer+=dt;
 if(S.bubbles.length<2||S.timer>=spawnEvery(S.round)){if(spawn(S,-0.06))ev.push({t:'spawn'});S.timer=0;}
 if(maxY(S)>=DANGER){S.over=true;S.sel=null;ev.push({t:'over'});}
 return ev;}
function select(S,id){const ev=[];if(S.over||S.paused)return ev;const b=S.bubbles.find(x=>x.id===id);if(!b)return ev;
 if(S.sel==null){S.sel=id;ev.push({t:'select',id});return ev;}
 if(S.sel===id){S.sel=null;ev.push({t:'deselect',id});return ev;}
 const a=S.bubbles.find(x=>x.id===S.sel);S.sel=null;if(!a){S.sel=id;ev.push({t:'select',id});return ev;}
 if(a.v+b.v===S.target){
  S.bubbles=S.bubbles.filter(x=>x!==a&&x!==b);S.pairs++;S.cleared+=2;S.streak++;S.maxStreak=Math.max(S.maxStreak,S.streak);
  const pts=10+Math.min(S.streak-1,5)*2;S.score+=pts;S.need--;ev.push({t:'pair',a:a.id,b:b.id,av:a.v,bv:b.v,pts,streak:S.streak,ay:a.y,by:b.y,al:a.lane,bl:b.lane});
  if(S.need<=0){S.score+=25;S.rounds++;S.round++;S.target=targetFor(S.round,S.target);S.need=needFor(S.round);S.speed=speedFor(S.round);ev.push({t:'round',round:S.round,bonus:25,target:S.target,speed:S.speed});}
 }else{S.wrong++;S.streak=0;ev.push({t:'wrong',a:a.id,b:b.id,sum:a.v+b.v});}
 return ev;}
const api={LANES,DANGER,MAXB,targetFor,speedFor,needFor,spawnEvery,pairExists,spawn,create,tick,select,maxY};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BubbleEngine=api;
})(typeof window!=='undefined'?window:globalThis);