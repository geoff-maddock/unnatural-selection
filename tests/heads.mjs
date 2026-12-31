// node tests/heads.mjs -> every starter builds, stands on the floor, and has its eyes on its heads, not in the air beside them
import {SPECIMENS,random} from '../src/genome.js';import {assemble} from '../src/assemble.js';import {sample} from '../src/field.js';import {buildMesh} from '../src/mesh.js';
let bad=0;const try1=(n,g)=>{const A=assemble(g),B=buildMesh(A,.06,{draft:true}),w=[];if(B.skin.pos.some(v=>!(Math.abs(v)<50)))w.push('broken skin');const lo=B.bounds.lo[1];if(lo<-.4)w.push('sunk '+lo.toFixed(2));
 for(const I of A.insts){if(I.def.cat!=='eye'||I.pi<0||I.p.v)continue;const P=A.insts[I.pi];if(P.def.cat!=='head')continue;const d=sample(P.F,...I.M.t)/P.M.s;if(d>.12)w.push(`${I.p.type} ${d.toFixed(2)} off its ${P.p.type}`)}
 if(w.length)bad++;return w};
for(const k in SPECIMENS){const w=try1(k,SPECIMENS[k][2]());console.log(w.length?'FAIL':'ok  ',SPECIMENS[k][0],w.join(', '))}
let n=0;for(let s=1400;s<1440;s++)if(try1(s,random(s)).length){n++;console.log('FAIL random',s)}console.log(n?'FAIL':'ok  ','forty random ones');process.exit(bad?1:0);
