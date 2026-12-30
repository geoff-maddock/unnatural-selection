// Field -> surface nets -> crisp cut along part borders -> attributes, seams, fur, feather anchors
import {packPrims,prim,field,sample,grad,clearDp,trace,ADD,SUB,PAINT} from './field.js';
import {rng,norm,cross,dot,sub,add,mul,mad,len,mix,clamp,smooth} from './vec.js';
import {buildFittings} from './joins.js';
const INF=1e9;
class Buf{constructor(n,k,T=Float32Array){this.a=new T(n*k);this.k=k;this.n=0;this.T=T}
 push(a,b,c,d){const k=this.k;let o=this.n*k;if(o+k>this.a.length){const x=new this.T(this.a.length*2+k);x.set(this.a);this.a=x}const t=this.a;t[o]=a;t[++o]=b;if(k>2)t[++o]=c;if(k>3)t[++o]=d;return this.n++}
 done(){return this.a.slice(0,this.n*this.k)}}
export {Buf};
export class Skin{ // vertex sink shared by the grown surface and the hard pieces
 constructor(n=60000){this.pos=new Buf(n,3);this.nor=new Buf(n,3);this.flow=new Buf(n,3);this.who=new Buf(n,2);this.info=new Buf(n,4);this.zone=new Buf(n,4);this.si=new Buf(n,4,Uint16Array);this.sw=new Buf(n,4);this.idx=[]}
 // info: blend to partner, ambient light, thinness, distance along limb   zone: bare, wet flesh, horn, seam closeness (negative = thin membrane)
 vert(p,n,fl,a,b,info,zone,si,sw){this.nor.push(n[0],n[1],n[2]);this.flow.push(fl[0],fl[1],fl[2]);this.who.push(a,b);this.info.push(...info);this.zone.push(...zone);this.si.push(...si);this.sw.push(...sw);return this.pos.push(p[0],p[1],p[2])}
 out(){return{pos:this.pos.done(),nor:this.nor.done(),flow:this.flow.done(),who:this.who.done(),info:this.info.done(),zone:this.zone.done(),si:this.si.done(),sw:this.sw.done(),idx:Uint32Array.from(this.idx)}}}
export function weights4(acc){const e=[...acc.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const x of e)s+=x[1];const i=[0,0,0,0],w=[0,0,0,0];e.forEach((x,j)=>{i[j]=x[0];w[j]=x[1]/(s||1)});if(!e.length)w[0]=1;return[i,w]}
// Several workers can share one creature. Each measures its own scattering of blocks and sends them on as plain arrays; the first one puts them together in a fixed order, so the skin is the same however many there are.
const VF=20,VI=6;
function pack(mine,hao){let nv=0,nl=0,nd=0;for(const b of mine){nv+=b.r.q.length;nl+=b.L.length+(b.W===b.L?0:b.W.length);for(const q of b.r.q)for(const _ in q.ds)nd++}
 const n=mine.length,at=new Int32Array(n*6),v=new Float32Array(n*125),id=new Int32Array(n*64),li=new Int32Array(nl),f=new Float32Array(nv*VF),u=new Int32Array(nv*VI),dk=new Int16Array(nd),dv=new Float32Array(nd);let i=0,l=0,d=0;
 mine.forEach((b,j)=>{at.set([b.bx,b.by,b.bz,b.r.q.length,b.L.length,b.W===b.L?-1:b.W.length],j*6);v.set(b.r.v,j*125);id.set(b.r.id,j*64);li.set(b.L,l);l+=b.L.length;if(b.W!==b.L){li.set(b.W,l);l+=b.W.length}
  for(const q of b.r.q){const o=i*VF,c=i*VI;f.set(q.p,o);f.set(q.n,o+3);f[o+6]=q.ao;f[o+7]=q.thin;f[o+8]=q.al;f.set(q.fl,o+9);f.set(q.z,o+12);f.set(q.sw,o+15);u.set(q.si,c);u[c+4]=q.o;let k=0;for(const s in q.ds){dk[d]=+s;dv[d++]=q.ds[s];k++}u[c+5]=k;i++}});
 return{at,v,id,li,f,u,dk,dv,hao}}
function unpack(P){const o=[],n=P.at.length/6,T=(a,i,k)=>{const r=new Array(k);for(let j=0;j<k;j++)r[j]=a[i+j];return r};let i=0,l=0,d=0;for(let j=0;j<n;j++){const[bx,by,bz,c,nl,nw]=P.at.subarray(j*6,j*6+6),L=P.li.subarray(l,l+nl);l+=nl;let W=L;if(nw>=0){W=P.li.subarray(l,l+nw);l+=nw}const q=[];
  for(let k=0;k<c;k++,i++){const a=i*VF,b=i*VI,ds={};for(let e=P.u[b+5];e>0;e--,d++)ds[P.dk[d]]=P.dv[d];q.push({p:T(P.f,a,3),n:T(P.f,a+3,3),ao:P.f[a+6],thin:P.f[a+7],al:P.f[a+8],fl:T(P.f,a+9,3),z:T(P.f,a+12,3),sw:T(P.f,a+15,4),si:T(P.u,b,4),o:P.u[b+4],ds})}
  o.push({bx,by,bz,L,W,r:{q,v:P.v.subarray(j*125,j*125+125),id:P.id.subarray(j*64,j*64+64)}})}return o}
// opt.share {i,n}: measure only that share. With opt.gather it returns a promise and waits for the others; otherwise it returns the share alone.
export function buildMesh(A,h,opt={}){const sh=opt.share||{i:0,n:1};
 const draft=opt.draft,t0=Date.now(),HY=A.H||0,cache=opt.cache;A={...A,prims:A.prims.map(p=>({...p,a:[p.a[0],p.a[1]-HY,p.a[2]],b:p.b&&[p.b[0],p.b[1]-HY,p.b[2]],ra:p.type?0:Math.max(p.ra,h*.82),rb:p.type?0:Math.max(p.rb,h*.74)})),hard:A.hard.map(g=>({...g}))};for(const g of A.hard)g.p=g.p.map(p=>[p[0],p[1]-HY,p[2]]);
 const F=packPrims(A.prims,A.parts),{n:N,f,m}=F,lo=[INF,INF,INF],hi=[-INF,-INF,-INF],rad=new Float32Array(N),cen=new Float32Array(N*3);
 for(let i=0;i<N;i++){const o=i*24;let c,r;if(m[i*6]===0){c=[f[o]+f[o+4]*.5,f[o+1]+f[o+5]*.5,f[o+2]+f[o+6]*.5];r=Math.hypot(f[o+4],f[o+5],f[o+6])*.5+Math.max(f[o+8],f[o+8]+f[o+9])}else{c=[f[o],f[o+1],f[o+2]];r=1/Math.min(f[o+13],f[o+14],f[o+15])}
  rad[i]=r;cen.set(c,i*3);if(m[i*6+1]===ADD)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],c[j]-r);hi[j]=Math.max(hi[j],c[j]+r)}}
 const B=opt.B||4,S=B*h,pad=h*3+.03,O=lo.map(v=>Math.floor((v-pad)/S)*S),nb=[0,1,2].map(j=>Math.ceil((hi[j]+pad-O[j])/S)),nx=nb[0],ny=nb[1],nz=nb[2],R=S*.87+h;
 let kmax=.03;const kk=new Float32Array(N);for(let i=0;i<N;i++){const q=m[i*6+2];let k=Math.max(f[i*24+3],A.parts[q].jk||0);kk[i]=k*.6+(A.parts[q].lump||0)}for(const p of A.parts)if(p.parent>=0&&p.jk>.05)for(let i=F.start[p.parent];i<F.start[p.parent+1];i++)kk[i]=Math.max(kk[i],p.jk*.6);for(let i=0;i<N;i++)if(kk[i]>kmax)kmax=kk[i];
 // attributes for each point
 const pts=[];
 const attr=(p,L,W=L)=>{const n=[0,0,0],nl=L.length;grad(F,p[0],p[1],p[2],L,nl,h*.75,n);
  const D=field(F,p[0],p[1],p[2],L,nl),o=F.own,ds={};for(const q of F.touched)ds[q]=F.dp[q];clearDp(F);
  let ao=1;if(!draft){let s=0,w=1;for(const e of[.02,.06,.14,.3]){s+=w*clamp((e-sample(F,p[0]+n[0]*e,p[1]+n[1]*e,p[2]+n[2]*e,W,W.length))/e);w*=.8}ao=clamp(1-s/2.95*1.15,.06,1)}
  let thin=0;if(!draft){for(const e of[.05,.1]){const d=sample(F,p[0]-n[0]*e,p[1]-n[1]*e,p[2]-n[2]*e,L,nl);thin+=clamp(1+(d-0)/e)*.5+(d>0?.5:0)}thin=clamp(thin*.6)}
  const acc=new Map();let bare=0,wet=0,horn=0,zw=0,al=0,aw=0;const fl=[0,0,0];
  for(let j=0;j<nl;j++){const i=L[j],op=m[i*6+1],q=m[i*6+2],z=m[i*6+5];let d=prim(F,i,p[0],p[1],p[2]);const hh=F.hp[i];
   if(op===PAINT){if(q===o&&d<.02){const w=clamp(.5-d/.03);if(z===1)bare=Math.max(bare,w);if(z===2)wet=Math.max(wet,w);if(z===3)horn=Math.max(horn,w)}continue}
   if(op===SUB){if(q===o&&z){const w=Math.exp(-Math.abs(d)/.012);if(z===2)wet=Math.max(wet,w);else if(z===1)bare=Math.max(bare,w)}continue}
   if(ds[q]===undefined||ds[q]>.25)continue;const e=Math.max(0,d);
   const w=Math.exp(-e/.035);if(w>.002){const a=m[i*6+3],b=m[i*6+4];if(a===b||m[i*6]===1)acc.set(a,(acc.get(a)||0)+w);else{const hs=hh*hh*(3-2*hh);acc.set(a,(acc.get(a)||0)+w*(1-hs));acc.set(b,(acc.get(b)||0)+w*hs)}}
   if(q===o){const w2=Math.exp(-e/.02);if(w2>.001){const k=i*24,a=f[k+16]+(f[k+17]-f[k+16])*hh;al+=a*w2;aw+=w2;fl[0]+=f[k+18]*w2;fl[1]+=f[k+19]*w2;fl[2]+=f[k+20]*w2;const w3=Math.exp(-e/.01);zw+=w3;if(z===1)bare+=w3;if(z===2)wet+=w3;if(z===3)horn+=w3}}}
  if(zw>0){const z=Math.max(1,zw);bare/=z;wet/=z;horn/=z}
  const k=dot(fl,n),ff=norm(mad(fl,n,-k*1));const[si,sw]=weights4(acc);
  return{p,n,o,ds,ao,thin,al:aw?al/aw:0,fl:ff,z:[clamp(bare),clamp(wet),clamp(horn)],si,sw,L,W}};
 const ph=new Int32Array(N);if(cache){for(let i=0;i<N;i++){let q=17;const pt=A.parts[m[i*6+2]];for(let j=0;j<21;j++)q=Math.imul(q^Math.round(f[i*24+j]*2e4),16777619);for(let j=0;j<6;j++)q=Math.imul(q^m[i*6+j],16777619);for(const v of[pt.jk,pt.soft,pt.jg,pt.jw,pt.lump,pt.parent])q=Math.imul(q^Math.round(v*1e4),16777619);ph[i]=q}}
 const old=cache&&cache.h===h?cache.m:new Map(),fresh=new Map();
 const blocks=new Map(),lst=new Int32Array(N),sup=new Int32Array(N),di=new Float32Array(N),n1=B+1,n2=n1*n1,C=5,RS=S*C*.87;
 const off=[0,1,n1,n1+1,n2,n2+1,n2+n1,n2+n1+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],g=[0,0,0];let hit=0;
 const a0=Math.round(O[0]/S),a1=Math.round(O[1]/S),a2=Math.round(O[2]/S);let mine=[];
 for(let sz=0;sz<nz;sz+=C)for(let sy=0;sy<ny;sy+=C)for(let sx=0;sx<nx;sx+=C){const X=O[0]+(sx+C/2)*S,Y=O[1]+(sy+C/2)*S,Z=O[2]+(sz+C/2)*S;let ns=0;
  for(let i=0;i<N;i++){const o=i*3,dx=X-cen[o],dy=Y-cen[o+1],dz=Z-cen[o+2],q=rad[i]+RS+R*2+kmax+.2;if(dx*dx+dy*dy+dz*dz<q*q)sup[ns++]=i}if(!ns)continue;
  for(let bz=sz;bz<Math.min(nz,sz+C);bz++)for(let by=sy;by<Math.min(ny,sy+C);by++)for(let bx=sx;bx<Math.min(nx,sx+C);bx++){if(sh.n>1&&(((bx+a0>>1)*7+(by+a1>>1)*13+(bz+a2>>1)*5)%sh.n+sh.n)%sh.n!==sh.i)continue;const x=O[0]+(bx+.5)*S,y=O[1]+(by+.5)*S,z=O[2]+(bz+.5)*S;let dm=INF,_=0;
  for(let u=0;u<ns;u++){const i=sup[u],o=i*3,dx=x-cen[o],dy=y-cen[o+1],dz=z-cen[o+2],q=rad[i]+R*2+kmax;if(dx*dx+dy*dy+dz*dz>q*q){di[i]=INF;continue}const d=prim(F,i,x,y,z);di[i]=d;if(m[i*6+1]===ADD&&d<dm)dm=d}
  if(dm>R*2.2+kmax*.3)continue;let c=0;const lim=Math.max(dm,-R*.5)+2*R;for(let u=0;u<ns;u++){const i=sup[u];if(di[i]<INF&&(m[i*6+1]===ADD?di[i]*(m[i*6]===1?.55:1)<lim+kk[i]:di[i]<R*1.5+kk[i]))lst[c++]=i}if(!c)continue;
  const L=lst.slice(0,c);let W=L;if(!draft){let w=0;for(let u=0;u<ns;u++)if(di[sup[u]]<R+.2)lst[w++]=sup[u];W=lst.slice(0,w)}
  let key=c,bk='';if(cache){for(let j=0;j<W.length;j++)key=Math.imul(key^ph[W[j]],16777619)+j|0;for(let j=0;j<c;j++)key=Math.imul(key^ph[L[j]],16777619)|0;bk=Math.round(O[0]/S)+bx+','+(Math.round(O[1]/S)+by)+','+(Math.round(O[2]/S)+bz)+','+key}
  let r=cache?(fresh.get(bk)||old.get(bk)):undefined;
  if(r===undefined){r=null;const D=field(F,x,y,z,L,c);clearDp(F);if(Math.abs(D)<=R*3.4){const v=new Float32Array(n1*n2);let neg=0,ps=0,q=0;for(let k=0;k<n1;k++)for(let j=0;j<n1;j++)for(let i=0;i<n1;i++){const d=field(F,O[0]+(bx*B+i)*h,O[1]+(by*B+j)*h,O[2]+(bz*B+k)*h,L,c);clearDp(F);v[q++]=d;d<0?neg++:ps++}
    if(neg&&ps){r={v,q:[],id:new Int32Array(B*B*B).fill(-1)};for(let k=0;k<B;k++)for(let j=0;j<B;j++)for(let i=0;i<B;i++){const o=i+j*n1+k*n2;let mk=0;for(let e=0;e<8;e++)if(v[o+off[e]]<0)mk|=1<<e;if(!mk||mk===255)continue;
     let x=0,y=0,z=0,c=0;for(const[a,d]of E){if(((mk>>a)&1)===((mk>>d)&1))continue;const va=v[o+off[a]],vd=v[o+off[d]],t=va/(va-vd);x+=(a&1)+((d&1)-(a&1))*t;y+=((a>>1)&1)+(((d>>1)&1)-((a>>1)&1))*t;z+=(a>>2)+((d>>2)-(a>>2))*t;c++}
     let p=[O[0]+(bx*B+i+x/c)*h,O[1]+(by*B+j+y/c)*h,O[2]+(bz*B+k+z/c)*h];
     for(let it=0;it<(draft?1:2);it++){const s=grad(F,p[0],p[1],p[2],L,L.length,h*.3,g),d=sample(F,p[0],p[1],p[2],L,L.length),q=clamp(d/Math.max(.4,s),-h*.6,h*.6);p=[p[0]-g[0]*q,p[1]-g[1]*q,p[2]-g[2]*q]}
     r.id[i+j*B+k*B*B]=r.q.length;r.q.push(attr(p,L,W))}}}}else hit++;
  if(cache)fresh.set(bk,r);if(!r)continue;mine.push({bx,by,bz,r,L,W})}}
 if(cache){cache.m=fresh;cache.h=h}
 const near=(a,b,r)=>{const o=[];for(let i=0;i<N;i++){const c=i*3,q=rad[i]+r+F.f[i*24+3]+kk[i];if(cen[c]>a[0]-q&&cen[c]<b[0]+q&&cen[c+1]>a[1]-q&&cen[c+1]<b[1]+q&&cen[c+2]>a[2]-q&&cen[c+2]<b[2]+q)o.push(i)}return Int32Array.from(o)};
 // how much light reaches the horns, claws and crystals
 let nh=0;for(const g of A.hard)nh+=g.p.length;const hao=new Float32Array(nh);if(!draft){let o=0;A.hard.forEach((g,gi)=>{const o0=o;o+=g.p.length;if(gi%sh.n!==sh.i)return;if(g.ao===false){g.av?hao.set(g.av,o0):hao.fill(1,o0,o);return}const a=[INF,INF,INF],b=[-INF,-INF,-INF];for(const p of g.p)for(let j=0;j<3;j++){if(p[j]<a[j])a[j]=p[j];if(p[j]>b[j])b[j]=p[j]}const nr=near(a,b,.22);
  for(let i=0;i<g.p.length;i++){const p=g.p[i],n=g.n[i];let s=0;for(const e of[.03,.1]){const d=nr.length?sample(F,p[0]+n[0]*e,p[1]+n[1]*e,p[2]+n[2]*e,nr,nr.length):INF;s+=clamp((e-d)/e)*.5}hao[o0+i]=clamp(1-s*.75,.15,1)}})}else hao.fill(1);
 if(sh.n>1&&!opt.gather)return pack(mine,hao);
 const finish=others=>{for(const P of others){for(const b of unpack(P))mine.push(b);let o=0;if(!draft)A.hard.forEach((g,gi)=>{if(gi%sh.n===P.i)hao.set(P.hao.subarray(o,o+g.p.length),o);o+=g.p.length})}
 if(others.length){const k=b=>(((Math.floor(b.bz/C)*1e3+Math.floor(b.by/C))*1e3+Math.floor(b.bx/C))*C+b.bz%C)*C*C+(b.by%C)*C+b.bx%C;for(const b of mine)b.k=k(b);mine.sort((a,b)=>a.k-b.k)}
 for(const{bx,by,bz,r,L,W}of mine){const base=pts.length;for(const q of r.q){q.L=L;q.W=W;pts.push(q)}blocks.set(bx+nx*(by+ny*bz),{v:r.v,id:r.id,base,bx,by,bz})}
 const cell=(x,y,z)=>{const bx=Math.floor(x/B),by=Math.floor(y/B),bz=Math.floor(z/B);if(bx<0||by<0||bz<0)return-1;const b=blocks.get(bx+nx*(by+ny*bz));if(!b)return-1;const v=b.id[(x-bx*B)+(y-by*B)*B+(z-bz*B)*B*B];return v<0?-1:v+b.base};
 const tris=[];const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;const e1=pts[a].p,e2=pts[c].p,e3=pts[b].p,e4=pts[d].p,s=(e1[0]-e2[0])**2+(e1[1]-e2[1])**2+(e1[2]-e2[2])**2<(e3[0]-e4[0])**2+(e3[1]-e4[1])**2+(e3[2]-e4[2])**2;
  const q=fl?[a,b,c,d]:[d,c,b,a];if(s)tris.push(q[0],q[1],q[2],q[0],q[2],q[3]);else tris.push(q[1],q[2],q[3],q[1],q[3],q[0])};
 for(const b of blocks.values())for(let k=0;k<B;k++)for(let j=0;j<B;j++)for(let i=0;i<B;i++){const o=i+j*n1+k*n2,v=b.v,s=v[o]<0,x=b.bx*B+i,y=b.by*B+j,z=b.bz*B+k;
  if(s!==(v[o+1]<0))quad(cell(x,y-1,z-1),cell(x,y,z-1),cell(x,y,z),cell(x,y-1,z),s);
  if(s!==(v[o+n1]<0))quad(cell(x-1,y,z-1),cell(x-1,y,z),cell(x,y,z),cell(x,y,z-1),s);
  if(s!==(v[o+n2]<0))quad(cell(x-1,y-1,z),cell(x,y-1,z),cell(x,y,z),cell(x-1,y,z),s)}
 const sk=new Skin(pts.length*1.3|0),NP=pts.length;
 const key=new Map(),parts=A.parts;
 const emit=(i,a)=>{const k=i*512+a;let r=key.get(k);if(r!==undefined)return r;const q=pts[i],da=q.ds[a]===undefined?0:q.ds[a];let b=a,w=0,sd=0,bd=INF;
  for(const s in q.ds){const c=+s;if(c===a)continue;if(parts[c].parent!==a&&parts[a].parent!==c)continue;const jn=parts[c].parent===a?c:a,e=q.ds[c]-da;if(e<bd){bd=e;b=c;const so=parts[jn].soft;w=so>0?.5*(1-smooth(0,1,Math.max(0,e)/so)):0;sd=Math.exp(-Math.max(0,e)/.045)}}
  r=sk.vert(q.p,q.n,q.fl,a,b,[w,q.ao,q.thin,q.al],[...q.z,sd],q.si,q.sw);key.set(k,r);return r};
 const cutk=new Map(),segs=new Map();
 const cut=(i,j,a,b)=>{const lo=Math.min(i,j),hi=Math.max(i,j),k=lo+':'+hi+':'+Math.min(a,b)+':'+Math.max(a,b);let r=cutk.get(k);if(r!==undefined)return r;
  const f0=(q)=>(q.ds[a]===undefined?.3:q.ds[a])-(q.ds[b]===undefined?.3:q.ds[b]),A0=f0(pts[i]),B0=f0(pts[j]);let t=clamp(A0/((A0-B0)||1e-9),.02,.98);const p=[0,1,2].map(c=>pts[i].p[c]+(pts[j].p[c]-pts[i].p[c])*t),L=pts[i].L.length>pts[j].L.length?pts[i].L:pts[j].L;
  const n=[0,0,0];grad(F,p[0],p[1],p[2],L,L.length,h*.3,n);const d=sample(F,p[0],p[1],p[2],L,L.length);for(let c=0;c<3;c++)p[c]-=n[c]*clamp(d,-h*.5,h*.5);
  const q=attr(p,L,pts[i].W);r=pts.length;pts.push(q);cutk.set(k,r);return r};
 for(let t=0;t<tris.length;t+=3){const v=[tris[t],tris[t+1],tris[t+2]],o=v.map(i=>pts[i].o);
  if(o[0]===o[1]&&o[1]===o[2]){sk.idx.push(emit(v[0],o[0]),emit(v[1],o[0]),emit(v[2],o[0]));continue}
  let r=o[0]===o[1]?2:o[1]===o[2]?0:o[0]===o[2]?1:-1;if(r<0){sk.idx.push(emit(v[0],o[0]),emit(v[1],o[0]),emit(v[2],o[0]));continue}
  const s=v[r],u=v[(r+1)%3],w=v[(r+2)%3],a=o[r],b=o[(r+1)%3],c1=cut(s,u,a,b),c2=cut(s,w,a,b);
  sk.idx.push(emit(s,a),emit(c1,a),emit(c2,a),emit(c1,b),emit(u,b),emit(w,b),emit(c1,b),emit(w,b),emit(c2,b));
  const pa=parts[a].parent===b?a:parts[b].parent===a?b:-1;if(pa>=0){if(!segs.has(pa))segs.set(pa,[]);segs.get(pa).push(pa===a?[c1,c2]:[c2,c1])}}
 // seams: chain the cut segments into loops
 const seams=[];for(const[pid,sg]of segs){const nxt=new Map();for(const[a,b]of sg){if(!nxt.has(a))nxt.set(a,[]);if(!nxt.has(b))nxt.set(b,[]);nxt.get(a).push(b);nxt.get(b).push(a)}
  const used=new Set();for(const s0 of nxt.keys()){if(used.has(s0))continue;let ch=[s0];used.add(s0);for(const dir of[0,1]){let c=s0;for(;;){const n=nxt.get(c).find(x=>!used.has(x));if(n===undefined)break;used.add(n);dir?ch.unshift(n):ch.push(n);c=n}}
   if(ch.length<6)continue;const closed=nxt.get(ch[0]).includes(ch[ch.length-1])||len(sub(pts[ch[0]].p,pts[ch[ch.length-1]].p))<h*4;let q=ch.map(i=>pts[i]);
   let L=0;const pp=q.map(x=>x.p);for(let i=1;i<pp.length;i++)L+=len(sub(pp[i],pp[i-1]));if(L<.05)continue;seams.push({part:pid,closed,q,L})}}
 seams.sort((a,b)=>b.L-a.L);const seenP=new Map();const keep=seams.filter(s=>{const m0=seenP.get(s.part);if(!m0){seenP.set(s.part,s.L);return true}return s.L>m0*.3});
 // covering pieces: feathers, plates, quills, crystals
 const r0=rng(A.seed||7),cov=[];if(!opt.nocover){const ord=Int32Array.from({length:NP},(_,i)=>i);for(let i=ord.length-1;i>0;i--){const j=(r0()*(i+1))|0;[ord[i],ord[j]]=[ord[j],ord[i]]}
  const grids=new Map();for(const i of ord){const q=pts[i],pt=parts[q.o],c=pt.cover;if(!c||q.z[0]+q.z[1]+q.z[2]>.45)continue;let sp=c.gap*(pt.cs||1);
   if(draft)sp*=1.7;const G=sp,kx=Math.floor(q.p[0]/G),ky=Math.floor(q.p[1]/G),kz=Math.floor(q.p[2]/G),id=q.o;let ok=true;for(let a=-1;a<2&&ok;a++)for(let b=-1;b<2&&ok;b++)for(let e=-1;e<2&&ok;e++){const l=grids.get(id+','+(kx+a)+','+(ky+b)+','+(kz+e));if(l)for(const o of l)if((o[0]-q.p[0])**2+(o[1]-q.p[1])**2+(o[2]-q.p[2])**2<sp*sp){ok=false;break}}
   if(!ok)continue;const gk=id+','+kx+','+ky+','+kz;if(!grids.has(gk))grids.set(gk,[]);grids.get(gk).push(q.p);cov.push({q,part:id,sp:draft?sp/1.7:sp,kind:c.kind})}}
 const co={};for(const c of cov){(co[c.kind]||(co[c.kind]=[])).push(c)}
 const cover={};for(const kd in co){const a=co[kd],n=a.length,o={n,at:new Float32Array(n*4),nor:new Float32Array(n*4),flow:new Float32Array(n*4),si:new Uint16Array(n*4),sw:new Float32Array(n*4)};a.forEach((c,i)=>{const q=c.q;o.at.set([...q.p,c.sp],i*4);o.nor.set([...q.n,c.part],i*4);o.flow.set([...q.fl,q.ao],i*4);o.si.set(q.si,i*4);o.sw.set(q.sw,i*4)});cover[kd]=o}
 // hard pieces go straight into the same buffers
 let ho=0;const body=sk.idx.length;for(const g of A.hard){const base=sk.pos.n;for(let i=0;i<g.p.length;i++){const ao=hao[ho++];
   sk.vert(g.p[i],g.n[i],g.fl?g.fl[i]:[0,-1,0],g.part,g.part,[0,ao,g.thin||0,g.al?g.al[i]:0],[g.zone===1||g.zone===4?1:0,g.zone===2||g.zone===5?1:0,g.zone===3||g.zone===4||g.zone===5?1:0,g.sheet?-.02-.96*g.ch[i]:0],g.si[i],g.sw[i])}for(const t of g.idx)sk.idx.push(base+t)}
 const fit=buildFittings(A,F,keep,h,draft);
 const out=sk.out();const up=(a,k)=>{for(let i=1;i<a.length;i+=k)a[i]+=HY};up(out.pos,3);for(const k in cover)up(cover[k].at,4);up(fit.mesh.pos,3);const Y=q=>[q[0],q[1]+HY,q[2]];fit.pts.forEach(q=>{q.p=Y(q.p)});
 // which triangles wear fur
 const fur=[];for(let t=0;t<body;t+=3){const p=out.who[out.idx[t]*2];if(parts[p].fur>0){const a=out.idx[t],b=out.idx[t+1],c=out.idx[t+2];if(Math.min(out.zone[a*4]+out.zone[a*4+1]+out.zone[a*4+2],out.zone[b*4]+out.zone[b*4+1]+out.zone[b*4+2])<.8)fur.push(a,b,c)}}
 // surface points per part for embers, drips and smoke
 const by={};for(let i=0;i<NP;i+=7){const q=pts[i];(by[q.o]||(by[q.o]=[])).push(q)}
 const emit2={};for(const k in by){const l=by[k];emit2[k]=[];for(let i=0;i<48;i++){const q=l[(r0()*l.length)|0];emit2[k].push({p:Y(q.p),n:q.n,si:q.si,sw:q.sw})}}
 return{skin:out,fur:Uint32Array.from(fur),cover,fit:fit.mesh,seamPts:fit.pts,emit:emit2,ms:Date.now()-t0,verts:NP,hit,bounds:tight(out.pos,A.quills)}};
 return opt.gather?opt.gather().then(finish):finish([])}
function tight(p,Q=[]){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],f=(j,v)=>{if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v};for(let i=0;i<p.length;i+=3){f(0,p[i]);f(1,p[i+1]);f(2,p[i+2])}for(const q of Q)for(let j=0;j<3;j++)f(j,q.p[j]+q.d[j]*q.L);return{lo,hi}}
