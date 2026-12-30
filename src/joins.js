// The un-natural ways of holding a creature together, built along the real seam between two parts.
import {grad,sample,packPrims} from './field.js';
import {norm,cross,dot,sub,add,mul,mad,len,lerp,rng,clamp} from './vec.js';
export const JOINS={
 grown:{name:'Grown together',note:'One living skin over both. No seam at all.',k:.2,soft:.16},
 budded:{name:'Budded',note:'Swells out of the host like a new shoot.',k:.1,soft:.05},
 stitched:{name:'Stitched',note:'Waxed black thread through puckered skin.',k:.02,g:.02,w:.022},
 baseball:{name:'Cross-laced',note:'Red cord crossed over a tight seam.',k:.02,g:.016,w:.02},
 laced:{name:'Leather cuff',note:'A sewn leather collar, eyelets and lace.',k:.03,g:.006,w:.03},
 stapled:{name:'Stapled',note:'Surgical steel, done in a hurry.',k:.015,g:.024,w:.02},
 soldered:{name:'Soldered chrome',note:'A bright bead of solder, still beautiful.',k:.02,g:.004,w:.02},
 bolted:{name:'Bolted flange',note:'Iron ring and hex bolts. It will hold.',k:.02,g:.004,w:.03},
 belted:{name:'Belted',note:'Buckled straps pulled one hole too tight.',k:.03,g:.012,w:.05},
 bandaged:{name:'Bandaged',note:'Linen wraps. Do not look underneath.',k:.06,g:0,w:.03},
 gold:{name:'Mended in gold',note:'Kintsugi. The break is the best part.',k:.012,g:.01,w:.012},
 rooted:{name:'Grafted roots',note:'Tendrils from one part gripping the other.',k:.05,g:.004,w:.02},
 zipped:{name:'Zipped',note:'For the creature who likes to change.',k:.015,g:.014,w:.018},
 gooed:{name:'Glued with slime',note:'Tacky, dripping, never quite dry.',k:.12,soft:.03,g:0,w:.02},
};
class Fit{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.si=[];this.sw=[];this.i=[]}
 v(p,n,c,m,q){this.p.push(...p);this.n.push(...n);this.c.push(...c);this.m.push(...m);this.si.push(...q.si);this.sw.push(...q.sw);return this.p.length/3-1}
 tube(pts,r,c,m,qs,{sides=6,closed=false,caps=true,flat=1,ups}={}){const n=pts.length,base=this.p.length/3;let U=null;
  for(let i=0;i<n;i++){const a=pts[i-1]||(closed?pts[n-1]:pts[i]),b=pts[i+1]||(closed?pts[0]:pts[i]),t=norm(sub(b,a));let u=ups?ups[i]:U||(Math.abs(t[1])<.9?[0,1,0]:[1,0,0]);u=norm(mad(u,t,-dot(u,t)));U=u;const w=cross(t,u),R=typeof r==='function'?r(i/(n-1||1),i):r;
   for(let s=0;s<sides;s++){const a=s/sides*Math.PI*2,x=Math.cos(a),y=Math.sin(a),nn=norm(add(mul(u,x/flat),mul(w,y)));this.v(add(pts[i],add(mul(u,x*R*flat),mul(w,y*R))),nn,c,m,qs.length?qs[i]||qs[0]:qs)}}
  const N=closed?n:n-1;for(let i=0;i<N;i++)for(let s=0;s<sides;s++){const a=base+i*sides+s,b=base+i*sides+(s+1)%sides,j=(i+1)%n,d=base+j*sides+s,e=base+j*sides+(s+1)%sides;this.i.push(a,b,d,b,e,d)}
  if(caps&&!closed){for(const[e,d]of[[0,-1],[n-1,1]]){const t=norm(sub(pts[e],pts[e-d])),q=qs.length?qs[e]||qs[0]:qs,R=typeof r==='function'?r(e?1:0,e):r,c0=this.v(mad(pts[e],t,R*.6),t,c,m,q);for(let s=0;s<sides;s++){const a=base+e*sides+s,b=base+e*sides+(s+1)%sides;d>0?this.i.push(a,b,c0):this.i.push(b,a,c0)}}}}
 // little solid with n sides: bolts, rivets, buckle pins
 stud(o,up,r,h,c,m,q,sides=6,dome=0){let u=norm(cross(up,Math.abs(up[1])<.9?[0,1,0]:[1,0,0])),w=cross(up,u);const ring=(R,H,N)=>{const b=this.p.length/3;for(let s=0;s<sides;s++){const a=s/sides*6.2832,d=add(mul(u,Math.cos(a)),mul(w,Math.sin(a)));this.v(add(add(o,mul(d,R)),mul(up,H)),N==='o'?d:N==='d'?norm(add(d,mul(up,1.2))):up,c,m,q)}return b};
  const a=ring(r,0,'o'),b=ring(r,h,'o'),l=(x,y)=>{for(let s=0;s<sides;s++){const t=(s+1)%sides;this.i.push(x+s,x+t,y+s,x+t,y+t,y+s)}};l(a,b);const e=ring(dome?r:r*.86,h,dome?'d':'u'),f=ring(r*(dome?.6:.82),h+(dome?r*.45:r*.12),dome?'d':'u');l(e,f);const t=this.v(mad(o,up,h+(dome?r*.6:r*.12)),up,c,m,q);for(let s=0;s<sides;s++)this.i.push(f+s,f+(s+1)%sides,t)}
}
export function buildFittings(A,F,seams,h,draft){const G=new Fit(),pts=[],rd=rng((A.seed||1)+5);
 for(const s of seams){const P=A.parts[s.part],J=P.join;const step0={stitched:.045,stapled:.055,bolted:.09,zipped:.02,baseball:.04}[J]||.03;const n=Math.max(8,Math.round(s.L/.02));
  // even resample and relax
  let c=s.q.map(q=>q.p);const L=[0];const cl=s.closed;const cc=cl?[...c,c[0]]:c,qq=cl?[...s.q,s.q[0]]:s.q;for(let i=1;i<cc.length;i++)L.push(L[i-1]+len(sub(cc[i],cc[i-1])));const tot=L[L.length-1];let R=[];let j=0;const cnt=cl?n:n+1;for(let i=0;i<cnt;i++){const d=i/n*tot;while(j<L.length-2&&L[j+1]<d)j++;const t=(d-L[j])/((L[j+1]-L[j])||1);R.push({p:lerp(cc[j],cc[j+1],clamp(t)),si:qq[j].si,sw:qq[j].sw})}
  for(let it=0;it<6;it++){const Q=R.map(r=>r.p);R.forEach((r,i)=>{const a=Q[i-1]||(cl?Q[R.length-1]:Q[i]),b=Q[i+1]||(cl?Q[0]:Q[i]);r.p=lerp(Q[i],lerp(a,b,.5),.5)})}
  const LS=[],pi=P.parent;for(let i=0;i<F.n;i++){const q=F.m[i*6+2];if(q!==s.part&&q!==pi)continue;const o=i*24,f=F.f;let near=1e9;for(let j=0;j<R.length;j+=3){const x=R[j].p,c=F.m[i*6]?0:.5;near=Math.min(near,Math.hypot(x[0]-f[o]-(c&&f[o+4]*c),x[1]-f[o+1]-(c&&f[o+5]*c),x[2]-f[o+2]-(c&&f[o+6]*c)))}const rr=F.m[i*6]?1/Math.min(f[o+13],f[o+14],f[o+15]):Math.hypot(f[o+4],f[o+5],f[o+6])*.5+Math.max(f[o+8],f[o+8]+f[o+9]);if(near<rr+.25)LS.push(i)}
  const nr=R.length,g=[0,0,0],proj=(p,it=2)=>{let q=p;for(let k=0;k<it;k++){const sl=grad(F,q[0],q[1],q[2],LS,LS.length,.012,g),d=sample(F,q[0],q[1],q[2],LS,LS.length);q=mad(q,g,-clamp(d/Math.max(.5,sl),-.04,.04))}return{p:q,n:[...g]}};
  R.forEach(r=>{const o=proj(r.p);r.p=o.p;r.n=o.n});R.forEach((r,i)=>{const a=R[(i-1+nr)%nr],b=R[(i+1)%nr];r.t=norm(sub(!cl&&i===nr-1?r.p:b.p,!cl&&i===0?r.p:a.p));r.x=norm(cross(r.n,r.t))}); // x points across the seam
  for(let i=0;i<nr;i+=2)pts.push({p:R[i].p,n:R[i].n,part:s.part,si:R[i].si,sw:R[i].sw});
  if(!J||J==='grown'||J==='budded')continue;
  const z=clamp(P.js||1,.35,1.8),at=(u)=>{u=cl?((u%1)+1)%1:clamp(u);const x=u*(cl?nr:nr-1),i=Math.floor(x)%nr,k=cl?(i+1)%nr:Math.min(nr-1,i+1),t=x-Math.floor(x),a=R[i],b=R[k];return{p:lerp(a.p,b.p,t),n:norm(lerp(a.n,b.n,t)),t:norm(lerp(a.t,b.t,t)),x:norm(lerp(a.x,b.x,t)),si:a.si,sw:a.sw}};
  const every=(d,f)=>{const m=Math.max(3,Math.round(s.L/(d*z)));for(let i=0;i<m;i++)f(at((i+.5)/m),i,m)};
  const off=(q,x,y=0,t=0)=>{const b=proj(add(q.p,add(mul(q.x,x),mul(q.t,t))),2);return mad(b.p,b.n,y)};
  // strip that hugs the surface on both sides of the seam
  const band=(w,th,col,mat,o={})=>{const K=o.k||7,b0=G.p.length/3,N=cl?nr:nr;for(let i=0;i<=nr-(cl?0:1);i++){const q=R[i%nr],wv=w*(o.wave?1+o.wave*Math.sin(i*.9+(o.ph||0)):1);for(let k=0;k<K;k++){const u=k/(K-1)*2-1,e=1-Math.pow(Math.abs(u),6),pr=proj(add(q.p,mul(q.x,u*wv+(o.c||0)))),pp=mad(pr.p,pr.n,th*e-.004);const sh=o.shade?o.shade(u,i/nr):1;G.v(pp,norm(add(pr.n,mul(q.x,Math.pow(u,5)*1.2))),col.map(v=>v*sh),mat,q)}}
   const rows=nr+(cl?1:0);for(let i=0;i<rows-1;i++)for(let k=0;k<K-1;k++){const a=b0+i*K+k,b=a+1,d=a+K,e=d+1;G.i.push(a,d,b,b,d,e)}};
  const line=(x,y,r,col,mat,o={})=>{const p=R.map((q,i)=>off(q,typeof x==='function'?x(i):x,y));G.tube(p,r,col,mat,R,{closed:cl,sides:o.sides||6,ups:R.map(q=>q.n),flat:o.flat||1})};
  const iron=[.32,.31,.31],steel=[.86,.88,.9],gold=[1,.7,.25],THREAD=P.thread||[.035,.03,.035];
  if(J==='stitched'){every(.05,(q,i)=>{const w=(.032+rd()*.012)*z,sk=(rd()-.5)*.02,l=[-1,-.55,0,.55,1].map(u=>off(q,u*w,(1-u*u)*.013*z+.002-(Math.abs(u)>.9?.008:0),u*sk));G.tube(l,.0062*z,THREAD,[.75,0,0],q,{sides:5});});
   every(.05,q=>{for(const u of[-1,1])G.stud(off(q,u*.034*z,-.006),q.n,.008*z,.003,[.32,.05,.06],[.35,0,0],q,6,1)})}
  if(J==='baseball'){const c=[.62,.05,.06];every(.042,(q,i)=>{for(const s of[-1,1]){const w=.034*z,l=[-1,-.5,0,.5,1].map(u=>off(q,u*w,(1-u*u)*(.012+s*.004)*z+.003,u*.02*s*z));G.tube(l,.0058*z,c,[.6,0,0],q,{sides:5})}})}
  if(J==='stapled')every(.062,q=>{const w=.03*z,sk=(rd()-.5)*.03,l=[[-1,-.012],[-1,.012],[1,.012],[1,-.012]].map(([u,y])=>off(q,u*w,y*z,u*sk));const m=[l[0],lerp(l[0],l[1],.8),l[1],lerp(l[1],l[2],.08),lerp(l[1],l[2],.92),l[2],lerp(l[3],l[2],.8),l[3]];G.tube(m,.0052*z,steel,[.22,1,0],q,{sides:5})});
  if(J==='soldered'){const bl=R.map(()=>.6+rd()*.8);line(0,.002,(t,i)=>(.021+.007*Math.sin(i*1.9)+.004*bl[i%nr])*z,steel,[.14,1,0],{sides:10,flat:.75});every(.13,q=>{G.stud(off(q,(rd()-.5)*.07,-.004),q.n,(.008+rd()*.01)*z,.002,steel,[.12,1,0],q,8,1)})}
  if(J==='bolted'){band(.05*z,.015*z,iron,[.55,1,1],{k:7});line(.05*z,.007*z,.008*z,iron,[.5,1,1]);line(-.05*z,.007*z,.008*z,iron,[.5,1,1]);every(.095,(q,i)=>{for(const u of i%2?[-1]:[1])G.stud(off(q,u*.026*z,.01*z),q.n,.016*z,.013*z,[.52,.5,.48],[.35,1,1],q,6)})}
  if(J==='laced'){const le=[.29,.135,.06];band(.075*z,.017*z,le,[.62,0,2],{k:11,shade:u=>Math.abs(u)<.1?.45:1});for(const e of[-1,1]){every(.026,q=>{const a=off(q,e*.064*z,.017*z,-.008*z),b=off(q,e*.064*z,.021*z,0),c=off(q,e*.064*z,.017*z,.008*z);G.tube([a,b,c],.0034*z,[.75,.6,.38],[.7,0,0],q,{sides:4})});every(.075,q=>G.stud(off(q,e*.036*z,.013*z),q.n,.0115*z,.004*z,[.8,.58,.25],[.25,1,0],q,10,1))}
   every(.075,q=>{for(const s of[-1,1]){const l=[-1,-.5,0,.5,1].map(u=>off(q,u*.036*z,.019*z+(1-u*u)*.008*z+s*.003,u*s*.0375*z));G.tube(l,.0058*z,[.08,.05,.035],[.6,0,0],q,{sides:5})}})}
  if(J==='belted')for(const e of[-1,1]){const st=[.13,.075,.05],w=.03*z,c=e*.046*z;const o={k:7,c,shade:u=>1};band(w,.016*z,st,[.5,0,2],o);const q=at(.2+.35*(e>0)),pp=(x,t,y=.023)=>off(q,c+x*z,y*z,t*z);G.tube([pp(-.036,-.024),pp(.036,-.024),pp(.036,.024),pp(-.036,.024)],.006*z,[.85,.66,.32],[.25,1,0],q,{sides:6,closed:true});G.tube([pp(0,-.026),pp(0,.03,.028)],.004*z,[.85,.66,.32],[.25,1,0],q,{sides:5});for(let i=1;i<5;i++){const b=at(.2+.35*(e>0)+i*.05/s.L*z*1.1);G.stud(off(b,c,.014*z),b.n,.006*z,.002,[.03,.02,.02],[.9,0,0],b,7,1)}}
  if(J==='bandaged'){const l=[.74,.67,.54];for(let i=0;i<4;i++)band((.026+.006*i%2)*z,(.012+.004*(i%3))*z,l.map(v=>v*(.86+.07*(i%3))),[.95,0,3],{k:6,c:(i-1.5)*.037*z,wave:.22,ph:i*2.1});const q=at(.62);for(let k=0;k<2;k++){const l2=[0,.3,.6,1].map(u=>add(off(q,(.05+k*.03)*z,.02*z),[Math.sin(u*3+k)*.02,-u*(.12+.05*k)*z,.012*u]));G.tube(l2,.012*z,l,[.95,0,3],q,{sides:5,flat:.25})}}
  if(J==='gold'){line(i=>.006*Math.sin(i*1.7)+.004*Math.sin(i*.7),0,(t,i)=>(.0085+.004*Math.sin(i*2.3)*Math.sin(i*.9))*z,gold,[.18,1,0],{sides:7,flat:.7});every(.17,(q,i)=>{const s=i%2?1:-1,b=[0,.3,.65,1].map(u=>off(q,s*u*(.07+.05*rd())*z,.0005,Math.sin(u*4+i)*.02*z));G.tube(b,u=>.0055*z*(1-u*.8),gold,[.18,1,0],q,{sides:5,flat:.7})})}
  if(J==='rooted'){const c=[.2,.13,.075];line(i=>.01*Math.sin(i*.8),.004,(t,i)=>(.015+.005*Math.sin(i*1.3))*z,c,[.85,0,4],{sides:7});every(.05,(q,i)=>{const s=i%3?1:-1,L=(.09+.13*rd())*z,w=rd()*6,b=[];for(let u=0;u<=1.001;u+=1/7)b.push(off(q,s*u*L,.004,Math.sin(u*5+w)*.022*z*(1+u)));G.tube(b,u=>.0115*z*(1-u*.85),c.map(v=>v*(.8+rd()*.5)),[.85,0,4],q,{sides:6})})}
  if(J==='zipped'){band(.034*z,.007*z,[.06,.06,.075],[.8,0,3],{k:7});every(.017,(q,i)=>{const e=i%2?1:-1;G.tube([off(q,e*.013*z,.01*z),off(q,-e*.003*z,.012*z)],.0056*z,[.85,.66,.3],[.25,1,0],q,{sides:4})});const q=at(.12);G.stud(off(q,0,.008*z),q.n,.017*z,.01*z,gold,[.2,1,0],q,8,1);const a=off(q,0,.02*z);G.tube([a,add(a,add(mul(q.n,.012),[0,-.03*z,0])),add(a,add(mul(q.n,.01),[0,-.075*z,0]))],.009*z,gold,[.2,1,0],q,{sides:6,flat:.35})}
  if(J==='gooed'){const c=[.32,.62,.12];line(0,0,(t,i)=>(.02+.011*Math.sin(i*.9)*Math.sin(i*.37))*z,c,[.06,0,5],{sides:9,flat:.8});every(.075,(q,i)=>{if(q.n[1]>.75)return;const L=(.05+.16*rd()*rd()*2)*z,a=off(q,0,.008*z),b=[];for(let u=0;u<=1.001;u+=.125){const p=proj(add(a,[0,-u*L,0]),2);b.push(q.n[1]<-.3?add(a,[0,-u*L,0]):mad(p.p,p.n,.003))}G.tube(b,u=>(u>.8?.012:.0065+.004*(1-u))*z,c,[.06,0,5],q,{sides:7})})}
 }
 return{pts,mesh:{pos:Float32Array.from(G.p),nor:Float32Array.from(G.n),col:Float32Array.from(G.c),mat:Float32Array.from(G.m),si:Uint16Array.from(G.si),sw:Float32Array.from(G.sw),idx:Uint32Array.from(G.i)}}}
