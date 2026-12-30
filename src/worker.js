import {assemble} from './assemble.js';import {buildMesh} from './mesh.js';
const cd={},cf={};
self.onmessage=e=>{const{id,G,h,draft,keep}=e.data;try{const A=assemble(G);const B=buildMesh(A,h,{draft,cache:keep===false?undefined:draft?cd:cf});const tr=[];const grab=o=>{for(const k in o)if(o[k]&&o[k].buffer)tr.push(o[k].buffer)};grab(B.skin);grab(B.fit);tr.push(B.fur.buffer);for(const k in B.cover)grab(B.cover[k]);self.postMessage({id,B},tr)}catch(x){self.postMessage({id,error:String(x&&x.stack||x)})}};
