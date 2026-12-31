// Finished frames into a file: MP4 and WebM through the browser's own encoder, GIF by hand
import {Output,Mp4OutputFormat,WebMOutputFormat,BufferTarget,CanvasSource,AudioBufferSource,getFirstEncodableVideoCodec,getFirstEncodableAudioCodec} from 'mediabunny';
const KIND={mp4:{v:['avc','hevc','av1'],a:['aac','opus'],type:'video/mp4'},webm:{v:['vp9','av1','vp8'],a:['opus'],type:'video/webm'}};
export const rate=(w,h,fps)=>Math.round(w*h*fps*.19*(fps>40?.7:1));
// what this browser can really make at this size: {v, a} or null
export async function can(file,w,h,fps){if(file==='gif')return{v:'gif',a:null};if(typeof VideoEncoder==='undefined')return null;const K=KIND[file];try{const v=await getFirstEncodableVideoCodec(K.v,{width:w,height:h,bitrate:rate(w,h,fps)});if(!v)return null;const a=await getFirstEncodableAudioCodec(K.a,{numberOfChannels:2,sampleRate:48000,bitrate:128e3});return{v,a}}catch(e){return null}}
export class Video{
 constructor(file,canvas,fps,codec,sound){const K=KIND[file];this.type=K.type;this.fps=fps;this.out=new Output({format:file==='mp4'?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat(),target:new BufferTarget()});this.v=new CanvasSource(canvas,{codec:codec.v,bitrate:rate(canvas.width,canvas.height,fps),keyFrameInterval:2,latencyMode:'quality'});this.out.addVideoTrack(this.v,{frameRate:fps});if(sound&&codec.a){this.a=new AudioBufferSource({codec:codec.a,bitrate:160e3});this.out.addAudioTrack(this.a)}}
 start(){return this.out.start()}
 add(i){return this.v.add(i/this.fps,1/this.fps)}
 async end(sound){this.v.close();if(this.a){await this.a.add(sound);this.a.close()}await this.out.finalize();return new Blob([this.out.target.buffer],{type:this.type})}
 async stop(){try{await this.out.cancel()}catch(e){}}
}
/* A GIF holds 256 colors, so they are chosen from every frame, and the steps between them are broken up with a fine grid */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
export class Gif{
 constructor(canvas,fps){this.c=canvas;this.x=canvas.getContext('2d');this.cs=Math.round(100/fps);this.f=[];this.hist=new Uint32Array(65536)}
 async start(){}
 async add(){const{width:w,height:h}=this.c,d=this.x.getImageData(0,0,w,h).data,o=new Uint16Array(w*h);for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){const j=i*4,n=(BAY[(y&3)*4+(x&3)]-7.5)*.95,r=d[j],g=d[j+1],b=d[j+2],q=(r,g,b)=>(r>>3)<<11|(g>>2)<<5|b>>3,c=v=>v<0?0:v>255?255:v|0;if(!((x|y)&3))this.hist[q(r,g,b)]++;o[i]=q(c(r+n),c(g+n),c(b+n))}this.f.push(o)}
 // median cut over the colors seen, weighted by how much they are used
 palette(n=255){const P=[];for(let i=0;i<65536;i++)if(this.hist[i])P.push([(i>>11)*255/31,(i>>5&63)*255/63,(i&31)*255/31,Math.sqrt(this.hist[i])]);const box=L=>{let k=0,s=0,w=0;for(let c=0;c<3;c++){let lo=256,hi=-1;for(const p of L){if(p[c]<lo)lo=p[c];if(p[c]>hi)hi=p[c]}const q=(hi-lo)*[.8,1,.55][c];if(q>s){s=q;k=c}}for(const p of L)w+=p[3];return{L,k,s:s*Math.pow(w,.35)}},B=[box(P)];while(B.length<n){let m=0;for(let i=1;i<B.length;i++)if(B[i].s>B[m].s)m=i;const b=B[m];if(b.s<=0||b.L.length<2)break;b.L.sort((p,q)=>p[b.k]-q[b.k]);let t=0,h=0,i=0;for(const p of b.L)t+=p[3];while(i<b.L.length-1&&h+b.L[i][3]<=t/2)h+=b.L[i++][3];i=Math.max(1,i);B.splice(m,1,box(b.L.slice(0,i)),box(b.L.slice(i)))}
  return B.map(b=>{const o=[0,0,0];let w=0;for(const p of b.L){w+=p[3];for(let c=0;c<3;c++)o[c]+=p[c]*p[3]}return o.map(v=>Math.round(v/w))})}
 async end(_,step){const{width:W,height:H}=this.c,pal=this.palette(),near=new Int16Array(65536).fill(-1),find=v=>{const r=(v>>11)*255/31,g=(v>>5&63)*255/63,b=(v&31)*255/31;let m=1e9,k=0;for(let i=0;i<pal.length;i++){const p=pal[i],a=(p[0]-r)*.8,c=p[1]-g,e=(p[2]-b)*.55,d=a*a+c*c+e*e;if(d<m){m=d;k=i}}return near[v]=k},out=[],bytes=a=>out.push(Uint8Array.from(a)),lo=v=>[v&255,v>>8];
  bytes([...'GIF89a'].map(c=>c.charCodeAt(0)));bytes([...lo(W),...lo(H),0xf7,0,0]);const tb=new Uint8Array(768);pal.forEach((p,i)=>tb.set(p,i*3));out.push(tb);bytes([0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0]);
  const buf=new Uint8Array(W*H*2),hs=8192*8,key=new Int32Array(hs),val=new Uint16Array(hs);
  for(let n=0;n<this.f.length;n++){const f=this.f[n];bytes([0x21,0xf9,4,4,...lo(this.cs),0,0,0x2c,0,0,0,0,...lo(W),...lo(H),0,8]);let sz=9,nx=258,acc=0,bits=0,at=0;key.fill(-1);const put=c=>{acc|=c<<bits;bits+=sz;while(bits>=8){buf[at++]=acc&255;acc>>>=8;bits-=8}};put(256);let v=near[f[0]],p=v<0?find(f[0]):v;for(let i=1;i<f.length;i++){v=near[f[i]];const c=v<0?find(f[i]):v,k=p<<8|c;let s=(k*2654435761>>>16)&hs-1;while(key[s]!==-1&&key[s]!==k)s=s+1&hs-1;if(key[s]===k){p=val[s];continue}put(p);if(nx<4096){key[s]=k;val[s]=nx;if(nx===1<<sz&&sz<12)sz++;nx++}else{put(256);key.fill(-1);sz=9;nx=258}p=c}put(p);put(257);if(bits)buf[at++]=acc&255;const o=new Uint8Array(at+Math.ceil(at/255)+1);let j=0;for(let i=0;i<at;i+=255){const l=Math.min(255,at-i);o[j++]=l;o.set(buf.subarray(i,i+l),j);j+=l}o[j++]=0;out.push(o.subarray(0,j));this.f[n]=null;if(step)await step(n/this.f.length)}
  bytes([0x3b]);return new Blob(out,{type:'image/gif'})}
 async stop(){this.f=[]}
}
