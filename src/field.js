// Distance field of a creature: prims grouped by part, smooth inside a part, joined to the parent by its join method.
export const ADD=0,SUB=1,PAINT=2;
const INF=1e9;
export function packPrims(prims,parts){
 const n=prims.length,f=new Float32Array(n*24),m=new Int16Array(n*6);
 prims.sort((a,b)=>a.part-b.part);
 prims.forEach((p,i)=>{const o=i*24;m[i*6]=p.type;m[i*6+1]=p.op;m[i*6+2]=p.part;m[i*6+3]=p.ba;m[i*6+4]=p.bb;m[i*6+5]=p.zone|0;
  f[o]=p.a[0];f[o+1]=p.a[1];f[o+2]=p.a[2];f[o+3]=p.k;
  if(p.type===0){const d=[p.b[0]-p.a[0],p.b[1]-p.a[1],p.b[2]-p.a[2]];f[o+4]=d[0];f[o+5]=d[1];f[o+6]=d[2];f[o+7]=1/Math.max(1e-9,d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);f[o+8]=p.ra;f[o+9]=p.rb-p.ra;
   if(p.flat){f[o+10]=p.flat[0];f[o+11]=p.flat[1];f[o+12]=p.flat[2];f[o+13]=p.f;}else f[o+13]=1;
   const L=Math.hypot(...d);p.L=L}
  else{for(let j=0;j<9;j++)f[o+4+j]=p.ri[j];f[o+13]=1/p.r[0];f[o+14]=1/p.r[1];f[o+15]=1/p.r[2]}
  f[o+16]=p.al0||0;f[o+17]=p.al1===undefined?(p.al0||0):p.al1;f[o+18]=p.fl[0];f[o+19]=p.fl[1];f[o+20]=p.fl[2]});
 const start=new Int32Array(parts.length+1);let j=0;for(let q=0;q<parts.length;q++){start[q]=j;while(j<n&&prims[j].part===q)j++}start[parts.length]=n;
 const par=Int16Array.from(parts,p=>p.parent),jk=Float32Array.from(parts,p=>p.jk),jg=Float32Array.from(parts,p=>p.jg||0),jw=Float32Array.from(parts,p=>p.jw||.02),lump=Float32Array.from(parts,p=>p.lump||0),lf=Float32Array.from(parts,p=>p.lf||6);
 const soft=Float32Array.from(parts,p=>p.soft||0);
 // a ball round every shape, so far ones can be passed over without measuring them
 const bs=new Float32Array(n*5);for(let i=0;i<n;i++){const o=i*24,b=i*5;if(m[i*6]===0){bs[b]=f[o]+f[o+4]*.5;bs[b+1]=f[o+1]+f[o+5]*.5;bs[b+2]=f[o+2]+f[o+6]*.5;bs[b+3]=Math.hypot(f[o+4],f[o+5],f[o+6])*.5+Math.max(f[o+8],f[o+8]+f[o+9])+1e-5}else{bs[b]=f[o];bs[b+1]=f[o+1];bs[b+2]=f[o+2];bs[b+3]=1/Math.min(f[o+13],f[o+14],f[o+15])}bs[b+4]=Math.max(0,f[o+3])}
 return{n,f,m,bs,start,par,jk,jg,jw,lump,lf,soft,np:parts.length,dp:new Float32Array(parts.length).fill(INF),hp:new Float32Array(n),touched:[],own:0,all:Int32Array.from({length:n},(_,i)=>i)};
}
export function prim(F,i,x,y,z){const f=F.f,o=i*24;
 if(F.m[i*6]===0){const px=x-f[o],py=y-f[o+1],pz=z-f[o+2];let h=(px*f[o+4]+py*f[o+5]+pz*f[o+6])*f[o+7];h=h<0?0:h>1?1:h;F.hp[i]=h;
  let qx=px-f[o+4]*h,qy=py-f[o+5]*h,qz=pz-f[o+6]*h;const r=f[o+8]+f[o+9]*h,s=f[o+13];
  if(s===1)return Math.sqrt(qx*qx+qy*qy+qz*qz)-r;
  const nx=f[o+10],ny=f[o+11],nz=f[o+12],d=qx*nx+qy*ny+qz*nz,g=1/s,rest=qx*qx+qy*qy+qz*qz-d*d,k0=Math.sqrt(rest+d*d*g*g),k1=Math.sqrt(rest+d*d*g*g*g*g);
  return k1<1e-7?-r*s:k0*(k0-r)/k1}
 const px=x-f[o],py=y-f[o+1],pz=z-f[o+2],a=(f[o+4]*px+f[o+5]*py+f[o+6]*pz),b=(f[o+7]*px+f[o+8]*py+f[o+9]*pz),c=(f[o+10]*px+f[o+11]*py+f[o+12]*pz);
 const u=a*f[o+13],v=b*f[o+14],w=c*f[o+15],k0=Math.sqrt(u*u+v*v+w*w),u2=u*f[o+13],v2=v*f[o+14],w2=w*f[o+15],k1=Math.sqrt(u2*u2+v2*v2+w2*w2);
 return k1<1e-7?-1/Math.max(f[o+13],f[o+14],f[o+15]):k0*(k0-1)/k1}
const nz3=(x,y,z)=>Math.sin(x+1.7*Math.sin(y*.83+z*.31))*Math.sin(y*1.13+1.3*Math.sin(z*.9+x*.4))*Math.sin(z*1.07+1.5*Math.sin(x*.77+y*.2));
// list must be ordered by part (ascending prim index)
export function field(F,x,y,z,list,n){const {m,f,bs,dp,par,jk,jg,jw,lump,lf}=F;let q=-1,d=INF,T=F.touched;T.length=0;
 for(let j=0;j<n;j++){const i=list[j],p=m[i*6+2];if(p!==q){if(q>=0&&d<INF){dp[q]=d;T.push(q)}q=p;d=INF}
  const op=m[i*6+1];if(op===PAINT)continue;if(d<INF&&m[i*6]===0&&f[i*24+13]===1){const b=i*5,px=x-bs[b],py=y-bs[b+1],pz=z-bs[b+2],w=op===ADD?d+bs[b+3]+bs[b+4]:bs[b+3]+bs[b+4]-d;if(w<=0||px*px+py*py+pz*pz>w*w)continue}const e=prim(F,i,x,y,z),k=f[i*24+3];
  if(op===ADD){if(d>=INF)d=e;else if(k>0){const h=k-Math.abs(d-e);d=(d<e?d:e)-(h>0?h*h/k*.25:0)}else if(e<d)d=e}
  else if(d<INF){const g=-e;if(k>0){const h=k-Math.abs(d-g);d=(d>g?d:g)+(h>0?h*h/k*.25:0)}else if(g>d)d=g}}
 if(q>=0&&d<INF){dp[q]=d;T.push(q)}
 let D=INF,own=-1;
 for(let j=0;j<T.length;j++){const p=T[j];if(lump[p]>0&&dp[p]<.15)dp[p]+=lump[p]*nz3(x*lf[p],y*lf[p],z*lf[p]);if(dp[p]<D){D=dp[p];own=p}}
 F.own=own;let R=D;
 for(let j=0;j<T.length;j++){const c=T[j],p=par[c];if(p<0||dp[p]>=INF)continue;const a=dp[c],b=dp[p],k=jk[c],h=k-Math.abs(a-b);if(h>0){const e=(a<b?a:b)-h*h/k*.25;if(e<R)R=e}}
 let G=0;for(let j=0;j<T.length;j++){const c=T[j],p=par[c];if(p<0||!(jg[c]>0)||dp[p]>=INF)continue;const u=(dp[c]-D)/jw[c],v=(dp[p]-D)/jw[c],e=jg[c]*Math.exp(-(u*u+v*v));if(e>G)G=e}
 F.raw=D;for(let j=0;j<T.length;j++)F._l=T[j];return R+G}
export function clearDp(F){for(const q of F.touched)F.dp[q]=INF}
export function sample(F,x,y,z,list=F.all,n=list.length){const d=field(F,x,y,z,list,n);clearDp(F);return d}
export function grad(F,x,y,z,list,n,e,out){const a=sample(F,x+e,y-e,z-e,list,n),b=sample(F,x-e,y-e,z+e,list,n),c=sample(F,x-e,y+e,z-e,list,n),d=sample(F,x+e,y+e,z+e,list,n);
 let gx=a-b-c+d,gy=-a-b+c+d,gz=-a+b-c+d;const l=Math.hypot(gx,gy,gz)||1;out[0]=gx/l;out[1]=gy/l;out[2]=gz/l;return l/(4*e)}
// sphere-trace against the whole creature (or one part); returns {t,p,part}
export function trace(F,o,d,tmax=30,list=F.all){let t=0;for(let i=0;i<160&&t<tmax;i++){const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t,s=sample(F,x,y,z,list,list.length);if(s<.0025)return{t,p:[x,y,z],part:F.own};t+=Math.max(.002,s*.8)}return null}
