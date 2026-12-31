// Clothes. They are cut to the finished creature after it is built, so one that wears nothing is exactly the creature it always was.
// G.wear = [{id,k,at,...}]. at: the part it is on, or nothing for wherever it suits. Bones for hanging cloth are added behind the creature's own.
import {add,sub,mul,mad,dot,cross,len,norm,lerp,mix,clamp,smooth,mv,tp,td,rotAxis,mm,rx,ry,rz,rng,spline} from './vec.js';
import {packPrims,sample,grad} from './field.js';
import {WEAR} from './clothes.js';
const TAU=Math.PI*2,UP=[0,1,0],DN=[0,-1,0];
// what a surface is made of: how rough, how much metal, which weave
export const MATS={cotton:[.85,0,0],wool:[.95,0,1],tweed:[.95,0,2],satin:[.32,0,3],leather:[.5,0,4],felt:[.95,0,5],straw:[.8,0,6],metal:[.24,1,7],rubber:[.22,0,8],velvet:[.85,0,9],glass:[.05,0,10],pearl:[.18,.15,8],glow:[.4,0,11]};
export const WPAT={plain:'Plain',stripes:'Stripes',hoops:'Hoops',checks:'Checks',dots:'Dots',argyle:'Argyle',tartan:'Tartan'};const WP=Object.keys(WPAT);
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
const blend=l=>{const m=new Map();for(const[w,k]of l)if(w&&k>0)for(let j=0;j<4;j++)if(w[1][j]>0)m.set(w[0][j],(m.get(w[0][j])||0)+w[1][j]*k);const e=[...m].sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const x of e)s+=x[1];const i=[0,0,0,0],v=[0,0,0,0];e.forEach((x,j)=>{i[j]=x[0];v[j]=x[1]/(s||1)});if(!e.length)v[0]=1;return[i,v]};
const one=b=>[[b,0,0,0],[1,0,0,0]];
/* ---- the creature, as a tailor sees it ---- */
class Body{
 constructor(A,B){this.A=A;this.s=B.skin;this.F=packPrims(A.prims.map(p=>({...p})),A.parts);const w=this.s.who,by=this.by=A.insts.map(()=>[]);for(let i=0;i<w.length/2;i++){const l=by[w[i*2]|0];l&&l.push(i)}this.lofts=new Map();this.heads=new Map()}
 p(i){const q=this.s.pos;return[q[i*3],q[i*3+1],q[i*3+2]]}
 w(i){const a=this.s.si,b=this.s.sw;i*=4;return[[a[i],a[i+1],a[i+2],a[i+3]],[b[i],b[i+1],b[i+2],b[i+3]]]}
 d(p){return this.F.n?sample(this.F,p[0],p[1],p[2]):9}
 // clear of the skin by at least m
 out(p,m=.01,dir){const g=[0,0,0];for(let i=0;i<14;i++){const e=this.d(p);if(e>=m-.001)break;if(dir)p=mad(p,dir,Math.max(.004,(m-e)*.8));else{grad(this.F,p[0],p[1],p[2],this.F.all,this.F.all.length,.012,g);p=mad(p,g,Math.min(.06,m-e))}}return p}
 // on the skin, from either side
 on(p,m=.01){const g=[0,0,0];for(let i=0;i<14;i++){const e=this.d(p)-m;if(Math.abs(e)<.0015)break;grad(this.F,p[0],p[1],p[2],this.F.all,this.F.all.length,.012,g);p=mad(p,g,-clamp(e,-.05,.05))}return p}
 near(p,idx){let b=-1,e=1e9;const q=this.s.pos;for(const i of this.by[idx]){const x=q[i*3]-p[0],y=q[i*3+1]-p[1],z=q[i*3+2]-p[2],d=x*x+y*y+z*z;if(d<e){e=d;b=i}}return b}
 axis(idx){const c=this.A.insts[idx].ctx;return c.axis.map(p=>c.w(p))}
 body(idx){const k='b'+idx;if(!this.lofts.has(k)){const a=this.axis(idx),T=norm(sub(a[a.length-1],a[0])),up=Math.abs(T[1])>.72;const L=new Loft(this,idx,a,up?[0,0,1]:UP);L.stands=up;this.lofts.set(k,L)}return this.lofts.get(k)}
 neck(idx){const k='n'+idx;if(!this.lofts.has(k)){const h=this.A.heads.find(h=>h.part===idx);let L=null;if(h){const P=[h.neck[0],h.neck[1],h.head].map(b=>this.A.bones[b].p);L=new Loft(this,idx,P,[0,-.55,.7],18,40)}this.lofts.set(k,L)}return this.lofts.get(k)}
 limb(idx){const k='l'+idx;if(!this.lofts.has(k))this.lofts.set(k,new Loft(this,idx,this.axis(idx),[0,.2,1],30,28));return this.lofts.get(k)}
 head(idx){if(this.heads.has(idx))return this.heads.get(idx);const A=this.A,I=A.insts[idx],e=A.heads.find(h=>h.part===idx),X=norm(td(I.M,[1,0,0])),Y=norm(td(I.M,UP)),Z=norm(td(I.M,[0,0,1]));let V=this.by[idx],b=e?e.head:-1;if(!V.length){this.heads.set(idx,null);return null}
  const top=i=>this.s.si[i*4+[0,1,2,3].reduce((m,j)=>this.s.sw[i*4+j]>this.s.sw[i*4+m]?j:m,0)];if(e){const v=V.filter(i=>top(i)===b);if(v.length>20)V=v}
  const q=V.map(i=>this.p(i));let C=e?A.bones[b].p:mul(q.reduce(add,[0,0,0]),1/q.length);const loc=q.map(p=>{const d=sub(p,C);return[dot(d,X),dot(d,Y),dot(d,Z)]});
  const xs=loc.filter(l=>l[2]>-.2&&l[2]<.12*I.M.s+.04).map(l=>Math.abs(l[0])).sort((a,b)=>a-b),w=Math.max(.03,xs[xs.length*.96|0]||.1);let cy=-1e9;for(const l of loc)if(Math.abs(l[0])<w*.45&&Math.abs(l[2])<w*.5&&l[1]>cy)cy=l[1];if(cy<-1e8)cy=Math.max(...loc.map(l=>l[1]));
  if(b<0){let m=1e9;V.forEach((i,j)=>{const l=loc[j],d=Math.hypot(l[0],l[1]-cy,l[2]);if(d<m){m=d;b=top(i)}})}
  const eyes=A.eyes.filter(y=>!A.insts[y.part].off&&(y.part===idx||A.insts[y.part].pi===idx)&&y.kind!==9);
  let h=w*.55;const et=eyes.map(y=>dot(sub(y.c,C),Y)+y.r*1.75).filter(v=>v<cy-w*.12);if(et.length)h=Math.min(h,cy-Math.max(...et));h=clamp(h,w*.16,w*.6);
  const N=32,rad=new Array(N).fill(0);loc.forEach(l=>{if(Math.abs(l[1]-(cy-h))>h*.55+.008)return;const r=Math.hypot(l[0],l[2]),a=((Math.atan2(l[0],l[2])/TAU+1)*N+.5|0)%N;if(r>rad[a])rad[a]=r});const got=rad.filter(v=>v>0).sort((a,b)=>a-b),md=Math.max(w*.62,got[got.length>>1]||w);for(let i=0;i<N;i++)rad[i]=clamp(rad[i]||md,md*.8,md*1.28);let R=hull(rad);R=ringBlur(ringBlur(R));const m=R.reduce((a,b)=>a+b)/N,shape=a=>{const f=((a/TAU%1)+1)%1*N,i=f|0;return mix(R[i%N],R[(i+1)%N],f-i)/m};
  // eyes on the very top: the hat sits smaller, behind them
  let hr=m*1.03+.004,ho=mad(C,Y,cy-h);if(eyes.some(y=>{const d=sub(y.c,C);return dot(d,Y)+y.r>=cy-w*.12&&dot(d,Z)>-w*.1})){hr*=.6;ho=mad(mad(C,Y,cy-Math.min(h,w*.2)),Z,-w*.55)}
  let tip=null,tz=-1e9;loc.forEach((l,j)=>{const v=l[2]-Math.abs(l[0])*.8;if(v>tz){tz=v;tip=q[j]}});
  const r={idx,b,C,X,Y,Z,w,cy,h,R:hr,shape,eyes,tip:mad(tip,X,-dot(sub(tip,C),X)),o:ho,W:one(b)};this.heads.set(idx,r);return r}
}
const ringBlur=r=>r.map((v,i)=>v*.5+(r[(i+1)%r.length]+r[(i+r.length-1)%r.length])*.25);
// a cloth bridges hollows: the outline a string would make round these radii
function hull(r){const N=r.length,P=r.map((v,i)=>[Math.cos(i/N*TAU)*v,Math.sin(i/N*TAU)*v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),X=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=L=>{const h=[];for(const p of L){while(h.length>1&&X(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h},H=[...half(P),...half([...P].reverse())];
 return r.map((v,i)=>{const c=Math.cos(i/N*TAU),s=Math.sin(i/N*TAU);let b=v;for(let j=0;j<H.length;j++){const a=H[j],q=H[(j+1)%H.length],ex=q[0]-a[0],ey=q[1]-a[1],D=c*ey-s*ex;if(Math.abs(D)<1e-9)continue;const t=(a[0]*ey-a[1]*ex)/D,u=(a[0]*s-a[1]*c)/D;if(t>0&&u>=-1e-6&&u<=1+1e-6&&t>b)b=t}return b})}
// how far the skin is from the middle of a part, all the way round and all the way along
class Loft{
 constructor(S,idx,pts,ref,nt=44,nq=48){this.S=S;this.idx=idx;this.nt=nt;this.nq=nq;const N=this.N=49,P=this.P=[],T=this.T=[],U=this.U=[],V=this.V=[];for(let i=0;i<N;i++)P.push(spline(pts,i/(N-1)).slice(0,3));for(let i=0;i<N;i++){const t=norm(sub(P[Math.min(N-1,i+2)],P[Math.max(0,i-2)]));let u=mad(ref,t,-dot(ref,t));if(len(u)<.05)u=U[i-1]||[1,0,0];u=norm(u);T.push(t);U.push(u);V.push(cross(t,u))}
  this.len=0;for(let i=1;i<N;i++)this.len+=len(sub(P[i],P[i-1]));const raw=Array.from({length:nt+1},()=>new Array(nq).fill(0)),id=raw.map(()=>new Array(nq).fill(-1));
  for(const i of S.by[idx]){const l=this.local(S.p(i));if(!l||Math.abs(l.off)>.05)continue;const a=Math.round(l.t*nt),b=Math.round(l.q/TAU*nq+nq)%nq;if(l.r>raw[a][b]){raw[a][b]=l.r;id[a][b]=i}}
  // where another part grows there is no skin to measure
  for(let pass=0;pass<8;pass++)for(let a=0;a<=nt;a++)for(let b=0;b<nq;b++)if(id[a][b]<0){let s=0,n=0,j=-1;for(const[x,y]of[[a,b+1],[a,b-1],[a+1,b],[a-1,b]]){if(x<0||x>nt)continue;const k=(y+nq)%nq;if(id[x][k]>=0&&raw[x][k]>0){s+=raw[x][k];n++;j=id[x][k]}}if(n){raw[a][b]=-s/n;id[a][b]=-2-j}}else if(0)break;
  for(let pass=0;pass<30;pass++){let left=0;for(let a=0;a<=nt;a++)for(let b=0;b<nq;b++)if(id[a][b]===-1||id[a][b]<-1){if(id[a][b]<-1){id[a][b]=-2-id[a][b];raw[a][b]=Math.abs(raw[a][b])}else{const x=clamp(a+(a>nt/2?-1:1),0,nt);if(id[x][b]>=0){id[a][b]=id[x][b];raw[a][b]=raw[x][b]}else left++}}if(!left)break}
  const H=raw.map(r=>hull(r)),W=H.map((r,a)=>ringBlur(r.map((v,b)=>Math.max(v,((H[a-1]||r)[b]+(H[a+1]||r)[b]+v*2)/4))));this.R=W.map((r,a)=>r.map((v,b)=>Math.max(v,raw[a][b],(raw[a-1]||raw[a])[b]*.985,(raw[a+1]||raw[a])[b]*.985)));this.id=id.map(r=>r.map(v=>v<0?S.by[idx][0]:v));this.empty=!S.by[idx].length}
 local(p){const P=this.P,N=this.N;let b=0,e=1e9;for(let i=0;i<N;i++){const x=P[i][0]-p[0],y=P[i][1]-p[1],z=P[i][2]-p[2],d=x*x+y*y+z*z;if(d<e){e=d;b=i}}const T=this.T[b],d=sub(p,P[b]),off=dot(d,T),st=this.len/(N-1);let f=clamp(b+clamp(off/st,-.5,.5),0,N-1);const over=(b===0&&off<0)||(b===N-1&&off>0)?off:0,u=dot(d,this.U[b]),v=dot(d,this.V[b]);let q=Math.atan2(v,u);if(q<0)q+=TAU;return{t:f/(N-1),q,r:Math.hypot(u,v),off:over}}
 fr(t){const f=clamp(t)*(this.N-1),i=Math.min(this.N-2,f|0),k=f-i,m=a=>lerp(a[i],a[i+1],k),T=norm(m(this.T)),U=norm(m(this.U));return{o:m(this.P),T,U,V:cross(T,U)}}
 r(t,q){const a=clamp(t)*this.nt,i=Math.min(this.nt-1,a|0),k=a-i,b=((q/TAU%1)+1)%1*this.nq,j=b|0,g=b-j,R=this.R,n=this.nq;return mix(mix(R[i][j%n],R[i][(j+1)%n],g),mix(R[i+1][j%n],R[i+1][(j+1)%n],g),k)}
 at(t,q,m=0,k=1){const f=this.fr(t),r=this.r(t,q)*k+m;return add(f.o,add(mul(f.U,Math.cos(q)*r),mul(f.V,Math.sin(q)*r)))}
 n(t,q){const f=this.fr(t);return norm(add(mul(f.U,Math.cos(q)),mul(f.V,Math.sin(q))))}
 w(t,q){const a=clamp(t)*this.nt,i=Math.min(this.nt-1,a|0),k=a-i,b=((q/TAU%1)+1)%1*this.nq,j=b|0,g=b-j,n=this.nq,S=this.S,I=this.id;return blend([[S.w(I[i][j%n]),(1-k)*(1-g)+.05],[S.w(I[i][(j+1)%n]),(1-k)*g+.05],[S.w(I[i+1][j%n]),k*(1-g)+.05],[S.w(I[i+1][(j+1)%n]),k*g+.05]])}
}
/* ---- what a piece of clothing is made with ---- */
class Piece{
 constructor(S,it,I,n){this.S=S;this.A=S.A;this.it=it;this.I=I;this.n=n;this.pos=[];this.col=[];this.c2=[];this.uv=[];this.mat=[];this.si=[];this.sw=[];this.idx=[];this.soft=[];this.lens=[];this.rnd=rng((it.seed||1)*13+5);this.c=[it.c1,it.c2,it.c3];this.hid=[];this.z=clamp(I?I.M.s:1,.35,1.6);this.use('cotton')}
 use(m,slot=0,pat=slot===0){const M=MATS[m];this.m=[M[0],M[1],M[2],pat?Math.max(0,WP.indexOf(this.it.pat)):0];this.k=lin(this.c[slot]||slot);this.k2=lin(this.c[1]);return this}
 v(p,uv,w){this.pos.push(p[0],p[1],p[2]);this.col.push(...this.k);this.c2.push(...this.k2,this.it.ps||1);this.uv.push(uv[0],uv[1]);this.mat.push(...this.m);this.si.push(...w[0]);this.sw.push(...w[1]);return this.pos.length/3-1}
 // how far round a row of N the pattern has come: every row the same, and a whole number of repeats so the ends meet
 around(N,g){const s=.06*(this.it.ps||1)/({dots:1.1,argyle:.8,tartan:.7}[this.it.pat]||1),G=Math.max(1,Math.round(g/s))*s;return(i,j,u,v)=>[j/N*G,v]}
 // a sheet through rows of points. w: weights for all, or a function of row and column
 grid(R,w,o={}){const M=R.length,N=R[0].length,ix=[],b0=this.pos.length/3;let vv=o.v0||0;const wf=typeof w==='function'?w:()=>w;for(let i=0;i<M;i++){if(i)vv+=len(sub(R[i][N>>1],R[i-1][N>>1]));let u=0;if(o.mid)for(let j=1;j<=N>>1;j++)u-=len(sub(R[i][j],R[i][j-1]));for(let j=0;j<N;j++){if(j)u+=len(sub(R[i][j],R[i][j-1]));this.v(R[i][j],o.uv?o.uv(i,j,u,vv):[u,vv],wf(i,j))}}
  for(let i=0;i<M-1;i++)for(let j=0;j<N-1;j++){const a=b0+i*N+j;o.flip?ix.push(a,a+N,a+1,a+1,a+N,a+N+1):ix.push(a,a+1,a+N,a+1,a+N+1,a+N)}this.put(ix,b0,o);return b0}
 put(ix,b0,o){(this.m[2]===10?this.lens:this.idx).push(...ix);this.soft.push([b0,this.pos.length/3,ix,o.crease])}
 // turned about an axis. P: [radius, height, how much it follows the shape of the head]
 lathe(P,f,w,o={}){const S=o.S||48,R=P.map(([r,y,k=1])=>{const l=[];for(let j=0;j<=S;j++){const a=j/S*TAU;let rr=r,yy=y;if(o.warp)[rr,yy]=o.warp(a,r,y);const m=o.shape?1+(o.shape(a)-1)*k:1;l.push(add(f.o,add(mul(f.Y,yy),add(mul(f.X,Math.sin(a)*rr*m),mul(f.Z,Math.cos(a)*rr*m)))))}return l});return this.grid(R,w,{flip:true,...o})}
 tube(P,r,w,o={}){const n=P.length,S=o.S||8,R=[],cl=o.closed;let U=null;for(let i=0;i<n+(cl?1:0);i++){const a=P[(i-1+n)%n],b=P[(i+1)%n],p=P[i%n],t=norm(sub(!cl&&i===n-1?p:b,!cl&&i===0?p:a));let u=o.side||U||(Math.abs(t[1])<.9?UP:[1,0,0]);u=mad(u,t,-dot(u,t));u=norm(len(u)<1e-4?cross(t,[1,0,.1]):u);U=u;const v=cross(t,u),k=typeof r==='function'?r(i/(n-(cl?0:1))):r,kk=Array.isArray(k)?k:[k,k],l=[];for(let j=0;j<=S;j++){const q=j/S*TAU;l.push(add(p,add(mul(u,Math.cos(q)*kk[0]),mul(v,Math.sin(q)*kk[1]))))}R.push(l)}
  const wf=typeof w==='function'?(i,j)=>w(i%n,j):w;if(!cl&&!o.open){const e=l=>{const c=mul(l.slice(0,S).reduce(add),1/S);return l.map(()=>c)};R.unshift(e(R[0]));R.push(e(R[R.length-1]));return this.grid(R,typeof wf==='function'?(i,j)=>wf(clamp(i-1,0,n-1),j):wf,o)}return this.grid(R,wf,o)}
 ball(c,r,w,o={}){const a=o.a||12,b=o.b||8,k=Array.isArray(r)?r:[r,r,r],X=o.X||[1,0,0],Y=o.Y||UP,Z=o.Z||[0,0,1],R=[];for(let i=0;i<=b;i++){const t=i/b*Math.PI,l=[];for(let j=0;j<=a;j++){const q=j/a*TAU,g=o.f?o.f(t,q):1;l.push(add(c,add(mul(X,Math.sin(t)*Math.cos(q)*k[0]*g),add(mul(Y,Math.cos(t)*k[1]*g),mul(Z,Math.sin(t)*Math.sin(q)*k[2]*g)))))}R.push(l)}return this.grid(R,w,o)}
 // a box with soft edges
 box(c,X,Y,Z,h,w,o={}){const e=o.e||.22;return this.ball(c,1,w,{a:28,b:16,...o,X:mul(X,h[0]),Y:mul(Y,h[1]),Z:mul(Z,h[2]),f:(t,q)=>{const x=Math.sin(t)*Math.cos(q),y=Math.cos(t),z=Math.sin(t)*Math.sin(q),p=1/e;return Math.pow(Math.pow(Math.abs(x),p)+Math.pow(Math.abs(y),p)+Math.pow(Math.abs(z),p),-e)}})}
 pom(c,r,w){const s=this.rnd()*9;this.ball(c,r,w,{a:26,b:18,crease:1,f:(t,q)=>1+.13*Math.sin(q*9+t*5+s)*Math.sin(t*11+s)})}
 flower(c,N,r,w,o={}){const n=o.n||6;let X=cross(N,Math.abs(N[1])<.9?UP:[1,0,0]);X=norm(X);const Y=cross(N,X),k=this.k;for(let i=0;i<n;i++){const a=i/n*TAU+(o.t||0),d=add(mul(X,Math.cos(a)),mul(Y,Math.sin(a))),s=cross(N,d),R=[];for(let y=0;y<=4;y++){const v=y/4,l=[];for(let x=0;x<=4;x++){const u=x/2-1,wd=Math.sin(Math.min(1,v*1.15+.12)*Math.PI)*.42+.04;l.push(add(c,mul(add(mul(d,v),add(mul(s,u*wd),mul(N,.28*v*v+.1*(1-u*u)*Math.sin(v*3)-.02))),r)))}R.push(l)}this.grid(R,w)}this.k=lin(o.heart||'#e8b830');this.ball(mad(c,N,r*.06),r*.2,w,{a:10,b:6});this.k=k}
 // two loops, a knot and two tails
 bow(c,N,up,r,w,o={}){up=norm(mad(up,N,-dot(up,N)));const S=cross(up,N),h=o.h||.42;for(const s of[-1,1]){const R=[],n=20;for(let i=0;i<=n;i++){const a=i/n,g=Math.sin(a*Math.PI),x=g*1*(1-.12*Math.sin(a*Math.PI)),z=.2*Math.sin(a*TAU)*(.35+g*.65),wd=h*(.26+.74*Math.pow(g,.75)),l=[];for(let j=0;j<=8;j++){const u=j/4-1;l.push(add(c,mul(add(mul(S,s*x),add(mul(up,u*wd+x*.06),mul(N,z+.1+.05*Math.cos(u*7)*(1-g)+.04*Math.sin(u*4+a*5)*g))),r)))}R.push(l)}this.grid(R,w,{flip:s<0})}
  if(o.tails!==0)for(const s of[-1,1]){const R=[],T=o.tails||1;for(let i=0;i<=8;i++){const v=i/8,l=[];for(let j=0;j<=4;j++){const u=j/2-1;l.push(add(c,mul(add(mul(S,s*(v*.42)+u*(.1+.13*v)),add(mul(up,-v*T-(i===8?.1*(1-Math.abs(u)*2):0)),mul(N,.07+.05*Math.sin(v*5+s)))),r)))}R.push(l)}const g=[];const tw=o.tw;this.grid(R,tw?(i)=>tw(i/8,s):w)}
  this.ball(mad(c,N,r*.1),[r*.13,r*.17,r*.13],w,{X:S,Y:up,Z:N,a:12,b:8})}
 // bones for something that hangs: they swing by themselves
 hang(par,P,stiff=.5,tag='cloth'){const A=this.A,bs=[];let b=par;for(const p of P){A.bones.push({p:[...p],par:b,part:this.n,tag});b=A.bones.length-1;bs.push(b)}A.chains.push({bones:bs,part:this.n,tag,stiff});return u=>{const f=clamp(u)*bs.length-.5,i=Math.floor(f),k=f-i;if(i<0)return[[par,bs[0],0,0],[clamp(.5-(f+.5)),1-clamp(.5-(f+.5)),0,0]];const j=Math.min(bs.length-1,i),m=Math.min(bs.length-1,i+1);return[[bs[j],bs[m],0,0],j===m?[1,0,0,0]:[1-k,k,0,0]]}}
 main(w){let m=0;for(let j=1;j<4;j++)if(w[1][j]>w[1][m])m=j;return w[0][m]}
 // a line that falls from p and lies on whatever it meets
 fall(p,L,n,m=.014,lean=[0,0,0]){const o=[p],s=L/n;for(let i=0;i<n;i++){let q=add(o[o.length-1],mul(norm(add(DN,lean)),s));const f=this.S.out(q,m);const d=norm(sub(f,o[o.length-1]));q=mad(o[o.length-1],d,s);q=this.S.out(q,m*.8);if(q[1]<.02)q[1]=.02;o.push(q)}return o}
 // a flat band through points, side: which way is its width
 band(P,side,hw,th,w,o={}){const W=typeof hw==='function'?hw:()=>hw,S=typeof side==='function'?side:()=>side;const R=[],n=P.length;for(let i=0;i<n;i++){const t=norm(sub(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]));let s=S(i/(n-1));s=norm(mad(s,t,-dot(s,t)));const N=cross(s,t),l=[];for(let j=0;j<=12;j++){const a=j/12*TAU,x=Math.cos(a),y=Math.sin(a);l.push(add(P[i],add(mul(s,Math.sign(x)*Math.pow(Math.abs(x),.5)*W(i/(n-1))),mul(N,y*th))))}R.push(l)}const c=R[n-1].map(p=>lerp(p,P[n-1],.98));R.push(c);return this.grid(R,typeof w==='function'?i=>w(Math.min(1,i/(n-1))):w,{uv:(i,j,u,v)=>[Math.cos(j/12*TAU)*W(.5),v],...o})}
 // right round a part. prof: [along in metres, out from the skin]
 ring(L,t,prof,o={}){const N=o.N||56,mt=t+prof[prof.length>>1][0]/L.len;let girth=0;for(let k=0;k<12;k++)girth+=(L.r(mt,k/12*TAU)+prof[prof.length>>1][1])*TAU/12;const R=prof.map(([a,m])=>{const l=[];for(let j=0;j<=N;j++){const q=j/N*TAU+(o.q0||0),tt=t+a/L.len+(o.tilt?o.tilt(q):0),x=o.wave?o.wave(q,a,m):0;l.push(L.at(tt,q,m+x,o.k||1))}return l});return this.grid(R,(i,j)=>L.w(t+prof[i][0]/L.len+(o.tilt?o.tilt(j/N*TAU+(o.q0||0)):0),j/N*TAU+(o.q0||0)),{flip:true,uv:this.around(N,girth),...o})}
 ringPts(L,t,m,N=56,tilt){const P=[],w=[];for(let j=0;j<N;j++){const q=j/N*TAU,tt=t+(tilt?tilt(q):0);P.push(L.at(tt,q,m));w.push(L.w(tt,q))}return[P,w]}
 under(idx,f){this.hid.push([idx,f])}
 frame(f){this.F=f}
 done(){const it=this.it,n=this.pos.length/3;if(!n)return null;const f=this.F,own=this.free||n;if(f){const s=it.size||1,R=[f.X,f.Y,f.Z],m=mm(ry(it.turn||0),mm(rx(it.tilt||0),rz(it.lean||0))),k=f.s||.1,mvd=add(mul(f.X,(it.x||0)*k),add(mul(f.Y,(it.y||0)*k),mul(f.Z,(it.z||0)*k))),any=s!==1||it.turn||it.tilt||it.lean||it.x||it.y||it.z,go=p=>{const d=sub(p,f.o),l=mv(m,mul([dot(d,R[0]),dot(d,R[1]),dot(d,R[2])],s));return add(add(f.o,mvd),add(mul(R[0],l[0]),add(mul(R[1],l[1]),mul(R[2],l[2]))))};if(any){for(let i=0;i<n;i++){const p=go(this.pos.slice(i*3,i*3+3));this.pos[i*3]=p[0];this.pos[i*3+1]=p[1];this.pos[i*3+2]=p[2]}for(const b of this.A.bones)if(b.part===this.n&&b.tag==='cloth')b.p=go(b.p)}}
  const N=new Float32Array(n*3),P=this.pos;for(const[a,b,ix,cr]of this.soft){for(let i=0;i<ix.length;i+=3){const x=ix[i]*3,y=ix[i+1]*3,z=ix[i+2]*3,ux=P[y]-P[x],uy=P[y+1]-P[x+1],uz=P[y+2]-P[x+2],vx=P[z]-P[x],vy=P[z+1]-P[x+1],vz=P[z+2]-P[x+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of[x,y,z]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
   // the seam where a sheet meets itself, and points where many corners meet
   const M=new Map();for(let i=a;i<b;i++){const k=Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4),g=M.get(k);if(g)g.push(i);else M.set(k,[i])}for(const g of M.values())if(g.length>1){let x=0,y=0,z=0;for(const i of g){x+=N[i*3];y+=N[i*3+1];z+=N[i*3+2]}for(const i of g){N[i*3]=x;N[i*3+1]=y;N[i*3+2]=z}}}
  for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2]);if(l<1e-12){N[i*3+1]=1;continue}N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l}return{nor:N,n}}
}
/* ---- which parts a piece can go on ---- */
export const SPOT={head:'Head',eyes:'Eyes',snout:'Face',neck:'Neck',body:'Body',feet:'Feet',limb:'Limbs',tail:'Tail',ear:'Ears',horn:'Horns',hand:'Hand'};
const live=I=>!I.off&&!I.p.v;
export function where(A,spot){const O=A.insts.map((I,i)=>[I,i]).filter(([I])=>live(I)),of=f=>O.filter(f).map(x=>x[1]),hd=of(([I,i])=>A.heads.some(h=>h.part===i)),limbs=s=>of(([I,i])=>A.limbs.some(l=>l.part===i&&(s==null||!!l.stand===s)));
 switch(spot){case'head':case'snout':return hd.length?hd:of(([I])=>I.def.cat==='body').slice(0,1);case'neck':return hd;case'eyes':{const s=new Set();for(const y of A.eyes){if(y.kind===9)continue;const I=A.insts[y.part];if(!I||!live(I))continue;const j=I.def.cat==='eye'?I.pi:y.part;if(j>=0&&['head','body'].includes(A.insts[j].def.cat))s.add(j)}return[...s]}case'body':return of(([I])=>I.def.cat==='body');case'feet':return limbs(true);case'limb':return limbs();case'hand':{const a=limbs(false);return a.length?a:of(([I])=>I.def.cat==='body').slice(0,1)}case'tail':return of(([I])=>I.def.cat==='tail'&&I.ctx.axis.length>1);case'ear':return of(([I])=>I.def.cat==='ear');case'horn':return of(([I])=>I.def.cat==='horn'&&I.ctx.axis.length>1)}return[]}
// the parts this piece ends up on
export function onto(A,it){const d=WEAR[it.k];if(!d)return[];let L=where(A,d.on);if(!L.length)return[];if(it.at!=null){const m=L.filter(i=>A.insts[i].p.id===it.at);if(m.length)return m;return[]}
 if(d.every)return L;const big=i=>{const I=A.insts[i];return I.M.s*(I.pi<=0?1.2:1)-Math.abs(I.M.t[0])*.6};const a=[...L].sort((x,y)=>big(y)-big(x))[0],id=A.insts[a].p.id;return d.pair?L.filter(i=>A.insts[i].p.id===id):[a]}
export const suits=(A,k)=>where(A,WEAR[k].on).length>0;
export function dress(A,B){if(A.bare){A.bones.length=A.bare.b;A.chains.length=A.bare.c}A.bare={b:A.bones.length,c:A.chains.length};const G=A.G,out=[];if(!G.wear||!G.wear.length||G.wearOff)return null;
 // measuring takes longest, so one skin is measured once however often it changes clothes
 const S=B.tailor||(B.tailor=new Body(A,B)),pos=[],nor=[],col=[],c2=[],uv=[],mat=[],si=[],sw=[],idx=[],lens=[],who=[],hid=[];
 S.A=A;G.wear.forEach((it,n)=>{const d=WEAR[it.k];if(!d)return;const on=onto(A,it),keep=pos.length/3,i0=idx.length;on.forEach((i,j)=>{const P=new Piece(S,it,A.insts[i],n),b0=A.bones.length,ch=A.chains.length;let q=null;try{if(d.make(P,i,S,j,on)!==false)q=P.done()}catch(e){console.error(it.k,e)}if(!q||P.pos.some(v=>!Number.isFinite(v))){A.bones.length=b0;A.chains.length=ch;return}
   // nothing goes through the floor: what hangs is lifted, cloth rests on it
   let low=0;for(let v=1;v<P.pos.length;v+=3)low=Math.min(low,P.pos[v]-.008);if(low<0){if(it.k==='lantern'||it.k==='parasol'){for(let v=1;v<P.pos.length;v+=3)P.pos[v]-=low;for(let b=b0;b<A.bones.length;b++)A.bones[b].p=[A.bones[b].p[0],A.bones[b].p[1]-low,A.bones[b].p[2]]}else for(let v=1;v<P.pos.length;v+=3)P.pos[v]=Math.max(P.pos[v],.008)}
   const o=pos.length/3;for(const v of P.pos)pos.push(v);for(const v of q.nor)nor.push(v);for(const v of P.col)col.push(v);for(const v of P.c2)c2.push(v);for(const v of P.uv)uv.push(v);for(const v of P.mat)mat.push(v);for(const v of P.si)si.push(v);for(const v of P.sw)sw.push(v);for(const v of P.idx)idx.push(v+o);for(const v of P.lens)lens.push(v+o);for(let v=0;v<q.n;v++)who.push(n);hid.push(...P.hid)});
  if(pos.length/3>keep){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=keep;i<pos.length/3;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],pos[i*3+k]);hi[k]=Math.max(hi[k],pos[i*3+k])}out.push({id:it.id,k:it.k,lo,hi,tri:[i0,idx.length],on})}});
 if(!out.length)return null;const F=Float32Array,r={list:out,pos:new F(pos),nor:new F(nor),col:new F(col),c2:new F(c2),uv:new F(uv),mat:new F(mat),si:new Uint16Array(si),sw:new F(sw),who:new F(who),idx:Uint32Array.from(idx),lens:Uint32Array.from(lens)};
 // fur and feathers lie flat under cloth
 if(hid.length){const f=new Map();for(const[i,g]of hid)f.set(i,[...(f.get(i)||[]),g]);const s=B.skin,memo=new Int8Array(s.who.length/2),off=i=>{if(!memo[i]){const g=f.get(s.who[i*2]|0);memo[i]=g&&g.some(h=>h(S.p(i)))?2:1}return memo[i]===2};if(B.fur.length){const o=[];for(let t=0;t<B.fur.length;t+=3)if(!off(B.fur[t])&&!off(B.fur[t+1])&&!off(B.fur[t+2]))o.push(B.fur[t],B.fur[t+1],B.fur[t+2]);r.fur=Uint32Array.from(o)}
  r.cover={};for(const k in B.cover){const c=B.cover[k],l=[];for(let i=0;i<c.n;i++){const g=f.get(c.nor[i*4+3]|0);if(!g||!g.some(h=>h([c.at[i*4],c.at[i*4+1],c.at[i*4+2]])))l.push(i)}if(l.length===c.n){r.cover[k]=c;continue}const o={n:l.length};for(const q of['at','nor','flow','si','sw']){o[q]=new c[q].constructor(l.length*4);l.forEach((i,j)=>o[q].set(c[q].subarray(i*4,i*4+4),j*4))}r.cover[k]=o}}
 return r}
