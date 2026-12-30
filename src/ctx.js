// What a part builder gets to draw with. Everything is in the part's own space; ctx turns it into creature space.
import {V,add,sub,mul,mad,dot,cross,len,norm,lerp,mix,clamp,smooth,mv,mtv,mm,tp,td,tip,tid,I3,rx,ry,rz,euler,rotTo,rotAxis,cols,det,rng,spline,dist} from './vec.js';
import {ADD,SUB,PAINT} from './field.js';
export class Ctx{
 constructor(A,idx,inst,M,n){this.A=A;this.i=idx;this.inst=inst;this.M=M;this.n=n;const p=inst.p;this.p=p;this.L=p.len;this.W=p.thick;this.B=p.bend;this.X=p.twist;this.rnd=rng((p.seed||1)*7+3);
  this.up=norm(tid(M,[0,1,0]));this.down=mul(this.up,-1);this.fwd=norm(tid(M,[0,0,1]));this.axis=[];this.slots={};this.b0=inst.pb;this.gy=M.t[1]/M.s;this.fl=null}
 w(p){return tp(this.M,p)}
 bone(p,par=this.b0,tag=''){this.A.bones.push({p:this.w(p),par,part:this.i,tag});return this.A.bones.length-1}
 cone(a,b,ra,rb=ra,o={}){const s=this.M.s,d=sub(b,a);this.A.prims.push({type:0,op:o.op||ADD,part:this.i,a:this.w(a),b:this.w(b),ra:Math.max(.0115,ra*s),rb:Math.max(.0105,rb*s),k:(o.k===undefined?.06:o.k)*s,ba:o.b??o.ba??this.b0,bb:o.b??o.bb??o.ba??this.b0,zone:o.z||0,flat:o.flat&&norm(td(this.M,o.flat)),f:o.f||1,al0:o.al0,al1:o.al1,fl:td(this.M,o.fl||this.fl||(len(d)>1e-5?norm(d):[0,-1,0]))})}
 ball(c,r,o={}){this.cone(c,add(c,[0,1e-4,0]),r,r,{fl:[0,-.35,-1],...o})}
 ell(c,r,o={}){const s=this.M.s,R=o.rot||I3();this.A.prims.push({type:1,op:o.op||ADD,part:this.i,a:this.w(c),r:r.map(v=>Math.max(.002,v*s)),ri:mm([1,0,0,0,1,0,0,0,1],trm(mm(this.M.r,R))),k:(o.k===undefined?.06:o.k)*s,ba:o.b??this.b0,bb:o.b??this.b0,zone:o.z||0,al0:o.al0,al1:o.al1,fl:td(this.M,o.fl||this.fl||[0,-.35,-1])})}
 cut(c,r,o={}){this.ell(c,r,{k:.02,z:2,...o,op:SUB})}
 paint(c,r,z,o={}){this.ell(c,r,{...o,op:PAINT,z})}
 // a fleshy tube through points [x,y,z,r]; returns its bones
 chain(P,o={}){const N=o.n||Math.max(4,P.length*2),nb=o.bones||Math.max(2,Math.round(N/2)),bs=[];let pb=o.par??this.b0;for(let i=0;i<nb;i++){const q=spline(P,i/nb);pb=this.bone(q.slice(0,3),pb,o.tag||'chain');bs.push(pb)}
  let a=spline(P,0);for(let i=1;i<=N;i++){const c=spline(P,i/N),u0=(i-1)/N,u1=i/N,bi=u=>bs[Math.min(nb-1,Math.round(u*nb))];this.cone(a.slice(0,3),c.slice(0,3),Math.max(.004,a[3]),Math.max(.004,c[3]),{k:o.k??.04,ba:bi(u0),bb:bi(u1),al0:u0,al1:u1,z:o.z,flat:o.flat,f:o.f});a=c}
  this.A.chains.push({bones:bs,part:this.i,tag:o.tag||'chain',stiff:o.stiff??.5});return bs}
 ax(...pts){this.axis=pts}
 slot(k,s,dir,o={}){this.slots[k]={s,dir:norm(dir),...o}}
 // hard mesh from arrays of rings
 _push(g){const s=this.M,flip=det(s.r)<0;const o={part:this.i,p:g.p.map(p=>this.w(p)),n:g.n.map(n=>norm(td(s,n))),fl:g.fl&&g.fl.map(n=>norm(td(s,n))),al:g.al,ch:g.ch,si:g.si,sw:g.sw,zone:g.zone||0,sheet:g.sheet,thin:g.thin,ao:g.ao,av:g.av,idx:g.idx};if(flip){const q=[];for(let i=0;i<g.idx.length;i+=3)q.push(g.idx[i],g.idx[i+2],g.idx[i+1]);o.idx=q}this.A.hard.push(o);return o}
 horn(P,o={}){ // swept keratin tube through [x,y,z,r]
  const lt=this.A.light,n0=o.n||26,N=lt?Math.min(4,n0):n0,S=lt?3:o.sides||14,g={p:[],n:[],fl:[],al:[],si:[],sw:[],idx:[],zone:o.z===undefined?3:o.z},bs=o.bones||[o.b??this.b0],nb=bs.length;let U=null;const C=[];for(let i=0;i<=N;i++)C.push(spline(P,i/N));
  for(let i=0;i<=N;i++){const c=C[i],t=norm(sub(C[Math.min(N,i+1)],C[Math.max(0,i-1)]));let u=U||(o.up||(Math.abs(t[0])<.9?[1,0,0]:[0,1,0]));u=norm(mad(u,t,-dot(u,t)));U=u;const w=cross(t,u),q=i/N;let r=Math.max(.0008,c[3]);const f=o.ridge?1+o.ridge*Math.pow(Math.abs(Math.sin(q*(o.rn||18)*Math.PI)),3)*(1-q*.8):1;
   for(let s=0;s<=S;s++){const a=s/S*Math.PI*2+(o.tw||0)*q*6.283,x=Math.cos(a),y=Math.sin(a);let rr=r*f;if(o.spiral)rr*=1+o.spiral*Math.sin(a*1+q*(o.sn||16)*6.283);if(o.edge)rr*=1+o.edge*Math.pow(Math.max(0,y),6);
    g.p.push(add(c.slice(0,3),add(mul(u,x*rr*(o.flat||1)),mul(w,y*rr))));g.n.push(norm(add(mul(u,x/(o.flat||1)),mul(w,y))));g.fl.push(t);g.al.push(q);const bx=q*(nb-1),b0=Math.floor(bx),b1=Math.min(nb-1,b0+1),k=bx-b0;g.si.push([bs[b0],bs[b1],0,0]);g.sw.push([1-k,k,0,0])}}
  const W=S+1;for(let i=0;i<N;i++)for(let s=0;s<S;s++){const a=i*W+s;g.idx.push(a,a+1,a+W,a+1,a+W+1,a+W)}
  const T=g.p.length;g.p.push(C[N].slice(0,3));g.n.push(U?norm(sub(C[N],C[N-1])):[0,1,0]);g.fl.push([0,1,0]);g.al.push(1);g.si.push([bs[nb-1],0,0,0]);g.sw.push([1,0,0,0]);for(let s=0;s<S;s++)g.idx.push(N*W+s,N*W+s+1,T);
  if(!lt)this._smooth(g,o.ridge||o.spiral||o.edge);this._push(g);
  if(o.pick!==false){const m=Math.max(2,Math.min(8,n0/3|0));for(let i=0;i<m;i++){const a=spline(P,i/m),b=spline(P,(i+1)/m);this.A.ghost.push({a:this.w(a),b:this.w(b),ra:Math.max(.02,a[3]*this.M.s),rb:Math.max(.02,b[3]*this.M.s),part:this.i})}}}
 _smooth(g,on){if(!on)return;const n=g.p.map(()=>[0,0,0]);for(let i=0;i<g.idx.length;i+=3){const[a,b,c]=[g.idx[i],g.idx[i+1],g.idx[i+2]],q=cross(sub(g.p[b],g.p[a]),sub(g.p[c],g.p[a]));for(const v of[a,b,c])n[v]=add(n[v],q)}n.forEach((v,i)=>{let q=len(v)>1e-12?norm(v):g.n[i];if(dot(q,g.n[i])<0)q=mul(q,-1);g.n[i]=norm(add(q,mul(g.n[i],.25)))})}
 claw(o,d,L,r,b,cv=[0,-1,0],opt={}){const P=[];for(let i=0;i<=4;i++){const t=i/4;P.push([...add(add(o,mul(d,L*t)),mul(cv,L*.42*t*t)),r*(1-t*.96)*(1+.15*Math.sin(t*3))])}this.horn(P,{n:9,sides:8,b,flat:opt.flat||.75,pick:false,...opt})}
 tooth(o,d,L,r,b,cv=[0,0,0]){const P=[];for(let i=0;i<=3;i++){const t=i/3;P.push([...add(add(o,mul(d,L*t)),mul(cv,L*.35*t*t)),r*(1-Math.pow(t,1.7)*.95)])}this.horn(P,{n:6,sides:7,b,z:4,pick:false})}
 // thin sheet from rows of points; bw(i,j)->[[bone,w],...]
 sheet(rows,bw,o={}){const g={p:[],n:[],fl:[],al:[],si:[],sw:[],idx:[],zone:o.zone||0,sheet:true,thin:o.thin??.9,ao:false},m=rows.length,k=rows[0].length;for(let i=0;i<m;i++)for(let j=0;j<k;j++){const a=rows[Math.max(0,i-1)][j],b=rows[Math.min(m-1,i+1)][j],c=rows[i][Math.max(0,j-1)],d=rows[i][Math.min(k-1,j+1)];let n=cross(sub(b,a),sub(d,c));if(len(n)<1e-9)n=[0,1,0];g.p.push(rows[i][j]);g.n.push(norm(n));g.fl.push(norm(sub(b,a)));(g.ch||(g.ch=[])).push(j/(k-1));g.al.push(i/(m-1));const w=bw(i,j,m,k),t=w.reduce((s,x)=>s+x[1],0)||1,si=[0,0,0,0],sw=[0,0,0,0];w.slice(0,4).forEach((x,q)=>{si[q]=x[0];sw[q]=x[1]/t});g.si.push(si);g.sw.push(sw)}
  for(let i=0;i<m-1;i++)for(let j=0;j<k-1;j++){const a=i*k+j;g.idx.push(a,a+1,a+k,a+1,a+k+1,a+k)}this._push(g);if(o.pick===false)return;
  const st=Math.max(1,(m/4)|0),sj=Math.max(1,(k/5)|0);for(let i=0;i<m;i+=st)for(let j=0;j<k-1;j+=sj)this.A.ghost.push({a:this.w(rows[i][j]),b:this.w(rows[i][Math.min(k-1,j+sj)]),ra:.03,rb:.03,part:this.i})}
 // one long flight or tail feather: placed as an instance
 quill(o,d,up,L,w,bones,o2={}){const s=this.M;let si=[0,0,0,0],sw=[0,0,0,0];bones.forEach((b,i)=>{si[i]=b[0];sw[i]=b[1]});this.A.quills.push({p:this.w(o),d:norm(td(s,d)),u:norm(td(s,up)),L:L*s.s,w:w*s.s,part:this.i,si,sw,kind:o2.kind||0,tone:o2.tone||0});if(o2.pick!==false)this.A.ghost.push({a:this.w(o),b:this.w(mad(o,d,L)),ra:.03,rb:.02,part:this.i})}
 eye(c,r,look,b,o={}){const s=this.M,l=norm(look);if(Math.abs(dot(l,o.up||[0,1,0]))>.98){const q=Math.abs(dot(l,this.up))<.98?this.up:this.fwd;o={...o,up:norm(mad(q,l,-dot(q,l)))}}this.A.eyes.push({c:this.w(c),r:r*s.s,f:norm(td(s,look)),u:norm(td(s,o.up||[0,1,0])),b,part:this.i,kind:o.kind||0,tear:o.tear||0,flip:det(s.r)<0?-1:1});this.A.ghost.push({a:this.w(c),b:this.w(add(c,[0,.001,0])),ra:r*s.s*1.02,rb:r*s.s*1.02,part:this.i})}
 // spherical-cap eyelid with its own bone
 lid(c,r,look,up,b,open,o={}){const f=norm(look),u=norm(mad(up,f,-dot(up,f))),x=cross(u,f),g={p:[],n:[],fl:[],al:[],si:[],sw:[],idx:[],zone:0};const NA=14,NB=7;for(let i=0;i<=NB;i++)for(let j=0;j<=NA;j++){const a=j/NA*Math.PI,e=open+(i/NB)*1.45,q=add(mul(x,Math.cos(a)),mul(add(mul(f,Math.cos(e)),mul(u,Math.sin(e))),Math.sin(a)));const th=1+.05*smooth(0,.25,i/NB);g.p.push(mad(c,q,r*1.04*th));g.n.push(q);g.fl.push(u);g.al.push(0);g.si.push([b,0,0,0]);g.sw.push([1,0,0,0])}
  for(let i=0;i<NB;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j;g.idx.push(a,a+NA+1,a+1,a+1,a+NA+1,a+NA+2)}this._push(g);this.A.lids.push({b,ax:norm(td(this.M,x)),open,s:o.s||1,refl:det(this.M.r)<0?-1:1,part:this.i})}
 solid(g,b,zone=0){ // plain mesh {p,n,idx} on one bone
  g.fl=g.p.map(()=>[0,1,0]);g.al=g.p.map(()=>0);g.si=g.p.map(()=>[b,0,0,0]);g.sw=g.p.map(()=>[1,0,0,0]);g.zone=zone;return this._push(g)}
}
const trm=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
export function ik(a,c,l1,l2,pole){const d=sub(c,a);let D=len(d);const u=D>1e-6?mul(d,1/D):[0,-1,0];D=clamp(D,Math.abs(l1-l2)+.001,(l1+l2)*.9995);const x=(D*D+l1*l1-l2*l2)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));let p=mad(pole,u,-dot(pole,u));p=len(p)<1e-5?norm(cross(u,[1,0,0])):norm(p);return{k:add(a,add(mul(u,x),mul(p,h))),e:mad(a,u,D)}}
export function limb(c,sp){ // legs that find the floor, and arms that hang or reach
 const L=c.L,W=c.W,[l1,l2,l3]=sp.l.map(v=>v*L),n=c.n,tot=l1+l2+l3*.8,side=Math.sign(n[0])||1,out=[Math.abs(n[0])>.15?side:0,0,0];
 const upish=dot(n,c.up),stand=c.p.role==='stand'&&upish<.55,F=c.fwd,U=c.up;const hip=mul(n,-.03);let foot;
 const stance=add(mul(out,(sp.out||.06)*tot),mul(F,(sp.fz||0)*tot+c.X*.5*tot));
 let grounded=false;if(stand){const gd=c.gy;const reach=tot*1.0,dl=Math.min(gd,reach);grounded=gd<=reach*1.02;foot=add(mul(U,-dl),stance)}
 else if(upish>=.55&&c.p.role==='stand')foot=add(mul(n,tot*.8),mul(F,.2*tot));else foot=add(add(mul(U,-tot*(.5-.0)),mul(n,tot*.42)),mul(F,tot*(.42+c.X*.5)));
 const fu=stand?U:norm(add(mul(U,.3),mul(F,-1)));const ank=stand?add(foot,add(mul(U,sp.fu*l3),mul(F,-sp.fb*l3))):sub(foot,mul(norm(sub(foot,hip)),l3*.8));
 const pole=norm(add(add(mul(F,sp.pole*(1)),mul(out,(sp.po||.15))),mul(U,(sp.pu||0)+c.B*.8)));
 const s=ik(hip,ank,l1,l2,stand?pole:(sp.arm?norm(add(add(mul(F,-.8),mul(out,.7)),mul(U,-.3))):pole));const kn=s.k,an=s.e;const toe=stand?add(an,sub(foot,ank)):add(an,mul(norm(sub(an,kn)),l3*.8));
 const b0=c.bone(hip,c.b0,'hip'),b1=c.bone(kn,b0,'knee'),b2=c.bone(an,b1,'ankle'),b3=c.bone(toe,b2,'toe');
 c.A.limbs.push({b:[b0,b1,b2,b3],part:c.i,stand:stand&&grounded,arm:!stand,L:tot*c.M.s,side,refl:det(c.M.r)<0?-1:1});
 c.ax([...hip],[...kn],[...an],[...toe]);c.slot('tip',1,[0,0,1]);
 return{hip,kn,an,toe,b:[b0,b1,b2,b3],W,F:stand?F:norm(sub(toe,an)),U:stand?U:norm(cross(norm(sub(toe,an)),cross(U,norm(sub(toe,an))))),X:norm(cross(stand?U:norm(cross(norm(sub(toe,an)),cross(U,norm(sub(toe,an))))),stand?F:norm(sub(toe,an)))),stand,side,tot}}
