// The help at work: the walkthrough, the guide, settings, tips and New marks. The words are all in help.js.
import {GUIDE,STEPS,TIPS,REV} from './help.js';import {PARTS} from './parts.js';
export function Help(L){const{$,h,I,ic,store,E}=L,phone=L.phone,card=$('#coach'),ring=$('#ring');
 const S={view:v=>L.view(v),get G(){return L.G},get sel(){return L.sel},get tool(){return L.tool},get shelf(){return L.shelf},get alive(){return L.alive},get phone(){return phone()},open:t=>L.open(t),choose:id=>L.choose(id??null,true),cat:p=>PARTS[p.type].cat,count:c=>L.G.parts.filter(p=>PARTS[p.type].cat===c).length,first:c=>(L.G.parts.find(p=>PARTS[p.type].cat===c)||{}).id,kept:()=>L.saves.some(s=>s.g.name===L.G.name),changed:k=>was!==null&&look(k)!==was[k]};
 // what each kind of change looks like, so a step can tell that something happened. Parts added meanwhile do not count.
 const KEY={shape:['scale','len','thick','bend','twist','yaw','pitch','roll','lump','s','dir','nodes','fur','type'],color:p=>[p.skin.c1,p.skin.c2,p.skin.c3,p.skin.pat,p.skin.ps,p.claw,p.gum,p.tooth,p.metal,p.iris],skin:p=>p.skin.id,spine:['nodes'],join:p=>p.join};
 let was=null,had=null;const look=k=>k==='name'?L.G.name:JSON.stringify(L.G.parts.filter(p=>had.has(p.id)).map(p=>typeof KEY[k]==='function'?KEY[k](p):KEY[k].map(q=>p[q])));
 const mark=()=>{had=new Set(L.G.parts.map(p=>p.id));was={};for(const k of[...Object.keys(KEY),'name'])was[k]=look(k)};
 /* ---- pointing ---- */
 let mode=null,step=0,aim=null,spot='',met=false,early=false,next=0,aside=null,t0=0,pad={r:0,t:0};
 const find=q=>{const[s,t]=q.split(' >> ');const a=[...document.querySelectorAll(s)];return t?a.find(e=>e.textContent.trim().startsWith(t)):a[0]};
 function point(q){const off=()=>{ring.hidden=true};if(!q||!$('#modal').hidden)return off();
  if(q[0]==='@'){const id=S.first(q.slice(1));const p=id!=null&&E.where(id);if(!p||L.alive)return off();ring.hidden=false;ring.className='spot';ring.style.cssText=`left:${p[0]-38}px;top:${p[1]-38}px;width:76px;height:76px`;spot=q;return}
  // the brass rings: one frame around the whole row
  if(q==='#nodes i'){const R=[...document.querySelectorAll(q)].map(e=>e.getBoundingClientRect());if(!R.length)return off();const m=(f,k)=>f(...R.map(r=>r[k])),x=m(Math.min,'left'),y=m(Math.min,'top');ring.hidden=false;ring.className='';ring.style.cssText=`left:${x-9}px;top:${y-9}px;width:${m(Math.max,'right')-x+18}px;height:${m(Math.max,'bottom')-y+18}px`;spot=q;return}
  const e=find(q);if(!e)return off();if(spot!==q&&$('#fly').classList.contains('open')|0||spot!==q){spot=q;e.scrollIntoView({block:'nearest',inline:'nearest'})}
  let r=e.getBoundingClientRect(),x=r.left,y=r.top,X=r.right,Y=r.bottom;const box=e.closest('#fly .in,#rail');if(box){const b=box.getBoundingClientRect();x=Math.max(x,b.left+3);y=Math.max(y,b.top+3);X=Math.min(X,b.right-3);Y=Math.min(Y,b.bottom-3)}if(X-x<8||Y-y<8)return off();ring.hidden=false;ring.className='';ring.style.cssText=`left:${x-4}px;top:${y-4}px;width:${X-x+8}px;height:${Y-y+8}px`}
 const btn=(t,f,c='btn')=>h('button',{class:c,type:'button',onclick:f},t);
 function put(label,...k){const old=card.contains(document.activeElement);card.setAttribute('aria-label',label);card.replaceChildren(...k.flat().filter(Boolean));card.hidden=false;const p=card.querySelector('.pri');if(old&&p)p.focus({preventScroll:true});fit()}
 function fit(){const on=mode&&mode!=='offer',side=!phone()&&innerWidth>=1100;card.className=(side?'side':'over')+(mode==='offer'?' offer':'');const n=on?side?{r:316,t:0}:{r:0,t:card.offsetHeight+4}:{r:0,t:0};if(n.r!==pad.r||Math.abs(n.t-pad.t)>18){pad=n;L.insets();if(!E.pen.on)E.frame()}}
 function close(){mode=null;aim=null;spot='';ring.hidden=true;card.hidden=true;card.replaceChildren();$('#app').classList.remove('coached');fit()}
 const x=(t,f)=>h('button',{class:'leave',type:'button',onclick:f},t);
 /* ---- the walkthrough ---- */
 const say=o=>o.text||(phone()||matchMedia('(pointer:coarse)').matches?o.touch:o.mouse);
 function draw(){const o=STEPS[step],last=step===STEPS.length-1;put('Walkthrough',h('div',{class:'ch'},h('small',{},`Step ${step+1} of ${STEPS.length}`),x('Leave',leave)),h('div',{class:'bar',style:{'--v':(step+met)/STEPS.length*100+'%'}}),h('div',{'aria-live':'polite'},h('h2',{},met?h('span',{class:'tick',html:I('<path d="m5 13 4 4L19 7"/>',20)}):null,o.title),h('p',{},say(o))),h('div',{class:'btns'},step>0&&btn('Back',()=>go(step-1)),btn(met?last?'Finish':'Next':'Skip this step',()=>go(step+1),'btn'+(met?' pri':''))))}
 function go(i){if(i>=STEPS.length)return finish();step=Math.max(0,i);const o=STEPS[step];mode='tour';$('#app').classList.add('coached');if(o.enter)o.enter(S);if(!L.alive)E.frame();mark();met=early=!!o.done(S);next=0;aim=o.at;store.set('tour',{g:aside,i:step});draw()}
 function start(){close();if(E.pen.on)L.penOff();if(!aside)aside=L.clone(L.G);L.load(L.egg());go(0)}
 const home=()=>{const g=aside;aside=null;store.set('tour',null);return g};
 function leave(){const g=home();close();if(g){L.load(g);L.say(`${g.name} is back on the table. Undo returns the new one.`)}}
 function finish(){const g=home(),n=L.G.name,kept=!g||L.saves.some(s=>s.g.name===g.name)||L.stock(g);mode='end';aim=null;ring.hidden=true;if(phone())L.open(null);const then=f=>()=>{close();f()};
  put('Walkthrough finished',h('div',{class:'ch'},h('small',{},'Finished'),x('Close',close)),h('div',{'aria-live':'polite'},h('h2',{},`${n} is yours`),h('p',{},'Three things to try next.')),h('div',{class:'btns two'},btn('Let it loose in the Pen',then(()=>{L.penOn();if(!phone())L.open('pen')})),btn('Breed a litter from it',then(L.litter)),btn('Draw it on paper',then(L.studio)),btn('Open the guide',then(()=>guide()))),!kept&&h('p',{class:'aside'},`${g.name} was put aside when you started. `,h('button',{class:'link',onclick:then(()=>L.load(g))},'Put it back on the table')))}
 // a reload in the middle carries on where it was
 function resume(){const t=store.get('tour',null);if(!t||!(t.i>=0)||t.i>=STEPS.length)return false;try{aside=t.g&&L.clean(t.g)}catch(e){aside=null}go(t.i);return true}
 function drop(){if(mode){aside=null;store.set('tour',null);close()}}
 /* ---- what is new ---- */
 let base=store.get('rev',null),seen=store.get('seen',[]);if(base===null){base=store.get('met',0)?1:REV;store.set('rev',base)}
 const isNew=g=>g.since>base&&!seen.includes(g.id),saw=f=>{const n=GUIDE.filter(g=>isNew(g)&&f(g)).map(g=>g.id);if(n.length){seen=[...seen,...n];store.set('seen',seen);dots()}};
 const dots=()=>{for(const b of $('#rail').children)b.classList.toggle('new',GUIDE.some(g=>g.tool===b.dataset.t&&isNew(g)));const c=$('#acts [aria-label=Settings]');c&&c.classList.toggle('new',GUIDE.some(g=>!g.tool&&isNew(g)))};
 /* ---- the guide ---- */
 let page=null;
 const rows=g=>g.text.map(t=>t.mouse?t[phone()?'touch':'mouse']:t).filter(Boolean),words=g=>(g.title+' '+rows(g).flat().join(' ')).toLowerCase();
 function guide(id=null,q=''){page=id;const list=h('div',{class:'gl'}),art=h('article',{class:'ga',tabindex:'-1'}),box=h('input',{type:'search',placeholder:'Search the guide','aria-label':'Search the guide',value:q,oninput:()=>{page=phone()?null:page;fill()}}),el=h('div',{class:'sheet guide',role:'dialog','aria-modal':'true','aria-label':'Guide'},h('div',{class:'gs'},h('h2',{},'Guide'),box,list),art);
  const pick=k=>{page=k;fill();art.scrollTop=0;if(phone())art.focus({preventScroll:true})};
  const fill=()=>{const w=box.value.toLowerCase().split(/\s+/).filter(Boolean),hit=GUIDE.filter(g=>w.every(k=>words(g).includes(k)));hit.sort((a,b)=>w.length?w.some(k=>b.title.toLowerCase().includes(k))-w.some(k=>a.title.toLowerCase().includes(k)):0);let gr=null;
   list.replaceChildren(...hit.flatMap(g=>{const o=[];if(!w.length&&g.group!==gr)o.push(h('h3',{},gr=g.group));o.push(h('button',{class:'gi','data-page':g.id,'aria-current':page===g.id?'page':null,onclick:()=>pick(g.id)},g.title,isNew(g)&&h('em',{},'New')));return o}),...(hit.length?[]:[h('p',{class:'sub'},'Nothing in the guide matches that. Try one plain word, such as legs or save.')]));
   if(!phone()&&!hit.some(g=>g.id===page))page=hit.length?hit[0].id:page;const g=GUIDE.find(g=>g.id===page);el.classList.toggle('reading',!!g);for(const b of list.querySelectorAll('.gi'))b.dataset.page===page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
   art.replaceChildren(...(g?[h('button',{class:'back gb',onclick:()=>pick(null)},'All pages'),h('h2',{},g.title),g.pics.length>0&&h('div',{class:'gp'},g.pics.map(L.pic)),...prose(rows(g)),g.show&&h('div',{class:'btns'},h('button',{class:'btn pri',onclick:()=>show(g)},'Show me'))].filter(Boolean):[]));if(g)saw(k=>k.id===g.id)};
  fill();L.modal(el,{pause:true});const c=el.querySelector('.gi[aria-current]');phone()?art.focus({preventScroll:true}):c&&c.focus()}
 const prose=r=>{const o=[];let dl=null;for(const t of r)if(Array.isArray(t)){if(!dl)o.push(dl=h('dl',{}));dl.append(h('div',{},h('dt',{},t[0]),h('dd',{},t[1])))}else{dl=null;o.push(h('p',{},t))}return o};
 function show(g){const o=g.show;L.shut();if(mode==='tour')leave();if(o.tool!=='pen'&&E.pen.on)L.penOff();
  if(o.tool==='pen')L.penOn();if(o.cat)L.shelf=o.cat;if(o.sel){L.scoped();S.choose(o.sel==='part'?S.first('head')??(L.G.parts[1]||L.G.parts[0]).id:L.G.parts[0].id)}L.open(o.tool||null);if(o.tool==='shape')L.view(o.view||'sliders');mode='show';aim=()=>o.at;spot='';next=0;$('#app').classList.add('coached');
  put('Guide: '+g.title,h('div',{class:'ch'},h('small',{},g.title)),h('p',{'aria-live':'polite'},o.say),h('div',{class:'btns'},btn('Back to the guide',()=>{close();guide(g.id)}),btn('Got it',close,'btn pri')))}
 /* ---- settings ---- */
 const sw=(t,d,get,set)=>{const b=h('button',{class:'sw2',role:'switch','aria-checked':String(!!get()),onclick:()=>{set(!get());b.setAttribute('aria-checked',String(!!get()))}},h('span',{},h('b',{},t),d&&h('small',{},d)),h('i',{}));return b};
 function settings(){L.modal(h('div',{class:'sheet set',role:'dialog','aria-modal':'true','aria-label':'Settings'},h('h2',{},'Settings'),h('h3',{},'Help'),h('div',{class:'btns'},btn(mode==='tour'?'Start the walkthrough over':'Start the walkthrough',()=>{L.shut();start()},'btn pri'),btn('Open the guide',()=>{L.shut();guide()})),h('p',{class:'sub'},mode==='tour'?'':'It builds a new creature with you, step by step. The one on the table is put aside until you finish.'),
   sw('Tips','One line the first time you open each tool',()=>store.get('tips',true),v=>{store.set('tips',v);if(v)store.set('tipped',[]);L.panel()}),sw('Welcome','Show it each time the game starts',()=>!store.get('met',0),v=>store.set('met',v?0:1)),sw('Sound','Lab noises and creature voices',()=>L.sound,v=>{L.sound=v})),{pause:true})}
 /* ---- tips ---- */
 const tipText=t=>{const v=TIPS[t];return v&&(v.mouse?v[phone()?'touch':'mouse']:v)};let tipping=null;
 const tipDone=()=>{if(tipping){store.set('tipped',[...new Set([...store.get('tipped',[]),tipping])]);tipping=null}};
 function tip(t){if(mode||!store.get('tips',true)||!TIPS[t]||store.get('tipped',[]).includes(t))return null;tipping=t;const g=GUIDE.find(g=>g.tool===t);return h('div',{class:'tip'},h('p',{},tipText(t)+' ',g&&h('button',{class:'link',onclick:()=>guide(g.id)},'More about '+g.title)),h('button',{title:'Close this tip','aria-label':'Close this tip',html:I(ic.x,16),onclick:()=>{tipDone();L.panel()}}))}
 function opened(t,from){if(from!==t)tipDone();if(t)saw(g=>g.tool===t&&!g.view);if(t==='shape')viewed(L.now())}
 const viewed=v=>saw(g=>g.view===v),fresh=v=>GUIDE.some(g=>g.view===v&&isNew(g));
 /* ---- the first minute ---- */
 function welcome(){const stay=h('input',{type:'checkbox',checked:true}),g=L.G.name,own=!L.stock(L.G),end=f=>()=>{L.shut();f()};L.modal(h('div',{class:'sheet wel',role:'dialog','aria-modal':'true','aria-label':'Welcome'},h('h2',{},'Unnatural Selection'),h('p',{},'A laboratory for creatures that should not exist. Take any head, limb, skin or element, and join them however you like.'),
   h('div',{class:'btns col'},btn('Show me how',end(start),'btn pri'),btn(own?`Carry on with ${g}`:'Start with this chimera',end(()=>L.open('parts'))),btn('Surprise me',end(L.surprise))),h('p',{class:'fine'},'Show me how builds a first creature with you. It takes about three minutes, and you can leave at any point.'),h('label',{class:'again'},stay,'Don\u2019t show this when I start')),{done:()=>store.set('met',stay.checked?1:0)})}
 function offer(){mode='offer';const no=()=>{store.set('met',1);close()};put('Welcome',h('p',{},'Somebody sent you this creature. It is yours to change.'),h('div',{class:'btns'},btn('Show me how',()=>{store.set('met',1);start()},'btn pri'),btn('Look around',no)))}
 function tick(){if(!mode||mode==='offer'||mode==='end')return;const t=performance.now();if(mode==='show'){point(aim(S));if(t-t0>400){t0=t;fit()}return}
  point(met&&!STEPS[step].auto?null:aim(S));if(t-t0<140)return;t0=t;const o=STEPS[step];if(!met&&o.done(S)&&!L.busy()){met=true;L.play('egg');draw();if(o.auto&&!early)next=t+(o.wait||1500)}else if(next&&t>next&&$('#modal').hidden){next=0;go(step+1)}}
 return{viewed,fresh,tick,start,resume,drop,guide,settings,welcome,offer,tip,opened,dots,fit,close,get pad(){return pad},get mode(){return mode},get step(){return step}}}
