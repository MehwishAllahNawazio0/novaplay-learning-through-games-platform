/* Blocky Blast engine: pure game logic, no DOM. Rules follow the Poki description + NovaPlay spec. */
(function(root){
'use strict';
const N=10;
const SHAPES=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3],[0,4]],[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],[[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,0]],[[0,0],[0,1],[1,1]],[[0,1],[1,0],[1,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,1],[1,1],[2,1],[2,0]],[[0,0],[0,1],[0,2],[1,0],[2,0]],[[0,0],[0,1],[0,2],[1,1]],[[1,0],[1,1],[1,2],[0,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,1],[0,2],[1,0],[1,1]]];
const LEVELS=[{goal:{red:3},pre:14},{goal:{blue:3},pre:16},{goal:{any:6},pre:18},{goal:{lines:8},pre:18},{goal:{red:4,blue:4},pre:22},{goal:{any:10},pre:24}];
const dim=s=>[Math.max(...s.map(x=>x[0]))+1,Math.max(...s.map(x=>x[1]))+1];
const grid=()=>Array.from({length:N},()=>Array(N).fill(0));
const rnd=n=>Math.floor(Math.random()*n);
const mkPiece=()=>({s:SHAPES[rnd(SHAPES.length)],c:rnd(7)});
function fits(b,s,r,c){return s.every(([a,d])=>{const y=r+a,x=c+d;return y>=0&&y<N&&x>=0&&x<N&&!b[y][x];});}
function anyFit(b,s){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(fits(b,s,r,c))return true;return false;}
function newSet(S){for(let t=0;t<60;t++){S.p=[mkPiece(),mkPiece(),mkPiece()];if(S.p.some(p=>anyFit(S.b,p.s)))return;}}
function fullLines(b){const rows=[],cols=[];for(let k=0;k<N;k++){if(b[k].every(Boolean))rows.push(k);if(b.every(row=>row[k]))cols.push(k);}return{rows,cols};}
function wouldClear(S,s,r,c){const b=S.b.map(x=>x.slice());s.forEach(([a,d])=>b[r+a][c+d]=1);return fullLines(b);}
function create(mode,level){const S={mode:mode||'classic',level:level||0,b:grid(),g:grid(),p:[null,null,null],hold:null,score:0,combo:0,since:0,maxCombo:0,rows:0,cols:0,destroyed:0,placed:0,moves:0,got:{red:0,blue:0},undos:3,revived:false,last:0,over:false,done:false,goal:null};
 if(S.mode==='adv'){const L=LEVELS[S.level];S.goal=L.goal;let k=0;const cells=[];while(k<L.pre){const r=rnd(N),c=rnd(N);if(!S.b[r][c]){S.b[r][c]=1+rnd(7);cells.push([r,c]);k++;}}
  const fl=fullLines(S.b);if(fl.rows.length||fl.cols.length)return create(mode,level);
  const need=t=>(L.goal[t]||0)+(L.goal.any?Math.ceil(L.goal.any/2):0)+(L.goal.lines?2:0)+1;
  const put=(v,n)=>{for(let i=0;i<n&&cells.length;i++){const [r,c]=cells.splice(rnd(cells.length),1)[0];S.g[r][c]=v;}};put(1,need('red'));put(2,need('blue'));}
 newSet(S);return S;}
/* place piece i at (r,c); returns {ok,points,rows,cols,cleared:[{r,c,col,gem}]} */
function place(S,i,r,c){const p=S.p[i];if(!p||S.over||!fits(S.b,p.s,r,c))return{ok:false};
 p.s.forEach(([a,d])=>S.b[r+a][c+d]=p.c+1);S.placed++;S.moves++;S.p[i]=null;
 const fl=fullLines(S.b),lines=fl.rows.length+fl.cols.length,seen=new Set(),cleared=[];
 fl.rows.forEach(y=>{for(let x=0;x<N;x++)seen.add(y*N+x);});fl.cols.forEach(x=>{for(let y=0;y<N;y++)seen.add(y*N+x);});
 let points=0;
 if(lines){S.combo++;S.since=0;S.maxCombo=Math.max(S.maxCombo,S.combo);points=10*lines*S.combo;S.score+=points;S.rows+=fl.rows.length;S.cols+=fl.cols.length;
  seen.forEach(k=>{const y=Math.floor(k/N),x=k%N,gem=S.g[y][x];cleared.push({r:y,c:x,col:S.b[y][x]-1,gem});if(gem===1)S.got.red++;if(gem===2)S.got.blue++;S.b[y][x]=0;S.g[y][x]=0;});S.destroyed+=cleared.length;}
 else{S.since++;if(S.since>=3)S.combo=0;}
 S.last=points;
 if(S.p.every(x=>!x))newSet(S);
 if(S.mode==='adv'&&!S.done&&objective(S).done)S.done=true;
 if(!S.done&&!S.p.some(q=>q&&anyFit(S.b,q.s)))S.over=true;
 return{ok:true,points,rows:fl.rows,cols:fl.cols,lines,cleared};}
function objective(S){const g=S.goal||{},t=[];let done=true;
 if(g.red){t.push(`Red gems ${Math.min(S.got.red,g.red)}/${g.red}`);done=done&&S.got.red>=g.red;}
 if(g.blue){t.push(`Blue gems ${Math.min(S.got.blue,g.blue)}/${g.blue}`);done=done&&S.got.blue>=g.blue;}
 if(g.any){const n=S.got.red+S.got.blue;t.push(`Gems ${Math.min(n,g.any)}/${g.any}`);done=done&&n>=g.any;}
 if(g.lines){const n=S.rows+S.cols;t.push(`Lines ${Math.min(n,g.lines)}/${g.lines}`);done=done&&n>=g.lines;}
 return{done,text:t.join('  •  ')};}
const copy=S=>JSON.parse(JSON.stringify(S));
function snapshot(S){return JSON.stringify(S);}
function restore(S,snap){const o=JSON.parse(snap);Object.keys(o).forEach(k=>S[k]=o[k]);}
/* revive: clears the 4 fullest rows (no score, no gems), then a fresh set. One per run. */
function revive(S){if(!S.over||S.revived)return false;const idx=S.b.map((row,i)=>[i,row.filter(Boolean).length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);idx.forEach(y=>{for(let x=0;x<N;x++){S.b[y][x]=0;S.g[y][x]=0;}});S.revived=true;S.over=false;newSet(S);if(!S.p.some(q=>anyFit(S.b,q.s)))S.over=true;return !S.over;}
const api={N,SHAPES,LEVELS,dim,fits,anyFit,newSet,fullLines,wouldClear,create,place,objective,snapshot,restore,revive,copy};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BBEngine=api;
})(typeof window!=='undefined'?window:globalThis);