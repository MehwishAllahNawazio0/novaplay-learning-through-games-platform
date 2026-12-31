const E=require('./blocky-engine.js');let pass=0,fail=0;const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const S0=()=>{const S=E.create('classic');S.b=E.create('classic').b.map(r=>r.map(()=>0));S.g=S.b.map(r=>r.slice());return S;};
let S=S0();S.p=[{s:[[0,0]],c:1},{s:[[0,0],[0,1]],c:2},{s:[[0,0]],c:3}];
t('valid placement',E.place(S,0,0,0).ok&&S.b[0][0]===2);
t('occupied rejected',!E.place(S,0,0,0).ok);S.p[0]={s:[[0,0]],c:1};
t('out of bounds rejected',!E.place(S,0,0,10).ok&&!E.place(S,0,10,0).ok&&!E.place(S,1,0,9).ok);
/* row clear + score 10 */
S=S0();for(let c=0;c<9;c++)S.b[3][c]=1;S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];let r=E.place(S,0,3,9);
t('row cleared',r.rows.length===1&&S.b[3].every(v=>v===0));t('row score 10 at combo1',r.points===10&&S.score===10&&S.combo===1);
/* column clear */
S=S0();for(let y=0;y<9;y++)S.b[y][5]=1;S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];r=E.place(S,0,9,5);t('col cleared',r.cols.length===1&&S.b.every(row=>row[5]===0));
/* intersection not double counted: row 2 + col 2 share cell (2,2) */
S=S0();for(let c=0;c<10;c++)if(c!==2)S.b[2][c]=1;for(let y=0;y<10;y++)if(y!==2)S.b[y][2]=1;S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];r=E.place(S,0,2,2);
t('multi-line clear',r.rows.length===1&&r.cols.length===1);t('intersection counted once (19 cells)',r.cleared.length===19&&S.destroyed===19);t('2 lines = 20 points',r.points===20);
/* combo multiplier: 5th combo, one row = 50 */
S=S0();S.combo=4;for(let c=0;c<9;c++)S.b[0][c]=1;S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];r=E.place(S,0,0,9);t('combo 5 x 10 = 50',r.points===50&&S.combo===5);
/* combo resets after 3 moves without a clear */
S=S0();S.combo=3;S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];E.place(S,0,0,0);t('combo kept after 1 miss',S.combo===3);E.place(S,1,5,5);t('combo kept after 2 misses',S.combo===3);S.p[2]={s:[[0,0]],c:0};E.place(S,2,7,7);t('combo reset after 3 misses',S.combo===0);
/* new set only after all 3 used */
S=S0();S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];E.place(S,0,0,0);t('no new set early',S.p[0]===null&&S.p[1]&&S.p[2]);E.place(S,1,1,1);E.place(S,2,2,2);t('new set after 3',S.p.every(Boolean));
/* gems only on clear */
S=S0();for(let c=0;c<9;c++)S.b[4][c]=1;S.g[4][3]=1;S.g[8][8]=2;S.b[8][8]=1;S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];E.place(S,0,0,0);t('gem not collected without clear',S.got.red===0);E.place(S,1,4,9);t('red gem collected on clear',S.got.red===1&&S.got.blue===0&&S.g[4][3]===0&&S.g[8][8]===2);
/* game over only when nothing fits */
S=S0();for(let y=0;y<10;y++)for(let x=0;x<10;x++)S.b[y][x]=((x+y)%2)?1:0;S.p=[{s:[[0,0],[0,1]],c:0},{s:[[0,0],[1,0]],c:0},{s:[[0,0],[0,1],[1,0]],c:0}];t('anyFit false -> over detectable',!S.p.some(p=>E.anyFit(S.b,p.s)));
S=S0();S.p=[{s:[[0,0]],c:0},null,null];t('empty board anyFit true',E.anyFit(S.b,S.p[0].s));
/* undo restores everything */
S=S0();S.p=[{s:[[0,0]],c:0},{s:[[0,0]],c:0},{s:[[0,0]],c:0}];const snap=E.snapshot(S);E.place(S,0,5,5);E.restore(S,snap);t('undo restores board/pieces/score',S.b[5][5]===0&&S.p[0]&&S.score===0&&S.placed===0);
/* revive once */
S=S0();S.over=true;for(let y=0;y<10;y++)for(let x=0;x<10;x++)S.b[y][x]=1;S.b[0][0]=0;const sc=S.score=77;t('revive works',E.revive(S)&&S.score===77&&S.revived);S.over=true;t('second revive refused',!E.revive(S));
/* adventure setup + objective */
const A=E.create('adv',0);const gems=A.g.flat().filter(Boolean).length;t('adventure has gems on filled cells',gems>=4&&A.g.every((row,y)=>row.every((v,x)=>!v||A.b[y][x])));t('objective starts incomplete',!E.objective(A).done);A.got.red=3;t('objective completes',E.objective(A).done);
t('all shapes valid',E.SHAPES.every(s=>s.length>0&&new Set(s.map(x=>x+'')).size===s.length));
console.log(`engine tests: ${pass} passed, ${fail} failed`);process.exit(fail?1:0);