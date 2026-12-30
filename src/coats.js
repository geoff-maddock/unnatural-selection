// Named coats (color and pattern without changing what the skin is made of), builds, and the colors of the hard bits
export const FAMS={fur:'Fur',feather:'Feathers',scale:'Scales',skin:'Skin',shell:'Shell',horn:'Horn',wing:'Wings',dye:'Dyes'};
const F={fur:'fur',shag:'fur',feather:'feather',beads:'scale',scute:'scale',fish:'scale',plates:'scale',hide:'skin',wrinkle:'skin',wetskin:'skin',ringed:'skin',leather:'skin',organ:'skin',chitin:'shell',nacre:'shell',bone:'horn',quills:'horn',veined:'wing',dust:'wing'};
export const famOf=p=>F[p.skin.id]||'dye';
// what each family is photographed on
export const SHOWN={fur:'fur',feather:'feather',scale:'beads',skin:'wetskin',shell:'chitin',horn:'bone',dye:'slime'};
const C=(name,fam,c1,c2,c3,pat='none',ps=1)=>({name,fam,c1,c2,c3,pat,ps});
export const COATS={
 tawny:C('Tawny','fur','#b98444','#6a3a18','#efd8ac','counter'),soot:C('Soot','fur','#25211f','#0c0a0a','#5a5250'),snow:C('Snow','fur','#ece8de','#b8b2a4','#ffffff','counter'),fox:C('Fox','fur','#c2561c','#2a1410','#f6ead8','tip'),
 tabby:C('Ginger tabby','fur','#cf8436','#8a4414','#f4dcb0','stripes',.8),tiger:C('Tiger','fur','#d9741c','#17100c','#fbf0da','stripes',1.1),zebra:C('Zebra','fur','#efebe0','#14110f','#ffffff','stripes',1),leopard:C('Leopard','fur','#d6a04a','#1f140c','#f6e6c0','rosette',.9),
 snowleopard:C('Snow leopard','fur','#c4c2bc','#34302e','#f6f4ee','rosette',1.2),giraffe:C('Giraffe','fur','#93501f','#f0dcb0','#f6e8c8','reticulate',1),dalmatian:C('Dalmatian','fur','#f2eee4','#171412','#ffffff','spots',.9),fawn:C('Fawn','fur','#a4683a','#f8eed8','#f4e4c8','spots',.45),
 calico:C('Calico','fur','#f0e6d4','#b8602a','#fffaf0','blotch',1.2),wolf:C('Timber wolf','fur','#7b766e','#2c2a29','#d9d2c4','counter'),blue:C('Russian blue','fur','#66727f','#39434e','#a4b0ba'),badger:C('Badger','fur','#8f8b84','#0f0e0e','#f4f1ea','bands',.9),
 rose:C('Candyfloss','fur','#e88aa8','#b84a78','#ffe0e8','counter'),mint:C('Mint','fur','#7cc8a4','#2f8068','#e4fff0','counter'),grape:C('Grape','fur','#6a3f9a','#2a1450','#c8a4f0','stripes'),neon:C('Hazard','fur','#d8e020','#101408','#f8ffb0','stripes',.8),
 raven:C('Raven','feather','#14151c','#2b3452','#30303c'),snowy:C('Snowy owl','feather','#f1eee4','#4a4238','#ffffff','speckle'),eagle:C('Bald eagle','feather','#3e281a','#f1ebdc','#8a6a48','tip'),heron:C('Heron','feather','#5e7f9a','#24303f','#e9e4d6','counter'),
 macaw:C('Scarlet macaw','feather','#d01a18','#1a4ab8','#f4c020','tip'),blueyellow:C('Blue macaw','feather','#1a6ac0','#0c2f6a','#f4b81c','counter'),flamingo:C('Flamingo','feather','#f08478','#c03a4c','#ffd4c8','gradient'),peacock:C('Peacock','feather','#0f6a8a','#0c3a2c','#50c088','eyespot',.8),
 kingfisher:C('Kingfisher','feather','#0c86a8','#0a3a5a','#e8803a','counter'),barnowl:C('Barn owl','feather','#c8924e','#5a3f2a','#fbf2e0','speckle',.8),canary:C('Canary','feather','#f2c81e','#c08a10','#fff2a0'),hoopoe:C('Hoopoe','feather','#d08a5a','#14100e','#f8ecd8','bands',.9),
 python:C('Python','scale','#a8803a','#2f1f10','#ecd8a0','rosette',.8),emerald:C('Emerald boa','scale','#1f9a4a','#f0f4d8','#e8e870','bands',1.4),coral:C('Coral snake','scale','#c4201c','#120c0c','#f4d040','bands',.7),albino:C('Albino','scale','#f6ead0','#f0a83a','#fffaf0','reticulate',.8),
 viper:C('Green viper','scale','#59702c','#232b12','#cfc26a','rosette',.6),croc:C('River croc','scale','#5c6238','#2a2e1a','#cfc592','counter'),koi:C('Koi','scale','#f4eee2','#d8461c','#ffffff','blotch',1.2),goldfish:C('Goldfish','scale','#e8821c','#b03a10','#ffe0a0','counter'),
 lapis:C('Lapis','scale','#1c3fa0','#0c1a50','#70b0e8','gradient'),gila:C('Gila','scale','#1a1412','#e0743c','#f0a870','blotch',.9),obsidian:C('Obsidian','scale','#17161c','#050507','#4a4a60'),rosegold:C('Dragon red','scale','#8c1a18','#2a0a0c','#e8a440','counter'),
 treefrog:C('Tree frog','skin','#4f9a3a','#1d4a22','#efe9a8','counter'),dartblue:C('Blue dart frog','skin','#1f5fd0','#0a1438','#68b0f8','speckle',1.4),dartgold:C('Gold dart frog','skin','#f0b818','#14100c','#ffe070','blotch',.9),salamander:C('Fire salamander','skin','#15120f','#f0c414','#3a322a','spots',.8),
 axolotl:C('Axolotl','skin','#f0b0ae','#d8607a','#ffe4e0','speckle'),shark:C('Shark grey','skin','#6f7f8c','#46545f','#eef0ec','counter'),orca:C('Orca','skin','#101318','#f4f4f0','#f8f8f4','counter'),umber:C('Umber','skin','#6b4028','#2e1910','#a8764d'),
 pallid:C('Pallid','skin','#d8ccbc','#a08a8c','#f0e8dc','veins'),bruise:C('Bruise','skin','#7a5a78','#2f2348','#c0b070','blotch',.8),ringoct:C('Blue-ringed','skin','#d8b45a','#1470d8','#f4e4b0','eyespot',.7),piebald:C('Piebald','skin','#3a2418','#efe6d6','#f6eee0','blotch',1.5),
 jewel:C('Jewel beetle','shell','#1f8a4a','#7a1e6a','#c8e040','gradient'),hornet:C('Hornet','shell','#e0a014','#17120d','#f0d060','bands'),ladybird:C('Ladybug','shell','#c01a14','#0e0a0a','#e86050','spots',.9),scarab:C('Scarab','shell','#1a4a8a','#0c1c40','#50c8c0'),
 stag:C('Stag beetle','shell','#2a120c','#0c0605','#8a4a24'),rosechafer:C('Rose chafer','shell','#b8683a','#4a7a2a','#f0c880'),pearl:C('Pearl','shell','#e6dcd6','#a8b4c0','#fff4f0','marble'),violet:C('Violet ground','shell','#2a1a4a','#0c0818','#8a50d0'),
 ivory:C('Ivory','horn','#efe4c6','#a88c5c','#fff6de','gradient'),ebony:C('Ebony','horn','#2a2320','#0c0a09','#5a4c44'),driftwood:C('Driftwood','horn','#8a6a48','#3a2818','#d6c09a','gradient'),bloodtip:C('Blood-dipped','horn','#dccba4','#7a0f14','#f0e4c8','tip'),
 jade:C('Jade','horn','#5f9a72','#1f4a38','#c0e0c0','marble'),honey:C('Honey amber','horn','#c8842a','#5a2a0c','#f8d07a','gradient'),charred:C('Charred','horn','#b8a888','#100d0c','#e0d4b8','gradient'),opal:C('Opal','horn','#cfe0e4','#d490b8','#f8fff8','marble'),
 monarch:C('Monarch','wing','#d8701a','#120c0a','#fbf4e4','eyespot'),morpho:C('Morpho','wing','#1a62d8','#0a0c1c','#a0e0ff','eyespot'),luna:C('Luna','wing','#a8d8a0','#6a4a7a','#f4f8d8','eyespot'),deathshead:C('Death\u2019s-head','wing','#5a3a22','#14100e','#e0b040','eyespot'),
 cinnabar:C('Cinnabar','wing','#1a1718','#c0141c','#f04a48','eyespot'),ghost:C('Ghost','wing','#e8e4dc','#8a8a94','#ffffff','eyespot'),ember:C('Ember','wing','#7a1a10','#1a0808','#f8a028','eyespot'),orchid:C('Orchid','wing','#c060b0','#3a1450','#ffd8f0','eyespot'),
 acid:C('Acid','dye','#79c943','#2f7a3a','#d6ff7a'),cherry:C('Cherry','dye','#c8202c','#5a0a18','#ff9a90'),cobalt:C('Cobalt','dye','#2456c8','#0c1f60','#90c8ff'),amber:C('Amber','dye','#e09a20','#8a3a08','#ffe68a'),
 plum:C('Plum','dye','#8a34a8','#34104a','#e8a4f8'),teal:C('Teal','dye','#18989a','#0a4450','#9af4e0'),pink:C('Hot pink','dye','#ee4a94','#8a1450','#ffc0dc'),ink:C('Ink','dye','#22222c','#08080c','#6a6a80'),
 milk:C('Milk','dye','#ece8e0','#a8a4a8','#ffffff'),copper:C('Copper','dye','#b8683a','#5a2a18','#f4b888'),gold:C('Gold','dye','#d8a62c','#7a5010','#fff0a0'),moss:C('Moss','dye','#6a7a34','#2c3818','#c0c870'),
};
export const IRIS=['#d9a521','#9fc23a','#4aa0c8','#c8dce4','#c0301c','#8a4ac0','#2b1a10','#e8741c','#38b088','#d870a0'];
/* the hard and bare bits: what they are when nobody has chosen */
const lin=c=>[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16)/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
export const hex=a=>'#'+a.map(v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055))).toString(16).padStart(2,'0')).join('');
export function hard(p,cat){const k=p.skin,c1=lin(k.c1),c2=lin(k.c2),c3=lin(k.c3),ear=cat==='ear'||p.type==='mushrooms',man=['manhead','grin','leg_man','arm_man','stitchhand'].includes(p.type),pale=['leg_bird','eaglehead','elephanthead','leg_elephant','leg_man','arm_man'].includes(p.type);
 return{gum:p.gum?lin(p.gum):ear?c3.map(v=>v*.8):man?c1.map((v,j)=>v*.45+[.42,.08,.075][j]*.6):c2.map((v,j)=>v*.4+[.03,.018,.018][j]),claw:p.claw?lin(p.claw):p.type==='eaglehead'?[.78,.42,.05]:pale?[.5,.38,.26]:[.05,.038,.03],tooth:p.tooth?lin(p.tooth):[.93,.89,.78]}}
/* builds: the same part from a different litter */
const B=(name,o)=>({name,...o});
export const BUILDS={
 organ:[B('Small',{len:.75,thick:.75}),B('Swollen',{len:1.15,thick:1.25}),B('Long',{len:1.4,thick:.85})],
 body:[B('Lean',{thick:.76,len:1.08}),B('Stout',{thick:1.34,len:.86}),B('Long',{len:1.5,thick:.94}),B('Compact',{len:.66,thick:1.02}),B('Gnarled',{lump:.65,thick:1.06})],
 head:[B('Snub',{twist:-.75,thick:1.1}),B('Long-faced',{twist:.8,thick:.94}),B('Swan-necked',{len:2.1,thick:.88,bend:.35}),B('Bull-necked',{len:.6,thick:1.28}),B('Heavy-skulled',{thick:1.45}),B('Gnarled',{lump:.65})],
 limb:[B('Stocky',{len:.68,thick:1.45}),B('Lanky',{len:1.45,thick:.74}),B('Muscled',{thick:1.6}),B('Spindly',{thick:.55,len:1.1}),B('Bow-legged',{bend:.8}),B('Gnarled',{lump:.65,thick:1.1})],
 wing:[B('Broad',{thick:1.5}),B('Narrow',{thick:.6,len:1.2}),B('Great',{len:1.7,thick:1.3}),B('Stubby',{len:.5,thick:.9}),B('Folded',{bend:.8}),B('Raised',{twist:.7})],
 tail:[B('Bobbed',{len:.38,thick:1.15}),B('Whip',{len:1.8,thick:.6}),B('Thick',{thick:1.65}),B('Curled',{bend:.9,len:1.2}),B('Dragging',{bend:-.7,len:1.2})],
 horn:[B('Nub',{len:.4,thick:1.2}),B('Sweeping',{len:1.7,twist:.6}),B('Curled',{bend:.85,len:1.3}),B('Straight',{bend:-.7}),B('Heavy',{thick:1.7}),B('Fine',{thick:.6,len:1.2})],
 ear:[B('Small',{len:.55,thick:.85}),B('Great',{len:1.7,thick:1.4}),B('Narrow',{thick:.6,len:1.25}),B('Folded',{bend:.8})],
 eye:[B('Beady',{thick:.62}),B('Wide',{thick:1.5}),B('Bulging',{len:1.7,thick:1.15}),B('Sunken',{len:.6})],
 mouth:[B('Small',{len:.65,thick:.75}),B('Great',{len:1.4,thick:1.4}),B('Long',{len:1.8}),B('Gaping',{twist:.8}),B('Hooked',{bend:.7})],
 odd:[B('Low',{len:.55,thick:1.2}),B('Tall',{len:1.6}),B('Wide',{thick:1.6}),B('Slim',{thick:.62,len:1.15}),B('Leaning',{bend:.7})]};
