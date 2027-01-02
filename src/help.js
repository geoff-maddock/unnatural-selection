// Every word of the help. A new feature goes in here in the same change that adds it; `node tests/help.cjs` fails if one is missing.
//
// GUIDE  one page per feature. tool: the rail button it belongs to. since: the revision (REV) it arrived in, for the New marks.
//        pics: part: skin: coat: serum: join: spec: icon: and a key. text: paragraphs, or [what, how] pairs. mouse/touch: a line for one or the other.
//        view: the way of working under Shape it belongs to. show: what Show me points at. covers: what the page explains, which the test checks against the real panels:
//        "tool/Heading" for a heading in a panel, cat: a group of parts, view: a way of working under Shape, act: a button at the top, style: a kind of drawing.
// STEPS  the walkthrough. at(s) says what to point at, done(s) whether it has been done. s is the state from coach.js.
// TIPS   one line the first time a tool is opened.
export const REV=9;

const tab=(s,t)=>s.tool===t?null:`#rail [data-t=${t}]`;
export const GUIDE=[
 {id:'around',group:'Start here',title:'Getting around',since:7,pics:['spec:chimera','spec:jackalope','spec:hippogriff'],text:[
  'The creature on the table is made of parts. Choose a part, then pick a tool to change it.',
  {mouse:['Turn the table','Drag anywhere on the background.'],touch:['Turn the table','Drag anywhere on the background with one finger.']},
  {mouse:['Come closer','Scroll.'],touch:['Come closer','Pinch.']},
  ['Choose a part','Click it. A small plate appears beside it, with quick ways to recolor, resize, turn, pair, copy or remove it.'],
  ['Fit in view','The corners button at the top brings the whole creature back into the frame.'],
  ['Start again','New, at the top, clears the table. Start from scratch with a blank egg and the shelf open, take a surprise, or pick one of the specimens, animals or monsters. It offers to keep the creature you have first.'],
  ['Undo and redo','The arrows at the top go back up to 80 steps, including whole creatures.'],
  ['Throw the switch','Wakes the creature. It walks, looks about and reacts. Click the floor to send it somewhere, or click the creature to give it a poke. Throw it again to go back to work.']],
  show:{at:'#lever',say:'This wakes the creature. Press it again to go back to the table.'},covers:['act:New creature','act:Undo','act:Redo','act:Fit in view']},
 {id:'keys',group:'Start here',title:'Mouse, touch and keys',since:1,pics:[],text:[
  ['1 to 9','Open the first nine tools, top to bottom. 0 opens On paper.'],['Ctrl or Cmd and Z','Undo. Add Shift to redo.'],['D','Copy the chosen part.'],['M','Make the chosen part a pair, or single again.'],['Delete','Remove the chosen part.'],['Escape','Step back: let go of the part, then close the panel.'],
  ['On a phone','Tap a part on the shelf to add it. To place it yourself, hold it for a moment, then drag it onto the creature.'],
  ['Without a mouse','Tab reaches every control, and Enter adds the part or serum you are on.']]},
 {id:'chance',group:'Start here',title:'Chance and breeding',tool:'chance',since:1,pics:['spec:slimeangler','spec:firstchair','spec:mothbear'],text:[
  'For when you want a surprise, or a starting point.',
  ['Surprise me','A new creature from nothing. Choose a mood first if you want it sweet, stitched, elemental or something worse.'],
  ['Breed','Six young, each a little different from the one on the table. Choose one and breed again to push it further, or take it back to the table.'],
  ['Splice','Crosses the creature on the table with another one and shows six results.']],
  show:{tool:'chance',at:'#fly .btns',say:'One press, one new creature. Undo brings the last one back.'},covers:['chance/Breed','chance/Splice']},

 {id:'parts',group:'Building',title:'Parts',tool:'parts',since:1,pics:['part:lionhead','part:wing_bat','part:leg_hoof','part:tentacle'],text:[
  'The shelf. Anything can go on anything, as many times as you like.',
  ['Add','Tap a part and it goes where it suits. With a part of the creature chosen, the new one goes on that.'],
  {mouse:['Place it yourself','Drag it off the shelf and drop it on any spot.'],touch:['Place it yourself','Hold it for a moment, then drag it onto any spot.']},
  ['Swap','Choose a part, then Swap at the top of the panel. The new one keeps its place, size and join.'],
  ['Bodies','Tapping a body replaces the main one. Drag it on to join a second body.'],
  ['Pairs','Legs, wings, eyes and ears come in twos. The mirror on the small plate makes one single.']],
  show:{tool:'parts',at:'#fly .chips',say:'Pick a kind of part here, then tap one below to add it.'},covers:['cat:body','cat:head','cat:limb','cat:wing','cat:tail','cat:horn','cat:eye','cat:ear','cat:mouth','cat:odd']},
 {id:'strange',group:'Building',title:'Never an animal',tool:'parts',since:3,pics:['part:teapot','part:armchair','part:flytrap','part:wing_harp'],text:[
  'Plants, furniture, instruments and kitchen things, under their own heading at the bottom of each shelf. They stretch, recolor, mutate and join like any other part.',
  ['Metal','Fittings, strings and rims have a color of their own, in Color.'],['Household','A mood in Chance that builds whole creatures out of them.'],['Voices','A cello bows a phrase. A teapot whistles.']],
  show:{tool:'parts',cat:'body',at:'#fly h3',say:'Scroll any shelf down to this heading. Not every kind of part has them.'},covers:['parts/Never an animal']},
 {id:'shape',group:'Building',title:'Shape',tool:'shape',since:1,pics:['part:barrel','part:serpent','part:blob'],text:[
  'Choose a part first. The sliders change that part. Beside them along the top are four other ways to work: a diagram, a list, a map and sizes.',
  ['Build','Ready-made figures, such as stocky or lanky.'],['Sliders','Size, length, thickness, bend, twist and lumps. Double-click one to put it back.'],
  ['Position','Slides the part along whatever it is joined to. A pair also has Apart, which is how you move two eyes closer together.'],
  ['Angle','Turn, tilt and roll. A leg can stand on the ground or be held up like an arm.'],
  {mouse:['Brass rings','Choose the body and rings appear along its spine. Drag one to bend it, scroll over one to fatten it.'],touch:['Brass rings','Choose the body and rings appear along its spine. Drag one to bend it.']},
  {mouse:['Move it by hand','Drag the chosen part across the creature.'],touch:['Move it by hand','Touch the chosen part and drag it across the creature.']}],
  show:{tool:'shape',sel:'body',at:'#fly .row',say:'Slide this and watch the creature change.'},covers:['view:Sliders','shape/Build','shape/Position','shape/Angle','shape/On this']},
 {id:'diagram',group:'Building',title:'The diagram',tool:'shape',view:'tree',since:4,pics:['join:stitched','part:goathead','join:bolted','part:wing_bat'],text:[
  'Shows what is joined to what, starting from the main body. Heads are to the right, tails to the left, legs below. A card with a second edge is a pair.',
  {mouse:['Move a part','Drag its card onto another card. Everything on it goes too, and the creature shows the result before you let go. Let go on empty paper to leave it where it was.'],touch:['Move a part','Tap it, press Move it, tap the part it should go on and pick a place. You can also drag the card you have chosen.']},
  {mouse:['Rings','While you drag, each ring is a place made for something, such as the brow or the rump. Shaded ones already hold a part. The rail at the foot of a card is anywhere along it, and the middle is wherever suits.']},
  {mouse:['Swap','Drop it on the arrows at the corner of a card and the two change places.'],touch:['Swap','After Move it, choose Swap the two.']},
  ['Joins','Each line is drawn as the join it is. Choose a part, or the line itself, and pick another from the row underneath.'],
  ['Split the pair','Makes a pair into a left and a right that you can change apart.'],
  ['Serums','A colored dot marks a part with a serum in it. A colored ring on a line shows where bolts or solder stopped one.'],
  {mouse:['Get about','Scroll to come closer, drag the paper to move. The arrow keys step from card to card.'],touch:['Get about','Pinch to come closer, drag the paper to move.']}],
  show:{tool:'shape',view:'tree',sel:'part',at:'.nd[aria-pressed=true]',say:'This is the chosen part. Move it onto another card, or change its join underneath.'},covers:['view:Diagram']},
 {id:'list',group:'Building',title:'The list',tool:'shape',view:'list',since:4,pics:[],text:[
  'Every part in one table. The quickest way to find something small, or to change many parts at once.',
  ['Find','Type a name, a kind, a skin, a join or the animal it came from.'],['Sort and group','By size, name, kind, place along the body or newest, and in groups if you like. The arrows turn the order round.'],['Filters','Tap one or several to show only those parts.'],
  ['Change several','Tick them, then use the strip underneath to resize, recolor, rejoin, lock, hide or remove them all.']],
  show:{tool:'shape',view:'list',at:'#fly .lr',say:'Tap a row to choose that part. Tick a few to change them together.'},covers:['view:List']},
 {id:'map',group:'Building',title:'The map',tool:'shape',view:'map',since:4,pics:[],text:[
  'The creature drawn flat, from the side, the top and the front. Good for lining things up.',
  ['Dots','One for each part, where it is joined on. Drag a dot to slide the part along what it sits on.'],['Snapping','Pulls a part into line with its neighbors, halfway between two of them, or onto the center line. It says which.'],
  {mouse:['Without snapping','Hold Alt while you drag, or turn it off underneath. The arrow keys nudge a dot, and Shift makes bigger steps.'],touch:['Without snapping','Turn it off underneath.']}],
  show:{tool:'shape',view:'map',sel:'part',at:'.pt2[aria-pressed=true]',say:'Drag this dot to slide the chosen part.'},covers:['view:Map']},
 {id:'sizes',group:'Building',title:'Sizes',tool:'shape',view:'sizes',since:4,pics:[],text:[
  'The proportions of the whole creature, with a bar for every part.',['Quick changes','Bigger heads, longer legs, a heavier front end. Press again for more.'],['Even out','Brings every part halfway back toward its usual size. Exaggerate does the opposite.']],
  show:{tool:'shape',view:'sizes',at:'#fly .tunes',say:'Each press goes a little further. Undo steps back.'},covers:['view:Sizes','shape/Every part']},
 {id:'lock',group:'Building',title:'Lock, hide, show alone',tool:'shape',view:'tree',since:4,pics:[],text:[
  'Under Diagram and Map for the chosen part, and on every row of the List.',
  ['Lock','Chance, varieties and breeding leave a locked part alone, with everything on it. Lock a head you like, press Surprise me, and it turns up on the next creature. A locked body keeps only itself. You can still change a locked part by hand.'],
  ['Hide','Takes a part out of sight, with everything on it. It is still there, and it is left out of pictures and models until you show it again.'],['Show alone','Shows one part and what is on it, until you press Show everything. It is not saved.']],
  show:{tool:'shape',view:'tree',sel:'part',at:'[data-f=lock]',say:'Lock the chosen part here. Hide and Show alone are beside it.'},covers:[]},
 {id:'join',group:'Building',title:'Joins',tool:'join',since:1,pics:['join:stitched','join:bolted','join:gold','join:zipped'],text:[
  'Fourteen ways to hold a part on, from one unbroken skin to slime. Choose a part and pick one, or change every join at once.',
  'Joins matter to mutations. A serum passes easily through a grown join, slowly through stitches, and not at all through bolts or solder.'],
  show:{tool:'join',sel:'part',at:'#fly .item',say:'Each of these holds the chosen part on in a different way.'}},

 {id:'color',group:'Looks',title:'Color and varieties',tool:'color',since:1,pics:['coat:tiger','coat:zebra','coat:mahogany','coat:macaw'],text:[
  'Choose a part, then say how far the color should go: just this, both of a pair, with what is on it, or everything.',
  ['Color and skin','Two layers. Skin is what the part is made of, such as feathers or wood. Color is the paint on top.'],['Coats','Ready-made coats. Each gives the skin in its picture as well as the colors. Choose Colors only to keep the skin the part has, for a feathered bird painted like oak.'],['Another variety','Rolls a new coat and build for the part. Show me six lets you compare.'],['Shift every color','Moves all its colors together.'],
  ['Mix your own','Main, pattern and pale. Claws, teeth, lips, metal and eyes appear here when the part has them.'],['Pattern','Stripes, spots, rosettes and more, at any size.']],
  show:{tool:'color',sel:'body',at:'#fly .grid',say:'Tap a coat to try it on.'},covers:['color/Coats','color/Shift every color','color/Mix your own','color/Pattern']},
 {id:'skin',group:'Looks',title:'Skin',tool:'skin',since:1,pics:['skin:fur','skin:beads','skin:porcelain','skin:chrome'],text:[
  'What the part is made of. Any skin goes on any part: a chrome wolf, a knitted snake.',['Natural','Fur, feathers, scales, hides and shells.'],['Made','Leather, porcelain, chrome, clockwork brass and other things from a workshop.'],['Unnatural','Slime, magma, shadow, night sky and clear flesh.'],
  ['Keep the colors I have','Changes the material and leaves your colors alone.']],
  show:{tool:'skin',sel:'body',at:'#fly .grid',say:'Tap one to cover the chosen part with it.'},covers:['skin/Natural','skin/Made','skin/Unnatural']},
 {id:'paint',group:'Looks',title:'Paint',tool:'paint',since:8,pics:['stamp:fierce','stamp:flower','stamp:skull','stamp:hand'],text:[
  'Brushes for painting straight onto the creature. Paint sits on top of its skin and color, and stays put when you move, stretch or bend the part under it.',
  {mouse:['Paint it','Drag on the creature. Drag beside it to turn it, or press Look around.'],touch:['Paint it','Draw on the creature with a finger. Drag beside it to turn it, or press Look around.']},
  ['Brushes','Brush, Spray, Spots and Stripes follow your hand. Stamp puts on a face or a picture, and you can drag it into place before you let go. Whole part covers a part in one tap.'],
  ['Rub out','Takes paint off and leaves the skin alone.'],
  {mouse:['Size','The slider, or the [ and ] keys.'],touch:['Size','The slider under the brushes.']},
  ['Finish','Paint is plain, Metal shines, and Glow lights up.'],
  ['Both sides at once','Copies what you do to the other side. Turn it off to paint one leg of a pair.'],
  ['Paint it for me','Whole designs, such as a skeleton or a night sky. Each press is a little different, and you can paint over it.'],
  ['Wash it off','One part at a time, or everything. The young of a painted creature are born clean.']],
  show:{tool:'paint',at:'#fly .btn.pri',say:'Press this for a whole design, or drag on the creature to paint your own.'},covers:['paint/Brushes','paint/Paint color','paint/Paint it for me','paint/Wash it off']},
 {id:'organs',group:'Looks',title:'Clear flesh and organs',tool:'skin',since:2,pics:['part:in_heart','part:in_brain','part:in_works','part:in_fish'],text:[
  'Clear flesh is a skin, under Unnatural. It shows the bones and organs inside, and has a slider for how clear it is.',['Insides','A shelf in Parts: heart, lungs, brain, clockwork, a goldfish. Most of them move.'],['Move one','Click it through the skin, then drag it, or set its depth in Shape.'],['Glass','The serum clears flesh too, and spreads as it goes.'],'Drawings on paper show clear creatures as solid.'],
  show:{tool:'parts',cat:'organ',at:'#fly .grid',say:'Tap one to put it inside. It shows once the flesh is clear.'},covers:['cat:organ']},
 {id:'wear',group:'Looks',title:'The Wardrobe',tool:'wear',since:7,pics:['wear:tophat','wear:jumper','wear:wellies','wear:monocle'],text:[
  'Clothes and accessories, if you want them. A creature wears nothing until you dress it, and clothes never change what it is or how it behaves.',
  ['Dress it for me','Choose a style and it gets a whole outfit that suits the parts it has. Press again for another.'],
  {mouse:['Pick it yourself','Tap a piece and it goes where it fits. With a part chosen, it goes on or near that part. You can also drag a piece onto a part.'],touch:['Pick it yourself','Tap a piece and it goes where it fits. With a part chosen, it goes on or near that part. You can also hold a piece and drag it onto a part.']},
  ['Change a piece','Tap it on the creature or in the Wearing list. It has its own colors, pattern, size and position.'],
  ['Mix and match','Choose one leg and tap a sock, and the other feet keep their boots. Different heads can wear different hats.'],
  ['Pin','A pinned piece stays on when you try another outfit.'],
  ['Hide clothes, or take them off','Hide keeps the outfit for later. Take everything off removes it.'],
  ['Dress new creatures too','Off unless you turn it on. Then surprises and young arrive already dressed.']],
  show:{tool:'wear',at:'#fly .btn.pri',say:'Press this for an outfit. Undo takes it off again.'},covers:['wear/Wearing','wear/Dress it for me','wear/Pick it yourself']},

 {id:'element',group:'Strange science',title:'Elements',tool:'element',since:1,pics:['icon:element'],text:[
  'Ten of them, from fire to starlight. Each changes the surface of a part and gives off flames, drips, smoke or sparks.',['Strength','How far it has taken over.'],['Reactions','When two parts with different elements meet at a join, something happens there. Fire and water make steam. The panel lists what is happening now.']],
  show:{tool:'element',sel:'part',at:'#fly .item:nth-of-type(2)',say:'Tap an element to infuse the chosen part.'},covers:['element/Happening now']},
 {id:'serum',group:'Strange science',title:'Mutations',tool:'serum',since:2,pics:['serum:giant','serum:eyes','serum:crystal','serum:melt'],text:[
  'Nine serums. Tap a vial to inject the chosen part, or drag one onto any spot. Another tap raises the dose.',['How far it goes','It can creep from part to part, stay where you put it, or take the whole creature. Bolts and solder stop it.'],['In its blood','What it has been given. Change the dose or take one out.'],['Mixing','Some pairs do something neither does alone.'],['Young','Offspring inherit what is in the blood, sometimes asleep.']],
  show:{tool:'serum',sel:'body',at:'#fly .grid',say:'Tap a vial and watch it take hold.'},covers:['serum/In its blood','serum/Mixing in there']},
 {id:'pen',group:'Strange science',title:'The Pen',tool:'pen',since:2,pics:['spec:hippogriff','spec:snailhouse','spec:committee'],text:[
  'Several creatures loose together. Who gets on with whom depends on their parts, elements and character, and on what has happened between them.',['Feed them','Click the ground to throw something in.'],['Meet one','Click a creature to see what it thinks of the others, or to suggest they play, fight, court or nap.'],['Eggs','A pair that gets on may lay one. It hatches into a cross of the two and grows up in about two minutes.'],['Keep one','Put any of them on the table, or into the Cabinet.']],
  show:{tool:'pen',at:'#fly .who',say:'Choose a creature to see what it makes of the others.'},covers:['pen/Keeper\u2019s log','pen/Let another in']},

 {id:'notes',group:'Keeping and sharing',title:'Notes and orders',tool:'notes',since:1,pics:['icon:notes'],text:[
  'What the lab makes of your creature: its habits, its character and its voice, all worked out from its parts.',['Hear its voice','Heads, size and material all change it.'],['Orders','Clients who want something particular. Each lists what it needs, and ticks things off as you build.']],
  show:{tool:'notes',at:'#fly .ord',say:'Build what an order asks for, then deliver it from here.'},covers:['notes/Character','notes/Reactions','notes/Orders']},
 {id:'cabinet',group:'Keeping and sharing',title:'The Cabinet',tool:'cabinet',since:6,pics:['spec:hydra','spec:dragon','spec:gazer'],text:[
  'Keep stores the creature on the table in this browser, under its name. Clearing the browser\u2019s data clears the Cabinet, so copy a link for anything you would miss.',['Changed a kept creature?','Save over puts the new version in place of the old one. Keep as new leaves the old one alone and stores this one beside it with a number after its name. You can rename it at the top of the screen first if you like.'],['Specimens','The creatures that come with the lab. Open one and change it as much as you like. The original stays.'],['Animals','Thirty real ones, from a mouse to a giraffe, with nothing done to them. They have a page of their own.'],['Monsters','Sixteen beasts from old stories, such as a hydra, a griffin and a dragon. They are made of ordinary parts, so take one apart to see how it was done.'],['Make a video','Opens the Video tool with this creature.']],
  show:{tool:'cabinet',at:'#fly .btn.pri',say:'This keeps the creature that is on the table.'},covers:['cabinet/Specimens','cabinet/Monsters']},
 {id:'animals',group:'Keeping and sharing',title:'Real animals',tool:'cabinet',since:9,pics:['spec:horse','spec:owl','spec:tiger','spec:butterfly'],text:[
  'Thirty ordinary animals, whole and unaltered, for when you would rather start from a real one. They are under Animals in the Cabinet, and on the New screen.',['Change one','Swap its head, add a wing, give it another coat. Each is made of ordinary parts, and the original stays as it was.'],['Their parts','Everything they needed is on the shelf: a fox\u2019s head, a cow\u2019s front legs, a tortoise\u2019s shell, an owl\u2019s folded wings.'],['Build one yourself','When the parts add up to a real animal with nothing extra, Notes gives it its proper Latin name.']],
  show:{tool:'cabinet',at:'#fly [data-spec=dog]',say:'The animals start here. Choose one to put it on the table.'},covers:['cabinet/Animals']},
 {id:'share',group:'Keeping and sharing',title:'Sending one to somebody',tool:'cabinet',since:3,pics:['icon:cabinet'],text:[
  ['Copy link','Makes a web address that holds the whole creature. Whoever opens it gets their own copy to change.'],['Copy code','The same thing without the address. Paste either one into the box and press Open code.'],'Nothing is uploaded. The creature is in the link itself.'],
  show:{tool:'cabinet',at:'#fly .btn.pri >> Copy link',say:'Copies a link you can paste anywhere.'},covers:['cabinet/Pass it on']},
 {id:'model',group:'Keeping and sharing',title:'3D models',tool:'cabinet',since:1,pics:['icon:shape'],text:[
  ['GLB','For Blender and game engines. It has a skeleton and flat colors.'],['STL','For 3D printing. Shape only.'],'Flames, drips and other effects are not part of the model.'],
  show:{tool:'cabinet',at:'#fly .btn >> Save GLB',say:'Both buttons save a file to your device.'},covers:['cabinet/Take the model away']},
 {id:'plates',group:'Keeping and sharing',title:'On paper',tool:'plates',since:1,pics:['icon:plates'],text:[
  'Flat pictures, drawn from the angle you left the creature at, so turn the table first.',['Engraved plate','A field guide page with labels, inked or hand tinted.'],['Bestiary page','Gold leaf and gouache.'],['Trading card','Stats and moves from its parts.'],['Pixel sprite','A walk cycle from three sides, as a sheet or a GIF.'],['X-ray','What is holding it up.'],['Sticker','Inked and cut out, with a clear background.']],
  show:{at:'#rail [data-t=plates]',say:'Opens the drawings. Six kinds, each one saves as an image.'},covers:['style:Engraved plate','style:Bestiary page','style:Trading card','style:Pixel sprite','style:X-ray','style:Sticker']},
 {id:'video',group:'Keeping and sharing',title:'Videos',tool:'video',since:5,pics:['icon:video'],text:[
  'Films your creature by itself. Pick a film and it plays straight away, just as it will be saved.',['Portrait','One slow turn that loops without a seam.'],['Assembly','It is built from nothing, part by part.'],['It lives','The switch is thrown and it takes its first steps.'],['Mutation','A serum takes hold. The creature on your table is left as it was.'],['A day in the Pen','Morning to night with three others.'],['Field report','A nature film with captions.'],['Frame','Tall for phones, square for feeds, wide for screens.'],['File','MP4 plays nearly everywhere. WebM is smaller. GIF is silent and small, for places that do not take video. Your browser may not offer all three.'],['Extras and background','Turn the sound, name card and lab name on or off. A plain background is easy to cut out when you edit.'],'Make the video draws every frame at full quality, so it can take longer than the film lasts. Keep this page open until it is done. Nothing is uploaded.'],
  show:{tool:'video',at:'#fly .films',say:'Choose a film here. It starts playing straight away.'},covers:['video/Serum','video/Frame','video/File','video/Extras','video/Background']},
 {id:'settings',group:'Keeping and sharing',title:'Settings and this guide',since:3,pics:['icon:gear'],text:[
  'The cog at the top holds the walkthrough, this guide, tips, the welcome and sound.',['Tips','One line the first time you open each tool.'],['New','A mark on anything added since you were last here. It goes away once you have looked.']],
  show:{at:'#acts [aria-label=Settings]',say:'Come back here whenever you want the walkthrough or the guide.'},covers:['act:Sound','act:Settings']},
];

const chosen=(s,cat)=>{const p=s.G.parts.find(p=>p.id===s.sel);return p&&(!cat||s.cat(p)===cat)};
// at() answers with a selector, or "@head" for the first part of that kind on the creature
export const STEPS=[
 {title:'Give it a body',text:'Every creature begins with a body. This one is only an egg. Open Parts and tap a body you like.',at:s=>tab(s,'parts')||(s.shelf!=='body'?'#fly .chip >> Bodies':'#fly .grid'),done:s=>s.G.parts[0].type!=='egg',auto:1,enter:s=>s.open(null)},
 {title:'Add a head',text:'Tap any head. It goes on the neck by itself.',at:s=>tab(s,'parts')||(s.shelf!=='head'?'#fly .chip >> Heads':'#fly .grid'),done:s=>s.count('head')>0,auto:1,enter:s=>s.choose(null)},
 {title:'Stand it up',mouse:'Open Limbs and drag a leg onto its side. Legs come in pairs, so add two lots for four. A tap works too.',touch:'Open Limbs and tap a leg. Legs come in pairs, so add two lots for four.',at:s=>tab(s,'parts')||(s.shelf!=='limb'?'#fly .chip >> Limbs':'#fly .grid'),done:s=>s.count('limb')>0,enter:s=>s.choose(null)},
 {title:'Change its shape',mouse:'Click the head to choose it, then move a slider in Shape.',touch:'Tap the head to choose it, then open Shape and move a slider.',at:s=>!chosen(s)?'@head':tab(s,'shape')||'#fly .row',done:s=>s.changed('shape'),enter:s=>{s.view('sliders');s.choose(null);s.open(null)}},
 {title:'Bend its spine',mouse:'The body is chosen now, so a row of brass rings runs along its back. Drag one and the body bends with it. Scroll over one to fatten that spot.',touch:'The body is chosen now, so a row of brass rings runs along its back. Drag one and the body bends with it.',at:s=>!chosen(s,'body')?'@body':tab(s,'shape')||'#nodes i',done:s=>s.changed('spine'),enter:s=>{s.view('sliders');s.choose(s.G.parts[0].id);s.open('shape')}},
 {title:'Give it a coat',text:'In Color, tap a coat. It brings the skin in its picture along with the colors. Colors only keeps the skin the part has now.',at:s=>tab(s,'color')||(chosen(s)?'#fly .grid':'#fly .chips'),done:s=>s.changed('color')},
 {title:'Change its skin',text:'Skin and color are two layers. Skin is what the part is made of, and color is the paint on top. Try porcelain, chrome or knitted wool.',at:s=>tab(s,'skin')||(chosen(s)?'#fly .grid':'#fly .chips'),done:s=>s.changed('skin')},
 {title:'Decide what holds it on',text:'Open Joins and pick how the head is attached. Stitches, bolts, gold, slime.',at:s=>tab(s,'join')||(chosen(s)&&!chosen(s,'body')?'#fly .item':'#fly .chips'),done:s=>s.changed('join'),enter:s=>{if(!chosen(s)||chosen(s,'body'))s.choose(s.first('head')??s.first('limb'))}},
 {title:'Do something unwise',text:'Tap a vial in Mutations. It creeps from part to part, and the joins decide how far it gets.',at:s=>s.tool==='element'?'#fly .item':tab(s,'serum')||'#fly .grid',done:s=>(s.G.serums||[]).length>0||s.G.parts.some(p=>p.el)},
 {title:'Name it',text:'Its name is at the top. Type a better one, or skip this if it already suits.',at:()=>'#name',done:s=>s.changed('name'),enter:s=>{s.choose(null);s.open(null)}},
 {title:'Throw the switch',text:'This wakes it up.',at:()=>'#lever',done:s=>s.alive,auto:1,wait:2600,enter:s=>{if(s.phone)s.open(null)}},
 {title:'Keep it',text:'Open the Cabinet and press Keep. It is stored in this browser.',at:s=>tab(s,'cabinet')||'#fly .btn.pri',done:s=>s.kept(),auto:1},
];

export const TIPS={
 chance:'Undo brings back the creature you had before.',
 parts:{mouse:'Drag a part off the shelf to put it exactly where you want.',touch:'Hold a part, then drag it to put it exactly where you want.'},
 shape:'Double-click a slider to put it back to normal.',
 color:'Another variety gives a part a new coat and build in one press.',
 skin:'Keep the colors I have changes the material only.',
 paint:'Let go of a stamp only when it is where you want it. Until then it follows you.',
 element:'Give two joined parts different elements and see what happens between them.',
 serum:'Bolted and soldered joins stop a serum. Use them to keep it in one part.',
 join:'You can change every join on the creature at once.',
 wear:'Pin the pieces you like, then try another outfit around them.',
 notes:'Orders tick off what they need while you build.',
 cabinet:'Copy link sends the whole creature to somebody else.',
 pen:'Click the ground to throw them something.',
 video:'Pick one that suits it chooses a film from what your creature is made of.',
};
