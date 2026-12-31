import {createRequire} from 'module';import {bundle} from '../build.mjs';import fs from 'fs';import {execFileSync} from 'child_process';const {chromium}=createRequire('/usr/lib/node_modules/')('playwright');
fs.mkdirSync('/tmp/out/b',{recursive:true});fs.writeFileSync('/tmp/out/bake.html','<body><canvas></canvas><script>'+(await bundle('tests/bake.js')).replace(/<\/script/g,'<\\/script')+'</script>');
const only=process.argv[2]?process.argv[2].split(','):null;const go=async(n,N)=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,900))});await p.goto('file:///tmp/out/bake.html');await p.waitForFunction('window.ready');const I=await p.evaluate(()=>IDS);const L=[...I.parts.map(i=>['part',i,150,120]),...I.skins.map(i=>['skin',i,96,72]),...I.coats.map(i=>['coat',i,96,72]),...I.wears.map(i=>['wear',i,120,96])].filter(x=>!only||only.includes(x[1])||only.includes(x[0]+'s')).filter((_,i)=>i%N===n);for(const[k,i,w,h]of L){const f=`/tmp/out/b/${k}_${i}.png`;if(!only&&fs.existsSync(f)&&!process.env.ALL)continue;const u=await p.evaluate(a=>bake(...a),[k,i,w,h]);if(!u){console.log('nothing for',i);continue}fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'))}await b.close();return I};
const R=await Promise.all([0,1,2].map(n=>go(n,3)));fs.writeFileSync('/tmp/out/b/ids.json',JSON.stringify(R[0]));
execFileSync('python3',['-c',`
import json;from PIL import Image
I=json.load(open('/tmp/out/b/ids.json'))
for k,l,w,h,c in (('part',I['parts'],150,120,12),('skin',I['skins'],96,72,8),('coat',I['coats'],96,72,8),('wear',I['wears'],120,96,8)):
  import os
  if not all(os.path.exists('/tmp/out/b/%s_%s.png'%(k,x)) for x in l): continue
  r=-(-len(l)//c);s=Image.new('RGBA',(w*c,h*r))
  for i,x in enumerate(l): s.paste(Image.open('/tmp/out/b/%s_%s.png'%(k,x)),((i%c)*w,(i//c)*h))
  s.save('src/shelf-%s.webp'%k,quality=86);b=Image.new('RGB',s.size,'#d9d2c0');b.paste(s,(0,0),s);b.save('/tmp/out/shelf-%s.jpg'%k,quality=88)
`]);
