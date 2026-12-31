// Moving parts about without touching the 3D view: where things can go, putting them there, swapping, splitting, evening out
import {PARTS} from './parts.js';import * as Gn from './genome.js';import {assemble} from './assemble.js';import {clamp,sub,add,mul,norm,dot,td,tid,tp} from './vec.js';
const cat=p=>PARTS[p.type].cat;
export const SOCKET={neck:'Neck',back:'Back',wing:'Shoulders',arm:'Arms',leg0:'Front legs',leg2:'Middle legs',leg1:'Hind legs',belly:'Belly',tail:'Rump',brow:'Brow',horn:'Horns',ear:'Ears',eye:'Eyes',mouth:'Mouth',neckb:'Back of the neck',tip:'Tip'};
export const socketsOf=I=>Object.keys(SOCKET).filter(k=>I.ctx.slots[k]);
export const below=(G,id)=>{const s=new Set([id]);let n=0;while(n!==s.size){n=s.size;for(const p of G.parts)if(s.has(p.parent))s.add(p.id)}return s};
// why a part cannot go somewhere, in words, or nothing if it can
export function refuse(G,id,host){const p=Gn.part(G,id),q=Gn.part(G,host);if(!p||!q)return'There is nothing there.';if(p.parent===-1)return'The main body stays where it is.';if(id===host)return'That is the part you are holding.';if(below(G,id).has(host))return'It cannot sit on something it is holding up.';if(cat(q)==='organ')return'Nothing can be joined to an organ.';if(cat(p)==='organ'&&!['body','head','limb','tail'].includes(cat(q)))return'There is no room in there for an organ.';return null}
export const noSwap=(G,a,b)=>{const p=Gn.part(G,a),q=Gn.part(G,b);if(!p||!q||a===b)return'There is nothing there.';if(p.parent===-1||q.parent===-1)return'The main body stays where it is.';if((cat(p)==='organ')!==(cat(q)==='organ'))return'An organ can only change places with another organ.';if(below(G,a).has(b)||below(G,b).has(a))return'One of them is holding the other up.';return null};
// k: parent, s, dir, mid, scale of the host. base: the size it has now (ws) and whether it comes as a pair
export function moveTo(p,k,base){p.parent=k.parent;p.s=k.s;p.dir=[...k.dir];if(cat(p)==='organ'){p.mirror=false;return}p.scale=+clamp(base.ws/k.scale,.2,4).toFixed(3);if(k.mid)p.mirror=false;else if(base.mirror)p.mirror=true;if(p.flip)p.dir[0]=-p.dir[0];else if(p.mirror&&p.dir[0]<0)p.dir[0]=-p.dir[0]}
const inst=(A,id)=>A.insts.find(I=>I.p.id===id),sizeOf=I=>I.M.s/I.grow;
// to: {host, slot} a named place, {host, s} somewhere along it, {host} wherever suits, {host, swap}
export function put(G,id,to){const A=assemble(G,true),p=Gn.part(G,id),I=inst(A,id),H=inst(A,to.host);if(to.swap)return noSwap(G,id,to.host)?false:swap(G,id,to.host,A);if(refuse(G,id,to.host)||!H)return false;
 const org=cat(p)==='organ',base={ws:I?sizeOf(I):p.scale,mirror:p.mirror||(Math.abs(p.dir[0])<.12&&!!PARTS[p.type].mirror)};let w;
 if(to.slot&&H.ctx.slots[to.slot])w=H.ctx.slots[to.slot];else if(to.s!=null)w={s:to.s,dir:p.dir};else{const gone=below(G,id),g={...G,parts:G.parts.filter(q=>!gone.has(q.id))};w=Gn.place(g,p.type,to.host);if(w.parent!==to.host)w=H.ctx.slots.back||H.ctx.slots.horn||{s:.6,dir:[.3,1,0]}}
 const dir=norm([...w.dir]);moveTo(p,{parent:to.host,s:+clamp(w.s).toFixed(4),dir:dir.map(v=>+v.toFixed(4)),mid:Math.abs(dir[0])<.12,scale:org?1:sizeOf(H)},base);return true}
export function swap(G,a,b,A=assemble(G,true)){const p=Gn.part(G,a),q=Gn.part(G,b),x=inst(A,a),y=inst(A,b),kp=x&&sizeOf(x)/p.scale,kq=y&&sizeOf(y)/q.scale,at=o=>({parent:o.parent,s:o.s,dir:o.dir,mirror:o.mirror,flip:o.flip}),P=at(p),Q=at(q),go=(o,t)=>{Object.assign(o,t);if(!t.flip)delete o.flip};go(p,Q);go(q,P);if(kp&&kq&&cat(p)!=='organ'){const sp=p.scale,sq=q.scale;p.scale=+clamp(sp*kp/kq,.2,4).toFixed(3);q.scale=+clamp(sq*kq/kp,.2,4).toFixed(3)}return true}
// a pair becomes a left and a right that can be changed apart. Returns the new one
export function split(G,id){const p=Gn.part(G,id);if(!p||!p.mirror)return null;const all=[...below(G,id)].map(i=>Gn.clone(Gn.part(G,i))),m=new Map();for(const q of all){const n=G.next++;m.set(q.id,n);q.id=n}for(const q of all)q.parent=m.get(q.parent)??q.parent;all[0].flip=1;p.mirror=all[0].mirror=false;G.parts.push(...all);for(const s of[...(G.serums||[])])if(m.has(s.at)&&G.serums.length<12)G.serums.push({...s,id:Math.max(...G.serums.map(z=>z.id))+1,at:m.get(s.at)});return m.get(id)}
/* ---- proportions ---- */
const usual=p=>({len:1,thick:1,...(PARTS[p.type].def||{})}),R=v=>+v.toFixed(3);
export const free=G=>G.parts.filter(p=>!Gn.held(G,p)&&cat(p)!=='organ');
// k below 1 brings everything toward its usual build, above 1 pushes it further away
export function even(G,k){for(const p of free(G)){const u=usual(p),to=(v,d,lo,hi)=>R(clamp(d*Math.pow(v/d,k),lo,hi));if(p.parent!==-1)p.scale=to(p.scale,1,.3,3);p.len=to(p.len,u.len,.3,2.6);p.thick=to(p.thick,u.thick,.4,2.4)}}
export const TUNE={head:['Heads','head'],leg:['Legs','leg'],wing:['Wings','wing'],tail:['Tails','tail'],front:['Front end','front']};
export const has=(G,k)=>k==='front'||G.parts.some(p=>k==='leg'?PARTS[p.type].place==='leg':cat(p)===k);
export function tune(G,k,d){const f=Math.exp(d*.13),L=free(G);if(k==='front'){const b=G.parts[0];if(!Gn.held(G,b)){const n=b.nodes||(b.nodes=PARTS[b.type].nodes&&PARTS[b.type].nodes.map(a=>[...a]));if(n)n.forEach((a,i)=>{const t=n.length>1?i/(n.length-1):.5;a[3]=R(clamp(a[3]*Math.exp(d*.12*(t-.42)*1.6),.03,.9))});else delete b.nodes}for(const p of L)if(p.parent===b.id&&cat(p)!=='body')p.scale=R(clamp(p.scale*Math.exp(d*.11*(p.s>.6?1:p.s<.4?-.8:0)),.25,3.5));return}
 for(const p of L)if(k==='leg'?PARTS[p.type].place==='leg':cat(p)===k)k==='leg'?p.len=R(clamp(p.len*f,.3,2.6)):p.scale=R(clamp(p.scale*f,.25,3.5))}
/* ---- sliding over a flat view ---- */
export const VIEWS={side:{name:'Side',u:[0,0,1],v:[0,1,0]},top:{name:'Top',u:[0,0,1],v:[-1,0,0]},front:{name:'Front',u:[1,0,0],v:[0,1,0]}};
// at: the point under the pointer in the view. near: how far a snap reaches, in the same units
export function slide(G,A,I,view,at,near,free){const p=Gn.part(G,I.p.id),P=A.insts[I.pi],{u,v}=VIEWS[view],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],ax=P.ctx.axis.map(a=>tp(P.M,a)),q=ax.map(a=>[dot(a,u),dot(a,v)]),N=ax.length-1;let s=.5,o=q[0],best=1e9,len2=0;
 for(let i=0;i<N;i++){const d=[q[i+1][0]-q[i][0],q[i+1][1]-q[i][1]],l=d[0]*d[0]+d[1]*d[1],t=l>1e-6?clamp(((at[0]-q[i][0])*d[0]+(at[1]-q[i][1])*d[1])/l):.5,c=[q[i][0]+d[0]*t,q[i][1]+d[1]*t],e=Math.hypot(at[0]-c[0],at[1]-c[1]);len2+=Math.sqrt(l);if(e<best-1e-6){best=e;s=(i+t)/N;o=c}}
 // seen end on, the view says nothing about how far along it is
 const blind=len2<.12;if(blind||!N)s=p.s;const say=[];
 if(!free&&!blind&&N){const L=G.parts.filter(z=>z.parent===p.parent&&z.id!==p.id&&cat(z)!=='organ').map(z=>[z.s,'In line with the '+PARTS[z.type].name.toLowerCase()]),S=[...new Set(L.map(z=>z[0]))].sort((a,b)=>a-b);for(let i=1;i<S.length;i++)if(S[i]-S[i-1]>.12)L.push([(S[i]+S[i-1])/2,'Halfway between']);let b=near/len2,hit=null;for(const z of L)if(Math.abs(z[0]-s)<b){b=Math.abs(z[0]-s);hit=z}if(hit){s=hit[0];say.push(hit[1])}}
 const old=norm(td(P.M,I.m?[-p.dir[0],p.dir[1],p.dir[2]]:p.dir)),k=clamp(dot(old,n),-.94,.94),d=[at[0]-o[0],at[1]-o[1]],l=Math.hypot(...d);let w=old;if(l>.02){const c=Math.sqrt(1-k*k)/l;w=norm(add(add(mul(u,d[0]*c),mul(v,d[1]*c)),mul(n,k)))}let dir=norm(tid(P.M,w));if(I.m)dir[0]=-dir[0];
 let mid=false;if(view!=='side'&&(Math.abs(dir[0])<(free?.03:.16)||!free&&P.pi<0&&Math.abs(d[view==='front'?0:1])<near)){dir=Math.hypot(dir[1],dir[2])<.05?[0,1,0]:norm([0,dir[1],dir[2]]);mid=true;if(!free)say.push('Center line')}else if(view==='side'&&Math.abs(dir[0])<.01)mid=true;
 return{s:+clamp(s).toFixed(4),dir:dir.map(z=>+z.toFixed(4)),mid,say:say.join(', ')}}
