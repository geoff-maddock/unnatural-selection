// Labels, field notes and the people who write in asking for things
import {PARTS} from './parts.js';import {SKINS,ELEMENTS,MEET} from './skins.js';import {JOINS} from './joins.js';import {traits,part,kidsOf,count} from './genome.js';import {rng,hash} from './vec.js';
export const TRAIT={might:'Might',speed:'Speed',grace:'Grace',bite:'Bite',dread:'Dread',charm:'Charm',wit:'Wit',armor:'Armor',fly:'Flight',swim:'Swimming',climb:'Climbing',venom:'Venom',stench:'Stench',glow:'Glow',slime:'Slime'};
export const num=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][n]||String(n);
const Cap=s=>s[0].toUpperCase()+s.slice(1),pl=(n,w)=>num(n)+' '+w+(n===1?'':'s');
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
export function notes(G){const x=traits(G),r=rng(hash(G.name+G.parts.length)),pick=a=>a[r()*a.length|0],T=x.T,o=[];
 const dn=[...new Set(G.parts.filter(p=>['head','body','limb','wing','tail'].includes(PARTS[p.type].cat)).map(p=>PARTS[p.type].donor))].filter(d=>!/unknown|nothing|somebody|machine|dead/.test(d));
 if(dn.length>1)o.push('Part '+list(dn.slice(0,4))+(dn.length>4?', and more besides':'')+'.');else if(dn.length)o.push('Almost entirely '+dn[0]+'.');
 const bits=[];if(x.heads>1)bits.push(pl(x.heads,'head'));if(x.eyes)bits.push(pl(x.eyes,'eye'));bits.push(x.legs?pl(x.legs,'leg'):'nothing to stand on');if(x.arms)bits.push(pl(x.arms,'arm'));if(x.wings)bits.push(pl(x.wings,'wing'));o.push(Cap(list(bits))+'.');
 const seen=new Set();for(const p of x.pairs)if(!seen.has(p.key)){seen.add(p.key);if(seen.size<3)o.push('It '+MEET[p.key][2]+'.')}
 if(x.heads>1)o.push(pick(['The heads vote on where to go.','The heads are not on speaking terms.','One head sleeps while the other one worries.']));else if(!x.heads)o.push(pick(['It has no head and does not seem to miss it.','Which end is the front is a matter of opinion.']));
 if(x.wings&&T.fly>=4)o.push(pick(['Flies well, lands badly.','Gone by morning if the skylight is open.']));else if(x.wings)o.push(pick(['The wings are for show.','It has wings, and believes in them more than it should.']));
 if(T.charm>=5)o.push(pick(['Leans on visitors.','Will follow anyone home.']));if(T.dread>=6)o.push(pick(['Dogs cross the road.','The night porter has given notice.','Best introduced slowly.']));if(T.stench>=3)o.push('Keep downwind.');if(T.wit>=5)o.push(pick(['It has read your notes.','It undoes latches.']));if(T.slime>=4)o.push('Mop provided.');if(T.armor>=5)o.push('Blunted two saws.');
 if(x.joins.length>=4)o.push('Do not leave near a loose thread.');else if(x.joins.length===0&&G.parts.length>4)o.push('Not a stitch on it. Looks born that way.');
 return o.slice(0,6)}
const has=(G,f)=>G.parts.some(p=>f(p,PARTS[p.type]));const cnt=(G,f)=>{const n=count(G);let s=0;for(const p of G.parts)if(f(p,PARTS[p.type]))s+=n.get(p.id);return s};
// each order: who, what they wrote, what it takes
export const ORDERS=[
 ['The Widow Harcastle','Something small and soft for the parlour. My last husband was allergic to feathers.',[['Charm 5 or more',(G,x)=>x.T.charm>=5],['Fur or wool on its body',G=>has(G,(p,d)=>d.cat==='body'&&['fur','shag','knit'].includes(p.skin.id))],['No feathers anywhere',G=>!has(G,p=>p.skin.id==='feather')]]],
 ['Harbour Board','The night ferry keeps hitting the pier. We need a buoy with opinions.',[['Glow 4 or more',(G,x)=>x.T.glow>=4],['Swimming 3 or more',(G,x)=>x.T.swim>=3],['At least three eyes',(G,x)=>x.eyes>=3]]],
 ['Bratko Bros. Travelling Circus','Two heads is last season. We are thinking three. They should not match.',[['Three heads or more',(G,x)=>x.heads>=3],['No two heads alike',G=>{const h=G.parts.filter(p=>PARTS[p.type].cat==='head').map(p=>p.type);return h.length>2&&new Set(h).size===h.length}],['At least two kinds of seam',(G,x)=>x.joins.length>=2]]],
 ['Hotel Meridian','A doorman. Upright, tidy, able to carry trunks. Guests should tip out of respect, not fear.',[['Stands on two legs',(G,x)=>x.legs===2],['Has at least two arms',(G,x)=>x.arms>=2],['Dread 4 or less',(G,x)=>x.T.dread<=4]]],
 ['Mr. Pell, Clockmaker','My cat died. I would like it back in brass.',[['Cat head',G=>has(G,p=>p.type==='cathead')],['Brass on most of it',G=>G.parts.filter(p=>p.skin.id==='brass').length>=G.parts.length*.4],['A wind-up key',G=>has(G,p=>p.type==='key')]]],
 ['Parish of St. Erkenwald','A gargoyle that comes down for meals.',[['Living stone or earth in it',(G,x)=>x.els.includes('earth')||has(G,p=>p.skin.id==='stone')],['Has wings',(G,x)=>x.wings>0],['Horned',G=>has(G,(p,d)=>d.cat==='horn')]]],
 ['The Lakeside Lodge','A jackalope, but the taxidermist says it has to be bigger than the bar.',[['Hare head',G=>has(G,p=>p.type==='harehead')],['Antlers',G=>has(G,p=>p.type==='antler')],['Might 4 or more',(G,x)=>x.T.might>=4]]],
 ['Professor Oduya, Physics','Kindly settle an argument. Can fire and water share a body?',[['Fire and water touching',(G,x)=>x.pairs.some(p=>p.key==='fire+water')],['Still standing',(G,x)=>x.legs>0]]],
 ['Night Market, Stall 14','People will pay to see something walk by with no visible stitches and far too many legs.',[['Ten legs or more',(G,x)=>x.legs>=10],['No artificial seams',(G,x)=>x.joins.length===0]]],
 ['Department of Drains','It must fit in a drain, like a drain, and frighten what is already in the drain.',[['No legs',(G,x)=>x.legs===0],['Slime 4 or more',(G,x)=>x.T.slime>=4],['Dread 5 or more',(G,x)=>x.T.dread>=5]]],
 ['Miss Ito, Age 7','a horse but it can fly and it is made of STARS and has a unicorn',[['Horse head',G=>has(G,p=>p.type==='horsehead')],['Unicorn horn',G=>has(G,p=>p.type==='horn_uni')],['Wings',(G,x)=>x.wings>0],['Starlight or night sky',(G,x)=>x.els.includes('star')||has(G,p=>p.skin.id==='stars')]]],
 ['Kintsugi Society','Break something, then make the breaking worth looking at.',[['Four seams mended in gold',G=>cnt(G,p=>p.parent!==-1&&p.join==='gold')>=4],['Porcelain in it',G=>has(G,p=>p.skin.id==='porcelain')]]],
 ['A Voice on the Telephone','You know what I want. Make it dark. Make it quiet. Give it hands.',[['Darkness in it',(G,x)=>x.els.includes('dark')||has(G,p=>p.skin.id==='shadow')],['Four hands or more',G=>cnt(G,p=>['arm_man','arm_claw','stitchhand','arm_crab'].includes(p.type))>=4],['Dread 7 or more',(G,x)=>x.T.dread>=7]]],
 ['Royal Menagerie, Accounts','One animal that does the work of six. We counted the donors last time, and we will count them again.',[['Six different donors or more',(G,x)=>x.donors.length>=6],['Every sort of part: head, limb, wing, tail, horn',G=>['head','limb','wing','tail','horn'].every(c=>has(G,(p,d)=>d.cat===c))]]],
];
export {Cap,list};
