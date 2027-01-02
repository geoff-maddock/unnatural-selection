// genome -> bones, prims, hard pieces, all in creature space (floor at y=0, facing +z)
import {rng,add,sub,mul,mad,dot,cross,len,norm,lerp,clamp,mm,mv,mtv,rotTo,euler,I3,T,tm,tp,td,tip,tid,cols,ry} from './vec.js';
import {PARTS} from './parts.js';import {SKINS} from './skins.js';import {JOINS} from './joins.js';import {Ctx} from './ctx.js';import {packPrims,sample,grad,ADD} from './field.js';import {dosed,growths,clearOf} from './serums.js';import {skeleton} from './organs.js';
export const DEF={scale:1,len:1,thick:1,bend:0,twist:0,yaw:0,pitch:0,roll:0,mirror:false,el:null,ea:.6,join:'grown',lump:0};
// where along a part something sits is counted in joints, so it stays put when a neck or tail is stretched
const axAt=(ax,s)=>{const n=ax.length-1;if(n<=0)return ax[0]||[0,0,0];const d=clamp(s)*n,i=Math.min(n-1,d|0);return lerp(ax[i],ax[i+1],d-i)};
export const axNear=(ax,p)=>{const n=ax.length-1;if(n<=0)return 0;let best=1e9,bs=0;for(let i=0;i<n;i++){const d=sub(ax[i+1],ax[i]),t=clamp(dot(sub(p,ax[i]),d)/(dot(d,d)||1)),e=len(sub(p,mad(ax[i],d,t)));if(e<best){best=e;bs=(i+t)/n}}return bs};
const KJ=d=>d.kj??({eye:.13,ear:.3,horn:.2,mouth:.3,odd:.45,wing:.6,tail:.7,limb:.8}[d.cat]??1);
// the skin of a built part, found by walking in from outside
function skinAt(P,s,dir){const F=P.F||(P.F=packPrims(P.prims.map(q=>({...q,part:0})),[{parent:-1,jk:0}])),W0=tp(P.M,axAt(P.ctx.axis,s)),wd=norm(td(P.M,dir)),R=Math.max(.05,P.reach);let t=R,q=null;for(let i=0;i<90&&t>0;i++){const x=mad(W0,wd,t),e=sample(F,x[0],x[1],x[2]);if(e<.002){q=x;break}t-=Math.max(.003,e*.75)}const hit=!!q;if(!q)q=W0;const g=[0,0,0];grad(F,q[0],q[1],q[2],F.all,F.all.length,.03,g);return{q,g,hit}}
// quills and drips belong to the part itself, so they are built in its own space
function erupt(A,I,H){const m=I.p.mut,c=I.ctx,cat=I.def.cat,body=cat==='body',r=rng((I.p.seed||1)*29+3),z=I.M.s;if(!I.prims.length||cat==='eye')return;const near=w=>{let b=c.b0,e=1e9;for(let i=1;i<A.bones.length;i++)if(A.bones[i].part===I.idx&&!['lid','eye','jaw','finger'].includes(A.bones[i].tag)){const d=len(sub(A.bones[i].p,w));if(d<e){e=d;b=i}}return b};
 const S=m.spines||0,small=I.p.v?.4:1;if(S>.04&&!I.p.v){const n=Math.round(body?8+58*S:cat==='head'?5+22*S:cat==='limb'||cat==='tail'?5+20*S:3+7*S),L=(body?.2:.13)*(.35+1.1*S);for(let i=0;i<n;i++){const s=(i+r())/n,d=body?[(r()*2-1)*1.3,.02+r(),0]:[r()*2-1,r()*1.6-.5,r()*2-1],f=skinAt(I,s,norm(d));if(!f.hit)continue;const o=tip(I.M,f.q),v=norm(tid(I.M,f.g)),back=norm(tid(I.M,[0,.1,-1])),D=norm(mad(v,back,.55)),l=L*(.55+.75*r()),w=l*.085+.004;c.horn([[...mad(o,v,-.02),w],[...mad(o,D,l*.45),w*.72],[...mad(mad(o,D,l),c.up,l*.12),w*.08]],{n:7,sides:7,b:near(f.q),z:3,pick:false})}}
 const T=m.melt||0;if(T>.04){const n=Math.round((body?4+17*T:3+8*T)*small),k0=(m.giant||0)*.5+1;for(let i=0;i<n;i++){const s=(i+r())/n,d=norm(mad([(r()*2-1)*.8,0,(r()*2-1)*.5],c.up,-1)),f=skinAt(I,s,d);if(!f.hit)continue;const o=tip(I.M,f.q),room=Math.max(0,f.q[1]-.03)/z,l=Math.min(room,(body?.4:.24)*(.25+T)*(.35+r())*k0),w=(body?.05:.028)*(.7+.6*r())*(.6+.6*T);if(l<.03)continue;const b=near(f.q),a=mad(o,c.down,-w*.4),e=mad(o,c.down,l),h=mad(o,c.down,l*.45),x={k:w*2.2,b,al0:.5,al1:.9};c.cone(a,h,w,w*.42,x);c.cone(h,e,w*.42,w*.3,x);c.ball(e,w*(.5+.25*r()),{k:w,b});for(const q of A.prims.slice(-3))q.drip=1}}}
function build(G,H,rough,light=rough){
 const A={light,prims:[],bones:[{p:[0,H,0],par:-1,part:0,tag:'world'}],parts:[],hard:[],ghost:[],chains:[],heads:[],jaws:[],limbs:[],wings:[],spines:[],eyes:[],lids:[],quills:[],beats:[],keys:[],crawl:[],insts:[],seed:G.seed||1};
 const byId=new Map(G.parts.map(p=>[p.id,p])),kids=new Map();for(const p of G.parts){const k=p.parent??-1;if(!kids.has(k))kids.set(k,[]);kids.get(k).push(p)}
 const go=(p,pi,m,depth)=>{if(A.parts.length>(p.v?170:180)||depth>9)return;const d=PARTS[p.type];if(!d)return;const idx=A.parts.length;let M,n=[0,0,1],pb=0;const P=pi<0?null:A.insts[pi];
  if(P&&d.orient==='in'){// an organ sits between the spine and the skin and is fitted to the room there
   const sf=skinAt(P,p.s,norm(p.dir)),ax=P.ctx.axis,W0=tp(P.M,axAt(ax,p.s)),rm=Math.max(.05,-sample(P.F,W0[0],W0[1],W0[2]))/P.M.s,q=lerp(tip(P.M,W0),tip(P.M,sf.q),clamp(p.depth??d.at[2]));let r=I3();if(P.def.cat!=='head'&&ax.length>1)r=rotTo([0,0,1],norm(sub(axAt(ax,Math.min(1,p.s+.08)),axAt(ax,Math.max(0,p.s-.08)))));if(p.yaw||p.pitch||p.roll)r=mm(r,euler(p.pitch,p.yaw,p.roll));M=tm(P.M,T(r,q,p.scale*rm));let bd=1e9;for(let b=1;b<A.bones.length;b++)if(A.bones[b].part===pi&&!['lid','eye','jaw','finger'].includes(A.bones[b].tag)){const e=len(sub(A.bones[b].p,M.t));if(e<bd){bd=e;pb=b}}if(P.def.cat==='head'){const h=A.heads.find(h=>h.part===pi);if(h)pb=h.head}}
  else if(P){const dir=norm(p.dir);let{q,g}=skinAt(P,p.s,dir);n=norm(tid(P.M,g));
   // on a neck that leans to one side, the middle is where the neck is: look for the other half's place on its own side
   if(m&&Math.abs(axAt(P.ctx.axis,p.s)[0])>.01){const o=skinAt(P,p.s,[-dir[0],dir[1],dir[2]]),l=tip(P.M,o.q),k=norm(tid(P.M,o.g));q=tp(P.M,[-l[0],l[1],l[2]]);n=[-k[0],k[1],k[2]]}
   n=norm(lerp(n,dir,d.orient==='out'?.25:.6));
   let r;if(d.orient==='out')r=rotTo([0,1,0],n);else if(d.orient==='tail')r=rotTo([0,0,-1],n);else if(d.orient==='mane')r=rotTo([0,1,0],norm(lerp(n,[0,1,0],.5)));else if(d.orient==='head'){let f=norm([n[0],0,n[2]+.62]);if(Math.hypot(n[0],n[2]+.62)<.25)f=[0,0,1];r=ry(Math.atan2(f[0],f[2]))}else r=I3();
   if(p.yaw||p.pitch||p.roll)r=mm(r,d.orient==='out'?mm(euler(p.pitch,0,p.yaw),euler(0,p.roll,0)):euler(p.pitch,p.yaw,p.roll));
   const sc=p.scale,refl=m?[-1,0,0,0,1,0,0,0,1]:I3();const loc=T(mm(refl,r),mv(refl,tip(P.M,q)),sc);M=tm(P.M,loc);n=mtv(r,n);
   // hold on to the nearest bone of the parent
   let bd=1e9;const w=M.t;for(let b=1;b<A.bones.length;b++)if(A.bones[b].part===pi&&!['lid','eye','jaw','finger'].includes(A.bones[b].tag)){const e=len(sub(A.bones[b].p,w));if(e<bd){bd=e;pb=b}}if(d.cat==='horn'||d.cat==='eye'||d.cat==='ear'){const h=A.heads.find(h=>h.part===pi);if(h)pb=h.head}}
  else M=T(euler(p.pitch,p.yaw,p.roll),[0,H,0],p.scale);
  const clear=clearOf(p);if(d.orient==='in'&&P&&!(P.clear>.02)&&(p.depth??d.at[2])<.55)return;const inst={clear,p,def:d,pi,m,M,pb,grow:p.grow||1,o:P?tip(P.M,M.t):null,prims:null,ctx:null,idx};A.insts.push(inst);
  const S=SKINS[p.skin.id]||SKINS.hide,J=JOINS[p.join]||JOINS.grown,s=M.s,js=clamp(s*(d.cat==='body'||d.cat==='limb'||d.cat==='head'?1:.72),.3,1.7);
  A.parts.push({id:p.id,type:p.type,parent:pi,jk:J.k*s*KJ(d),soft:(J.soft||0)*s*Math.max(.35,KJ(d)),jg:(J.g||0)*Math.min(1,js),jw:(J.w||.02)*Math.max(.6,js),join:pi<0?null:p.join,js,lump:((S.lump||0)+(p.lump||0)*.035),lf:(S.lf||7)*(p.lump>.1?.9:1),fur:(S.fur||0)*(p.fur??1)*Math.pow(s,.5),cover:d.cat==='eye'||clear>.35||(p.mut&&(p.mut.crystal>.55||p.mut.melt>.7))?null:S.cover,cs:clamp(Math.pow(s,.6)*(p.fur??1),p.fur<1?.32:.5,1.6)});
  const a0=A.prims.length,g0=A.ghost.length,c=new Ctx(A,idx,inst,M,n);inst.ctx=c;d.build(c);inst.prims=A.prims.slice(a0);if(!c.axis.length)c.ax([0,0,0]);
  let r=0;const o=axAt(c.axis,.5),w=tp(M,o);for(const q of inst.prims){r=Math.max(r,len(sub(q.a,w))+(q.type?Math.max(...q.r):Math.max(q.ra,q.rb)),q.b?len(sub(q.b,w))+q.rb:0)}inst.reach=r+.05;inst.g0=g0;inst.g1=A.ghost.length;if(!rough&&p.mut&&(p.mut.spines||p.mut.melt)){erupt(A,inst,H);inst.prims=inst.prims.concat(A.prims.slice(a0+inst.prims.length))}
  if(!rough&&clear>.25&&!p.v&&!p.nb&&inst.prims.length){skinAt(inst,.5,[0,1,0]);skeleton(A,inst,skinAt)}
  if(!rough&&p.mut&&!p.v){const L=growths(p,G,(pi<0?34:p.mirror?9:14),88-A.extra);A.extra+=L.length;for(const k of L)late.push([k,idx,depth+1])}
  for(const k of(!p.v&&kids.get(p.id))||[]){go(k,idx,k.flip?1:0,depth+1);if(k.mirror)go(k,idx,1,depth+1)}for(const k of p.kin||[]){go(k,idx,0,depth+1);if(k.mirror)go(k,idx,1,depth+1)}};const late=[];A.extra=0;
 for(const p of kids.get(-1)||[])go(p,-1,0,0);if(!rough)for(let i=0;i<late.length;i++){const[k,idx,dp]=late[i];go(k,idx,0,dp)}
 return A}
// light: for the page, which places and picks but leaves the heavy modelling to the workers
export function assemble(G,light){
 G=dosed({...G,parts:G.parts.map(p=>({...DEF,...p}))});let H=1;
 for(let it=0;it<2;it++){const A=build(G,H,true),r=[];let lo=1e9,free=1e9;for(const l of A.insts){const d=l.def;if(!l.p.v&&(d.orient==='leg')&&l.p.role==='stand'&&l.ctx.n&&dot(l.ctx.n,l.ctx.up)<.55){const L=(d.id==='tentacle'?.62:d.reach||.93)*l.p.len*l.M.s;const hy=l.M.t[1]-H;if(hy>-.9)r.push(L*.93-hy)}}
  for(const q of A.prims)if(q.op===ADD&&!q.drip&&!A.insts[q.part].p.v){const y=Math.min(q.a[1]-(q.type?Math.max(...q.r):q.ra),q.b?q.b[1]-q.rb:1e9),pt=A.insts[q.part];if(pt.def.cat==='body')lo=Math.min(lo,y-H);if(pt.def.orient!=='leg')free=Math.min(free,y-H)}
  if(r.length){r.sort((a,b)=>a-b);H=Math.max(r[r.length>>1],-lo+.03)}else{const body=A.insts[0].def.id;const fl=A.wings.length>0||['fish'].includes(body);H=fl?.55-Math.min(lo,-.3):(body==='serpent'?1.0:-lo*1)-0;if(body==="serpent"){
    let m=1e9;for(const q of A.prims)if(q.part===0&&q.op===ADD&&q.type===0&&!q.drip)m=Math.min(m,q.a[1]-q.ra-H0(A));H=-m}}
  if(!isFinite(H))H=1}
 const A=build(G,H,false,light);A.H=H;A.floats=!A.limbs.some(l=>l.stand)&&!A.crawl.length&&(A.wings.length>0||A.insts[0].def.id==='fish');A.G=G;veil(A,G.only);return A}
// parts put out of sight, with everything on them. They still count for how it stands. only: show nothing but this part and what is on it
function veil(A,only){let any=false;for(const I of A.insts){const P=I.pi<0?null:A.insts[I.pi];I.on=only==null||I.p.id===only||!!(P&&P.on);I.off=!I.on||(!!I.p.hide&&I.p.id!==only)||!!(P&&P.off&&P.on);if(I.off)any=true}if(!any)return;const see=q=>!A.insts[q.part].off;for(const k of['prims','hard','ghost','quills','eyes'])A[k]=A[k].filter(see)}
const H0=A=>A.bones[0].p[1];
