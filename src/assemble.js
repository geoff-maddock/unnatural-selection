// genome -> bones, prims, hard pieces, all in creature space (floor at y=0, facing +z)
import {add,sub,mul,mad,dot,cross,len,norm,lerp,clamp,mm,mv,mtv,rotTo,euler,I3,T,tm,tp,td,tip,tid,cols,ry} from './vec.js';
import {PARTS} from './parts.js';import {SKINS} from './skins.js';import {JOINS} from './joins.js';import {Ctx} from './ctx.js';import {packPrims,sample,grad,ADD} from './field.js';
export const DEF={scale:1,len:1,thick:1,bend:0,twist:0,yaw:0,pitch:0,roll:0,mirror:false,el:null,ea:.6,join:'grown',lump:0};
// where along a part something sits is counted in joints, so it stays put when a neck or tail is stretched
const axAt=(ax,s)=>{const n=ax.length-1;if(n<=0)return ax[0]||[0,0,0];const d=clamp(s)*n,i=Math.min(n-1,d|0);return lerp(ax[i],ax[i+1],d-i)};
export const axNear=(ax,p)=>{const n=ax.length-1;if(n<=0)return 0;let best=1e9,bs=0;for(let i=0;i<n;i++){const d=sub(ax[i+1],ax[i]),t=clamp(dot(sub(p,ax[i]),d)/(dot(d,d)||1)),e=len(sub(p,mad(ax[i],d,t)));if(e<best){best=e;bs=(i+t)/n}}return bs};
const KJ=d=>d.kj??({eye:.13,ear:.3,horn:.2,mouth:.3,odd:.45,wing:.6,tail:.7,limb:.8}[d.cat]??1);
function build(G,H){
 const A={prims:[],bones:[{p:[0,H,0],par:-1,part:0,tag:'world'}],parts:[],hard:[],ghost:[],chains:[],heads:[],jaws:[],limbs:[],wings:[],spines:[],eyes:[],lids:[],quills:[],beats:[],keys:[],crawl:[],insts:[],seed:G.seed||1};
 const byId=new Map(G.parts.map(p=>[p.id,p])),kids=new Map();for(const p of G.parts){const k=p.parent??-1;if(!kids.has(k))kids.set(k,[]);kids.get(k).push(p)}
 const go=(p,pi,m,depth)=>{if(A.parts.length>150||depth>9)return;const d=PARTS[p.type];if(!d)return;const idx=A.parts.length;let M,n=[0,0,1],pb=0;const P=pi<0?null:A.insts[pi];
  if(P){const ax=P.ctx.axis,o=axAt(ax,p.s);let dir=norm(p.dir);// find the parent's skin by walking in from outside
   const F=P.F||(P.F=packPrims(P.prims.map(q=>({...q,part:0})),[{parent:-1,jk:0}])),W0=tp(P.M,o),wd=norm(td(P.M,dir)),R=Math.max(.05,P.reach);let t=R,q=null;for(let i=0;i<90&&t>0;i++){const x=mad(W0,wd,t),s=sample(F,x[0],x[1],x[2]);if(s<.002){q=x;break}t-=Math.max(.003,s*.75)}if(!q)q=W0;
   const g=[0,0,0];grad(F,q[0],q[1],q[2],F.all,F.all.length,.03,g);n=norm(tid(P.M,g));n=norm(lerp(n,dir,d.orient==='out'?.25:.6));
   let r;if(d.orient==='out')r=rotTo([0,1,0],n);else if(d.orient==='tail')r=rotTo([0,0,-1],n);else if(d.orient==='mane')r=rotTo([0,1,0],norm(lerp(n,[0,1,0],.5)));else if(d.orient==='head'){let f=norm([n[0],0,n[2]+.62]);if(Math.hypot(n[0],n[2]+.62)<.25)f=[0,0,1];r=ry(Math.atan2(f[0],f[2]))}else r=I3();
   if(p.yaw||p.pitch||p.roll)r=mm(r,d.orient==='out'?mm(euler(p.pitch,0,p.yaw),euler(0,p.roll,0)):euler(p.pitch,p.yaw,p.roll));
   const sc=p.scale,refl=m?[-1,0,0,0,1,0,0,0,1]:I3();const loc=T(mm(refl,r),mv(refl,tip(P.M,q)),sc);M=tm(P.M,loc);n=mtv(r,n);
   // hold on to the nearest bone of the parent
   let bd=1e9;const w=M.t;for(let b=1;b<A.bones.length;b++)if(A.bones[b].part===pi&&!['lid','eye','jaw','finger'].includes(A.bones[b].tag)){const e=len(sub(A.bones[b].p,w));if(e<bd){bd=e;pb=b}}if(d.cat==='horn'||d.cat==='eye'||d.cat==='ear'){const h=A.heads.find(h=>h.part===pi);if(h)pb=h.head}}
  else M=T(euler(p.pitch,p.yaw,p.roll),[0,H,0],p.scale);
  const inst={p,def:d,pi,m,M,pb,prims:null,ctx:null,idx};A.insts.push(inst);
  const S=SKINS[p.skin.id]||SKINS.hide,J=JOINS[p.join]||JOINS.grown,s=M.s,js=clamp(s*(d.cat==='body'||d.cat==='limb'||d.cat==='head'?1:.72),.3,1.7);
  A.parts.push({id:p.id,type:p.type,parent:pi,jk:J.k*s*KJ(d),soft:(J.soft||0)*s*Math.max(.35,KJ(d)),jg:(J.g||0)*Math.min(1,js),jw:(J.w||.02)*Math.max(.6,js),join:pi<0?null:p.join,js,lump:((S.lump||0)+(p.lump||0)*.035),lf:(S.lf||7)*(p.lump>.1?.9:1),fur:(S.fur||0)*(p.fur??1)*Math.pow(s,.5),cover:d.cat==='eye'?null:S.cover,cs:clamp(Math.pow(s,.6)*(p.skin.ps?Math.pow(p.skin.ps,.0):1),.5,1.6)});
  const a0=A.prims.length,g0=A.ghost.length,c=new Ctx(A,idx,inst,M,n);inst.ctx=c;d.build(c);inst.prims=A.prims.slice(a0);if(!c.axis.length)c.ax([0,0,0]);
  let r=0;const o=axAt(c.axis,.5),w=tp(M,o);for(const q of inst.prims){r=Math.max(r,len(sub(q.a,w))+(q.type?Math.max(...q.r):Math.max(q.ra,q.rb)),q.b?len(sub(q.b,w))+q.rb:0)}inst.reach=r+.05;inst.g0=g0;inst.g1=A.ghost.length;
  for(const k of kids.get(p.id)||[]){go(k,idx,0,depth+1);if(k.mirror)go(k,idx,1,depth+1)}};
 for(const p of kids.get(-1)||[])go(p,-1,0,0);
 return A}
export function assemble(G){
 G={...G,parts:G.parts.map(p=>({...DEF,...p}))};let H=1;
 for(let it=0;it<2;it++){const A=build(G,H),r=[];let lo=1e9,free=1e9;for(const l of A.insts){const d=l.def;if((d.orient==='leg')&&l.p.role==='stand'&&l.ctx.n&&dot(l.ctx.n,l.ctx.up)<.55){const L=(d.id==='tentacle'?.62:.93)*l.p.len*l.M.s;const hy=l.M.t[1]-H;if(hy>-.9)r.push(L*.93-hy)}}
  for(const q of A.prims)if(q.op===ADD){const y=Math.min(q.a[1]-(q.type?Math.max(...q.r):q.ra),q.b?q.b[1]-q.rb:1e9),pt=A.insts[q.part];if(pt.def.cat==='body')lo=Math.min(lo,y-H);if(pt.def.orient!=='leg')free=Math.min(free,y-H)}
  if(r.length){r.sort((a,b)=>a-b);H=Math.max(r[r.length>>1],-lo+.03)}else{const body=A.insts[0].def.id;const fl=A.wings.length>0||['fish'].includes(body);H=fl?.55-Math.min(lo,-.3):(body==='serpent'?1.0:-lo*1)-0;if(body==="serpent"){
    let m=1e9;for(const q of A.prims)if(q.part===0&&q.op===ADD&&q.type===0)m=Math.min(m,q.a[1]-q.ra-H0(A));H=-m}}
  if(!isFinite(H))H=1}
 const A=build(G,H);A.H=H;A.floats=!A.limbs.some(l=>l.stand)&&!A.crawl.length&&(A.wings.length>0||A.insts[0].def.id==='fish');A.G=G;return A}
const H0=A=>A.bones[0].p[1];
