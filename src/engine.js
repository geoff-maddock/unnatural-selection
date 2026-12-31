// One stage for everything: keeps the shown creature in step with its genome, moves it, picks it, photographs it
import * as THREE from 'three';
import workerSrc from 'worker-src';
import {View} from './view.js';import {Creature} from './creature.js';import {Life} from './anim.js';import {FX} from './fx.js';import {U,wetPaint,showPaint} from './gl.js';import {Paint,Hand,bake,frame,paintKey} from './paint.js';import {stampPic} from './stamps.js';
import {Pen} from './pen.js';
import {assemble,axNear} from './assemble.js';import {buildMesh} from './mesh.js';import {packPrims,trace,grad} from './field.js';import {pairsOf,part as partOf} from './genome.js';
import {add,sub,mul,mad,dot,len,norm,clamp,mix,tip,lerp,mv,smooth} from './vec.js';
class Line{ // a crew of workers that share each creature between them, or the main thread if the browser refuses them
 constructor(n=1){this.n=0;this.wait=new Map();this.crew=[];try{const url=URL.createObjectURL(new Blob([workerSrc],{type:'text/javascript'}));for(let i=0;i<n;i++){const w=new Worker(url);w.onerror=e=>{e.preventDefault&&e.preventDefault();this.fall()};this.crew.push(w)}
   this.crew[0].onmessage=e=>{const p=this.wait.get(e.data.id);if(!p)return;this.wait.delete(e.data.id);e.data.error?p[1](new Error(e.data.error)):p[0](e.data.B)};
   const ports=this.crew.slice(1).map(w=>{const c=new MessageChannel();w.postMessage({up:c.port1},[c.port1]);return c.port2});if(ports.length)this.crew[0].postMessage({ports},ports)}catch(x){this.crew=[]}}
 fall(){for(const w of this.crew)w.terminate();this.crew=[];for(const[id,p]of this.wait){this.wait.delete(id);setTimeout(()=>{try{p[0](this.here(p[2]))}catch(x){p[1](x)}},0)}}
 here(m){this.c=this.c||[{},{}];const A=assemble(m.G),B=buildMesh(A,m.h,{draft:m.draft,cache:m.keep===false?undefined:this.c[m.draft?0:1]});bake(A,B,m.draft);return B}
 run(m){return new Promise((ok,no)=>{const id=++this.n;m={...m,id};this.wait.set(id,[ok,no,m]);if(this.crew.length)this.crew.forEach((w,i)=>w.postMessage({...m,i,n:this.crew.length}));else setTimeout(()=>{this.wait.delete(id);try{ok(this.here(m))}catch(x){no(x)}},0)})}}
// leave a couple of cores for drawing
const CORES=clamp((navigator.hardwareConcurrency||4)-2,1,/iPhone|iPad|Android/.test(navigator.userAgent)?3:7);
const EL={fire:'#ff6a1a',star:'#ffd890',storm:'#8ab0ff',slime:'#7ad03a',magma:'#ff5a14'};
export class Engine{
 constructor(canvas){this.U=U;this.canvas=canvas;this.v=new View(canvas);this.c=new Creature();this.v.scene.add(this.c.g);this.life=new Life();this.fx=new FX();this.v.scene.add(this.fx.m);this.main=new Line(CORES);this.side=null;this.dh=.04;this.ver=0;this.shown=-1;this.t=0;this.pop=null;this.sink=0;this.tmp=null;this.ray=new THREE.Raycaster();this.fh=.017;this.on={};this.pen=new Pen(this)}
 /* ---- keeping up with edits ---- */
 set(G,o={}){this.G=G;this.ver++;this.quick=!o.full;clearTimeout(this.tm);if(o.frame)this.reframe=o.frame;if(o.pop)this.popId=o.pop;this.pump();return this}
 pump(){if(this.busy)return;const ver=this.ver;if(this.shown===ver&&this.fine)return;
  const draft=!(this.shown===ver||!this.quick),h=draft?this.dh:this.fh;const G=JSON.parse(JSON.stringify(this.G));if(this.only!=null)G.only=this.only;
  if(!draft&&this.shown===ver&&this.hold){return}
  this.busy=true;const t0=performance.now();this.main.run({G,h,draft}).then(B=>{this.busy=false;const ms=performance.now()-t0;if(draft)this.dh=clamp(Math.round(this.dh*(ms>600?1.2:ms>260?1.12:ms<130?.93:1)*500)/500,.026,.06);
   if(ver===this.ver||draft){this.put(assemble(G,true),B,ver);this.fine=!draft&&ver===this.ver}clearTimeout(this.tm);if(this.ver!==ver)this.pump();else if(draft)this.tm=setTimeout(()=>this.pump(),this.hold?420:90);this.on.built&&this.on.built(!draft)},e=>{this.busy=false;console.error(e);this.on.fail&&this.on.fail(e)})}
 release(){this.hold=false;if(!this.busy)this.pump()}
 put(A,B,ver){if(this.P&&this.P.B!==B){this.P=null;this.hand=null;this.wet=null;this.marked=[]}this.c.set(A,B);if((B.paint?B.paint.key:'')!==paintKey(this.G)&&ver===this.ver)this.redip(this.G);this.life.set(A);this.F=packPrims(A.prims.map(p=>p),A.parts);this.pairs=pairsOf(A.G);this.shown=ver;this.marks();
  if(this.popId){const id=this.popId;this.popId=null;const s=new Set();A.insts.forEach((I,i)=>{if(I.p.id===id||(I.pi>=0&&s.has(I.pi)))s.add(i)});this.pop={s,t:0,root:A.insts.map((I,i)=>I.p.id===id&&!I.p.v?i:-1)}}
  const g=A.insts.find(I=>EL[I.p.el]||EL[I.p.skin.id]);this.glowAt=g||null;if(g)this.v.glow.color.set(EL[g.p.el]||EL[g.p.skin.id]);
  if(this.reframe){this.frame(this.c.B.bounds,this.reframe==='now');this.reframe=null}}
 // a change of clothes fits the body that is already there
 assemble(G){return assemble(G,true)}
 wear(G){this.G=G;if(this.busy||this.shown!==this.ver||!this.fine||!this.c.raw)return this.set(G);this.put(assemble(this.only!=null?{...G,only:this.only}:G,true),this.c.raw,this.ver);return this}
 // the piece of clothing under the pointer, if it is in front of the skin
 pickWear(x,y){const w=this.c.dressed;if(!w)return null;const[o,d]=this.rayAt(x,y),k=this.pick(x,y),P=w.pos,I=w.idx;let best=k?k.t+.004:1e9,hit=null;for(const q of w.list){let a=-1e9,b=1e9;for(let j=0;j<3;j++){const u=(q.lo[j]-.01-o[j])/d[j],v=(q.hi[j]+.01-o[j])/d[j];a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v))}if(a>b||a>best)continue;for(let i=q.tri[0];i<q.tri[1];i+=3){const A=I[i]*3,B=I[i+1]*3,C=I[i+2]*3,e=[P[B]-P[A],P[B+1]-P[A+1],P[B+2]-P[A+2]],f=[P[C]-P[A],P[C+1]-P[A+1],P[C+2]-P[A+2]],px=d[1]*f[2]-d[2]*f[1],py=d[2]*f[0]-d[0]*f[2],pz=d[0]*f[1]-d[1]*f[0],D=e[0]*px+e[1]*py+e[2]*pz;if(Math.abs(D)<1e-12)continue;const s=[o[0]-P[A],o[1]-P[A+1],o[2]-P[A+2]],u=(s[0]*px+s[1]*py+s[2]*pz)/D;if(u<0||u>1)continue;const qx=s[1]*e[2]-s[2]*e[1],qy=s[2]*e[0]-s[0]*e[2],qz=s[0]*e[1]-s[1]*e[0],v=(d[0]*qx+d[1]*qy+d[2]*qz)/D;if(v<0||u+v>1)continue;const t=(f[0]*qx+f[1]*qy+f[2]*qz)/D;if(t>0&&t<best){best=t;hit=q.id}}}return hit}
/* ---- painting on it ---- */
 get canPaint(){return !this.busy&&this.fine&&this.shown===this.ver&&!!this.c.raw}
 // the painted layer of the creature on show, ready to be worked on
 layer(){const r=this.c.raw;if(!this.P||this.P.B!==r){this.P=new Paint(this.c.A,r,{from:r.paint});this.marked=[]}this.P.A=this.c.A;return this.P}
 sync(key){const P=this.P;wetPaint(this.v.r,U,P);if(key!=null){const k=key;this.c.raw.paint={...P.out(),key:k}}}
 // where on the skin the pointer is
 touch(x,y){const h=this.pick(x,y);if(!h)return null;const P=this.layer(),q=P.snap(h.part,h.p);if(!q||len(sub(q.p,h.p))>.12)return null;const[,d]=this.rayAt(x,y);return{i:h.part,p:q.p,n:dot(q.n,d)>.2?mul(q.n,-1):q.n,id:h.id}}
 brush(o){if(this.wet)this.dry(true);const P=this.layer();P.full=false;return this.hand=new Hand(P,o)}
 // the end of a stroke: the squares it went over are remembered as they were, so taking it back costs nothing
 lift(){const h=this.hand,P=this.P;this.hand=null;if(!h)return[];const keep=P.keep,L=h.end();P.keep=new Map();this.last=L.length?{was:keep,now:P.copy(keep.keys())}:null;return L}
 settle(G,before){const k=paintKey(G);this.G=G;if(this.last){this.marked.push({a:before,b:k,...this.last});if(this.marked.length>80)this.marked.shift();this.last=null}this.sync(k)}
 drop(){if(!this.hand)return;this.hand=null;this.P.undo();this.sync()}
 // the same creature with other paint on it. Known strokes are put back or taken off, anything else is painted again from the start
 redip(G,over){this.G=G;const P=this.layer(),k=paintKey(G),was=this.c.raw.paint?this.c.raw.paint.key:'',e=!over&&!this.wet&&this.marked.find(m=>m.a===was&&m.b===k||m.b===was&&m.a===k);this.c.repaint(assemble(this.only!=null?{...G,only:this.only}:G,true));this.life.A.insts=this.c.A.insts;P.A=this.c.A;if(e){P.paste(e.b===k?e.now:e.was);this.sync(k);return}
  P.blank();this.marked=[];const L=P.list();if(L.length)this.wet={L,i:0,k};this.sync(k)}
 // paints for a moment each frame, so a long job shows itself going on
 dry(all){const w=this.wet,P=this.P;if(!w)return;const t=performance.now();while(w.i<w.L.length&&(all||performance.now()-t<14))P.one(w.L[w.i++]);if(w.i>=w.L.length&&P.full&&P.vs<.012){P.vs*=1.35;P.blank();w.i=0;return all?this.dry(all):undefined}if(w.i>=w.L.length){this.wet=null;P.keep=new Map();P.g=null}this.sync(w.k)}
 // the ring, or the stamp itself, that shows where paint would land
 ring(h,o){if(!this.cur){const g=new THREE.Group(),m=(a,b,c,p)=>{const q=new THREE.Mesh(new THREE.RingGeometry(a,b,48),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:p,depthTest:false,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));q.renderOrder=9;g.add(q);return q};m(.965,1.03,'#1b1712',.75);m(.93,.975,'#fff6e0',.95);const s=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({transparent:true,opacity:.8,depthTest:false,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));s.renderOrder=8;g.add(s);g.matrixAutoUpdate=false;this.v.scene.add(g);this.cur={g,s,k:''}}
  const c=this.cur;c.g.visible=!!h;if(!h)return;const[X,Y]=frame(this.c.A.insts[h.i].M,h.n,o.a||0,false),p=mad(h.p,h.n,.004),R=o.R;c.g.matrix.set(X[0]*R,Y[0]*R,h.n[0]*R,p[0],X[1]*R,Y[1]*R,h.n[1]*R,p[1],X[2]*R,Y[2]*R,h.n[2]*R,p[2],0,0,0,1);c.g.matrixWorldNeedsUpdate=true;const k=o.t==='stamp'&&!this.hand?o.k+o.c+o.d:'';c.s.visible=!!k;if(k&&k!==c.k){c.k=k;const T=new THREE.TextureLoader().load(stampPic(o.k,o.c,o.d));T.colorSpace=THREE.SRGBColorSpace;if(c.s.material.map)c.s.material.map.dispose();c.s.material.map=T;c.s.material.needsUpdate=true}}
 // colour, pattern and element edits need no new surface
 paint(G){this.G=G;if(!this.c.A)return;const A=assemble(this.only!=null?{...G,only:this.only}:G,true);if(A.insts.length!==this.c.A.insts.length){this.set(G);return}A.H=this.c.A.H;this.c.repaint(A);this.life.A.insts=A.insts;this.pairs=pairsOf(G)}
 marks(){const A=this.c.A;if(!A)return;const f=id=>id==null?-1:A.insts.findIndex(I=>I.p.id===id);U.uSel.value=this.alive?-1:f(this.sel);U.uHov.value=this.alive?-1:f(this.hov)}
 /* ---- camera ---- */
 // the clear part of the window, in px: left,top,right,bottom insets
 inset(l,t,r,b){this.ins=[l,t,r,b];this.v.off=[(l-r)/2,(t-b)/2];if(this.v.w)this.v.shiftView()}
 size(w,h){const f=w<h?46:30;if(this.base!==f)this.base=this.v.cam.fov=f;this.v.size(w,h)}
 dist(b,w,h,fov=this.v.cam.fov,pad=1.12){const R=[0,1,2].map(i=>(b.hi[i]-b.lo[i])/2),rx=Math.hypot(R[0],R[2])*.93,ry=R[1]+.08,t=Math.tan(fov*Math.PI/360),ins=this.ins||[0,0,0,0],fw=Math.max(.3,(w-ins[0]-ins[2])/w),fh=Math.max(.2,(h-ins[1]-ins[3])/h);return pad*Math.max(ry/(t*fh),rx/(t*w/h*fw))+rx*.35}
 frame(b=this.c.B&&this.c.B.bounds,now){if(!b)return;const{cam,ctl}=this.v,c=[0,1,2].map(i=>(b.lo[i]+b.hi[i])/2),D=clamp(this.dist(b,this.v.w,this.v.h,this.base),2.2,16),d=Math.min(D,7.3),fov=Math.min(64,Math.atan(Math.tan(this.base*Math.PI/360)*D/d)*360/Math.PI),dir=now?new THREE.Vector3(.62,.24,.75).normalize():cam.position.clone().sub(ctl.target).normalize();if(dir.y<.05||dir.y>.7)dir.y=.24;dir.normalize();const T=new THREE.Vector3(c[0]*.6,Math.max(.25,c[1]),c[2]*.8);const P=T.clone().addScaledVector(dir,d);if(now){this.fly=null;this.lens(fov);ctl.target.copy(T);cam.position.copy(P);ctl.update()}else this.fly={T,P,fov,t:0,g:cam.fov,a:ctl.target.clone(),b:cam.position.clone()}}
 /* ---- pointing ---- */
 rayAt(x,y){const r=this.canvas.getBoundingClientRect();this.v.cam.updateMatrixWorld();this.ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),this.v.cam);const o=this.ray.ray.origin,d=this.ray.ray.direction;return[[o.x,o.y,o.z],[d.x,d.y,d.z]]}
 // skip: set of part ids that should be seen through
 pick(x,y,skip,into){if(!this.F||!this.c.A)return null;const A=this.c.A,[o,d]=this.rayAt(x,y);let list=this.F.all,ban=null;if(skip){ban=new Set();A.insts.forEach((I,i)=>{if(skip.has(I.p.id)||(I.pi>=0&&ban.has(I.pi)))ban.add(i)});list=this.F.all.filter(i=>!ban.has(this.F.m[i*6+2]));if(!list.length)return null}
  let h=trace(this.F,o,d,30,list);let see=null;if(!skip)for(const g of A.ghost){const inner=A.insts[g.part].def.cat==='organ';if(inner&&!into)continue;// hard pieces are capsules here
   const u=sub(g.b,g.a),w=sub(o,g.a),a=dot(d,d),b=dot(d,u),c=dot(u,u)||1e-9,e=dot(d,w),f=dot(u,w),D=a*c-b*b;let s=clamp(D>1e-9?(a*f-b*e)/D:0),t=(b*s-e)/a;if(t<0)continue;const p=mad(o,d,t),q=mad(g.a,u,s),r=mix(g.ra,g.rb,s);if(len(sub(p,q))<r){const c={t:t-r,p,part:g.part};if(inner){if(!see||c.t<see.t)see=c}else if(!h||c.t<h.t)h=c}}
  // through clear flesh you reach what is inside
  if(see&&(!h||see.t<h.t||A.insts[h.part].clear>.25))h=see;
  if(!h)return null;const I=A.insts[h.part];return{...h,inst:I,id:I.p.id}}
 // turn a surface hit into an attachment
 socket(h){const I=h.inst,l=tip(I.M,h.p),ax=I.ctx.axis,s=axNear(ax,l),n=ax.length-1,x=clamp(s)*n,i=Math.min(Math.max(0,n-1),x|0),o=n>0?lerp(ax[i],ax[i+1],x-i):ax[0]||[0,0,0];let v=sub(l,o),dir=norm(v),mid=false;if(Math.abs(l[0])<.055/I.M.s&&(I.pi<0||I.def.cat!=='limb')&&Math.abs(o[0])<.03){dir=norm([0,dir[1],dir[2]]);mid=true}const g=[0,0,0];grad(this.F,h.p[0],h.p[1],h.p[2],this.F.all,this.F.all.length,.02,g);return{parent:I.p.id,s:+s.toFixed(4),dir:dir.map(v=>+v.toFixed(4)),mid,n:g,p:h.p,scale:I.M.s/I.grow}}
 floor(x,y){const[o,d]=this.rayAt(x,y);if(d[1]>-.02)return null;const t=-o[1]/d[1];return mad(o,d,t)}
 project(p){const v=new THREE.Vector3(...p).project(this.v.cam),r=this.canvas.getBoundingClientRect();return[r.left+(v.x*.5+.5)*r.width,r.top+(.5-v.y*.5)*r.height,v.z]}
 where(id){const A=this.c.A;if(!A||!this.life.P)return null;const L=A.insts.map((I,i)=>[I,i]).filter(([I])=>I.p.id===id&&!I.p.v);if(!L.length)return null;let best=null;for(const[I]of L){const ax=I.ctx.axis,l=ax[Math.min(ax.length-1,Math.ceil((ax.length-1)/2))]||[0,0,0],w=I.ctx.w(l),b=I.pb,p=add(mv(this.life.R[b],sub(w,A.bones[b].p)),this.life.P[b]),q=this.project(p);if(!best||q[2]<best[2])best=q}return best}
 /* ---- the frame ---- */
 wake(on){this.alive=on;this.life.wake(on);this.flash=1;this.marks();if(on){this.fx.burst('spark',[0,(this.c.A?.H||1)*1.1,0],16,.14,1.6);this.nextGoal=1.6}else{this.life.goal=null}}
 tick(dt,cur){this.t+=dt;if(this.wet)this.dry();const v=this.v,L=this.life,C=this.cine;U.uT.value=this.t;if(this.pen.on){this.flash=0;v.grade.uniforms.flash.value=0;this.pen.tick(dt,cur);if(C)C.cam(v.cam,dt);else this.glide(dt);if(!C||C.draw)v.render(this.t);return}if(!this.c.A){v.render(this.t);return}
  this.sink+=((this.alive?1:0)-this.sink)*(1-Math.exp(-3*dt));v.set.position.y=.32*this.sink;v.table.position.y=-.335*this.sink;
  if(this.alive&&!L.goal&&!C){this.nextGoal-=dt;if(this.nextGoal<0){const a=Math.random()*6.28,r=.6+Math.random()*2;L.goal=[Math.cos(a)*r,0,Math.sin(a)*r];this.nextGoal=2+Math.random()*4}}
  L.update(dt,cur);if(L.gaze)U.uGaze.value.set(L.gaze[0],L.gaze[1],0);U.uWind.value.set(-Math.sin(L.yaw)*L.v*.35,-L.hopv*.04,-Math.cos(L.yaw)*L.v*.35);
  if(this.pop){const q=this.pop;q.t+=dt*2.6;const x=Math.min(1,q.t),e=x>=1?1:1-Math.pow(1-x,3)*Math.cos(x*7.5),A=this.c.A;A.bones.forEach((b,i)=>{if(i&&q.s.has(b.part)){let r=b.part;while(q.root[r]!==r&&A.insts[r].pi>=0)r=A.insts[r].pi;const I=A.insts[r],o=add(mv(L.R[I.pb],sub(I.M.t,A.bones[I.pb].p)),L.P[I.pb]);L.P[i]=lerp(o,L.P[i],e);L.R[i]=L.R[i].map(v=>v*Math.max(.02,e))}});if(x>=1)this.pop=null}
  if(C&&C.pose)C.pose(L);
  L.apply(this.c.sk);if(this.c.sk.bones.length){this.c.sk.update()}
  this.fx.feed(dt,this.c.A,this.c.B,L,this.pairs||[]);this.fx.step(dt);this.fx.m.material.uniforms.uT.value=this.t;
  if(this.glowAt){const I=this.glowAt,p=add(mv(L.R[I.pb],sub(I.M.t,this.c.A.bones[I.pb].p)),L.P[I.pb]);v.glow.position.set(p[0],p[1]+.75,p[2]+.5);v.glow.intensity=(1.3+.35*Math.sin(this.t*11)*Math.sin(this.t*7.3))*(I.p.el?I.p.ea+.3:.9)}else v.glow.intensity=0;
  this.flash=Math.max(0,(this.flash||0)-dt*2.2);v.grade.uniforms.flash.value=this.flash>0?Math.pow(this.flash,2)*(Math.sin(this.t*70)>-.2?1:.2):0;
  if(C){C.cam(v.cam,dt);if(C.draw)v.render(this.t);return}
  if(this.fly)this.wing(dt);
  if(this.alive||this.sink>.02){const T=new THREE.Vector3(L.pos[0],v.ctl.target.y,L.pos[2]),k=1-Math.exp(-2.2*dt),d=T.sub(v.ctl.target).multiplyScalar(k);v.ctl.target.add(d);v.cam.position.add(d)}
  this.glide(dt,1);v.render(this.t)}
 // the walls are 7.9 away, so when a creature needs more room than that the lens widens instead
 lens(f){const c=this.v.cam;if(Math.abs(c.fov-f)>.01){c.fov=f;this.v.shiftView()}}
 wing(dt){const v=this.v,f=this.fly;f.t=Math.min(1,f.t+dt*1.7);const e=smooth(0,1,f.t);v.ctl.target.lerpVectors(f.a,f.T,e);v.cam.position.lerpVectors(f.b,f.P,e);this.lens((f.g||v.cam.fov)+((f.fov||this.base)-(f.g||v.cam.fov))*e);if(f.t>=1)this.fly=null}
 // finish any camera move, and keep the camera inside the room
 glide(dt,done){const v=this.v;if(!done&&this.fly)this.wing(dt);v.ctl.update();const r=Math.hypot(v.cam.position.x,v.cam.position.z);if(r>7.9){v.cam.position.x*=7.9/r;v.cam.position.z*=7.9/r}}
 /* ---- photographs ---- */
 job(G,h=.036,draft=true){if(!this.side)this.side=new Line(Math.min(2,CORES));return this.side.run({G:JSON.parse(JSON.stringify(G)),h,draft,keep:false})}
 swap(A,B,f){if(!this.tmp){this.tmp=new Creature();this.tmp.M=this.c.M}const uP=U.uP.value,uH=U.uH.value,fu=U.uFur.value,s=U.uSel.value,hv=U.uHov.value,gz=U.uGaze.value.clone(),wi=U.uWind.value.clone(),pt=['uPC','uPF','uPX','uPv'].map(k=>[k,U[k].value]);U.uP.value=null;U.uPC.value=U.uPF.value=null;U.uPX.value=null;U.uPv.value=0;U.uSel.value=U.uHov.value=-1;U.uGaze.value.set(0,0,0);U.uWind.value.set(0,0,0);const pg=this.pen.g.visible,cg=this.c.g.visible;this.pen.g.visible=false;this.v.scene.add(this.tmp.g);this.c.g.visible=false;this.fx.m.visible=false;let r;try{this.tmp.set(A,B);this.tmp.sk.update();r=f(this.tmp)}finally{this.tmp.dispose();this.tmp.sk=null;if(U.uP.value)U.uP.value.dispose();showPaint(U,null);this.v.scene.remove(this.tmp.g);U.uP.value=uP;for(const[k,v]of pt)U[k].value=v;U.uH.value=uH;U.uFur.value=fu;U.uSel.value=s;U.uHov.value=hv;U.uGaze.value.copy(gz);U.uWind.value.copy(wi);this.c.g.visible=cg;this.pen.g.visible=pg;this.fx.m.visible=true}return r}
 shotCam(b,w,h,az=.7,el=.13,pad=1.08,at){const c=[0,1,2].map(i=>(b.lo[i]+b.hi[i])/2),cam=new THREE.PerspectiveCamera(22,w/h,.1,80),ins=this.ins;this.ins=null;const cs=Math.abs(Math.cos(az)),sn=Math.abs(Math.sin(az)),R=[0,1,2].map(i=>(b.hi[i]-b.lo[i])/2),rx=R[0]*cs+R[2]*sn,t=Math.tan(11*Math.PI/180),d=pad*Math.max((R[1]+.05)/t,rx/(t*w/h))+(R[0]*sn+R[2]*cs)*.4;this.ins=ins;const T=at?add(c,at):c;cam.position.set(T[0]+Math.sin(az)*Math.cos(el)*d,T[1]+Math.sin(el)*d,T[2]+Math.cos(az)*Math.cos(el)*d);cam.lookAt(...T);cam.updateMatrixWorld();cam.updateProjectionMatrix();cam.userData.d=d;cam.userData.r=Math.hypot(...R);return cam}
 // small lit portrait on a plain ground, as a canvas
 thumb(A,B,w,h,o={}){return this.swap(A,B,c=>{if(o.clothes)for(const m of c.parts)m.visible=m.material===c.M.wear||m.material===c.M.lens;return this.beauty(w,h,this.shotCam(o.bounds||B.bounds,w,h,o.az??.7,o.el??.12,o.pad??1.1),o)})}
 beauty(w,h,cam,o={}){const b=this.buffers(w,h,cam,['b'],o.ss||2);const c=this.quad(b,w,h,`vec4 c=texture2D(tB,v);vec3 k=aces(c.rgb*1.0);o=vec4(k,c.a);`);b.free();return c}
 buffers(w,h,cam,want=['b','n','a','d'],ss=1){if(this.cur)this.cur.g.visible=false;const r=this.v.r,sc=this.v.scene,W=Math.round(w*ss),H=Math.round(h*ss),o={W,H,cam,list:[]};const keep={bg:sc.background,fog:sc.fog,tm:r.toneMapping,rt:r.getRenderTarget(),cc:new THREE.Color(),ca:r.getClearAlpha(),set:this.v.set.visible,fx:this.fx.m.visible,am:r.shadowMap.autoUpdate};r.getClearColor(keep.cc);sc.background=null;sc.fog=null;this.v.set.visible=false;this.fx.m.visible=false;r.toneMapping=THREE.NoToneMapping;r.setClearColor(0,0);U.uDn.value.set(Math.max(.1,cam.userData.d-cam.userData.r*1.2),cam.userData.d+cam.userData.r*1.2);
  for(const k of want){const t=new THREE.WebGLRenderTarget(W,H,{type:k==='b'?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:k==='a'?THREE.NearestFilter:THREE.LinearFilter,magFilter:k==='a'?THREE.NearestFilter:THREE.LinearFilter,samples:k==='b'?4:0});U.uMode.value={b:0,n:1,a:2,d:3}[k];r.setRenderTarget(t);r.clear();r.render(sc,cam);o[k]=t;o.list.push(t)}
  U.uMode.value=0;sc.background=keep.bg;sc.fog=keep.fog;r.toneMapping=keep.tm;r.setClearColor(keep.cc,keep.ca);this.v.set.visible=keep.set;this.fx.m.visible=keep.fx;r.setRenderTarget(keep.rt);o.free=()=>o.list.forEach(t=>t.dispose());return o}
 // run one full-frame shader over the buffers and hand back a 2D canvas
 quad(b,w,h,body,un={}){const r=this.v.r;if(!this.q){this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.qs=new THREE.Scene();this.qs.add(this.q);this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.qm=new Map()}
  let m=this.qm.get(body);if(!m){m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,uniforms:{tB:{value:null},tN:{value:null},tA:{value:null},tD:{value:null},px:{value:new THREE.Vector2()},res:{value:new THREE.Vector2()},...Object.fromEntries(Object.keys(un).map(k=>[k,{value:null}]))},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D tB,tN,tA,tD;uniform vec2 px,res;${Object.entries(un).map(([k,x])=>`uniform ${typeof x==='number'?'float':x.length===3?'vec3':'vec2'} ${k};`).join('')}
   vec3 aces(vec3 x){x*=1.02/.6;const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return pow(clamp(B*x,0.,1.),vec3(.4545));}
   float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
   float pid(vec2 u){return floor(texture2D(tA,u).a*255.+.5);}vec3 nn(vec2 u){return texture2D(tN,u).xyz*2.-1.;}
   // how much of a line belongs here: silhouettes, borders between parts, folds
   vec3 edge(vec2 u,float w){float c=pid(u),d=texture2D(tD,u).r;vec3 n=nn(u);float a=0.,b=0.,f=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 q=u+vec2(cos(t),sin(t))*px*w;float e=pid(q),dd=texture2D(tD,q).r;if((c<.5)!=(e<.5))a+=1.;else if(c>.5){if(e!=c)b+=1.;if(dd-d>.028)b+=1.;f+=max(0.,.55-dot(n,nn(q)));}}return vec3(min(1.,a/2.5),min(1.,b/3.),min(1.,f/2.));}
   void main(){vec4 o=vec4(0.);{${body}}gl_FragColor=o;}`});this.qm.set(body,m)}
  const u=m.uniforms;u.tB.value=b.b&&b.b.texture;u.tN.value=b.n&&b.n.texture;u.tA.value=b.a&&b.a.texture;u.tD.value=b.d&&b.d.texture;u.px.value.set(1/w,1/h);u.res.value.set(w,h);for(const k in un)u[k].value=typeof un[k]==='number'?un[k]:un[k].length===3?new THREE.Vector3(...un[k]):new THREE.Vector2(...un[k]);this.q.material=m;
  const t=new THREE.WebGLRenderTarget(w,h),old=r.getRenderTarget();r.setRenderTarget(t);r.setClearColor(0,0);r.clear();r.render(this.qs,this.qc);const d=new Uint8ClampedArray(w*h*4);r.readRenderTargetPixels(t,0,0,w,h,d);r.setRenderTarget(old);t.dispose();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(d.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);return c}
}
export {assemble,THREE,U};
