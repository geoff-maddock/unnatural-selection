// Serums: what they are, how far a dose travels, and what grows because of it
import {PARTS} from './parts.js';import {SKINS} from './skins.js';import {JOINS} from './joins.js';
import {rng,norm,clamp,mix} from './vec.js';
export const SERUMS={
 giant:{name:'Giant',c:'#e0563a',note:'Everything it reaches swells',does:'has not stopped growing'},
 wither:{name:'Wither',c:'#b9a57c',note:'Shrinks, thins and greys',does:'is wasting away'},
 fork:{name:'Fork',c:'#4f8fe0',note:'One becomes two, then more',does:'keeps dividing'},
 sprout:{name:'Sprout',c:'#6fc04a',note:'Tiny copies bud along it',does:'is having small ideas of its own'},
 eyes:{name:'Eyes',c:'#e6b23a',note:'They open wherever it spreads',does:'watches from several places'},
 spines:{name:'Spines',c:'#8a5a3a',note:'Bony quills push through',does:'cannot be stroked'},
 melt:{name:'Melt',c:'#e07ab0',note:'Sags, runs and drips',does:'has to be mopped back into shape'},
 glass:{name:'Glass',c:'#d4efe9',note:'Flesh clears, insides show',does:'has nothing left to hide'},
 crystal:{name:'Crystal',c:'#8fd8ea',note:'Flesh sets into facets',does:'rings when tapped'},
};
export const MIX={'glass+melt':['Aspic','It wobbles when a door closes.'],'crystal+glass':['Chandelier','You can see through it, and it cuts.'],'eyes+glass':['Looking in','It can see its own dinner go down.'],'glass+wither':['Specimen','It looks a hundred years in the jar.'],'eyes+fork':['Stalk-eyed','The eyes have climbed onto stalks for a better look.'],'crystal+eyes':['Gem-eyed','Its extra eyes have set hard and glow.'],'crystal+spines':['Glass quills','The spines ring in a draught.'],'crystal+melt':['Undecided','It melts by day and sets by night, and the border moves.'],'giant+wither':['Stretched','It grows and starves at once, and has gone very long.'],'giant+melt':['Landslide','There is too much of it to stay up.'],'fork+sprout':['Hedge','It wants pruning weekly.'],'eyes+sprout':['Brood','The little ones have opened their eyes too.']};
// how much of a dose gets past each kind of join
export const PASS=Object.fromEntries(Object.keys(JOINS).map(k=>[k,{grown:.95,budded:.95,gooed:.95,rooted:.85,bolted:0,soldered:0,stapled:.35,zipped:.35,belted:.35}[k]??.6]));
export const REACH={spread:'Let it spread',part:'Just this part',all:'Everything'};
// how far a part can be seen through, from its own skin or from what is in its blood
export const clearOf=p=>PARTS[p.type].cat==='organ'?0:Math.min(1,Math.max((p.mut&&p.mut.glass)||0,p.skin.id==='clear'?p.clear??.9:0));
const N=1e-9;
export function travel(G,s){const at=new Map(),stop=[];if(s.off)return{at,stop};if(s.reach==='all'){for(const p of G.parts)at.set(p.id,s.dose);return{at,stop}}
 if(!G.parts.some(p=>p.id===s.at))return{at,stop};at.set(s.at,s.dose);if(s.reach==='part')return{at,stop};
 const L=[s.at];for(let i=0;i<L.length;i++){const a=at.get(L[i]);for(const p of G.parts){const j=p.id===L[i]?p:p.parent===L[i]?p:null;if(!j||j.parent===-1)continue;const o=p.id===L[i]?p.parent:p.id;if(at.has(o))continue;const v=a*(PASS[j.join]??.6)*.94;if(v<.05+N){stop.push(j.id);continue}at.set(o,v);L.push(o)}}return{at,stop}}
export function loads(G){const M=new Map();for(const s of G.serums||[])for(const[id,a]of travel(G,s).at){let m=M.get(id);if(!m)M.set(id,m={});m[s.k]=Math.min(1,Math.max(m[s.k]||0,a))}return M}
export const mixes=G=>{const o=new Set();for(const m of loads(G).values()){const k=Object.keys(m).sort();for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++)if(MIX[k[i]+'+'+k[j]])o.add(k[i]+'+'+k[j])}return[...o]};
export const grow=m=>m?(1+1.15*(m.giant||0))*(1-.38*(m.wither||0)*(m.giant?.4:1)):1;
// the genome as the serums leave it
export function dosed(G){const M=loads(G);if(!M.size)return G;const S=new Map(G.parts.map(p=>[p.id,grow(M.get(p.id))]));
 return{...G,parts:G.parts.map(p=>{const m=M.get(p.id),g=S.get(p.id),h=p.parent===-1?1:S.get(p.parent)??1,q={...p,grow:g,scale:p.scale*g/h};if(m){q.mut=m;const w=m.wither||0;q.thick=p.thick*(1-.3*w)*(1+.2*(m.giant||0))*(1+.16*(m.melt||0));if(w&&m.giant)q.len=p.len*(1+.45*Math.min(w,m.giant));q.fur=(p.fur??1)*(1-.65*w)*(1-.75*(m.melt||0))*(1-(m.crystal||0))*(1-Math.min(1,(m.glass||0)*2.2));q.lump=Math.min(1.3,(p.lump||0)+.14*w+.75*(m.melt||0))}return q})}}
const own=['limb','head','wing','tail'];
// everything a mutated part grows, as extra parts that belong to it
export function growths(p,G,cap,left){const m=p.mut;if(!m||p.v||PARTS[p.type].cat==='organ')return[];const d=PARTS[p.type],r=rng((p.seed||1)*13+5),o=[],body=d.cat==='body',small=['eye','ear','mouth','odd','horn'].includes(d.cat),soft=SKINS[p.skin.id].cover?{...p.skin,id:'hide'}:p.skin;
 const kid=(type,s,dir,scale,x={})=>{const q=PARTS[type],{at,...rest}=x;const e={len:1,thick:1,bend:0,twist:0,yaw:0,pitch:0,roll:0,ea:p.ea,el:p.el,lump:0,join:'grown',role:q.role,iris:q.iris,mirror:false,...(q.def||{}),id:p.id,v:1,type,s:clamp(s),dir:norm(dir),scale,skin:{...q.skin},seed:(r()*9000|0)+1,mut:{wither:m.wither,melt:m.melt,crystal:m.crystal,glass:m.glass},...rest};o.push(e);return e};
 const kin=G.parts.filter(q=>q.parent===p.id),face=()=>kin.filter(q=>['eye','ear','horn','mouth'].includes(PARTS[q.type].cat)).map(q=>({...q,v:1,mut:p.mut&&{wither:m.wither,melt:m.melt,crystal:m.crystal,glass:m.glass},id:p.id}));
 const twin=(s,dir,scale,x={})=>kid(p.type,s,dir,scale,{skin:p.skin,len:p.len,thick:p.thick,bend:p.bend,twist:p.twist,role:p.role,iris:p.iris,claw:p.claw,gum:p.gum,tooth:p.tooth,fur:p.fur,lump:p.lump,...x});
 const F=m.fork||0;if(F>.12&&d.cat!=='eye'){const n=F>.5?2:1,k=mix(.55,.8,F);if(body){const h=G.parts.find(q=>q.parent===p.id&&PARTS[q.type].cat==='head')||G.parts.find(q=>q.parent===p.id&&PARTS[q.type].cat==='tail');if(h&&!((loadOf(G,h.id)||{}).fork))for(let i=0;i<n;i++){const e=kid(h.type,h.s-.05,[(i?-1:1)*.9,h.dir[1]+.25,h.dir[2]],h.scale*k,{first:1,skin:h.skin,len:h.len,thick:h.thick,iris:h.iris});e.kin=G.parts.filter(q=>q.parent===h.id).map(q=>({...q,v:1,id:p.id}))}}
  else for(let i=0;i<n;i++){const g=i?-1:1,B={limb:[.27,[.35,.1,1*g],.86],head:[.32,[.95*g,.55,.25],.82],tail:[.42,[.9*g,.35,-.3],.74],wing:[.4,[.3,.9*g,-.2],.66],horn:[.42,[.8*g,.5,.35*g],.68],ear:[.4,[.7*g,.6,.2],.72],mouth:[.55,[.9*g,.3,.3],.7],odd:[.5,[.9*g,.5,.2],.66]}[d.cat];const e=twin(B[0],B[1],B[2]*mix(.8,1.05,F),{first:1,pitch:d.orient==='leg'?-.5*g:0});if(d.cat==='head')e.kin=face();
   if(F>.82&&['tail','horn'].includes(d.cat))e.kin=[1,-1].map(q=>({...e,kin:undefined,s:B[0]+.06,dir:norm([B[1][0],B[1][1],B[1][2]*q*.8]),seed:e.seed+q}))}}
 const P=m.sprout||0;if(P>.05&&d.cat!=='eye'){const n=Math.round((body?3:1)+(body?7:3)*P),pool=body?[...new Set(kin.filter(q=>own.includes(PARTS[q.type].cat)).map(q=>q))]:[p];for(let i=0;i<n;i++){const q=pool.length?pool[i%pool.length]:null,t=q?q.type:'leg_paw',a=(i+.5)/n,z=(body?.24:.2)+.14*P*r()+.05*P,dir=body?[r()*2-1,.15+r(),(r()-.5)*.8]:[r()*2-1,.2+r()*.9,r()*2-1];
   const e=kid(t,mix(body?.08:.2,.95,a),dir,z,{skin:q?q.skin:p.skin,len:(q?q.len:1)*(.8+r()*.4),thick:q?q.thick*1.1:1.1,role:PARTS[t].cat==='limb'?'arm':PARTS[t].role,iris:q?q.iris:undefined});if(PARTS[t].cat==='head')e.kin=G.parts.filter(k=>q&&k.parent===q.id&&['eye','ear'].includes(PARTS[k.type].cat)).map(k=>({...k,v:1,id:p.id}))}}
 const Y=m.eyes||0;if(Y>.04&&d.cat!=='eye'){const n=Math.round(body?3+20*Y:d.cat==='head'?2+9*Y:small?1+3*Y:2+9*Y),stalk=(m.fork||0)>.1,gem=(m.crystal||0)>.2,kinds=[0,0,1,2,3];for(let i=0;i<n;i++){const big=Math.pow(r(),2.2),z=(body?mix(.55,1.75,big):d.cat==='head'?mix(.3,.75,big):mix(.35,.85,big))*(.75+.4*Y);const q=body||d.cat==='head'?[r()*2-1,r()*1.5-.35,(r()-.4)*1.2]:[r()*2-1,r()*2-1,r()*2-1];
   kid(gem?'eye_ember':stalk&&i%2?'eye_stalk':'eye_beast',mix(.06,.97,(i+r())/n),q,z*(stalk&&i%2?.75:1),{skin:soft,iris:gem?'#9fe8ff':r()<.7?p.iris||['#d9a521','#9fc23a','#c8dce4','#c0301c'][i%4]:'#d9a521',kind:kinds[r()*5|0]})}}
 const X=m.crystal||0;if(X>.1&&d.cat!=='eye'){const n=Math.round((body?2:1)+(body?8:3)*X);for(let i=0;i<n;i++)kid('crystals',mix(.08,.95,(i+r())/n),[r()*2-1,r()*1.3-.1,(r()-.5)*1.4],(body?.62:small?.28:.42)*(.6+.7*r())*(.6+.6*X),{skin:{...PARTS.crystals.skin,c1:'#a8e4f0',c2:'#2a7a9a',c3:'#f0fcff'},len:.8+r()*.7,mut:null})}
 // share a tight allowance fairly between the serums at work here
 const n=Math.max(0,Math.min(cap,left));if(o.length<=n)return o;const f=o.filter(e=>e.first).slice(0,n),rest=o.filter(e=>!e.first),k=n-f.length;return f.concat(rest.filter((e,i)=>Math.floor(i*k/rest.length)!==Math.floor((i-1)*k/rest.length)).slice(0,k))}
const loadOf=(G,id)=>{const q=G.parts.find(p=>p.id===id);return q&&q.mut};
