// Surfaces, patterns and elements. `m` is the shader branch.
export const SKINS={
 // natural
 hide:{name:'Bare skin',g:'Natural',m:0,c:['#c99a7c','#8d5a45','#e2bfa2']},
 fur:{name:'Fur',g:'Natural',m:1,fur:.062,c:['#8a6a4a','#4a3626','#d8c3a0']},
 shag:{name:'Shaggy hair',g:'Natural',m:1,fur:.165,c:['#4b3021','#231610','#80603f']},
 feather:{name:'Feathers',g:'Natural',m:2,cover:{kind:'feather',gap:.036},c:['#5e7f9a','#24303f','#e9e4d6']},
 beads:{name:'Beaded scales',g:'Natural',m:3,c:['#7d8a3a','#2f3316','#d9cf8f']},
 scute:{name:'Armor scutes',g:'Natural',m:4,lump:.006,lf:14,c:['#5c6238','#2a2e1a','#cfc592']},
 fish:{name:'Fish scales',g:'Natural',m:5,cover:{kind:'fishscale',gap:.03},c:['#d8783a','#8c2f1c','#f6e4c4']},
 plates:{name:'Pangolin plates',g:'Natural',m:6,cover:{kind:'scale',gap:.045},c:['#8a5a30','#3a2212','#c89a5c']},
 wetskin:{name:'Wet amphibian',g:'Natural',m:7,lump:.004,lf:22,c:['#4f9a3a','#1d4a22','#efe9a8']},
 wrinkle:{name:'Wrinkled hide',g:'Natural',m:8,c:['#8a8078','#574e49','#a99c92']},
 chitin:{name:'Beetle shell',g:'Natural',m:9,c:['#1f6a4a','#141c3a','#b0d040']},
 ringed:{name:'Ringed skin',g:'Natural',m:10,c:['#c08a80','#6a4440','#e8b8a8']},
 quills:{name:'Quills',g:'Natural',m:11,cover:{kind:'spike',gap:.05},c:['#3a2c24','#120d0b','#efe6d2']},
 bone:{name:'Bone and ivory',g:'Natural',m:12,c:['#ddd0b2','#7d6a4c','#efe6cf']},
 organ:{name:'Raw organ',g:'Natural',m:13,lump:.004,lf:12,c:['#a3202a','#4a0d1c','#e0808a']},
 bark:{name:'Bark',g:'Natural',m:14,lump:.01,lf:9,c:['#5e4630','#241a10','#7f8a4a']},
 moss:{name:'Moss and fern',g:'Natural',m:15,cover:{kind:'leaf',gap:.05},c:['#5a7a2c','#2a3d16','#a8b84a']},
 leaf:{name:'Leaf',g:'Natural',m:37,c:['#5f9a3a','#2c5a24','#b8d870']},
 nacre:{name:'Mother of pearl',g:'Natural',m:16,c:['#d8c8c0','#8aa0a8','#f4e4e8']},
 // worked by hand
 leather:{name:'Sewn leather',g:'Made',m:17,c:['#7a4524','#3a1d10','#a86a3a']},
 patch:{name:'Patchwork cloth',g:'Made',m:18,c:['#b8443a','#2f5a6a','#e0c088']},
 knit:{name:'Knitted wool',g:'Made',m:19,c:['#c84a3a','#f0e4cc','#2f4a5a']},
 porcelain:{name:'Cracked porcelain',g:'Made',m:20,c:['#f2efe6','#2a4a9a','#d8c8a0']},
 velvet:{name:'Velvet',g:'Made',m:38,c:['#8a1c34','#3f0a1a','#e08a90']},
 wood:{name:'Varnished wood',g:'Made',m:36,c:['#8a4a24','#3f1c0e','#c8884a']},
 chrome:{name:'Chrome',g:'Made',m:21,c:['#c4c9ce','#4a4d52','#e8ecf0']},
 brass:{name:'Clockwork brass',g:'Made',m:22,c:['#c79a4a','#5a3f1a','#ecd08a']},
 rust:{name:'Riveted rust',g:'Made',m:23,c:['#7a4a30','#35302e','#c8703a']},
 glass:{name:'Cut glass',g:'Made',m:24,c:['#9a6af0','#3a1f8a','#e0c8ff']},
 // unnatural
 stone:{name:'Living stone',g:'Unnatural',m:25,lump:.012,lf:8,c:['#8a857c','#4a4640','#b8b0a0']},
 magma:{name:'Magma crust',g:'Unnatural',m:26,lump:.01,lf:9,c:['#2a1c18','#ff5a14','#ffd05a']},
 slime:{name:'Slime',g:'Unnatural',m:27,lump:.012,lf:5,c:['#79c943','#2f7a3a','#d6ff7a']},
 water:{name:'Standing water',g:'Unnatural',m:28,lump:.008,lf:6,c:['#2a7a9a','#0a2a4a','#a8e8f0']},
 ice:{name:'Glacier ice',g:'Unnatural',m:29,cover:{kind:'crystal',gap:.11},c:['#a8d8e8','#3a7aa0','#f0fbff']},
 shadow:{name:'Shadow',g:'Unnatural',m:30,fur:.09,c:['#0a0810','#3a1a5a','#6a3aa0']},
 cloud:{name:'Thundercloud',g:'Unnatural',m:31,lump:.03,lf:6,c:['#b8bcc8','#4a4e62','#f4f2ee']},
 stars:{name:'Night sky',g:'Unnatural',m:32,c:['#0a0c2a','#5a2a8a','#e8f0ff']},
 clear:{name:'Clear flesh',g:'Unnatural',m:35,c:['#bfe0dc','#6fa8b0','#eafaf6']},
 // used by certain parts, not offered on the shelf
 veined:{name:'Veined membrane',m:33,c:['#bfe0d8','#1f3a3a','#8fd0c0'],hidden:1},
 pane:{name:'Veined wing dust',m:39,c:['#e07a1a','#120c0a','#fbf4e4'],hidden:1},
 dust:{name:'Wing dust',m:34,c:['#b0713f','#3b1f18','#f0d9a8'],hidden:1},
};
export const PATTERNS={none:'Plain',counter:'Pale belly',gradient:'Fade to tip',tip:'Dipped tip',stripes:'Stripes',bands:'Bands',rings:'Thin rings',spots:'Spots',rosette:'Rosettes',reticulate:'Giraffe net',speckle:'Speckles',blotch:'Blotches',marble:'Marbled',veins:'Veins',eyespot:'Eyespots',bib:'Pale front',mask:'Pale below and before'};
export const PAT=Object.fromEntries(Object.keys(PATTERNS).map((k,i)=>[k,i]));
export const ELEMENTS={
 fire:{name:'Fire',c:'#ff6a1a',note:'Glowing cracks, embers and flame'},
 water:{name:'Water',c:'#3aa8d8',note:'Runs, ripples and drips'},
 earth:{name:'Earth',c:'#8a7a4a',note:'Turns to stone and moss'},
 air:{name:'Air',c:'#d8e8f0',note:'Thins into cloud and wind'},
 slime:{name:'Slime',c:'#8ad83a',note:'Coats and drips'},
 dark:{name:'Darkness',c:'#5a2a9a',note:'Drinks the light, leaks smoke'},
 metal:{name:'Metal',c:'#c8ced4',note:'Plates over with riveted steel'},
 storm:{name:'Lightning',c:'#8ab8ff',note:'Arcs across the surface'},
 frost:{name:'Frost',c:'#c8f0ff',note:'Ice creeps inward, breath smokes'},
 star:{name:'Starlight',c:'#ffe08a',note:'Full of slow-moving light'},
};
export const ELS=Object.keys(ELEMENTS);
// what happens where two elements meet
export const MEET={'fire+water':['steam','Steam engine','boils where its fire and water meet'],'fire+frost':['steam','Hot and cold','cracks and mends itself all day'],'fire+slime':['bubble','Simmering','bubbles like a pot left on'],'fire+earth':['ember','Volcanic','rumbles before it moves'],'air+fire':['ember','Wildfire','burns brighter when it runs'],'dark+fire':['smoke','Black flame','burns without giving light'],'dark+star':['spark','Eclipse','is brightest at its darkest edge'],'metal+water':['rust','Rusting','must be oiled on Sundays'],'metal+storm':['spark','Live wire','should not be petted'],'storm+water':['spark','Shocking','hums near puddles'],'earth+water':['drip','Muddy','leaves the floor a disgrace'],'earth+slime':['drip','Boggy','smells of spring ditches'],'air+storm':['spark','Weather','has its own forecast'],'air+water':['steam','Foggy','is hard to photograph'],'frost+water':['snow','Icebound','clinks when it walks'],'dark+slime':['smoke','Tar','sticks to what it frightens'],'air+dark':['smoke','Haunted','arrives a moment before itself'],'frost+storm':['snow','Blizzard','is best met indoors'],'metal+star':['star','Meteoric','fell, and got up again'],'slime+star':['star','Primordial','may be where the rest of us came from'],'earth+star':['star','Fossil light','remembers the sky']};
export const meetKey=(a,b)=>[a,b].sort().join('+');
