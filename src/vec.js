// tiny array-based vector helpers, safe in the worker
export const V=(x=0,y=0,z=0)=>[x,y,z];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const mad=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(a[0],a[1],a[2]);
export const norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// 3x3 as row-major arrays of 9; columns are the images of x,y,z
export const I3=()=>[1,0,0,0,1,0,0,0,1];
export const mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
export const mtv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
export const mm=(a,b)=>{const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return o};
export const tr3=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
export const cols=(x,y,z)=>[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]];
export const rotAxis=(k,a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=k;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]};
export const rx=a=>rotAxis([1,0,0],a),ry=a=>rotAxis([0,1,0],a),rz=a=>rotAxis([0,0,1],a);
export const euler=(x,y,z)=>mm(ry(y),mm(rx(x),rz(z)));
// smallest turn taking unit a to unit b
export const rotTo=(a,b)=>{const d=dot(a,b);if(d<-.9999){const o=Math.abs(a[0])<.9?[1,0,0]:[0,1,0];return rotAxis(norm(cross(a,o)),Math.PI)}
 const c=cross(a,b),l=len(c);return l<1e-7?I3():rotAxis(mul(c,1/l),Math.atan2(l,d))};
// transforms: {r:3x3 (may reflect), s:uniform scale, t:translation}
export const T=(r=I3(),t=[0,0,0],s=1)=>({r,t,s});
export const tp=(m,p)=>add(mul(mv(m.r,p),m.s),m.t);
export const td=(m,v)=>mv(m.r,v);
export const tip=(m,p)=>mul(mtv(m.r,sub(p,m.t)),1/m.s);
export const tid=(m,v)=>mtv(m.r,v);
export const tm=(a,b)=>({r:mm(a.r,b.r),s:a.s*b.s,t:tp(a,b.t)});
export const det=m=>m[0]*(m[4]*m[8]-m[5]*m[7])-m[1]*(m[3]*m[8]-m[5]*m[6])+m[2]*(m[3]*m[7]-m[4]*m[6]);
export const rng=seed=>{let a=(seed*2654435761)>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
// Catmull-Rom through pts, t 0..1
export const spline=(pts,t)=>{const n=pts.length-1;if(n<1)return pts[0];t=clamp(t)*n;const i=Math.min(n-1,t|0),f=t-i,p1=pts[i],p2=pts[i+1],p0=pts[i-1]||sub(mul(p1,2),p2),p3=pts[i+2]||sub(mul(p2,2),p1),o=[];
 for(let k=0;k<p1.length;k++){const a=p0[k]===undefined?p1[k]:p0[k],d=p3[k]===undefined?p2[k]:p3[k];o[k]=.5*(2*p1[k]+(p2[k]-a)*f+(2*a-5*p1[k]+4*p2[k]-d)*f*f+(3*p1[k]-a-3*p2[k]+d)*f*f*f)}return o};
