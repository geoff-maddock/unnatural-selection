// one tiling 3D texture feeds every skin: r smooth noise, g distance to cell centre, b distance to cell edge, a cell id
export function noiseData(N=72,C=8){const d=new Uint8Array(N*N*N*4),h=(x,y,z,k)=>{let n=Math.imul(((x%C+C)%C)*73856093^((y%C+C)%C)*19349663^((z%C+C)%C)*83492791^k*2654435,1597334677);n^=n>>>15;n=Math.imul(n,2246822519);n^=n>>>13;return(n>>>0)/4294967296};
 const cx=new Float32Array(C*C*C*4);for(let z=0;z<C;z++)for(let y=0;y<C;y++)for(let x=0;x<C;x++)cx.set([h(x,y,z,1),h(x,y,z,2),h(x,y,z,3),h(x,y,z,4)],(x+y*C+z*C*C)*4);
 const lat=(M,k)=>{const a=new Float32Array(M*M*M);for(let i=0;i<a.length;i++){let n=Math.imul(i*374761393+k*668265263,1274126177);n^=n>>>16;n=Math.imul(n,2246822519);n^=n>>>13;a[i]=(n>>>0)/4294967296}return(u,v,w)=>{const x=u*M,y=v*M,z=w*M,i=x|0,j=y|0,l=z|0,s=t=>t*t*t*(t*(t*6-15)+10),f=s(x-i),g=s(y-j),q=s(z-l),A=(a1,b1,c1)=>a[(a1%M)+(b1%M)*M+(c1%M)*M*M],m=(p,r,t)=>p+(r-p)*t;return m(m(m(A(i,j,l),A(i+1,j,l),f),m(A(i,j+1,l),A(i+1,j+1,l),f),g),m(m(A(i,j,l+1),A(i+1,j,l+1),f),m(A(i,j+1,l+1),A(i+1,j+1,l+1),f),g),q)}};
 const o1=lat(4,1),o2=lat(8,2),o3=lat(16,3),o4=lat(32,4);let o=0;
 for(let k=0;k<N;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,w=k/N,x=u*C,y=v*C,z=w*C,a=x|0,b=y|0,c=z|0;let f1=9,f2=9,id=0;
  for(let e=-1;e<2;e++)for(let g=-1;g<2;g++)for(let q=-1;q<2;q++){const ci=(((a+q)%C+C)%C+(((b+g)%C+C)%C)*C+(((c+e)%C+C)%C)*C*C)*4,dx=a+q+.12+.76*cx[ci]-x,dy=b+g+.12+.76*cx[ci+1]-y,dz=c+e+.12+.76*cx[ci+2]-z,D=dx*dx+dy*dy+dz*dz;if(D<f1){f2=f1;f1=D;id=cx[ci+3]}else if(D<f2)f2=D}
  f1=Math.sqrt(f1);f2=Math.sqrt(f2);d[o++]=255*(o1(u,v,w)*.5+o2(u,v,w)*.26+o3(u,v,w)*.15+o4(u,v,w)*.09);d[o++]=Math.min(255,f1*220);d[o++]=Math.min(255,(f2-f1)*255);d[o++]=id*255}
 return d}
