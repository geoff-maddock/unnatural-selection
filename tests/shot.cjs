// node tests/shot.cjs out.jpg W H cols 'js expr list as JSON [{g:"expr",az,el,d,ty}]'
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const[,,out,W,H,cols,js,hh]=process.argv;const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){const t=m.text();if(!/GPU stall|fallback/.test(t))console.log(t.slice(0,1500))}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,900)));await p.goto('file:///tmp/out/dev.html');await p.waitForFunction('window.ready');const L=eval(js);const f=[];let i=0;for(const s of L){const t=await p.evaluate(({s,W,H,h})=>{if(s.g){const g=eval('(()=>{const{G,PARTS,SKINS}=T;'+(s.g.includes('return')?s.g:'return '+s.g)+'})()');window.r0=T.show(g,h)}if(s.f){const c=T.focus(s.f);const y=(s.f!=='head')?T.k.A.H*0:0;s.tx=c[0];s.ty=c[1]+y;s.tz=c[2];if(!s.d)s.d=window.ext*2.6+.35}T.cam(s.az??.7,s.el??.2,s.d??6.4,s.ty??.95,s.tx||0,s.tz||0);T.draw(W,H,1);return r0},{s,W:+W,H:+H,h:+(hh||.018)});const q=`/tmp/out/_${process.pid}_${i++}.png`;await p.screenshot({path:q});f.push(q)}await b.close();require('child_process').execFileSync('python3',['-c',`
from PIL import Image,sys
`.replace(',sys','')+`
import sys
f=sys.argv[3:];c=int(sys.argv[2]);im=[Image.open(x).convert('RGB') for x in f];w,h=im[0].size;r=-(-len(f)//c);s=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(im): s.paste(x,((i%c)*w,(i//c)*h))
s.save(sys.argv[1],quality=88)
`,out,cols,...f]);f.forEach(x=>fs.unlinkSync(x))})();
