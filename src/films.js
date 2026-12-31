// The six films. Each one is a list of shots, things that happen and words, worked out for the creature on the table.
//
// A film gets the reel (r) from film.js and fills it in:  r.len seconds,  r.shot(from,to,(u,t)=>view)  where the camera is,
// r.cue(t,f)  something that happens once,  r.each(f)  something for every step,  r.text(from,to,kind,words)  words over the picture.
// A view: at [x,y,z] what to look at, rx and ry half the width and height that has to fit, az and el the direction, pad the room around it.
import {PARTS} from './parts.js';import {JOINS} from './joins.js';import {traits,latin,clone,kidsOf,part,SPECIMENS} from './genome.js';import {notes,TRAIT,num,Cap} from './text.js';
import {SERUMS,travel} from './serums.js';import {assemble} from './assemble.js';import {play,voice,hum} from './sound.js';import {ELEMENTS} from './skins.js';
import {add,sub,mul,mv,mad,lerp,mix,clamp,smooth,norm,hash,ry} from './vec.js';
const PI=Math.PI,ease=u=>smooth(0,1,u),cat=p=>PARTS[p.type].cat,wrap=a=>a-Math.round(a/(2*PI))*2*PI,low=s=>s.toLowerCase();
export const FILMS={
 portrait:{name:'Portrait',note:'One slow turn with close-ups. Loops without a seam',len:8},
 assembly:{name:'Assembly',note:'Built from nothing, part by part',len:16},
 lives:{name:'It lives',note:'The switch is thrown. It wakes, walks and calls',len:12},
 mutation:{name:'Mutation',note:'A serum goes in and takes hold',len:12},
 pen:{name:'A day in the Pen',note:'Morning to night with three others',len:24},
 report:{name:'Field report',note:'A short nature film with captions',len:21}};
// the film that suits this one best, and never the same twice running
export function suits(G,last){const x=traits(G),o=[],put=(k,w)=>k!==last&&o.push([w*(.6+Math.random()*.8),k]);const clear=G.parts.some(p=>p.skin.id==='clear');put('portrait',clear?4:1.6);put('assembly',1+Math.min(2.4,x.joins.length*.6));put('mutation',(G.serums||[]).some(s=>!s.off)?4:.7);put('lives',1.6+(x.T.dread>5?1:0));put('pen',1);put('report',1.4);return o.sort((a,b)=>b[0]-a[0])[0][1]}
/* ---------- where things are ---------- */
const box=E=>E.c.B.bounds;
// the whole animal, wherever it has walked to
function whole(r,az,o={}){const L=r.E.life,b=o.box||box(r.E),h=[0,1,2].map(i=>(b.hi[i]-b.lo[i])/2),c=[0,1,2].map(i=>(b.hi[i]+b.lo[i])/2),a=az-(o.still?0:L.yaw),R=ry(o.still?0:L.yaw),at=add(o.still?[0,0,0]:[L.pos[0],L.hop*.4,L.pos[2]],mv(R,c));return{at,rx:h[0]*Math.abs(Math.cos(a))+h[2]*Math.abs(Math.sin(a)),ry:h[1],deep:h[0]*Math.abs(Math.sin(a))+h[2]*Math.abs(Math.cos(a)),az,el:.14,pad:1.06,...o}}
// one part and what is on it, followed as it moves
function piece(r,id,az,o={}){const E=r.E,A=E.c.A,I=A.insts.find(I=>I.p.id===id);if(!I)return whole(r,az,o);const k=id+'|'+r.ver;let b=r.boxes.get(k);if(!b){b=r.around(A,id);r.boxes.set(k,b)}const j=A.heads.find(h=>h.part===A.insts.indexOf(I)),bone=j?j.head:A.bones.findIndex(q=>q.part===A.insts.indexOf(I)),i=bone<0?I.pb:bone,c=[0,1,2].map(n=>(b.lo[n]+b.hi[n])/2),h=[0,1,2].map(n=>(b.hi[n]-b.lo[n])/2),a=az-E.life.yaw;return{at:add(mv(E.life.R[i],sub(c,A.bones[i].p)),E.life.P[i]),rx:h[0]*Math.abs(Math.cos(a))+h[2]*Math.abs(Math.sin(a)),ry:h[1],deep:h[0]*Math.abs(Math.sin(a))+h[2]*Math.abs(Math.cos(a)),az,el:.1,pad:1.3,...o}}
export const blend=(a,b,k)=>{const o={...a};for(const n of['rx','ry','deep','az','el','pad'])o[n]=mix(a[n]??0,b[n]??0,k);o.at=lerp(a.at,b.at,k);return o};
const headOf=(E,G)=>{const L=E.c.A.insts.filter(I=>I.def.cat==='head'&&!I.off&&!I.p.v).sort((a,b)=>b.M.s-a.M.s);return L.length?L[0].p.id:null};
// everything worth a close-up, best first: [id, direction it sticks out in]
function sights(E,G){const A=E.c.A,b=box(E),c=[(b.lo[0]+b.hi[0])/2,0,(b.lo[2]+b.hi[2])/2],W={organ:1,head:3,tail:2.4,wing:2.2,horn:1.4,limb:1.2,ear:.6,eye:.8,extra:1.3},o=[],hd=headOf(E,G);A.insts.forEach(I=>{if(I.off||I.p.v||I.pi<0||I.p.id===hd)return;const heart=I.p.type==='in_heart',k=heart?5:(W[I.def.cat]||.7)*(I.def.kind?1.3:1)*(I.p.el?1.3:1)*Math.min(1.4,.5+I.M.s*.6);if(I.def.cat==='organ'&&!heart)return;const p=I.ctx.axis.length?I.ctx.w(I.ctx.axis[I.ctx.axis.length-1]):I.M.t;o.push({id:I.p.id,k,heart,az:Math.atan2(p[0]-c[0],p[2]-c[2])})});return o.sort((a,b)=>b.k-a.k)}
const card=(r,t0,t1)=>r.text(t0,t1,'card',[r.G.name,latin(r.G)]);
const call=(r,t)=>{r.cue(t,()=>{const L=voice(r.G)||.8;r.E.life.mouthT=1;r.after(Math.min(1.5,L*.8),()=>r.E.life.mouthT=0)})};
/* ---------- the films ---------- */
const MAKE={
 portrait(r){const E=r.E,G=r.G,hd=headOf(E,G),S=sights(E,G);r.len=8;r.loop=.5;const a0=PI/2,az=u=>a0-2*PI*(u+.5*Math.sin(4*PI*u)/(4*PI)),when=a=>{let b=0,m=9;for(let i=0;i<120;i++){const d=Math.abs(wrap(az(i/120)-a));if(d<m){m=d;b=i/120}}return b},gap=(a,b)=>{const d=Math.abs(a-b)%1;return Math.min(d,1-d)},P=[];if(hd!=null)P.push({id:hd,u:.25});for(const s of S){if(P.length>=2)break;const u=s.heart?.72:when(s.az);if(gap(u,0)>.16&&P.every(p=>gap(p.u,u)>.3))P.push({...s,u})}
  r.shot(0,8,u=>{let v=whole(r,az(u),{el:.16+.05*Math.sin(2*PI*u)});for(const p of P){const w=p.heart?.21:.17,k=1-smooth(.045,w,gap(u,p.u));if(k>0){const c=piece(r,p.id,v.az,{el:p.heart?.05:.1,pad:p.heart?1.9:1.45});v=blend(v,c,k*(p.heart?1:.86))}}return v});
  if(hd!=null){r.look=t=>t>1.1&&t<3.2?r.eye():null;call(r,1.9)}r.cue(0,()=>r.hum(8));card(r,5.6,7.7)},

 assembly(r){const E=r.E,G=r.G,A=E.c.A,ids=[];for(const p of G.parts)if(A.insts.some(I=>I.p.id===p.id&&!I.off)&&cat(p)!=='organ')ids.push(p.id);
  // eyes and ears arrive with their neighbors when there are a great many parts
  const small=id=>['eye','ear'].includes(cat(part(G,id)))&&ids.length>12,groups=[];for(const id of ids){const g=groups[groups.length-1];if(small(id)&&g&&small(g[0])&&g.length<4)g.push(id);else groups.push([id])}const n=groups.length,step=clamp(10.5/n,.26,1),t0=.7,at=new Map(),T=t0+n*step,sweep=T+.55,open=sweep+1.35;r.len=open+3.3;
  groups.forEach((g,i)=>g.forEach((id,j)=>at.set(id,t0+i*step+j*.07)));const when=A.insts.map(I=>at.get(I.p.id)??(at.get(I.p.parent)??t0)+.1),grow=t=>t<=0?.002:t>=1?1:Math.max(.002,1-Math.pow(1-t,3)*Math.cos(t*8.5));
  r.pose=L=>{const e=when.map(w=>grow((r.t-w)/Math.min(.62,step*1.5+.12)));if(e.every(v=>v===1))return;const root=A.insts.map((I,i)=>I.pi<0?add(mv(L.R[0],sub(I.M.t,A.bones[0].p)),L.P[0]):add(mv(L.R[I.pb],sub(I.M.t,A.bones[I.pb].p)),L.P[I.pb])),R=L.R.map(m=>m),P=L.P.map(p=>p);A.bones.forEach((b,i)=>{if(!i)return;let k=1,p=P[i];for(let q=b.part;q>=0;q=A.insts[q].pi)if(e[q]<1){p=lerp(root[q],p,e[q]);k*=e[q]}if(k<1){L.P[i]=p;L.R[i]=R[i].map(v=>v*k)}})};
  r.each(t=>{const U=E.U.uRaw.value,b=box(E),H=E.c.A.H,lo=b.lo[1]-H-.25,hi=b.hi[1]-H+.35;U.y=1-smooth(sweep+1.2,sweep+1.3,t);U.x=mix(lo,hi,ease(clamp((t-sweep)/1.2)));E.life.aim.shut=t<open?1:0;if(t<open)E.life.po.shut=1});r.undo(()=>{E.U.uRaw.value.set(9,0)});
  r.look=t=>t<open+.5?null:r.eye();r.cue(0,()=>r.hum(r.len));
  // the hoist: it hangs from the lamp until it can stand
  const legs=ids.filter(id=>cat(part(G,id))==='limb'&&part(G,id).role==='stand'),up=(legs.length?Math.max(...legs.map(id=>at.get(id))):t0+Math.min(3,n)*step)+.5;if(!r.o.plain)r.wires(A.insts[0],t0-.25,up);
  groups.forEach((g,i)=>{const p=part(G,g[0]),t=at.get(g[0]);r.cue(t,()=>{const I=A.insts.find(I=>I.p.id===p.id),o=I.pi<0?[0,A.H,0]:I.M.t;play('join',I.pi<0?'grown':p.join);const f={bolted:'spark',stapled:'spark',soldered:'ember',gold:'star',zipped:'spark',gooed:'slime'}[p.join]||'dust';for(const J of A.insts)if(J.p.id===p.id)E.fx.burst(f,J.M.t,f==='spark'?5:9,f==='spark'?.07:.035,1);if(I.pi<0)E.fx.burst('dust',o,16,.06,1.2)})});
  let eyeat=null;r.shot(0,r.len,(u,t)=>{const az=.95-1.25*ease(t/r.len)-.35*u,W=whole(r,az,{el:mix(.24,.12,u)});let k=0,p=null;const i=clamp(Math.floor((t-t0)/step),0,n-1),I=A.insts.find(I=>I.p.id===groups[i][0]);if(t>t0&&t<T&&I){p=I.pi<0?W.at:add(mv(E.life.R[I.pb],sub(I.M.t,A.bones[I.pb].p)),E.life.P[I.pb]);k=1}const g=k&&p?p:W.at;eyeat=eyeat&&t>.05?lerp(eyeat,g,1-Math.exp(-r.dt*2.2)):W.at;const q=smooth(0,1.6,t)*(1-smooth(T-.4,T+.9,t))*.42;return{...W,at:lerp(W.at,eyeat,q),pad:W.pad*(1-.2*q)}});
  r.cue(sweep,()=>play('serum'));r.cue(open,()=>{play('switch');E.flash=.75;E.life.bl=0;E.life.shake=.5});call(r,open+1.1);r.cue(open+1.1,()=>{E.life.aim.dip=-.25});card(r,open+.7,r.len)},

 lives(r){const E=r.E,G=r.G,hd=headOf(E,G),A=E.c.A,b=box(E),z=Math.max(.8,b.hi[2]);r.len=12.4;let on=0;r.cue(0,()=>r.hum(12.4));r.dim(t=>t<2?.2:t<2.55?(Math.sin(t*61)>.1?1:.3):1);
  r.each(t=>{const L=E.life;L.aim.shut=t<3.1?1:0;if(t<.1)L.po.shut=1;L.aim.dip=t<2?.4:0;L.aim.crouch=t<2?.35:t>10&&t<10.4?.3:0;if(t<.1){L.po.dip=.4;L.po.crouch=.35}L.aim.rear=t>10.4&&t<11.8?.3:0;L.aim.wag=t>9?1:0;L.pace=1.05;
   if(t>5&&t<8.6){const a=.55;L.goal=[Math.sin(a)*3.4,0,Math.cos(a)*3.4]}else L.goal=null;if(t>=8.6){const c=r.cam.position;L.face=[c.x,0,c.z]}});
  r.cue(2,()=>{E.wake(true);E.life.hopv=1.7;play('switch')});r.cue(2.05,()=>{for(const p of[[.5,1.3,.3],[-.5,1.1,.2],[0,1.6,0]])E.fx.burst('spark',p,9,.16,1.8)});
  r.look=t=>t<3.2?null:t<4?add(E.life.pos,[2.4,1.7,2.6]):t<4.7?add(E.life.pos,[-2,1,2.8]):t<8.6?add(E.life.pos,[2,1,4]):r.eye();
  r.shot(0,2.75,u=>whole(r,mix(.75,.45,u),{still:1,el:.02+.03*u,pad:mix(1.5,1.28,u)}));
  r.shot(2.75,5,u=>hd!=null?piece(r,hd,mix(.62,.3,ease(u)),{el:.04,pad:mix(1.75,1.4,ease(u))}):whole(r,mix(1.2,.6,u),{pad:1}));
  r.shot(5,8.6,u=>whole(r,mix(1.75,1.1,u),{el:.1,pad:1.3}));
  r.shot(8.6,12.4,(u,t)=>{const w=whole(r,E.life.yaw*.0+.4+.12*u,{el:.015,pad:mix(1.36,1.16,ease(u))});const s=t>10.5&&t<11.2?.012:0;w.at=add(w.at,[Math.sin(t*61)*s,Math.sin(t*53)*s,0]);return w});
  call(r,10.45);r.cue(10.5,()=>{E.life.hopv=.7;for(const p of A.insts.filter(I=>I.p.el).slice(0,3))E.fx.burst({fire:'ember',storm:'spark',star:'star',frost:'snow'}[p.p.el]||'dust',[E.life.pos[0],1.2,E.life.pos[2]],8,.05,1.6)});card(r,10.2,12.4)},

 async mutation(r){const E=r.E,G0=r.G,live=(G0.serums||[]).filter(s=>!s.off),lead=live[live.length-1];let G=clone(G0),k=r.o.serum;if(!live.length||(k&&!live.some(s=>s.k===k))){k=k||'giant';const body=G.parts[0],hd=G.parts.find(p=>cat(p)==='head');const at=['eyes','sprout','fork'].includes(k)&&hd?hd.id:body.id;G.serums=[...(G.serums||[]),{id:Math.max(0,...(G.serums||[]).map(s=>s.id))+1,k,at,dose:.85,reach:'spread'}]}else k=k||lead.k;
  const S=G.serums.filter(s=>s.k===k&&!s.off),was=live.some(s=>s.k===k)?null:G0,N=8,st=[],src=S[S.length-1].at;for(let i=0;i<=N;i++){const g=clone(G);if(i===N&&!was){st.push([E.c.A,E.c.B]);break}for(const s of g.serums)if(s.k===k&&!s.off)s.dose=+(s.dose*Math.pow(i/N,.8)).toFixed(3);g.serums=g.serums.filter(s=>s.off||s.dose>0);if(!i&&was){st.push([E.c.A,E.c.B]);continue}r.wait(i/(N+1));const B=await E.main.run({G:g,h:Math.max(E.fh,.02),draft:false,keep:false});if(r.dead)return;st.push([assemble(g,true),B])}
  const last=st[N][1].bounds,first=st[0][1].bounds,big={lo:last.lo.map((v,i)=>Math.min(v,first.lo[i])),hi:last.hi.map((v,i)=>Math.max(v,first.hi[i]))},go=2.1,beats=[];let t=go+.9;for(let i=0;i<N;i++){beats.push(t);t+=mix(.95,.42,i/(N-1))}const done=t;r.len=done+3.5;r.G=G;
  r.first=()=>r.body(...st[0]);r.cue(0,()=>r.hum(r.len));let puls=-9;const c=SERUMS[k].c;beats.forEach((b,i)=>r.cue(b,()=>{r.body(...st[i+1]);puls=b;play('beat');E.life.shake=.55+.3*i/N;E.life.hopv=.25+.5*i/N;E.life.bl=1;const I=E.c.A.insts,L=I.filter(q=>travel(G,S[S.length-1]).at.has(q.p.id));for(let j=0;j<3;j++){const q=L[Math.random()*L.length|0]||I[0];E.fx.burst('slime',q.M.t,3,.022,1)}}));
  r.cue(go,()=>{play('serum');const I=E.c.A.insts.find(I=>I.p.id===src)||E.c.A.insts[0];E.fx.burst('slime',add(I.M.t,[0,.2,0]),16,.03,1.2);E.fx.burst('bubble',add(I.M.t,[0,.2,0]),12,.04,1);E.life.shake=.8;E.life.hopv=.8});
  r.pose=L=>{const q=r.t-puls;if(q>.7||q<0)return;const e=1+.055*Math.exp(-q*5)*Math.cos(q*17),o=[L.pos[0],0,L.pos[2]];for(let i=1;i<L.P.length;i++){const s=[2-e,e,2-e];L.P[i]=L.P[i].map((v,j)=>o[j]+(v-o[j])*s[j])}};
  r.light=(g,t)=>{const q=t-puls,on=smooth(go,go+.4,t)*(1-smooth(done+.6,done+2,t));if(on<=0)return;g.color.set(c);const I=E.c.A.insts.find(I=>I.p.id===src)||E.c.A.insts[0],p=add(I.M.t,E.life.pos);g.position.set(p[0]+.9,p[1]+.25,Math.max(p[2]+.9,E.c.B.bounds.hi[2]+.7));g.intensity=on*(2.5+7*Math.exp(-Math.max(0,q)*4))};
  r.look=t=>t>done+1?r.eye():null;const W=(az,o)=>whole(r,az,{box:t0box(r,big,first),...o});
  r.shot(0,r.len,(u,t)=>{const az=.85-.75*ease(t/r.len),w=W(az,{el:.13,pad:1.08}),p=src===G.parts[0].id?whole(r,az,{el:.1,pad:.74,box:first}):piece(r,src,az,{pad:1.7,el:.12});const q=smooth(.9,go,t)*(1-smooth(go+.5,go+1.7,t))*.75;const v=blend(w,p,q),s=.014*Math.exp(-Math.max(0,t-puls)*7);v.at=add(v.at,[Math.sin(t*71)*s,Math.sin(t*57)*s,0]);return v});
  function t0box(r,b,f){const k=smooth(go,done-.6,r.t);return{lo:lerp(f.lo,b.lo,k),hi:lerp(f.hi,b.hi,k)}}
  r.text(go-.1,done-.2,'label',[SERUMS[k].name,`in the ${low(PARTS[part(G,src).type].name)}`]);call(r,done+1.1);card(r,done+.9,r.len)},

 async pen(r){const E=r.E,P=E.pen,G=r.G;await r.penned(async()=>{const me=P.add(clone(G),{quiet:1,at:[-.9,0,0],yaw:PI/2}),names=new Set([G.name]),pals=[];for(const f of r.pals()){if(pals.length>=3)break;const g=f();if(names.has(g.name))continue;names.add(g.name);pals.push(P.add(g,{quiet:1,at:[2.4*Math.cos(pals.length*2),0,2.4*Math.sin(pals.length*2)]}))}
   const all=[me,...pals];for(let i=0;all.some(q=>!q.c||!q.fin);i++){r.wait(all.filter(q=>q.c).length/8+all.filter(q=>q.fin).length/8);await new Promise(f=>setTimeout(f,60));if(r.dead)return;for(const q of all)if(q.gone)throw Error('nobody came')}
   const T=[0,6,12.4,18.4],[b,c,d]=pals;r.len=24.4;
   const mate=()=>pals.slice().sort((a,b)=>(a.f-a.b)*a.h-(b.f-b.b)*b.h)[0];
   const put=(q,at,yaw)=>{if(!q)return;q.L.reset();q.L.want=1;q.L.alive=1;q.L.S=q.S;q.L.pos=mul(at,1/q.S);q.L.yaw=yaw;q.emo=null;q.watch=null;q.cryT=0},cut=(...L)=>{for(const s of[...P.scenes])P.end(s);for(const f of[...P.food])P.eaten(f);r.words.length=0;L.forEach(([q,at,yaw,wait=99])=>{put(q,at,yaw);if(q){q.wait=wait;q.does=''}});E.fx.l.fill(0)};
   const meets=(a,b,g)=>{const D=(a.f*a.S+b.f*b.S+g)/2;return[[a,[-D,0,.6],PI/2],[b,[D,0,.6],-PI/2]]};
   r.cue(0,()=>{r.hum(r.len);cut(...meets(me,b,1.7),[c,[-2.6,0,-2.2],1.2,.2],[d,[2.5,0,-2.4],-.8,.6]);for(const q of all)q.seen.clear();P.play('sniff',[me,b],P.sniff(me,b))});
   r.cue(T[1],()=>{const o=c||b;cut(...meets(me,o,.5),[o===c?b:null,[-2.7,0,-2.6],.9],[d,[2.7,0,-2.5],-.9]);P.look(b,[0,.5,0]);P.play('fight',[me,o],P.fight(me,o))});
   r.cue(T[2],()=>{cut([me,[-1,0,2],0,.1],[b,[1.7,0,1.2],-1,.1],[c,[-2.6,0,-1],1,.1],[d,[2.4,0,-1.6],-1,.1]);for(let i=0;i<3;i++)r.after(.15+i*.35,()=>P.snack([(i-1)*1.2,0,.6+(i%2)*.7]))});
   r.cue(T[3],()=>{const N=[3.1,0,-2.9],o=mate(),rest=pals.filter(q=>q!==o),w=(me.w*me.S+o.w*o.S)*.55;cut([rest[0],[-3.2,0,-2.6],1.3],[rest[1],[-3.4,0,.6],1.6],[me,add(N,[-w-.05,0,.1]),0],[o,add(N,[w+.05,0,.1]),0]);P.play('cuddle',[me,o],P.cuddle(me,o))});
   r.dim(t=>t<T[2]?1:t<T[3]?.86:.56,t=>t<T[1]?'#fff0d6':t<T[2]?'#fff8ec':t<T[3]?'#ffb46a':'#8fb4ff');
   const pair=(a,b,o)=>{const p=P.pos(a),q=P.pos(b),h=Math.max(a.h*a.S,b.h*b.S),w=Math.hypot(p[0]-q[0],p[2]-q[2])/2+Math.max(a.f*a.S,b.f*b.S,.3)*.75;return{at:[(p[0]+q[0])/2,h*.5,(p[2]+q[2])/2],rx:w,ry:h*.58,deep:.35,pad:1.14,...o}};let sm=null;const glide=(v,k=3)=>{if(!sm||r.cutAt===r.t)sm=v;const e=1-Math.exp(-r.dt*k);sm={...v,at:lerp(sm.at,v.at,e),rx:mix(sm.rx,v.rx,e),ry:mix(sm.ry,v.ry,e)};return sm};
   r.shot(0,1.5,u=>({at:[0,.3,0],rx:4.6,ry:1.7,deep:0,az:mix(.75,.6,u),el:mix(.62,.5,u),pad:1}));r.shot(1.5,T[1],u=>glide(pair(me,b,{az:mix(.3,-.15,u),el:.17})));r.shot(T[1],T[2],u=>glide(pair(me,c||b,{az:mix(-.25,.25,u),el:.12})));
   r.shot(T[2],T[3],u=>{const p=P.pos(me);return glide({at:[p[0]*.6,me.h*me.S*.45,p[2]*.6+.2],rx:Math.max(2.7,me.f*me.S*1.9),ry:Math.max(1.35,me.h*me.S*.85),deep:.6,az:mix(.1,.5,u),el:.46,pad:1.05})});
   r.shot(T[3],r.len,u=>{const v=pair(me,mate(),{az:mix(.6,.15,u),el:mix(.42,.3,u),pad:mix(1.5,1.12,u)});v.rx=Math.max(v.rx,1.1);return v});
   T.forEach((t,i)=>r.text(t+.15,t+2,'hour',[['Morning','Noon','Supper','Night'][i]]));r.speech=1;card(r,r.len-3,r.len)})},

 report(r){const E=r.E,G=r.G,hd=headOf(E,G),x=traits(G),N=notes(G).filter(s=>s.length<92),S=sights(E,G).filter(s=>!s.heart),odd=S[0],T=[0,4,8,12,15.5,21];r.len=21;r.cue(0,()=>{r.hum(21);E.wake(true);E.alive=true;E.life.alive=1;E.life.hopv=0;E.life.shake=0;E.flash=0;E.sink=1});
  r.each(t=>{const L=E.life;const a=2.2+Math.floor(t/3.2)*1.15,go=t<3.2||(t>6.5&&t<15);L.goal=go?[Math.sin(a+t*.12)*2.3,0,Math.cos(a+t*.12)*2.3]:null;if(t>=15.5){const c=r.cam.position;L.goal=null;L.face=[c.x,0,c.z]}else L.face=null;L.aim.wag=x.T.charm>4?1:.2;L.aim.dip=t>4&&t<6?.45:0});
  r.look=t=>t>=15.5?r.eye():t>3.5&&t<6.4?add(E.life.pos,[Math.sin(t*2)*2,.4,2.5]):null;const Y=()=>E.life.yaw;
  r.shot(T[0],T[1],u=>whole(r,Y()+mix(1.2,.8,u),{el:.2,pad:mix(1.3,1.08,u)}));
  r.shot(T[1],T[2],u=>hd!=null?piece(r,hd,Y()+mix(.7,.35,u),{pad:mix(1.9,1.6,u),el:.08}):whole(r,Y()+mix(.7,.3,u),{pad:1.05}));
  r.shot(T[2],T[3],u=>whole(r,Y()+PI/2-mix(.25,-.1,u),{el:.08,pad:1.06}));
  r.shot(T[3],T[4],u=>odd?piece(r,odd.id,odd.az+Y()+mix(-.35,.25,u),{pad:1.75,el:.14}):whole(r,Y()+PI,{}));
  r.shot(T[4],T[5],u=>whole(r,.35+.1*u,{el:.05,pad:mix(1.22,1.06,ease(u))}));
  const top=Object.entries(x.T).filter(([k,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>[TRAIT[k],v]),adv=x.T.dread>=6||x.T.bite>=6?'Do not approach.':x.T.venom>=4?'Do not touch.':x.T.stench>=4?'Approach from upwind.':x.T.charm>=5?'Will approach you.':'Approach slowly, with a turnip.';
  r.frame='report';r.no=1+hash(G.name)%899;r.text(.4,3.8,'title',[G.name,latin(G),'Field report '+r.no]);if(N[0])r.text(4.3,7.8,'line',[N[0]]);if(N[1])r.text(8.3,11.8,'line',[N[1]]);if(N[2]||odd)r.text(12.3,15.3,'line',[N[2]||`Note the ${low(PARTS[part(G,odd.id).type].name)}.`]);r.text(15.8,18.6,'bars',top);r.text(18.8,20.9,'title',[adv,'','Conclusion']);
  r.cue(0,()=>play('step',240));call(r,17.2);r.cue(17.2,()=>{E.life.hopv=.8;E.life.aim.rear=.5});r.cue(18.2,()=>{E.life.aim.rear=0});r.each(t=>{if(t>=17.2&&t<18.2)E.life.aim.rear=.5})}
};
export const make=(k,r)=>MAKE[k](r);
