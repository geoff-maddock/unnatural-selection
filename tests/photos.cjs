// node tests/photos.cjs [name ...] -> the pictures in docs/, taken from the built page (all of them, or the ones named)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),{execFileSync:run}=require('child_process');const root=path.join(__dirname,'..'),dir=path.join(root,'docs');
// creatures alone: who (a starter or the number of a random one), where the camera stands (az, el), how tight, and a nudge of the middle
const ALONE={
 'night-trawler':{who:'slimeangler',az:.75,el:.12,k:.62},
 landlord:{who:'snailhouse',az:.6,el:.12,k:.82,at:[0,.14,0]},
 leobeast:{who:1313,az:.92,el:.1,k:.84},
 anglerling:{who:808,az:.85,el:.14,k:.64,at:[0,-.05,0]},
 crocaero:{who:1111,az:.8,el:.1,k:.82},
 lampmoth:{who:1616,az:.8,el:.12,k:.7},
 chimera:{who:'chimera',az:.8,el:.1,k:.7},
 hothouse:{who:'hothouse',az:.5,el:.08,k:.84},
 hydra:{who:'hydra',az:.62,el:.12,k:.78},
 dragon:{who:'dragon',az:.7,el:.12,k:.8},
 dreamer:{who:'dreamer',az:.45,el:.08,k:.78},
 vitrine:{who:'vitrine',az:1.0,el:.1,k:.78},
 // real animals
 tiger:{who:'tiger',az:.75,el:.1,k:.8,side:.09},
 horse:{who:'horse',az:.95,el:.08,k:.78},
 owl:{who:'owl',az:.45,el:.08,k:.84},
 butterfly:{who:'butterfly',az:.8,el:.16,k:.78},
 fox:{who:'fox',az:.8,el:.1,k:.8,side:.09},
 lion:{who:'lion',az:.6,el:.08,k:.78},
 // dressed from the Wardrobe
 'worn-griffin':{who:'griffin',out:'royalty',az:.75,el:.12,k:.72},
 'worn-minotaur':{who:'minotaur',out:'seaside',az:.35,el:.08,k:.84},
 'worn-chimera':{who:'chimera',out:'circus',az:.8,el:.1,k:.7},
 // painted
 'painted-griffin':{who:'griffin',paint:'night',az:.9,el:.12,k:.72},
 'painted-hydra':{who:'hydra',paint:'kids',az:.75,el:.12,k:.78},
 'painted-chimera':{who:'chimera',paint:'bones',az:1.0,el:.1,k:.7},
};
const SHARE={who:'slimeangler',az:.62,el:.1,k:.8,side:.3,w:1200,h:630};
// the lab itself, with a tool open
const LAB={
 parts:{who:'chimera',open:'parts'},
 shape:{who:'hippogriff',open:'shape',press:'[data-f=vtree]'},
 pen:{who:['chimera','mothbear','snailhouse','hippogriff']},
 video:{who:'hothouse',open:'video'},
 wardrobe:{who:'hippogriff',out:'sunday',open:'wear'},
 paint:{who:'hippogriff',paint:'garden',open:'paint',brush:{t:'stamp',k:'flower',c:'#e36a9c',d:'#f5c02c'}},
};
module.exports={ALONE,LAB,SHARE};
const HIDE='#top,#rail,#fly,#foot,#cap,#toast,#nodes,#coach,#acts,#tag{display:none!important}';
(async()=>{const want=process.argv.slice(2),yes=n=>!want.length||want.includes(n),tmp=process.env.OUT||dir;fs.mkdirSync(tmp,{recursive:true});const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const page=async(w,h,film)=>{const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage();p.setDefaultTimeout(45000);p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(f=>{localStorage.setItem('unsel.met','1');localStorage.setItem('unsel.tips','false');localStorage.setItem('unsel.rev','99');localStorage.setItem('unsel.film',JSON.stringify(f));Object.defineProperty(window,'LAB',{configurable:true,set(v){v.still=true;Object.defineProperty(window,'LAB',{value:v,writable:true})},get(){return{still:true}}})},film||{});await p.goto(require('url').pathToFileURL(path.join(root,'index.html')).href);await p.waitForFunction('LAB.E&&LAB.E.fine');return p};
 const load=async(p,who,out,paint)=>{await p.evaluate(([s,out])=>{const g=typeof s==='number'?LAB.Gn.random(s):LAB.Gn.SPECIMENS[s][2]();if(out)LAB.outfit(g,LAB.E.assemble(g),out,7);LAB.load(g,{now:true})},[who,out]);await p.waitForFunction('LAB.E.fine&&!LAB.E.busy');if(paint)await p.evaluate(k=>{LAB.PT.auto(k,7);LAB.E.dry(true)},paint);return p.evaluate(()=>LAB.G.name)};
 const save=async(p,n,q=84,size)=>{const f=path.join(tmp,n+'.png'),o=path.join(tmp,n+'.jpg');await p.screenshot({path:f});run('python3',['-c','import sys;from PIL import Image\ni=Image.open(sys.argv[1]).convert("RGB")\nif len(sys.argv)>4: i=i.resize((int(sys.argv[4]),int(sys.argv[5])),Image.LANCZOS)\ni.save(sys.argv[2],quality=int(sys.argv[3]),optimize=True,progressive=True)',f,o,String(q),...(size||[]).map(String)]);fs.unlinkSync(f);console.log(n,(fs.statSync(o).size/1024|0)+' KB')};
 // stand at an angle, just far enough back for the creature to fill the frame
 const pose=(p,s,w,h)=>p.evaluate(({s,w,h})=>{const E=LAB.E,v=E.v,B=E.c.B.bounds,c=[0,1,2].map(i=>(B.lo[i]+B.hi[i])/2+(s.at||[0,0,0])[i]);v.off=[0,0];v.dpr=s.dpr||1.5;v.size(w,h);for(let i=0;i<(s.ticks||40);i++){const r=v.render;v.render=()=>{};LAB.tick(1);v.render=r}
  E.lens(30);const d=Math.min(8,E.dist(B,w,h,30)*s.k);E.fly=null;const x=(s.side||0)*d*Math.tan(15*Math.PI/180)*w/h;c[0]-=Math.cos(s.az)*x;c[2]+=Math.sin(s.az)*x;v.ctl.minDistance=.2;v.ctl.target.set(...c);v.cam.position.set(c[0]+Math.sin(s.az)*Math.cos(s.el)*d,c[1]+Math.sin(s.el)*d,c[2]+Math.cos(s.az)*Math.cos(s.el)*d);v.ctl.update();LAB.tick(1)},{s,w,h});
 for(const n in ALONE)if(yes(n)){const s=ALONE[n],p=await page(900,675);await p.addStyleTag({content:HIDE});console.log(await load(p,s.who,s.out,s.paint));await pose(p,s,900,675);await save(p,n);await p.context().close()}
 if(yes('share')){const s=SHARE,p=await page(s.w,s.h);await p.addStyleTag({content:HIDE});await load(p,n==='pen'?'chimera':s.who);await pose(p,s,s.w,s.h);await p.evaluate(()=>{const e=document.createElement('div');e.innerHTML='<b>Unnatural<br>Selection</b><i>Build a chimera. Throw the switch.</i>';e.style.cssText='position:fixed;z-index:99;left:64px;bottom:56px;color:#fbf6e8;font-family:"IM Fell English",Georgia,serif;text-shadow:0 2px 24px #000c,0 1px 4px #000c';e.children[0].style.cssText='display:block;font-weight:400;font-size:92px;line-height:.95';e.children[1].style.cssText='display:block;margin-top:18px;font-size:34px;color:#e0c78a';const g=document.createElement('div');g.style.cssText='position:fixed;inset:0;z-index:98;background:linear-gradient(75deg,rgba(5,12,10,.82),rgba(5,12,10,0) 52%)';document.body.append(g,e)});await p.evaluate(()=>document.fonts.ready);await save(p,'share',88);await p.context().close()}
 for(const n in LAB)if(yes(n)){const s=LAB[n],p=await page(1280,800,{film:'portrait',shape:'square'});await load(p,n==='pen'?'chimera':s.who,s.out,s.paint);if(s.brush)await p.evaluate(b=>Object.assign(LAB.PT.b,b),s.brush);if(n!=='pen')await p.evaluate(t=>LAB.open(t),s.open);if(s.press)await p.click(s.press);if(n==='pen')await p.evaluate(async who=>{const E=LAB.E,P=E.pen;LAB.penOn();for(const r of[...P.list])P.drop(r);for(const w of who)P.add(LAB.Gn.SPECIMENS[w][2]());for(let i=0;i<800&&!P.list.every(r=>r.c);i++)await new Promise(r=>setTimeout(r,50));await P.fine;for(let i=0;i<520;i++){P.tick(1/30,null);E.glide(1/30)}const c=E.v.cam.position,t=E.v.ctl.target;c.sub(t).multiplyScalar(1.38).add(t);E.v.ctl.update();LAB.tick(1)},s.who);else if(n==='video'){await p.waitForFunction("LAB.FM.state==='play'");await p.evaluate(()=>{const R=LAB.FM.R,v=LAB.E.v,r=v.render;v.render=()=>{};for(let i=0;i<60;i++)R.step(1/30);v.render=r;LAB.FM.loop(1/30)})}else await p.evaluate(async k=>{const v=LAB.E.v,r=v.render;v.render=()=>{};for(let i=0;i<(k||40);i++)LAB.tick(1);v.render=r;LAB.tick(1)},s.ticks);await p.waitForTimeout(500);await save(p,'lab-'+n);await p.context().close()}
 await b.close()})().catch(e=>{console.log('STOP',e.message.slice(0,500));process.exit(1)});
