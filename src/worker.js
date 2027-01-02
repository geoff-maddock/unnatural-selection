import {assemble} from './assemble.js';import {buildMesh} from './mesh.js';import {bake} from './paint.js';
const cd={},cf={},got=new Map(),want=new Map();let up=null;
const bufs=o=>{const t=new Set();for(const k in o)if(o[k]&&o[k].buffer)t.add(o[k].buffer);return[...t]};
// the first worker collects what the others measured
const hear=e=>{const{id,P,error}=e.data;let l=got.get(id);if(!l)got.set(id,l=[]);l.push(error?{error}:P);const w=want.get(id);w&&w()};
const gather=(id,n)=>new Promise((ok,no)=>{const see=()=>{const l=got.get(id)||[],bad=l.find(p=>p.error);if(!bad&&l.length<n)return;want.delete(id);got.delete(id);bad?no(new Error(bad.error)):ok(l)};want.set(id,see);see()});
self.onmessage=async e=>{if(e.data.ports){for(const p of e.data.ports)p.onmessage=hear;return}if(e.data.up){up=e.data.up;return}
 const{id,G,h,draft,keep,i=0,n=1}=e.data;try{const A=assemble(G),o={draft,cache:keep===false?undefined:draft?cd:cf,share:{i,n}};if(i){const P=buildMesh(A,h,o);P.i=i;up.postMessage({id,P},bufs(P));return}
  if(n>1)o.gather=()=>gather(id,n-1);const B=await buildMesh(A,h,o);bake(A,B,draft);const tr=[...bufs(B.skin),...bufs(B.fit),B.fur.buffer];if(B.paint){tr.push(...bufs(B.paint));for(const r of B.paint.regs)tr.push(r.near.buffer)}for(const k in B.cover)tr.push(...bufs(B.cover[k]));self.postMessage({id,B},tr)}
 catch(x){const error=String(x&&x.stack||x);i?up.postMessage({id,error}):self.postMessage({id,error})}};
