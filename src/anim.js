// Life without keyframes: every creature gets its walk, wag and flap from its own bones
import * as THREE from 'three';
import {add,sub,mul,mad,dot,cross,len,norm,lerp,clamp,mix,smooth,rotTo,rotAxis,mm,mv,I3,ry,rx,rz,mtv} from './vec.js';
import {ik} from './ctx.js';
const wrap=a=>a-Math.round(a/(2*Math.PI))*2*Math.PI;
const slow=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export class Life{
 constructor(){this.pos=[0,0,0];this.yaw=0;this.v=0;this.t=0;this.goal=null;this.alive=0;this.want=0;this.mood='idle';this.look=[0,0,0];this.blink=1.5;this.bl=0;this.hop=0;this.hopv=0;this.chew=0;this.shake=0;this.S=1;this.pace=1;this.face=null;this.kv=[0,0];this.po={dip:0,crouch:0,rear:0,lunge:0,wag:0,shut:0};this.aim={...this.po}}
 // as it was on the table before anything happened
 reset(){const A=this.A,S=this.S;Object.assign(this,new Life());this.step=0;this.S=S;if(A)this.set(A)}
 rest(){this.goal=null;this.face=null;this.pace=1;for(const k in this.aim)this.aim[k]=0}
 set(A,keep){const o=this.A;this.A=A;const n=A.bones.length;this.R=Array.from({length:n},I3);this.P=A.bones.map(b=>[...b.p]);this.kid=A.bones.map(()=>[]);A.bones.forEach((b,i)=>{if(b.par>=0)this.kid[b.par].push(i)});
  // parents always come first, so one pass is enough
  this.order=A.bones.map((_,i)=>i);this.ch=new Map();for(const c of A.chains)c.bones.forEach((b,i)=>this.ch.set(b,{c,i,n:c.bones.length}));this.vel=new Map();
  this.sp=new Map();for(const s of A.spines)s.bones.forEach((b,i)=>this.sp.set(b,{s,i,n:s.bones.length}));this.jaw=new Map(A.jaws.map(j=>[j.b,j]));this.nk=new Map();A.heads.forEach((h,i)=>{this.nk.set(h.neck[1],{h,i,w:.45});this.nk.set(h.head,{h,i,w:.55})});this.wg=new Map();for(const w of A.wings)w.b.forEach((b,i)=>{if(!this.wg.has(b))this.wg.set(b,{w,i})});this.ld=new Map(A.lids.map(l=>[l.b,l]));this.bt=new Set(A.beats.map(b=>b.b));this.br=new Map((A.breaths||[]).map((b,i)=>[b.b,i]));this.ky=new Map(A.keys.map(k=>[k.b,k]));
  const L=A.limbs.filter(l=>l.stand);L.forEach(l=>{l.hip=A.bones[l.b[0]].p;l.knee=A.bones[l.b[1]].p;l.ank=A.bones[l.b[2]].p;l.toe=A.bones[l.b[3]].p;l.l1=len(sub(l.knee,l.hip));l.l2=len(sub(l.ank,l.knee));const m=lerp(l.hip,l.ank,.5);l.pole=norm(sub(l.knee,m));if(len(sub(l.knee,m))<1e-3)l.pole=[0,0,1];l.fv=sub(l.ank,l.toe)});
  // front to back, opposite sides out of step: a wave that suits two legs or forty
  const zs=[...new Set(L.map(l=>Math.round(l.hip[2]*6)))].sort((a,b)=>b-a);L.forEach(l=>{const r=zs.indexOf(Math.round(l.hip[2]*6)),s=l.hip[0]>=0?0:1;l.ph=(s*.5+(zs.length<=2?r*.5:r*.34))%1;l.f=null;l.up=0});L.forEach(l=>l.fore=l.hip[2]>.12);if(!L.some(l=>l.hip[2]<-.12))L.forEach(l=>l.fore=false);this.legs=L;this.hind=Math.min(0,...L.map(l=>l.hip[2]));this.lmap=new Map();L.forEach(l=>l.b.forEach((b,i)=>this.lmap.set(b,{l,i})));
  let ll=0;L.forEach(l=>ll+=l.L);this.legL=L.length?ll/L.length:.5;this.slither=!L.length;this.mass=clamp(A.H,.3,1.6);this.arms=new Map();A.limbs.filter(l=>!l.stand).forEach(l=>l.b.forEach((b,i)=>this.arms.set(b,{l,i})));this.mouthT=0}
 wake(on){this.want=on?1:0;if(on){this.hopv=1.5;this.shake=1}else this.goal=null}
 poke(){this.hopv=Math.max(this.hopv,1.1+.3*Math.random());this.chew=1;this.bl=1}
 update(dt,cur){dt=Math.min(dt,.05);this.t+=dt;const t=this.t,A=this.A;if(!A)return;this.alive=slow(this.alive,this.want,3,dt);const a=this.alive;
  // where to go
  let turn=0,sp=0;if(this.want&&this.goal){const d=[this.goal[0]-this.pos[0],0,this.goal[2]-this.pos[2]],D=len(d);if(D>.25){const w=Math.atan2(d[0],d[2]);const e=wrap(w-this.yaw);turn=clamp(e*2.2,-1.5,1.5);sp=clamp(D*1.2,0,1)*(Math.abs(e)<1.2?1:.25)}else this.goal=null}
  if(this.want&&!this.goal&&this.face){const x=this.face[0]-this.pos[0],z=this.face[2]-this.pos[2];if(Math.hypot(x,z)>.05){const e=wrap(Math.atan2(x,z)-this.yaw);turn=Math.abs(e)<.04?0:clamp(e*3,-2.2,2.2)}}
  const po=this.po;for(const k in po)po[k]=slow(po[k],this.aim[k],k==='lunge'?16:k==='shut'?3:5,dt);
  if(!this.want){// back to the middle of the table
   this.pos=this.pos.map(v=>slow(v,0,4,dt));let y=((this.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;this.yaw=slow(y,0,4,dt)}
  this.yaw+=turn*dt*a;const vmax=(this.slither?.55:.75+.5*this.legL)*this.pace;this.v=slow(this.v,sp*vmax*a,4,dt);const fw=[Math.sin(this.yaw),0,Math.cos(this.yaw)];this.pos=mad(this.pos,fw,this.v*dt);if(this.kv[0]||this.kv[1]){this.pos=[this.pos[0]+this.kv[0]*dt,0,this.pos[2]+this.kv[1]*dt];const q=Math.exp(-5*dt);this.kv=this.kv.map(v=>Math.abs(v)<.01?0:v*q)}const go=clamp(this.v/vmax);
  this.hopv-=5.5*dt;this.hop+=this.hopv*dt;if(this.hop<0){this.hop=0;this.hopv=this.hopv<-.6?-this.hopv*.25:0}this.shake=slow(this.shake,0,2.2,dt);this.chew=slow(this.chew,0,2.5,dt);
  this.step=(this.step||0)+dt*(this.legs.length?(this.v/(this.legL*.62)+Math.abs(turn)*.25*a):0);const cyc=this.step;
  // look at the pointer
  const Y=ry(this.yaw);this.blink-=dt;if(this.blink<0){this.blink=1.6+Math.random()*4;this.bl=1.15}this.bl=Math.max(0,this.bl-dt*6);const lid=Math.max(po.shut,smooth(0,.5,this.bl)*(1-smooth(.75,1.15,this.bl)*0));
  const H0=A.heads[0]?A.bones[A.heads[0].head].p:[0,1,.6];const hw=add(this.pos,mv(Y,H0));let ly=0,lp=0;if(cur){const d=mtv(Y,sub(cur,hw));ly=clamp(Math.atan2(d[0],Math.max(.15,d[2])),-.9,.9);lp=clamp(-Math.atan2(d[1],Math.hypot(d[0],Math.max(.3,d[2]))),-.6,.6)}const ls=.25+.75*a;this.look[0]=slow(this.look[0],ly*ls,3.2,dt);this.look[1]=slow(this.look[1],lp*ls,3.2,dt);this.gaze=[clamp(ly*.75-this.look[0]*.2,-.55,.55),clamp(-lp*.7,-.35,.35)];
  // body
  const fl=A.floats?1:0,br=Math.sin(t*1.9)*.5+.5;let bob=0;const nl=this.legs.length;if(nl)bob=Math.sin(cyc*6.283*2)*.022*go*this.legL-.012*(1-Math.cos(t*1.9))*.5;if(fl)bob+=Math.sin(t*1.7)*.05*(.35+a);const roll=nl?Math.sin(cyc*6.283)*.028*go:0,pit=nl?Math.sin(cyc*6.283*2+.6)*.018*go:0;const shk=this.shake*Math.sin(t*42)*.07*a;
  // bowing, rearing, crouching and lunging
  const ra=po.rear*(this.hind<0?.5:.16),low=nl?(this.belly?Math.min(this.belly-.03,.75*this.legL):Math.min(.4*this.legL,A.H*.38))*Math.min(1,po.crouch):0,R0=mm(Y,mm(rz(roll+shk),rx(pit+po.dip*.16-ra)));this.R[0]=R0;this.P[0]=add(this.pos,[fw[0]*po.lunge,A.H+bob+this.hop-low-this.hind*Math.sin(ra)*.75,fw[2]*po.lunge]);
  const B=A.bones,wings=[];for(let i=1;i<B.length;i++){const b=B[i],p=b.par,Rp=this.R[p],P=add(this.P[p],mv(Rp,sub(b.p,B[p].p)));let Q=Rp;
   const s=this.sp.get(i);if(s){const k=s.i-s.s.mid;if(k){const u=Math.abs(k)/s.n;let w=0,v=0;if(this.slither&&!fl){w=Math.sin(t*(1.4+2.6*go)-s.i*1.05)*(.035+.17*go)*(k<0?1:.45)}else w=Math.sin(cyc*6.283-s.i*.8)*.035*go*Math.sign(k);v=Math.sin(t*1.9+s.i*.4)*.008;if(fl)w+=Math.sin(t*2.6-s.i*.9)*.05*(.4+a);Q=mm(Rp,mm(ry(w),rx(v)))}}
   const h=this.nk.get(i);if(h){const o=h.i?Math.sin(t*.7+h.i*2.1)*.25*a:0;Q=mm(Rp,mm(ry((this.look[0]*(h.i%2?-.6:1)+o)*h.w+Math.sin(t*.6+h.i)*.03),rx((this.look[1]+po.dip*1.1-po.rear*.25+Math.sin(t*.83+h.i)*.05+Math.sin(cyc*12.566+1)*.03*go)*h.w)))}
   const j=this.jaw.get(i);if(j){const ch=Math.max(0,Math.sin(t*13))*this.chew*.35+this.mouthT*.3+(.5+.5*Math.sin(t*.9))*.03*a;Q=j.lid?mm(Rp,rx(-ch*.55)):j.side?mm(Rp,rz((A.insts[j.part].m?1:-1)*ch*.8)):mm(Rp,rx(ch*(j.small?.35:1)))}
   const l=this.ld.get(i);if(l){const an=lid*l.open*1.18,e=1+.06*lid;Q=mm(Rp,rotAxis(l.ax,an*(l.refl>0?1:-1))).map(v=>v*e)}
   if(this.bt.has(i)){const q=(t*(1.2+go))%1,e=1+.1*Math.exp(-q*9)+.06*Math.exp(-Math.abs(q-.25)*16);Q=Rp.map(v=>v*e)}
   const ky=this.ky.get(i);if(ky)Q=mm(Rp,rotAxis(norm(ky.ax),t*(1+2*a)*(.4+a)*(ky.sp||1)));if(this.br.has(i)){const e=1+(.045+.05*go)*Math.sin(t*(1.9+2.2*go));Q=Rp.map(v=>v*e)}
   const w=this.wg.get(i);if(w){const sd=B[i].p[0]>=0?1:-1,k=w.w.kind;if(k==='rotor')Q=mm(Rp,rotAxis(norm(w.w.ax),t*(1+22*a)*sd));else{const fast=k==='insect',amp=fast?mix(.05,.55,a):k==='fin'?.14:mix(.04,fl?.5:.22+.3*this.hop*3,a),f=fast?mix(3,34,a*(fl?1:.4+go*.4)):k==='fin'?3:mix(1.6,fl?5.2:2.6,a);const q=Math.sin(t*f-w.i*.7);const open=w.i===0?0:0;Q=mm(Rp,mm(rz(sd*(q*amp*(w.i?.55:1)+open)),ry(sd*(w.i?.1*q*a:0))))}}
   const ar=this.arms.get(i);if(ar&&ar.i<2){const q=Math.sin(t*(1.1+go*3)+(A.insts[ar.l.part].m?2.4:0)+ar.i);Q=mm(Rp,mm(rx(q*(.06+.12*a)),rz(q*.04*a)))}
   const c=this.ch.get(i);if(c){// springy chains: chase the parent's motion, plus a lazy wave
    const st=c.c.stiff,tg=c.c.tag,u=(c.i+1)/c.n;let x=0,y=0;const wv=tg==='tail'?.05+.1*a+.1*po.wag:tg==='tentacle'?.05+.09*a+.1*go:tg==='trunk'?.05+.06*a:tg==='feeler'?.1:tg==='ear'?.03+.05*a:tg==='gut'?.06+.03*a:.05;y=Math.sin(t*(1.3+.9*a+(tg==='tentacle'?2*go:0)+(tg==='tail'?po.wag*9:0))-c.i*.62+c.c.part*1.7)*wv*(1.2-st);x=Math.cos(t*1.07-c.i*.5+c.c.part)*wv*.55*(1.2-st);
    let V=this.vel.get(i);if(!V){V={a:[0,0],v:[0,0]};this.vel.set(i,V)}const tx=-(turn*.13*a)*(1.1-st),ty=(-this.hopv*.05*Math.min(1,this.hop*8)+go*.02)*(1.1-st);for(const[k,g]of[[0,tx],[1,ty]]){V.v[k]+=((g-V.a[k])*60*(.4+st)-V.v[k]*7)*dt;V.a[k]+=V.v[k]*dt}
    Q=mm(Rp,mm(ry(y+V.a[0]),rx(x+V.a[1])))}
   this.R[i]=Q;this.P[i]=P}
  // legs: plant, swing, plant
  for(const l of this.legs){const[b0,b1,b2,b3]=l.b,home=add(this.pos,mv(Y,[l.toe[0],0,l.toe[2]])),ty=l.toe[1];const hip=this.P[b0];if(!l.f){l.f=[...home]}const ph=(cyc+l.ph)%1,duty=.62;let ft;const st=this.legL*.62*duty*go;const moving=go>.02||Math.abs(turn)>.05;
   if(this.want<.5&&a<.02&&!moving)l.f=[...home];else if(moving&&ph>duty){const u=(ph-duty)/(1-duty),to=mad(home,fw,st*.55);if(!l.sw){l.sw=[...l.f]}l.f=lerp(l.sw,to,smooth(0,1,u));l.up=Math.sin(u*Math.PI)*.2*l.L*(.5+.5*go)}else{if(l.sw){l.sw=null;this.tap&&this.tap(l)}l.up=slow(l.up||0,0,14,dt);if(!moving||len(sub(l.f,home))>l.L*.55)l.f=lerp(l.f,home,1-Math.exp(-6*dt))}
   ft=[l.f[0]+fw[0]*po.lunge*.5,ty+l.up+Math.max(0,this.hop-.03),l.f[2]+fw[2]*po.lunge*.5];if(l.fore&&po.rear>.02){const q=po.rear*l.L;ft[1]+=q*(.62+.12*Math.sin(t*7+l.ph*6.283));ft[0]+=fw[0]*q*.12;ft[2]+=fw[2]*q*.12}const fv=mv(mm(Y,rx((l.up||0)*1.6)),l.fv),ank=add(ft,fv),pole=mv(Y,l.pole),s=ik(hip,ank,l.l1,l.l2,pole);const r1=rotTo(norm(mv(Y,sub(l.knee,l.hip))),norm(sub(s.k,hip))),r2=rotTo(norm(mv(Y,sub(l.ank,l.knee))),norm(sub(s.e,s.k)));
   this.R[b0]=mm(r1,Y);this.R[b1]=mm(r2,Y);this.P[b1]=s.k;this.P[b2]=s.e;this.R[b2]=mm(Y,rx((l.up||0)*1.6));this.P[b3]=add(s.e,mul(mv(this.R[b2],l.fv),-1));this.R[b3]=mm(Y,rx((l.up||0)*2.6));
   // anything riding on a leg
   for(const b of[b0,b1,b2,b3])this.carry(b,l.b)}
 }
 carry(i,skip){for(const k of this.kid[i]){if(skip.includes(k))continue;if(this.lmap.has(k)){if(this.lmap.get(k).i===0)this.P[k]=add(this.P[i],mv(this.R[i],sub(this.A.bones[k].p,this.A.bones[i].p)));continue}const b=this.A.bones[k],p=b.par;this.P[k]=add(this.P[p],mv(this.R[p],sub(b.p,this.A.bones[p].p)));if(!this.ch.has(k))this.R[k]=this.R[p];else this.R[k]=this.R[p];this.carry(k,skip)}}
 apply(sk){for(let i=0;i<this.R.length;i++){const r=this.R[i],p=this.P[i],s=this.S;sk.bones[i].matrixWorld.set(r[0]*s,r[1]*s,r[2]*s,p[0]*s,r[3]*s,r[4]*s,r[5]*s,p[1]*s,r[6]*s,r[7]*s,r[8]*s,p[2]*s,0,0,0,1)}}
 // where a rest-pose surface point is right now
 at(q){const o=[0,0,0];for(let j=0;j<4;j++){const w=q.sw[j];if(!w)continue;const b=q.si[j],x=mv(this.R[b],sub(q.p,this.A.bones[b].p));for(let c=0;c<3;c++)o[c]+=w*(x[c]+this.P[b][c])}return this.S===1?o:o.map(v=>v*this.S)}
 dir(q,d){return mv(this.R[q.si[0]],d)}
}
