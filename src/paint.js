// Paint on skin. A stroke is kept as where it was drawn on its part, so it stays put when the part is moved, stretched or
// handed to somebody else. For looking at, strokes are laid into a fine grid of paint that exists only close to painted skin.
// part.paint = [{t,c,d,f,r,g,s,k,a,m,v,o,q}]  t: tool, c d: colors, f: finish, r: radius, g: order, s: seed, k: stamp, a: turn,
// m: on both sides, v: on one twin only (1 or 2), o: keep to this part, q: the points
import {add,sub,mul,mad,dot,cross,len,norm,lerp,clamp,tp,td,tip,rng} from './vec.js';
import {axNear} from './assemble.js';import {STAMPS,stampArt} from './stamps.js';
export const TOOLS={brush:'Brush',spray:'Spray',spots:'Spots',stripes:'Stripes',stamp:'Stamp',fill:'Whole part',rub:'Rub out'};
export const FINISH=['Paint','Metal','Glow'];
export const ROOM=6000; // points a creature can carry
const T=8,N=7,W=128,MAX=22000,AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',ZA=new Map([...AZ].map((c,i)=>[c,i]));
const axAt=(ax,s)=>{const n=ax.length-1;if(n<=0)return ax[0]||[0,0,0];const d=clamp(s)*n,i=Math.min(n-1,d|0);return lerp(ax[i],ax[i+1],d-i)};
const two=v=>{v=clamp(Math.round(v),0,4095);return AZ[v>>6]+AZ[v&63]},one=(q,i)=>((ZA.get(q[i])||0)<<6)|(ZA.get(q[i+1])||0);
// a place on a part: how far along, and how far from the middle there
export const pack=(I,w)=>{const l=tip(I.M,w),s=axNear(I.ctx.axis,l),o=sub(l,axAt(I.ctx.axis,s));return two(s*4095)+o.map(v=>two((v+2)*1023.75)).join('')};
export const unpack=(I,q,flip)=>{const o=[];for(let i=0;i+8<=q.length;i+=8){const a=axAt(I.ctx.axis,one(q,i)/4095),l=[0,1,2].map(k=>a[k]+one(q,i+2+k*2)/1023.75-2);if(flip)l[0]=-l[0];o.push(tp(I.M,l))}return o};
export const points=G=>G.parts.reduce((n,p)=>n+(p.paint||[]).reduce((m,s)=>m+s.q.length/8,0),0);
export const last=G=>G.parts.reduce((n,p)=>(p.paint||[]).reduce((m,s)=>Math.max(m,s.g),n),0);
export const wipe=(G,id)=>{let n=0;for(const p of G.parts)if(p.paint&&(id==null||p.id===id)){delete p.paint;n++}return n};
export const paintKey=G=>{let k='';for(const p of G.parts)if(p.paint&&p.paint.length)k+=p.id+JSON.stringify(p.paint);return k};
// what came in from a link
export function cleanPaint(L,room){const o=[],col=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,n=(v,d,a,b)=>Number.isFinite(+v)?clamp(+v,a,b):d;for(const s of Array.isArray(L)?L.slice(0,400):[]){if(!s||!Object.hasOwn(TOOLS,s.t)||typeof s.q!=='string'||!/^[\w-]*$/.test(s.q))continue;const q=s.q.slice(0,Math.min(s.q.length>>3,room.n)*8);if(!q)continue;if(s.t==='stamp'&&!Object.hasOwn(STAMPS,s.k))continue;room.n-=q.length/8;const e={t:s.t,c:col(s.c,'#c8283a'),r:n(s.r,.05,.004,1),g:n(s.g,1,1,1e6)|0,s:n(s.s,1,0,1e6)|0,q};if(s.d)e.d=col(s.d,'#f4ead0');if(n(s.f,0,0,2)|0)e.f=n(s.f,0,0,2)|0;if(s.t==='stamp'){e.k=s.k;if(s.a)e.a=n(s.a,0,-7,7)}if(s.m)e.m=1;if(s.v===1||s.v===2)e.v=s.v;if(s.o)e.o=1;o.push(e)}return o}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hs=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-61);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const ns=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-a),v=f(y-b),w=f(z-c),m=(p,q,t)=>p+(q-p)*t;return m(m(m(hs(a,b,c),hs(a+1,b,c),u),m(hs(a,b+1,c),hs(a+1,b+1,c),u),v),m(m(hs(a,b,c+1),hs(a+1,b,c+1),u),m(hs(a,b+1,c+1),hs(a+1,b+1,c+1),u),v),w)};
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
// which way is up for a stamp on skin that faces n. up is the world's up, so faces are never on their side unless turned
export const frame=(M,n,a,flip)=>{let up=[0,1,0];if(Math.abs(n[1])>.9)up=norm([0,0,n[1]>0?-1:1]);let Y=norm(mad(up,n,-dot(up,n))),X=cross(Y,n);if(flip)X=mul(X,-1);const c=Math.cos(a),s=Math.sin(a);return[add(mul(X,c),mul(Y,s)),add(mul(Y,c),mul(X,-s))]};
export class Paint{
 constructor(A,B,o={}){this.A=A;this.B=B;this.max=MAX;this.dirty=new Set();this.fresh=true;const d=o.from;if(d){Object.assign(this,{vs:d.vs,n:d.n,rows:d.rows,ix:d.ix,used:d.used,C:d.C,F:d.F,regs:new Map(d.regs.map(r=>[r.i,r]))});return}
  // finer paint on a small creature, so that a face on a mouse is as sharp as one on a whale
  if(o.vs)this.vs=o.vs;else{const s=B.skin,P=s.pos;let a=0;for(let i=0;i<s.idx.length;i+=3){const x=s.idx[i]*3,y=s.idx[i+1]*3,z=s.idx[i+2]*3,u=[P[y]-P[x],P[y+1]-P[x+1],P[y+2]-P[x+2]],v=[P[z]-P[x],P[z+1]-P[x+1],P[z+2]-P[x+2]];a+=len(cross(u,v))/2}this.vs=clamp(Math.sqrt(1.8*a/10000)/N,.0022,.0065)*(o.draft?2.4:1)}
  this.blank()}
 blank(){this.regs=new Map();this.n=0;this.rows=0;this.C=null;this.ix=new Uint32Array(4096);this.used=1024;this.full=false;this.keep=new Map();this.g=null;this.dirty.clear();this.fresh=true;this.grow(1)}
 // all that is needed to show it, or to go on painting later
 out(){return{vs:this.vs,n:this.n,rows:this.rows,ix:this.ix,used:this.used,C:this.C,F:this.F,regs:[...this.regs.values()].filter(Boolean)}}
 grow(k){const r=Math.max(this.rows+1,k),C=new Uint8Array(W*W*T*r*4),F=new Uint8Array(W*W*T*r*2);if(this.C){C.set(this.C);F.set(this.F)}this.C=C;this.F=F;this.rows=r;this.fresh=true}
 // the painted ground of one part: which little cubes its skin passes through, and its corners sorted for finding the nearest
 by(){if(!this.vs_){const w=this.B.skin.who,l=this.vs_=this.A.insts.map(()=>[]);for(let i=0;i<w.length;i+=2)l[w[i]|0]&&l[w[i]|0].push(i/2)}return this.vs_}
 reg(i){let R=this.regs.get(i);if(R!==undefined)return R;const s=this.B.skin,P=s.pos,w=s.who,cs=this.vs*N,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],t=[];
  if(!this.tri){this.tri=this.A.insts.map(()=>[]);for(let k=0;k<s.idx.length;k+=3){const a=s.idx[k],o=w[a*2]|0;this.tri[o]&&this.tri[o].push(k);for(let j=0;j<3;j++){const v=s.idx[k+j],b=w[v*2+1]|0;if(b!==o&&s.info[v*4]>.008){this.tri[b]&&this.tri[b].push(k);break}}}}
  for(const k of this.tri[i])for(let j=0;j<3;j++){const v=s.idx[k+j]*3;for(let c=0;c<3;c++){if(P[v+c]<lo[c])lo[c]=P[v+c];if(P[v+c]>hi[c])hi[c]=P[v+c]}}
  if(lo[0]>hi[0]){this.regs.set(i,null);return null}
  const pad=this.vs*2,o=lo.map(v=>v-pad),D=[0,1,2].map(c=>Math.floor((hi[c]+pad-o[c])/cs)+1),near=new Uint8Array(D[0]*D[1]*D[2]),m=this.vs*1.6;
  for(const k of this.tri[i]){const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let j=0;j<3;j++){const v=s.idx[k+j]*3;for(let c=0;c<3;c++){a[c]=Math.min(a[c],P[v+c]);b[c]=Math.max(b[c],P[v+c])}}const q=a.map((v,c)=>Math.max(0,Math.floor((v-m-o[c])/cs))),e=b.map((v,c)=>Math.min(D[c]-1,Math.floor((v+m-o[c])/cs)));for(let z=q[2];z<=e[2];z++)for(let y=q[1];y<=e[1];y++)for(let x=q[0];x<=e[0];x++)near[x+D[0]*(y+D[1]*z)]=1}
  const need=Math.ceil(near.length/4);while((this.used+need)*4>this.ix.length){const n=new Uint32Array(this.ix.length*2);n.set(this.ix);this.ix=n;this.fresh=true}
  R={i,o,D,near,off:this.used,cs};this.used+=need;const f=new Float32Array(this.ix.buffer,i*32,3);f[0]=o[0];f[1]=o[1];f[2]=o[2];this.ix.set([R.off,...D,0],i*8+3);this.head=true;this.regs.set(i,R);return R}
 nearest(i,p){let K=this.hash||(this.hash=new Map()),g=K.get(i);const c=.04,P=this.B.skin.pos,L=this.by()[i];if(!g){g=new Map();for(const v of L){const k=Math.floor(P[v*3]/c)+','+Math.floor(P[v*3+1]/c)+','+Math.floor(P[v*3+2]/c),l=g.get(k);l?l.push(v):g.set(k,[v])}K.set(i,g)}
  let b=-1,e=1e9;const q=p.map(v=>Math.floor(v/c)),see=v=>{const x=P[v*3]-p[0],y=P[v*3+1]-p[1],z=P[v*3+2]-p[2],d=x*x+y*y+z*z;if(d<e){e=d;b=v}};for(let r=0;r<4;r++){for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++){if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))<r)continue;const l=g.get((q[0]+x)+','+(q[1]+y)+','+(q[2]+z));if(l)for(const v of l)see(v)}if(b>=0&&Math.sqrt(e)<=c*r)break}if(b<0)for(const v of L)see(v);return b}
 // onto the skin, whatever shape the part has now
 snap(i,p){const v=this.nearest(i,p);if(v<0)return null;const s=this.B.skin,q=[s.pos[v*3],s.pos[v*3+1],s.pos[v*3+2]],n=[s.nor[v*3],s.nor[v*3+1],s.nor[v*3+2]];return{p:len(sub(q,p))>.05?q:mad(p,n,-dot(sub(p,q),n)),n}}
 // laying it on
 spec(st,i){const I=this.A.insts[i],R=Math.max(.003,st.r*I.M.s),c=rgb(st.c),d=rgb(st.d||'#f4ead0'),f=st.f|0;return{st,i,R,c,d,F:[f===1?255:0,f===2?255:0],rub:st.t==='rub',on:this.A.insts.map((J,j)=>j).filter(j=>j===i||(!st.o&&(this.A.insts[j].pi===i||I.pi===j)))}}
 brick(R,x,y,z){const k=x+R.D[0]*(y+R.D[1]*z);if(!R.near[k])return-1;const a=R.off*4+k;let b=this.ix[a];if(!b){if(this.n>=this.max){this.full=true;return-1}if(this.n>=this.rows*256)this.grow(this.rows*2);b=this.ix[a]=++this.n;this.head=true;if(R.base)this.flood(b-1,R.base)}return b-1}
 // a whole part in one color needs no squares of its own, only a note in the table
 flood(b,v){const B=this.at(b),c=[v&255,v>>8&255,v>>16&255,255],f=v>>>24,F=[f===2?255:0,f===3?255:0];for(let r=0;r<T;r++)for(let s=0;s<T;s++)for(let u=0;u<T;u++){const w=B[0]+u+W*(B[1]+s+W*(B[2]+r));this.C.set(c,w*4);this.F.set(F,w*2)}this.dirty.add(b)}
 note(R,v){R.base=v;this.ix[R.i*8+7]=v;this.head=true}
 fill(S,i){const R=this.reg(i);if(!R)return;const v=(S.c[0]|S.c[1]<<8|S.c[2]<<16|((S.st.f|0)+1)<<24)>>>0;if(!this.keep.has('b'+i))this.keep.set('b'+i,R.base||0);const n=R.D[0]*R.D[1]*R.D[2];for(let k=0;k<n;k++){const b=this.ix[R.off*4+k];if(!b)continue;if(!this.keep.has(b-1)){const K=this.copy([b-1]).get(b-1);K.v=new Uint8Array(512).fill(255);this.keep.set(b-1,K)}this.flood(b-1,v)}this.note(R,v)}
 at(b){return[(b&15)*T,((b>>4)&15)*T,(b>>8)*T]}
 // everything one pass of the brush touches is laid on once, however often it is gone over
 group(g){if(this.g!==g){this.g=g;this.keep=new Map()}}
 // cov(q): how much paint lands on q, and which color
 lay(S,lo,hi,cov,cen){for(const j of S.on){const R=this.reg(j);if(!R)continue;const a=[0,1,2].map(c=>Math.max(0,Math.floor((lo[c]-R.o[c])/R.cs-.2))),e=[0,1,2].map(c=>Math.min(R.D[c]-1,Math.floor((hi[c]-R.o[c])/R.cs)));
   for(let z=a[2];z<=e[2];z++)for(let y=a[1];y<=e[1];y++)for(let x=a[0];x<=e[0];x++){if(!R.near[x+R.D[0]*(y+R.D[1]*z)])continue;const o=[R.o[0]+x*R.cs,R.o[1]+y*R.cs,R.o[2]+z*R.cs];if(cen&&cen(o[0]+R.cs/2,o[1]+R.cs/2,o[2]+R.cs/2)>R.cs*.87)continue;let b=-1,K=null,B=null,hit=false;const vs=this.vs;
     for(let k=0;k<T;k++)for(let v=0;v<T;v++)for(let u=0;u<T;u++){const q=cov(o[0]+u*vs,o[1]+v*vs,o[2]+k*vs);if(!q||q[0]<=.004)continue;
      if(b<0){b=S.rub&&!R.base?this.ix[R.off*4+x+R.D[0]*(y+R.D[1]*z)]-1:this.brick(R,x,y,z);if(b<0){k=v=T;break}B=this.at(b);K=this.keep.get(b);if(!K){K={C:new Uint8Array(2048),F:new Uint8Array(1024),v:new Uint8Array(512)};for(let r=0;r<T;r++)for(let s=0;s<T;s++){const w=B[0]+W*(B[1]+s+W*(B[2]+r)),h=(r*T+s)*T;K.C.set(this.C.subarray(w*4,(w+T)*4),h*4);K.F.set(this.F.subarray(w*2,(w+T)*2),h*2)}this.keep.set(b,K)}}
      const h=(k*T+v)*T+u,al=Math.min(255,q[0]*255+.5|0);if(al<=K.v[h])continue;K.v[h]=al;hit=true;const w=B[0]+u+W*(B[1]+v+W*(B[2]+k)),t=al/255,c=q[1]||S.c,on=S.rub?0:1;for(let s=0;s<3;s++)this.C[w*4+s]=K.C[h*4+s]*(1-t)+c[s]*t*on+.5;this.C[w*4+3]=K.C[h*4+3]*(1-t)+255*t*on+.5;for(let s=0;s<2;s++)this.F[w*2+s]=K.F[h*2+s]*(1-t)+S.F[s]*t*on+.5}
     if(hit)this.dirty.add(b)}}}
 // squares as they are now, and putting such a set back
 copy(ids){const o=new Map();for(const b of ids){if(typeof b==='string'){o.set(b,this.regs.get(+b.slice(1)).base||0);continue}const B=this.at(b),K={C:new Uint8Array(2048),F:new Uint8Array(1024)};for(let r=0;r<T;r++)for(let s=0;s<T;s++){const w=B[0]+W*(B[1]+s+W*(B[2]+r)),h=(r*T+s)*T;K.C.set(this.C.subarray(w*4,(w+T)*4),h*4);K.F.set(this.F.subarray(w*2,(w+T)*2),h*2)}o.set(b,K)}return o}
 undo(){this.paste(this.keep);this.keep=new Map()}
 paste(M){for(const[b,K]of M){if(typeof b==='string'){this.note(this.regs.get(+b.slice(1)),K);continue}const B=this.at(b);for(let r=0;r<T;r++)for(let s=0;s<T;s++){const w=B[0]+W*(B[1]+s+W*(B[2]+r)),h=(r*T+s)*T;this.C.set(K.C.subarray(h*4,(h+T)*4),w*4);this.F.set(K.F.subarray(h*2,(h+T)*2),w*2)}this.dirty.add(b)}}
 // from a to b, u: how far along the stroke a is
 run(S,a,b,u=0){const d=sub(b,a),L=dot(d,d),l=Math.sqrt(L),R=S.R,t=S.st.t,E=Math.max(this.vs*1.5,R*(t==='rub'?.3:.14)),sd=S.st.s%97,pad=R*1.1+this.vs,lo=[0,1,2].map(c=>Math.min(a[c],b[c])-pad),hi=[0,1,2].map(c=>Math.max(a[c],b[c])+pad),out=[0,null],F=9/Math.max(R,.02),bw=R*.95;
  this.lay(S,lo,hi,(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];let k=L>0?(px*d[0]+py*d[1]+pz*d[2])/L:0;k=k<0?0:k>1?1:k;const e=Math.sqrt((px-d[0]*k)**2+(py-d[1]*k)**2+(pz-d[2]*k)**2);if(e>=R*1.1)return null;
   if(t==='spray'){const f=1-e/R;if(f<=0)return null;const g=hs(Math.round(x*420),Math.round(y*420),Math.round(z*420));out[0]=Math.min(1,f*f*1.5)*(.62+.38*g)+(g>.93&&f>.04?.45:0);out[0]=Math.min(.96,out[0]);return out}
   if(t!=='stripes'&&e<R*.7-E){out[0]=1;return out}const wob=(ns(x*F+sd,y*F,z*F)-.5)*.2*R,q=1-ss(R-E,R,e+Math.max(0,wob));
   if(t==='stripes'){const h=(u+l*k+(ns(x*2.2/R+sd,y*2.2/R,z*2.2/R)-.5)*R*.8)/bw,tri=Math.abs(h-Math.floor(h)-.5)*2,w=.62*(1-(e/R)**2*.95);out[0]=q*(1-ss(w-.12,w+.06,tri));return out}
   out[0]=q;return out},(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];let k=L>0?(px*d[0]+py*d[1]+pz*d[2])/L:0;k=k<0?0:k>1?1:k;return Math.sqrt((px-d[0]*k)**2+(py-d[1]*k)**2+(pz-d[2]*k)**2)-R*1.1})}
 dot(S,p,r){const F=6/r,sd=S.st.s%97,pad=r*1.25,E=Math.max(this.vs*1.5,r*.12),out=[0,null];this.lay(S,p.map(v=>v-pad),p.map(v=>v+pad),(x,y,z)=>{const e=Math.hypot(x-p[0],y-p[1],z-p[2])+(ns(x*F/3+sd,y*F/3,z*F/3)-.5)*r*.45;if(e>=r)return null;out[0]=1-ss(r-E,r,e);return out})}
 stamp(S,p,n){const art=stampArt(S.st.k);if(!art)return;const[X,Y]=frame(this.A.insts[S.i].M,n,S.st.a||0,S.flip),R=S.R,pad=R*1.45,z=art.n,out=[0,[0,0,0]];
  this.lay(S,p.map(v=>v-pad),p.map(v=>v+pad),(x,y,w)=>{const q0=x-p[0],q1=y-p[1],q2=w-p[2],h=q0*n[0]+q1*n[1]+q2*n[2];if(h>R*.5||h<-R*.8)return null;const u=((q0*X[0]+q1*X[1]+q2*X[2])/R*.5+.5)*z-.5,v=(.5-(q0*Y[0]+q1*Y[1]+q2*Y[2])/R*.5)*z-.5;if(u<0||v<0||u>=z-1||v>=z-1)return null;const i=u|0,j=v|0,f=u-i,g=v-j,D=art.d;let A=0,B=0;for(const[k,m]of[[j*z+i,(1-f)*(1-g)],[j*z+i+1,f*(1-g)],[(j+1)*z+i,(1-f)*g],[(j+1)*z+i+1,f*g]]){A+=D[k*2]*m;B+=D[k*2+1]*m}if(A<2)return null;const e=B/A;for(let k=0;k<3;k++)out[1][k]=S.c[k]*(1-e)+S.d[k]*e;out[0]=ss(.25,.75,A/255);return out})}
 // a whole stroke, already on the skin
 stroke(S,P){const st=S.st;if(st.t==='fill')return this.fill(S,S.i);if(st.t==='stamp'){for(const h of P)this.stamp(S,h.p,h.n);return}if(st.t==='spots'){P.forEach((h,k)=>this.dot(S,h.p,S.R*spotR(st.s,k)));return}if(P.length===1)return this.run(S,P[0].p,P[0].p,0);let u=0;for(let i=1;i<P.length;i++){this.run(S,P[i-1].p,P[i].p,u);u+=len(sub(P[i].p,P[i-1].p))}}
 // everything the creature has on it, in the order it was painted
 list(){const L=[];this.A.insts.forEach((I,i)=>{if(I.p.v||I.off||!I.p.paint)return;for(const st of I.p.paint)if(!st.v||st.v===(I.m?2:1)){L.push([st,i,false]);if(st.m&&!I.p.mirror)L.push([st,i,true])}});return L.sort((a,b)=>a[0].g-b[0].g)}
 one([st,i,flip]){this.group(st.g);const S=this.spec(st,i);S.flip=flip!==!!this.A.insts[i].m;const P=unpack(this.A.insts[i],st.q,flip).map(p=>this.snap(i,p)).filter(Boolean);if(P.length)this.stroke(S,P)}
 all(){const L=this.list();for(const e of L)this.one(e);this.keep=new Map();this.g=null;if(this.full&&this.vs<.012){this.vs*=1.35;this.blank();return this.all()}return this}
 // the paint on part i at p, 0 to 1, or null
 look(i,p){const R=this.regs.get(i);if(!R)return null;const g=[0,1,2].map(c=>(p[c]-R.o[c])/this.vs),b=g.map(v=>Math.floor(v/N));if(b.some((v,c)=>v<0||v>=R.D[c]))return null;const k=this.ix[R.off*4+b[0]+R.D[0]*(b[1]+R.D[1]*b[2])],v=R.base;if(!k)return v?{a:1,c:[v&255,v>>8&255,v>>16&255].map(x=>x/255),f:[v>>>24===2?1:0,v>>>24===3?1:0]}:null;const B=this.at(k-1),q=g.map((v,c)=>Math.min(T-1,Math.round(v-b[c]*N))),w=(B[0]+q[0]+W*(B[1]+q[1]+W*(B[2]+q[2]))),a=this.C[w*4+3];return a?{a:a/255,c:[0,1,2].map(s=>Math.min(1,this.C[w*4+s]/a)),f:[this.F[w*2]/a,this.F[w*2+1]/a]}:null}
}
// what a builder hands over along with the body
export const bake=(A,B,draft)=>{if(!A.insts.some(I=>I.p.paint&&I.p.paint.length&&!I.p.v))return;try{B.paint=new Paint(A,B,{draft}).all().out();B.paint.key=paintKey(A.G)}catch(e){console.error(e)}};
export const spotR=(s,k)=>{const h=hs(s,k,7);return.16+.2*h*h+.06*hs(k,s,3)};
// fewer points, same line
export function thin(P,e){if(P.length<3)return P;let b=0,m=0;const a=P[0].p,d=sub(P[P.length-1].p,a),L=dot(d,d)||1e-12;for(let i=1;i<P.length-1;i++){const v=sub(P[i].p,a),t=clamp(dot(v,d)/L),k=len(sub(v,mul(d,t)));if(k>m){m=k;b=i}}return m<e?[P[0],P[P.length-1]]:[...thin(P.slice(0,b+1),e).slice(0,-1),...thin(P.slice(b),e)]}
// a hand with a brush: follows the pointer over the skin and leaves strokes behind
export class Hand{
 constructor(C,o){this.C=C;this.o=o;this.g=o.g;this.runs=[];this.cur=null;C.group(this.g)}
 start(h){const I=this.C.A.insts[h.i],o=this.o,st={t:o.t,c:o.c,r:+(o.R/I.M.s).toFixed(4),g:this.g,s:o.s};if(o.t==='stamp'){st.k=o.k;st.d=o.d;if(o.a)st.a=+o.a.toFixed(2)}if(o.f&&o.t!=='rub')st.f=o.f;if(o.only)st.o=1;if(I.p.mirror){if(!o.both)st.v=I.m?2:1}else if(o.both)st.m=1;
  const C=this.C,S=C.spec(st,h.i),mates=[];S.flip=!!I.m;C.A.insts.forEach((J,j)=>{if(J.p.id!==I.p.id||J.p.v)return;if(j!==h.i&&!st.v){const s=C.spec(st,j);s.flip=!!J.m;mates.push([s,j,false])}if(st.m){const s=C.spec(st,j);s.flip=!J.m;mates.push([s,j,true])}});this.cur={st,S,i:h.i,P:[],u:0,mates,walk:0,n:0};this.runs.push(this.cur)}
 each(p,n,f){const c=this.cur;f(c.S,{p,n},'me');const q=pack(this.C.A.insts[c.i],p);c.mates.forEach(([S,j,flip],k)=>{const h=this.C.snap(j,unpack(this.C.A.insts[j],q,flip)[0]);if(h)f(S,h,k)})}
 to(h){const o=this.o,C=this.C;if(o.t==='fill'){if(this.cur&&this.cur.i===h.i)return;C.undo();this.runs=[];this.start(h);this.cur.P=[h];C.fill(this.cur.S,h.i);for(const[S,j]of this.cur.mates)C.fill(S,j);return}if(o.t==='stamp'){C.undo();this.runs=[];this.start(h);this.cur.P=[h];this.each(h.p,h.n,(S,q)=>C.stamp(S,q.p,q.n));return}
  let c=this.cur;const far=c&&c.P.length&&len(sub(c.at||h.p,h.p))>Math.max(o.R*3,.12);if(!c||c.i!==h.i||far){this.start(h);c=this.cur}
  if(o.t==='spots'){const d=c.at?len(sub(h.p,c.at)):0;c.at=h.p;c.walk+=d;const step=o.R*.42;let k=c.n?Math.floor(c.walk/step):3;if(c.n&&!k)return;c.walk-=c.n?k*step:0;k=Math.min(k,8);const X=norm(cross(Math.abs(h.n[1])<.9?[0,1,0]:[1,0,0],h.n)),Y=cross(h.n,X);while(k-->0)for(let t=0;t<9;t++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*o.R*.85,q=C.snap(c.i,add(h.p,add(mul(X,Math.cos(a)*r),mul(Y,Math.sin(a)*r)))),w=o.R*spotR(c.st.s,c.n);if(!q||this.runs.some(z=>z.P.some((s,m)=>len(sub(s.p,q.p))<(w+o.R*spotR(z.st.s,m))*1.15)))continue;c.P.push(q);c.n++;this.each(q.p,q.n,(S,e)=>C.dot(S,e.p,S.R*spotR(c.st.s,c.n-1)));break}return}
  const was=c.P[c.P.length-1];if(was&&len(sub(was.p,h.p))<Math.min(o.R*.12,.006))return;const pre=c.last||{};c.last={};this.each(h.p,h.n,(S,q,k)=>{C.run(S,pre[k]||q.p,q.p,c.u);c.last[k]=q.p});if(was)c.u+=len(sub(h.p,was.p));c.P.push(h);c.at=h.p}
 // what to keep: [part id, stroke]
 end(){const o=[];for(const c of this.runs){if(!c.P.length)continue;const I=this.C.A.insts[c.i],P=c.st.t==='spots'||c.st.t==='stamp'?c.P:thin(c.P,Math.max(.0012,this.o.R*.05));o.push([I.p.id,{...c.st,q:P.map(h=>pack(I,h.p)).join('')}])}this.C.keep=new Map();this.C.g=null;return o}
}
