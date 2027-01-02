// Shaders: every skin, pattern and element, shared by the body, the fur, the feathers and the wings
import * as THREE from 'three';
import {SKINS,PAT,ELS} from './skins.js';import {hard} from './coats.js';
export const U={uN:{value:null},uP:{value:null},uT:{value:0},uH:{value:0},uSel:{value:-1},uHov:{value:-1},uMode:{value:0},uGaze:{value:new THREE.Vector3()},uWind:{value:new THREE.Vector3()},uWsel:{value:-1},uFade:{value:0},uFur:{value:1},uRaw:{value:new THREE.Vector2(9,0)}};
const COMMON=/*glsl*/`
precision highp sampler3D;precision highp usampler2D;
uniform sampler3D uPC,uPF;uniform usampler2D uPX;uniform float uPv;
uniform sampler3D uN;uniform sampler2D uP;uniform float uT,uH,uSel,uHov;uniform int uMode;
struct Su{vec3 c;float r;float m;vec3 e;float cc;float tr;float pa;};
vec4 pt(int i,int r){return texelFetch(uP,ivec2(i,r),0);}
// paint: a table says where each part's grid of little cubes is, and which of them hold any
uint px(uint k){uint t=k>>2u;return texelFetch(uPX,ivec2(int(t&1023u),int(t>>10u)),0)[int(k&3u)];}
vec4 paint(int id,vec3 p,out vec2 fin){fin=vec2(0.);if(uPv<=0.)return vec4(0.);uvec4 a=texelFetch(uPX,ivec2((id*2)&1023,(id*2)>>10),0),b=texelFetch(uPX,ivec2((id*2+1)&1023,(id*2+1)>>10),0);if(a.w==0u)return vec4(0.);vec4 whole=vec4(0.);if(b.w!=0u){whole=vec4(float(b.w&255u),float((b.w>>8u)&255u),float((b.w>>16u)&255u),255.)/255.;uint w=b.w>>24u;fin=vec2(w==2u?1.:0.,w==3u?1.:0.);}
 vec3 g=(p+vec3(0.,uH,0.)-uintBitsToFloat(a.xyz))/uPv;ivec3 c=ivec3(floor(g/7.)),D=ivec3(b.xyz);if(any(lessThan(c,ivec3(0)))||any(greaterThanEqual(c,D)))return whole;
 uint k=px(a.w*4u+uint(c.x+D.x*(c.y+D.y*c.z)));if(k==0u)return whole;k--;vec3 q=(vec3(float(k&15u),float((k>>4u)&15u),float(k>>8u))*8.+g-vec3(c)*7.+.5)/vec3(textureSize(uPC,0));
 fin=textureLod(uPF,q,0.).rg;return textureLod(uPC,q,0.);}
// lay it over a look. dim: how dark this kind of skin wants its colors, for the hair or scales on it to brighten again
void coat(inout Su s,int id,vec3 p,float dim){vec2 f;vec4 c=paint(id,p,f);s.pa=c.a;if(c.a<.004)return;vec3 k=pow(min(c.rgb/c.a,vec3(1.)),vec3(2.2));f=min(f/c.a,vec2(1.));float a=c.a;s.c=mix(s.c,k*dim*(.94+.12*texture(uN,p*7.).r),a);s.r=mix(s.r,mix(.42,.2,f.x),a);s.m=mix(s.m,f.x,a);s.cc=mix(s.cc,.3*(1.-f.x),a);s.tr*=1.-a*.85;s.e=mix(s.e,k*(.15+.6*f.y)*f.y,a);}
vec4 nz(vec3 p){return texture(uN,p*.125);} // p in cells
float fb(vec3 p){return texture(uN,p*.25).r;} // p in lattice steps
float gs(float a,float b,float x){return smoothstep(a,b,x);}
float weave(vec3 p,float f){vec3 q=p*f;return .5+.5*sin(q.x+q.y*.3)*sin(q.y-q.z*.25)*sin(q.z+q.x*.2);}
float H(int m,vec3 p,float al){
 if(m==0||m==33||m==34||m==39)return gs(0.,.5,nz(p*150.).b)*.32+nz(p*34.).r*.8+gs(.0,.3,nz(p*vec3(20.,60.,20.)).b)*.22;
 if(m==1||m==2||m==11||m==15||m==5||m==6)return nz(p*60.).r*.9;
 if(m==3){vec4 v=nz(p*46.);return gs(.02,.38,v.b)*1.25+v.a*.12;}
 if(m==4){vec4 v=nz(p*15.),w=nz(p*44.+3.);return gs(.0,.16,v.b)*2.4*(.75+.5*v.a)+(1.-gs(.0,.5,v.g))*1.6+gs(0.,.3,w.b)*.35;}
 if(m==7){vec4 v=nz(p*30.);return (1.-gs(.1,.62,v.g))*1.6*step(.35,v.a)+nz(p*90.).b*.3;}
 if(m==8){float a=nz(p*vec3(15.,34.,15.)).b,b=nz(p*46.+7.).b;return gs(0.,.3,a)*.85+gs(0.,.3,b)*.7+nz(p*90.).r*.5;}
 if(m==9)return nz(p*8.).r*1.+(1.-gs(.02,.09,nz(p*42.).g))*-.7;
 if(m==10){float s=sin(al*330.);return s*.55+nz(p*70.).b*.25;}
 if(m==12)return nz(p*vec3(34.,9.,34.)).r*1.5+nz(p*70.).b*.2;
 if(m==13)return nz(p*22.).r*1.8+(1.-gs(0.,.09,abs(fb(p*9.)-.5)))*1.3;
 if(m==14){vec3 q=p*vec3(16.,4.5,16.);vec4 v=nz(q+nz(p*9.).r*1.4);return gs(0.,.34,v.b)*3.6+nz(p*48.).r*1.1;}
 if(m==16)return sin(al*90.+nz(p*10.).r*6.)*.35;
 if(m==17){return nz(p*70.).b*.55+nz(p*16.).r*.7-(1.-gs(.0,.035,nz(p*6.).b))*1.6;}
 if(m==18){vec4 v=nz(p*6.5);float e=gs(0.,.05,v.b);return e*1.6+weave(p,520.)*.35+nz(p*18.).r*.7;}
 if(m==19){float r=al*62.;float a=atan(p.x,p.y+uH*0.);vec3 q=p*78.;float v=abs(sin(q.y+q.z*.6+abs(sin(q.x*.9))*1.7));return pow(v,.6)*2.1;}
 if(m==20){return -(1.-gs(0.,.03,nz(p*9.).b))*.7;}
 if(m==21)return nz(p*3.).r*.5;
 if(m==22){vec4 v=nz(p*9.);return gs(0.,.05,v.b)*1.1-(1.-gs(.05,.1,v.g))*1.;}
 if(m==23){vec4 v=nz(p*7.);return gs(0.,.05,v.b)*1.3+(1.-gs(.08,.13,nz(p*20.).g))*1.2*(1.-gs(.05,.2,v.b))+nz(p*40.).r*1.3;}
 if(m==24){vec4 v=nz(p*11.);return v.a*2.5+gs(0.,.12,v.b)*1.6;}
 if(m==25){vec4 v=nz(p*9.);return gs(0.,.14,v.b)*2.4+nz(p*30.).r*2.2+nz(p*80.).r*.6;}
 if(m==26){vec4 v=nz(p*10.+nz(p*7.).r);return gs(.02,.28,v.b)*3.6+nz(p*42.).r*1.6;}
 if(m==27)return nz(p*7.+vec3(0,uT*.35,0)).r*3.2;
 if(m==28)return nz(p*9.+vec3(0,uT*.9,uT*.3)).r*3.4+sin((p.y*34.+nz(p*5.).r*9.)+uT*2.6)*.5;
 if(m==29){vec4 v=nz(p*7.);return v.a*1.6+gs(0.,.05,v.b)*1.;}
 if(m==36)return nz(p*vec3(60.,5.,60.)).r*.35;
 if(m==37)return nz(p*26.).b*.7+nz(p*70.).r*.35;
 if(m==38)return nz(p*170.).r*.7+nz(p*9.).r*1.5;
 if(m==31)return nz(p*7.+uT*.12).r*5.;
 return 0.;}
vec3 pal(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.67)));}
float pattern(int k,vec3 p,vec3 n,float al,float s,out float belly){belly=gs(.05,-.72,n.y);float f=1./max(.25,s);vec3 q=p*f;
 if(k==0)return 0.;
 if(k==15){belly=gs(.02,.34,n.z-.25*abs(n.x)+.22*(fb(q*4.)-.5));return 0.;}
 if(k==16){belly=gs(.1,.42,dot(n,vec3(0.,-.78,.62))+.12*(fb(q*7.)-.5));return gs(.3,.95,n.y)*.4*fb(q*5.);}
 if(k==1){return gs(.25,.95,n.y)*.55*(.6+.8*fb(q*5.));}
 belly*=.75;
 if(k==2)return gs(.15,.95,al+(fb(q*7.)-.5)*.35);
 if(k==3)return gs(.62,.74,al+(fb(q*9.)-.5)*.25);
 if(k==4){float w=fb(q*3.2)*2.4;return gs(-.05,.22,sin((al*9.*f+w)*6.283)-.25*(1.-n.y));}
 if(k==5)return gs(.0,.18,sin((al*5.*f+fb(q*3.)*.5)*6.283));
 if(k==6)return gs(.1,.35,sin((al*17.*f+fb(q*3.)*.4)*6.283));
 if(k==7){vec4 v=nz(q*8.);return 1.-gs(.2+.18*v.a,.27+.18*v.a,v.g+.12*(fb(q*24.)-.5));}
 if(k==8){vec4 v=nz(q*7.);float d=v.g+.22*(fb(q*26.)-.5);return gs(.16,.23,d)*(1.-gs(.33,.4,d))*gs(.36,.44,fb(q*17.+4.))+.35*(1.-gs(.18,.24,d));}
 if(k==9)return 1.-gs(.07,.13,nz(q*5.5).b);
 if(k==10){vec4 v=nz(q*24.);return (1.-gs(.16,.24,v.g))*step(.4,v.a);}
 if(k==11)return gs(.5,.56,fb(q*5.+2.));
 if(k==12)return gs(.35,.6,abs(sin((fb(q*3.)*4.+fb(q*11.))*6.283)));
 if(k==13)return 1.-gs(.0,.05,abs(fb(q*6.)-.5));
 if(k==14){vec4 v=nz(q*4.2);return 1.-gs(.05,.09,abs(v.g-.3));}
 return 0.;}
// the whole look of one part at rest position p
Su surf(int id,vec3 p,vec3 n,vec4 zo,float al,float thin,float ao){vec3 p0=p;
 vec4 a=pt(id,0),b=pt(id,1),c=pt(id,2),d=pt(id,3),g=pt(id,4),w=pt(id,6);int m=int(a.a+.5);vec3 c1=a.rgb,c2=b.rgb,c3=c.rgb;p+=d.z*.37;float belly,q=pattern(int(b.a+.5),p,n,al,c.a,belly);
 float mot=fb(p*13.);vec3 col=mix(c1,c2,q);if(int(b.a+.5)>0)col=mix(col,c3,belly*(1.-q*.4));if(int(b.a+.5)==14){float e=nz(p/max(.25,c.a)*4.2).g;col=mix(col,c3,1.-gs(.18,.21,e));col=mix(col,c2*.5,1.-gs(.09,.11,e));}col*=.78+.44*mot;
 Su s;s.r=.62;s.m=0.;s.e=vec3(0);s.cc=0.;s.tr=0.;
 if(m==0){s.r=.52+.2*nz(p*60.).r;col=mix(col,c2,.28*gs(.5,.72,fb(p*21.)));col*=1.+.2*(fb(p*4.)-.5);col.r*=1.+.12*(mot-.4);s.tr=.35;}
 else if(m==1){s.r=.9;col*=.55;}
 else if(m==2||m==11||m==15){s.r=.85;col*=.5;}
 else if(m==3){vec4 v=nz(p*46.);col*=.45+.75*gs(.0,.3,v.b);col*=.85+.35*v.a;s.r=.38;s.cc=.25;}
 else if(m==4){vec4 v=nz(p*15.);col*=.4+.75*gs(.0,.2,v.b);col*=.8+.4*v.a;s.r=.6;}
 else if(m==5){s.r=.35;s.m=.25;col*=.6;}
 else if(m==6){s.r=.55;col*=.5;}
 else if(m==7){vec4 v=nz(p*30.);col*=.8+.35*(1.-gs(.1,.6,v.g));s.r=.32;s.cc=.9;s.tr=.4;}
 else if(m==8){float v=nz(p*vec3(15.,34.,15.)).b;col*=.68+.4*gs(0.,.25,v);col=mix(col,vec3(.36,.29,.22),.35*fb(p*3.));s.r=.86;}
 else if(m==9){s.r=.22;s.m=.35;s.cc=1.;}
 else if(m==10){col*=.72+.34*(.5+.5*sin(al*330.));s.r=.55;}
 else if(m==12){col=mix(col,c2,.55*gs(.55,.72,nz(p*vec3(30.,7.,30.)).r));col*=.6+.5*ao;s.r=.48;s.cc=.15;}
 else if(m==13){float v=1.-gs(0.,.07,abs(fb(p*9.)-.5));col=mix(col,vec3(.24,.1,.24),v*.7);col=mix(col,c3,gs(.62,.75,fb(p*6.+3.))*.6);s.r=.22;s.cc=1.;s.tr=.6;}
 else if(m==14){float v=nz(p*vec3(16.,4.5,16.)+nz(p*9.).r*1.4).b;col*=.35+.85*gs(0.,.35,v);col=mix(col,c3,.6*gs(.55,.7,fb(p*5.))*gs(-.2,.7,n.y));s.r=.95;}
 else if(m==16){float f=sin(al*90.+nz(p*10.).r*6.);col*=.86+.18*f;s.r=.2;s.cc=.8;s.m=.08;}
 else if(m==17){vec4 v=nz(p*6.);col*=.72+.5*v.a;col*=.75+.35*nz(p*70.).b;float e=v.b;float st=(1.-gs(.004,.012,abs(e-.075)))*gs(-.1,.3,sin(dot(p,vec3(1.,1.3,.8))*260.));col=mix(col,c3*1.5,st*.8);s.r=.5+.2*mot;s.cc=.12;}
 else if(m==18){vec4 v=nz(p*6.5);float k=fract(v.a*7.3);col=k<.33?c1:k<.66?c2:c3;col=mix(col,col.brg,.25*fract(v.a*31.));float t=fract(v.a*17.);vec3 q2=p*150.;if(t<.3)col*=.6+.55*step(0.,sin(q2.x+q2.y*.7)*sin(q2.z+q2.y*.7));else if(t<.55)col=mix(col,vec3(.93,.88,.78),step(.55,sin((q2.x+q2.y+q2.z)*.5)));else if(t<.75)col=mix(col,vec3(.93,.88,.78),1.-gs(.2,.26,nz(p*34.).g));float st=(1.-gs(.006,.014,abs(v.b-.06)))*step(0.,sin(dot(p,vec3(1.,1.4,.7))*230.));col=mix(col,vec3(.95,.9,.8),st);col*=.72+.4*weave(p,520.);s.r=.95;}
 else if(m==19){vec3 r=p*78.;float v=abs(sin(r.y+r.z*.6+abs(sin(r.x*.9))*1.7));float bn=al*9.+.3;float z=fract(bn);col=mix(c1,c2,step(.5,fract(bn*.5))*step(.15,q+1.));if(q>.5)col=c3;col*=.35+.8*pow(v,.7);s.r=1.;}
 else if(m==20){vec4 v=nz(p*9.);float f=fb(p*7.);float fl=gs(.03,.0,abs(f-.52))+gs(.02,.0,abs(fb(p*7.+.35)-.47))*.8+gs(.74,.76,nz(p*13.).a)*gs(.3,.12,nz(p*13.).g);col=mix(c1,c2,clamp(max(fl*.85,q*.9),0.,1.));col=mix(col,c3*.35,1.-gs(.0,.018,v.b));s.r=.12;s.cc=1.;}
 else if(m==21){col=mix(col,vec3(.93),.25);s.m=1.;s.r=.09+.12*fb(p*6.);}
 else if(m==22){vec4 v=nz(p*9.);col=mix(col,vec3(.18,.42,.36),gs(.58,.72,fb(p*5.))*.7);col*=.4+.65*gs(0.,.07,v.b);s.m=.95;s.r=.24+.3*mot;}
 else if(m==23){vec4 v=nz(p*7.);float ru=gs(.4,.6,fb(p*6.)+.2*(1.-gs(0.,.2,v.b)));col=mix(c2,mix(c1,c3,nz(p*30.).r),ru);col*=.4+.65*gs(0.,.06,v.b);s.m=1.-ru*.9;s.r=mix(.4,.95,ru);}
 else if(m==24){vec4 v=nz(p*11.);col=mix(c2,c1,v.a);s.r=.05;s.cc=1.;s.tr=1.6;}
 else if(m==25){vec4 v=nz(p*9.);col*=.42+.65*gs(0.,.18,v.b);col*=.7+.5*nz(p*30.).r;col=mix(col,vec3(.3,.38,.14),gs(.55,.68,fb(p*5.+1.))*gs(.05,.8,n.y)*.9);s.r=.94;}
 else if(m==26){vec4 v=nz(p*10.+nz(p*7.).r);float k=1.-gs(.02,.2,v.b);float t=.65+.35*sin(uT*1.4+fb(p*4.)*18.);col=c1*(.5+.7*mot);s.e=mix(c2,c3,k*k)*k*k*4.*t;s.r=.9;}
 else if(m==27){col=mix(c2,c1,.4+.6*fb(p*5.+uT*.05));float bu=1.-gs(.05,.2,nz(p*17.+vec3(0,-uT*.3,0)).g);col+=c3*bu*.35;s.r=.06;s.cc=1.;s.tr=1.3;s.e=c1*.05;}
 else if(m==28){col=mix(c2,c1,.35+.65*fb(p*4.+vec3(0,uT*.2,0)));s.r=.03;s.cc=1.;s.tr=1.7;float k=1.-gs(.0,.07,abs(nz(p*9.+vec3(uT*.25,uT*.4,0)).b-.05));s.e=c3*k*.22;}
 else if(m==29){vec4 v=nz(p*7.);col=mix(c1,c3,v.a);col=mix(col,c2,(1.-gs(0.,.03,v.b))*.6);s.r=.12;s.cc=1.;s.tr=1.2;}
 else if(m==36){vec3 q3=p*vec3(1.,.16,1.);float gw=nz(q3*3.).r;float ln=.5+.5*sin((nz(q3*5.).r*5.+gw*9.)*6.283);float po2=nz(p*vec3(120.,7.,120.)).r;col=mix(col,c2,.5*ln*ln+.3*gs(.5,.8,po2));col=mix(col,c3,.3*gs(.55,.8,fb(q3*7.+2.)));col*=.72+.4*ao;s.r=.3+.12*mot;s.cc=.85;}
 else if(m==37){float ch=zo.w<0.?clamp((-zo.w-.02)/.96,0.,1.):-1.;float v=nz(p*26.).b;if(ch>=0.){float md=abs(ch-.5);float sv=abs(fract(al*9.-md*2.4)-.5);col=mix(col,c3,.75*(1.-gs(.012,.045,md)));col=mix(col,c3,.4*(1.-gs(.02,.09,sv))*(1.-md*1.2));col*=.86+.24*gs(.0,.3,sv);col=mix(col,c2,.35*gs(.3,.5,md));}else col*=.8+.3*gs(0.,.2,v);s.r=ch<0.?.42+.15*mot:.74;s.cc=ch<0.?.3:0.;s.tr=.95;}
 else if(m==38){float cr=nz(p*vec3(9.)).r;float pl=nz(p*150.).a;col*=.62+.35*pl+.3*gs(.35,.7,cr);col=mix(col,c3,.16*gs(.55,.8,cr));s.r=.93;s.tr=.12;}
 else if(m==35){col=mix(col,c2,.25*fb(p*5.));s.r=.05;s.cc=1.;s.tr=.3;}
 else if(m==30){col=c1*.4;s.r=1.;s.e=c2*.03;}
 else if(m==31){float f=fb(p*4.+uT*.06);col=mix(c2,c3,gs(.3,.7,f+.35*n.y));s.r=1.;float fl=step(.985,fract(sin(floor(uT*3.)*12.99)*43758.5))+.0;s.e=vec3(.6,.7,1.)*fl*gs(.5,.8,fb(p*5.+floor(uT*3.)))*1.6;s.tr=.6;}
 else if(m==32){vec4 v=nz(p*30.),v2=nz(p*13.+5.);float t=.6+.4*sin(uT*2.+v.a*40.);float st=(1.-gs(.02,.1,v.g))*step(.55,v.a)*t+(1.-gs(.03,.13,v2.g))*step(.8,v2.a)*1.5;float nb=gs(.45,.75,fb(p*3.));col=mix(c1,c2,nb*.8);s.e=c3*st*1.8+c2*nb*.22;s.r=.25;s.cc=.6;}
 else if(m==33){float ch=zo.w<0.?clamp((-zo.w-.02)/.96,0.,1.):.5;vec3 uvw=vec3(al*26.,ch*7.,al*3.);float v=nz(uvw).b,lv=min(abs(ch-.22),min(abs(ch-.48),abs(ch-.72)));float ed=min(ch,1.-ch);float k=max(max(1.-gs(.03,.1,v),1.-gs(.008,.022,lv)),1.-gs(.02,.045,ed));k=max(k,gs(.86,.875,al)*gs(.95,.94,al)*(1.-gs(.1,.2,ch)));col=mix(col,pal(dot(n,vec3(.7,.4,.5))*1.4+al*1.3+ch*.6)*.95,.45);col=mix(col,c2,k);s.r=.1;s.cc=.9;s.tr=.9;s.m=-1.+k;}
 else if(m==39){float ch=zo.w<0.?clamp((-zo.w-.02)/.96,0.,1.):.5;float w=.035+.02*al;float a1=ch*3.,a2=ch*6.;float v1=abs(fract(a1+.5)-.5)/3.,v2=abs(fract(a2+.5)-.5)/6.;float k=1.-gs(w*.35,w*.55,v1);k=max(k,(1.-gs(w*.2,w*.35,v2))*gs(.38,.46,al));k=max(k,(1.-gs(.008,.016,abs(al-.42-.07*sin(ch*9.))))*gs(.1,.14,ch)*gs(.95,.9,ch));float ed=min(min(ch,1.-ch)*.62,(1.-al)*.8);float mg=.055+.07*gs(.45,1.,al)*(1.-ch);k=max(k,1.-gs(mg-.008,mg+.008,ed));col=mix(c1*(.75+.5*mot),c1*vec3(1.1,1.3,1.5),gs(.75,.35,al)*.25);col=mix(col,c2,k);float dd=min(length(vec2((al-.93)*3.2,(fract(ch*9.)-.5)*.9)),length(vec2((min(ch,1.-ch)-.045)*6.,(fract(al*12.)-.5)*.7)));col=mix(col,c3,(1.-gs(.14,.2,dd))*gs(.3,.4,al)*gs(.5,.9,k));col*=.84+.35*nz(p*130.).a;s.r=.9;s.tr=.45;}
 else if(m==34){float ch=zo.w<0.?clamp((-zo.w-.02)/.96,0.,1.):.5;float ed=min(min(ch,1.-ch)*.55,(1.-al)*.8);col=c1*(.7+.5*mot);vec2 q2=vec2(al*1.0,ch);float e=length((q2-vec2(.6,.52))*vec2(1.25,1.));col=mix(col,c2,gs(.1,.0,ed-.035)*.9);col=mix(col,c3,gs(.022,.0,abs(ed-.105-.012*sin(al*40.+ch*30.)))*.85);col=mix(col,c3,gs(.02,.0,abs(al-.3-.05*sin(ch*7.)))*.8);col=mix(col,c2,gs(.2,.185,e));col=mix(col,c3,gs(.165,.15,e));col=mix(col,c2*.6,gs(.12,.105,e));col=mix(col,vec3(.25,.5,.62),gs(.06,.045,e));col=mix(col,vec3(.95),gs(.022,.012,length((q2-vec2(.575,.555))*vec2(1.25,1.))));float ray=sin(ch*46.+al*3.);col*=.86+.16*ray;col*=.8+.4*nz(p*130.).a;s.r=.92;s.tr=.5;}
 // bare skin, wet flesh, horn and teeth
 float bare=zo.x*(1.-zo.z),tooth=zo.x*zo.z,metal=zo.y*zo.z,horn=zo.z*(1.-zo.x)*(1.-zo.y);zo.y*=1.-zo.z;
 col=mix(col,w.rgb*(.75+.4*nz(p*50.).r),bare);s.r=mix(s.r,.36,bare);s.cc=mix(s.cc,.5,bare*step(float(m),16.));if(zo.w<-.01&&bare>.5){float ch=clamp((-zo.w-.02)/.96,0.,1.);s.r=.8;s.cc=0.;s.tr=1.1;col=w.rgb*(1.12-.4*(1.-al)*(1.-al))*(.9+.16*cos(ch*50.))*(.85+.3*mot);}s.m*=m==33?1.:1.-max(max(bare,horn),zo.y);
 col=mix(col,vec3(.36,.05,.07)*(.7+.6*nz(p*30.).r),zo.y);s.r=mix(s.r,.2,zo.y);s.cc=mix(s.cc,1.,zo.y);
 if(zo.z>.01){vec4 h7=pt(id,7);vec3 hc=h7.rgb;hc=mix(hc,vec3(.86,.78,.6),gs(.0,.35,1.-al)*.25*(1.-h7.a));hc*=.7+.5*nz(p*vec3(50.,12.,50.)).r;col=mix(col,hc,horn);s.r=mix(s.r,.34,horn);s.cc=mix(s.cc,.4,horn);vec3 tb=pt(id,8).rgb;vec3 tc=mix(tb*vec3(.67,.52,.34),tb,gs(0.,.5,al))*(.85+.25*nz(p*60.).r);col=mix(col,tc,tooth);s.r=mix(s.r,.22,tooth);s.cc=mix(s.cc,.8,tooth);s.m*=1.-tooth;s.e*=1.-zo.z;}
 if(metal>.01){vec3 mc=pt(id,10).rgb;mc=mix(mc,mc*vec3(.5,.42,.36),gs(.5,.75,fb(p*7.)+.3*(1.-ao))*.6);col=mix(col,mc,metal);s.r=mix(s.r,.2+.2*mot,metal);s.m=mix(s.m,1.,metal);s.cc*=1.-metal;s.tr*=1.-metal;}
 // serums leave their mark on whatever is there
 vec4 mu=pt(id,9);if(mu.x>.01){float w=mu.x*(.55+.9*fb(p*4.+2.));w=min(w,1.);float g=dot(col,vec3(.3,.55,.15));float cr=nz(p*vec3(26.,8.,26.)).b;col=mix(col,vec3(g)*vec3(.9,.8,.66)*(.6+.75*gs(0.,.22,cr)),w*.85);s.r=mix(s.r,.95,w);s.cc*=1.-w;s.tr*=1.-w;s.e*=1.-w*.7;}
 if(mu.y>.01&&zo.y<.5){float ru=nz(p*vec3(13.,1.7,13.)+vec3(0.,uT*.12,0.)).r;float w=gs(1.-mu.y-.35,1.-mu.y+.25,.55*fb(p*3.+7.)+.55*ru);w=max(w,mu.y*.5);col=mix(col,col*(.55+1.0*ru)+col*.12,w);s.r=mix(s.r,.07,w);s.cc=mix(s.cc,1.,w);s.tr+=w*.8;s.m*=1.-w*.5;}
 if(mu.z>.01&&zo.y<.5){float f=fb(p*3.6+11.),k=gs(1.-mu.z-.1,1.-mu.z+.08,f*.8+.22*fb(p*11.));vec4 v=nz(p*9.);vec3 cc=mix(mix(c1*.4,vec3(.02,.16,.27),.8),vec3(.26,.66,.8),v.a*v.a);cc*=.4+.75*gs(0.,.05,v.b);float rim=k*(1.-k)*4.;col=mix(col,cc,k);s.r=mix(s.r,.05,k);s.cc=mix(s.cc,1.,k);s.tr=mix(s.tr,.7,k);s.m*=1.-k;s.e=s.e*(1.-k)+vec3(.35,.85,1.)*rim*.35;}
 if(mu.w>.02&&zo.y<.5){float k=gs(0.,.6,mu.w);s.r=mix(s.r,.06,k);s.cc=mix(s.cc,1.,k);s.tr=mix(s.tr,.25,k);s.m*=1.-k*.6;}
 // elements creep in from noise
 int el=int(d.x+.5)-1;if(el>=0&&zo.y<.5){float am=d.y,f=fb(p*3.2+float(el)),f2=fb(p*9.);float k=gs(1.-am-.12,1.-am+.12,f*.75+f2*.3);
  if(el==0){vec4 v=nz(p*11.+f2*1.5);float cr=1.-gs(.0,.1+.12*am,v.b);float t=.7+.3*sin(uT*2.2+f*24.);col=mix(col,vec3(.05,.035,.03)*(.5+f2),k*.85);s.e+=mix(vec3(1.,.16,.01),vec3(1.,.72,.2),cr*cr)*cr*k*3.4*t;s.r=mix(s.r,.9,k);s.m*=1.-k;}
  if(el==1){float r=nz(p*vec3(9.,3.,9.)+vec3(0,uT*1.1,0)).r;float k2=k*gs(.36,.56,r);col=mix(col,col*.35+vec3(.02,.16,.24),k);s.r=mix(s.r,.04,k);s.cc=mix(s.cc,1.,k);s.tr+=k*.9;s.e+=vec3(.2,.55,.7)*k2*.14;s.m*=1.-k;}
  if(el==2){vec4 v=nz(p*10.);vec3 st=vec3(.36,.33,.29)*(.4+.8*gs(0.,.16,v.b))*(.7+.6*v.a);st=mix(st,vec3(.2,.3,.07),gs(.42,.6,f2)*gs(-.1,.7,n.y));col=mix(col,st,k);s.r=mix(s.r,.96,k);s.cc*=1.-k;s.m*=1.-k;}
  if(el==3){float g2=fb(p*3.+vec3(0,0,uT*.4));col=mix(col,vec3(.86,.9,.94),k*(.5+.5*g2));s.r=mix(s.r,1.,k);s.tr+=k*.6;s.m*=1.-k;}
  if(el==4){float dr=gs(.3,.6,nz(p*vec3(10.,2.6,10.)+vec3(0,uT*.25,0)).r);col=mix(col,mix(vec3(.12,.42,.04),vec3(.5,.9,.12),dr),k*.82);s.r=mix(s.r,.05,k);s.cc=mix(s.cc,1.,k);s.e+=vec3(.1,.3,.02)*k*.22;s.tr+=k*.8;s.m*=1.-k;}
  if(el==5){col=mix(col,vec3(.006,.004,.012),k*.96);s.r=mix(s.r,1.,k);s.cc*=1.-k;s.m*=1.-k;float ed=k*(1.-k)*4.;s.e=s.e*(1.-k)+vec3(.28,.08,.6)*ed*.7;}
  if(el==6){vec4 v=nz(p*6.5);float pl=gs(0.,.035,v.b),rv=(1.-gs(.09,.12,nz(p*19.).g))*(1.-gs(.08,.16,v.b));col=mix(col,vec3(.62,.65,.68)*(.7+.4*v.a)*(.25+.75*pl)+rv*.2,k);s.m=mix(s.m,1.,k);s.r=mix(s.r,.2+.25*f2,k);s.cc*=1.-k;}
  if(el==7){float t=floor(uT*9.);float z=abs(fb(p*4.+vec3(t*.37,uT*.6,t*.11))-.5);float bo=1.-gs(.0,.022,z);float z2=1.-gs(.0,.02,abs(fb(p*7.+vec3(uT*.5,t*.7,0.))-.48));col=mix(col,col*.55+vec3(.02,.03,.08),k*.7);s.e+=(vec3(.45,.65,1.)*bo*3.6+vec3(.5,.4,1.)*z2*1.2)*max(k,.25*am);}
  if(el==8){vec4 v=nz(p*8.);float cry=gs(.55,.95,nz(p*50.).r+.35*f2);col=mix(col,mix(vec3(.55,.76,.86),vec3(.95,.98,1.),v.a*.7+cry*.5),k*.9);s.r=mix(s.r,.18+.4*cry,k);s.cc=mix(s.cc,.8,k);s.tr+=k*.7;s.m*=1.-k;}
  if(el==9){vec4 v=nz(p*26.+vec3(0,uT*.12,0));float t=.5+.5*sin(uT*1.6+v.a*50.);float r2=1.-gs(0.,.05,abs(fb(p*3.5+vec3(uT*.05))-.5));s.e+=(vec3(1.,.82,.42)*(1.-gs(.02,.13,v.g))*step(.4,v.a)*2.6*t+vec3(1.,.6,.25)*r2*.7)*k;col=mix(col,col*.5,k*.6);}
 }
 s.c=max(col,vec3(0));coat(s,id,p0,m==1?.55:m==2||m==6||m==11||m==15?.5:m==5?.6:1.);return s;}
vec3 bumpN(vec3 N,vec3 vp,vec2 dh,float fd){vec3 sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,N),r2=cross(N,sx);float dt=dot(sx,r1)*fd;vec3 g=sign(dt)*(dh.x*r1+dh.y*r2);return normalize(abs(dt)*N-g);}
`;
const GB=/*glsl*/`if(uMode==1){gl_FragColor=vec4(normal*.5+.5,1.);}else if(uMode==2){gl_FragColor=vec4(pow(S0.c,vec3(.4545)),(floor(vWho.x)+1.)/255.);}else if(uMode==3){float dd=clamp((vViewPosition.z-uDn.x)/(uDn.y-uDn.x),0.,1.);gl_FragColor=vec4(dd,S0.m,clamp(dot(S0.e,vec3(.33)),0.,1.),1.);}`;
U.uDn={value:new THREE.Vector2(1,12)};
const VH=/*glsl*/`attribute vec3 aFlow;attribute vec2 aWho;attribute vec4 aInfo;attribute vec4 aZone;flat varying vec2 vWho;varying vec3 vP;varying vec3 vRN;varying vec4 vInfo;varying vec4 vZone;varying vec3 vFl;uniform float uH;`;
const FH=COMMON+`flat varying vec2 vWho;varying vec3 vP;varying vec3 vRN;varying vec4 vInfo;varying vec4 vZone;varying vec3 vFl;uniform vec2 uDn,uRaw;\n`;
const SURF=/*glsl*/`int id=int(vWho.x+.5);vec3 rn=normalize(vRN);Su S0=surf(id,vP,rn,vZone,vInfo.w,vInfo.z,vInfo.y);
 if(vInfo.x>.01&&abs(vWho.x-vWho.y)>.5){float k=vInfo.x;k=smoothstep(.0,1.,k+(nz(vP*30.).r-.5)*.5*k*2.);Su S1=surf(int(vWho.y+.5),vP,rn,vZone,vInfo.w,vInfo.z,vInfo.y);S0.c=mix(S0.c,S1.c,k);S0.r=mix(S0.r,S1.r,k);S0.m=mix(S0.m,S1.m,k);S0.cc=mix(S0.cc,S1.cc,k);S0.e=mix(S0.e,S1.e,k);S0.tr=mix(S0.tr,S1.tr,k);S0.pa=mix(S0.pa,S1.pa,k);}
 float sore=pt(id,4).x*max(vZone.w,0.);if(vZone.w>.3){sore=max(sore,pt(int(vWho.y+.5),4).x*vZone.w);}S0.c=mix(S0.c,S0.c*vec3(.75,.25,.24)+vec3(.08,.0,.0),sore*.75*(1.-S0.m));
 if(S0.m<0.){if(uMode<1&&fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))<-S0.m*.62)discard;S0.m=0.;}float AO=mix(1.,vInfo.y,.92);
 // clear flesh is left out here and drawn afterwards, over whatever is inside it
 float gl=pt(id,9).w;if(vInfo.x>.01&&abs(vWho.x-vWho.y)>.5)gl=mix(gl,pt(int(vWho.y+.5),9).w,smoothstep(0.,1.,vInfo.x));gl*=1.-clamp(vZone.x+vZone.y+vZone.z,0.,1.);
 #ifdef CLEAR
 if(uMode>0||gl<=.03)discard;AO=mix(AO,1.,gl);
 #else
 if(uMode<1&&gl>.03)discard;
 #endif
`;
const blank=(()=>{const t=new THREE.DataTexture(new Uint32Array(4),1,1,THREE.RGBAIntegerFormat,THREE.UnsignedIntType);t.internalFormat='RGBA32UI';t.needsUpdate=true;return t})();
const noPaint=()=>({uPC:{value:null},uPF:{value:null},uPX:{value:blank},uPv:{value:0}});Object.assign(U,noPaint());
export function showPaint(u,d){for(const k of['uPC','uPF','uPX']){const t=u[k].value;if(t&&t!==blank)t.dispose();u[k].value=k==='uPX'?blank:null}u.uPv.value=0;if(!d)return;const w=128,z=d.rows*8,t3=(a,f)=>{const t=new THREE.Data3DTexture(a,w,w,z);t.format=f;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};u.uPC.value=t3(d.C,THREE.RGBAFormat);u.uPF.value=t3(d.F,THREE.RGFormat);const t=new THREE.DataTexture(d.ix,1024,d.ix.length/4096,THREE.RGBAIntegerFormat,THREE.UnsignedIntType);t.internalFormat='RGBA32UI';t.needsUpdate=true;u.uPX.value=t;u.uPv.value=d.vs}
// only the cubes the brush has just touched go to the graphics card
export function wetPaint(r,u,P){const pr=r.properties,gl=r.getContext(),tc=u.uPC.value&&pr.get(u.uPC.value).__webglTexture,tf=u.uPF.value&&pr.get(u.uPF.value).__webglTexture;if(P.fresh||!u.uPC.value){showPaint(u,P);P.fresh=P.head=false;P.dirty.clear();return}if(P.head){u.uPX.value.needsUpdate=true;P.head=false}if(!P.dirty.size)return;if(!tc||!tf||P.dirty.size>900){u.uPC.value.needsUpdate=u.uPF.value.needsUpdate=true;P.dirty.clear();return}
 const st=r.state,set=(k,v)=>st.pixelStorei?st.pixelStorei(k,v):gl.pixelStorei(k,v);set(gl.UNPACK_FLIP_Y_WEBGL,false);set(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);set(gl.UNPACK_ALIGNMENT,1);set(gl.UNPACK_ROW_LENGTH,128);set(gl.UNPACK_IMAGE_HEIGHT,128);
 for(const[t,a,f,n]of[[tc,P.C,gl.RGBA,4],[tf,P.F,gl.RG,2]]){st.activeTexture(gl.TEXTURE0);st.bindTexture(gl.TEXTURE_3D,t);for(const b of P.dirty){const[x,y,z]=P.at(b);gl.texSubImage3D(gl.TEXTURE_3D,0,x,y,z,8,8,8,f,gl.UNSIGNED_BYTE,a,(x+128*(y+128*z))*n)}}
 set(gl.UNPACK_ROW_LENGTH,0);set(gl.UNPACK_IMAGE_HEIGHT,0);st.unbindTexture&&st.unbindTexture();P.dirty.clear()}
let CU=U; // whose uniforms the materials being made will read
// a creature that shares the stage with others needs its own colours, height, gaze and wind
export const ownU=()=>({...U,uP:{value:null},uH:{value:0},uSel:{value:-1},uHov:{value:-1},uGaze:{value:new THREE.Vector3()},uWind:{value:new THREE.Vector3()},uFur:{value:1},...noPaint()});
const patch=(mat,{vh='',vb='',vn='',fh='',pre='',col='',nor='',post='',key})=>{const u=CU;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
 s.vertexShader=VH+vh+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${vn}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvP=position-vec3(0.,uH,0.);vRN=normal;vWho=aWho;vInfo=aInfo;vZone=aZone;vFl=aFlow;\n${vb}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FH+fh)
  .replace('#include <map_fragment>',`${pre||SURF}\n${col}
 // bare clay above the line, its own coat below it, and a bright edge between
 if(uRaw.y>0.){float ry=vP.y-uRaw.x+(nz(vP*5.).r-.5)*.22,rk=uRaw.y*smoothstep(-.02,.02,ry);float rg=nz(vP*26.).r;S0.c=mix(S0.c,vec3(.5,.41,.33)*(.78+.4*rg),rk);S0.m*=1.-rk;S0.r=mix(S0.r,.82,rk);S0.cc*=1.-rk;S0.tr*=1.-rk;S0.e=S0.e*(1.-rk)+vec3(1.6,.95,.4)*exp(-ry*ry*900.)*uRaw.y;}
diffuseColor.rgb=S0.c;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=S0.r;').replace('#include <metalnessmap_fragment>','float metalnessFactor=S0.m;')
  .replace('#include <normal_fragment_maps>',nor)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=S0.e;')
  .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat=S0.cc;material.clearcoatRoughness=.2;\n#endif`)
  .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=AO;reflectedLight.directDiffuse*=mix(1.,AO,.55);reflectedLight.indirectSpecular*=mix(AO*AO,1.,.12);reflectedLight.directSpecular*=mix(1.,AO,.6);\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=AO;\n#endif`)
  .replace('#include <opaque_fragment>',`vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(abs(dot(normal,vd)),0.,1.),2.5);
   #ifdef ENVMAP_TYPE_PMREM
   if(S0.tr>0.&&vWho.x>-.5){vec3 rd=transformDirectionByInverseViewMatrix(refract(-vd,normal,.72),viewMatrix);vec3 en=textureLod(envMap,envMapRotation*rd,roughnessToMip(.22)).rgb;outgoingLight+=en*S0.c*S0.tr*(.16+.5*vInfo.z)*mix(.5,1.,AO);}
   #endif
   if(abs(float(id)-uHov)<.5)outgoingLight+=vec3(1.,.93,.78)*(.05+fr*.55);if(abs(float(id)-uSel)<.5)outgoingLight+=vec3(1.,.9,.7)*fr*.5;outgoingLight=min(outgoingLight,vec3(1.9)+S0.e);${post}\n#include <opaque_fragment>`)
  .replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+GB)};mat.customProgramCacheKey=()=>key};
const BUMP=/*glsl*/`{int mm=int(pt(id,0).a+.5);float al=vInfo.w;vec3 q=vP+pt(id,3).z*.37;float k=(1.-max(vZone.x,vZone.z)*.8);vec3 dx=dFdx(q),dy=dFdy(q);float dist=length(dx)+length(dy);float fade=1./(1.+dist*dist*9000.);float h0=H(mm,q,al);vec2 dh=vec2(H(mm,q+dx,al+dFdx(al))-h0,H(mm,q+dy,al+dFdy(al))-h0)*.0042*k*fade;
 int el=int(pt(id,3).x+.5)-1;if(el==0||el==2||el==6||el==8){float f=el==6?6.5:10.;float am=pt(id,3).y;float a0=smoothstep(0.,.12,nz(q*f).b),a1=smoothstep(0.,.12,nz((q+dx)*f).b),a2=smoothstep(0.,.12,nz((q+dy)*f).b);dh+=vec2(a1-a0,a2-a0)*.013*am*am*fade;}
 float cz=pt(id,9).z;if(cz>.01){float k=smoothstep(1.-cz-.1,1.-cz+.08,fb(q*3.6+11.)*.8+.22*fb(q*11.));float a0=nz(q*9.).a*1.4+smoothstep(0.,.06,nz(q*9.).b),a1=nz((q+dx)*9.).a*1.4+smoothstep(0.,.06,nz((q+dx)*9.).b),a2=nz((q+dy)*9.).a*1.4+smoothstep(0.,.06,nz((q+dy)*9.).b);dh=mix(dh,vec2(a1-a0,a2-a0)*.012*fade,k);}
 if(vZone.y>.3&&vZone.z<.3){float r0=nz(q*34.).r;dh+=vec2(nz((q+dx)*34.).r-r0,nz((q+dy)*34.).r-r0)*.012*vZone.y;}
 normal=bumpN(normal,-vViewPosition,dh,faceDirection);}`;
const base=o=>new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.6,metalness:0,clearcoat:1,...o});
export function materials(u=U){CU=u;const M={};
 M.skin=base({side:THREE.DoubleSide});patch(M.skin,{key:'skin',nor:BUMP});
 M.clear=base({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,roughness:.05});M.clear.defines={...M.clear.defines,CLEAR:1};
 patch(M.clear,{key:'clear',nor:BUMP.replace('*.0042*','*.0016*'),post:`{float rim=pow(1.-clamp(abs(dot(normal,vd)),0.,1.),1.8),bl;float pq=pattern(int(pt(id,1).a+.5),vP+pt(id,3).z*.37,normalize(vRN),vInfo.w,pt(id,2).a,bl);float ga=mix(1.,.13+.6*rim+.34*pq,smoothstep(.03,1.,gl));ga=clamp(max(max(ga,S0.pa*.94),dot(S0.e,vec3(.4))),0.,1.);outgoingLight-=totalDiffuse*(1.-ga);if(!gl_FrontFacing){ga*=.35;outgoingLight*=.35;}diffuseColor.a=ga;}`});
 M.fur=base({side:THREE.FrontSide,clearcoat:0});patch(M.fur,{key:'fur',vh:`uniform sampler2D uP;uniform float uT,uFur;uniform vec3 uWind;varying float vL;`,
  vb:`{float lay=(float(gl_InstanceID)+1.)/uFur;vL=lay;vec4 fp=texelFetch(uP,ivec2(int(aWho.x+.5),4),0);float bare=clamp(aZone.x+aZone.y+aZone.z,0.,1.);float ln=fp.z*(1.-smoothstep(.1,.6,bare))*(1.-.55*max(aZone.w,0.))*mix(.45,1.,aInfo.y);if(texelFetch(uP,ivec2(int(aWho.y+.5),4),0).z<.01)ln*=1.-clamp(aInfo.x*2.,0.,1.);ln*=.72+.5*sin(position.x*31.+sin(position.y*27.)*2.)*sin(position.z*29.+position.y*11.);vec3 fl=normalize(aFlow+vec3(0.,-.35,0.)*fp.z*6.);fl=normalize(fl-normal*dot(fl,normal));float cb=clamp(.35+fp.z*4.,0.,.88);float sw=sin(uT*1.7+position.x*7.+position.z*5.+position.y*4.)*.05;transformed+=(normal*(lay*mix(1.,.62,lay)*(1.-cb*.45))+(fl*cb+uWind+vec3(sw,0.,sw))*lay*lay)*ln;}`,
  fh:'varying float vL;',
  col:`{vec3 q=vP+pt(id,3).z*.37;float dens=fract(pt(id,4).y*1.)+0.;float fq=118.;vec3 cl=vec3(nz(q*17.).r,nz(q*17.+3.).r,nz(q*17.+6.).r)-.5;vec4 v=nz(q*fq+cl*vL*3.2);float L=vL;float rad=mix(.74,.1,pow(L,.8));if(v.g*1.16>rad||v.a<L*.55-.12||max(vZone.x,max(vZone.y,vZone.z))>.7)discard;
   Su F=S0;vec4 a0=pt(id,0);if(int(a0.a+.5)==30){S0.c=vec3(.01,.006,.02);S0.e=pt(id,1).rgb*pow(L,3.)*.35;S0.r=1.;}else{S0.c=S0.c/.55*mix(.3,1.3,pow(L,.8))*(.74+.5*v.a);S0.r=.72;}S0.cc=0.;AO=mix(AO,1.,L*.45)*mix(.4,1.,L);}`,
  nor:`normal=normalize(normal+.35*normalize((viewMatrix*vec4(vFl,0.)).xyz)*vL);`});
 const INST=/*glsl*/`attribute vec4 iAt;attribute vec4 iNor;attribute vec4 iFl;varying vec2 vUv2;varying float vTone;varying float vRnd;uniform sampler2D uP;uniform float uT;
 float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}`;
 const covMat=(kind,cfg)=>{const m=base({side:THREE.DoubleSide,clearcoat:cfg.cc??1});patch(m,{key:'cov'+kind,
   vh:INST,vn:`vec3 iN=normalize(iNor.xyz),iY=normalize(iFl.xyz-iN*dot(iFl.xyz,iN));vec3 iX=cross(iY,iN);float iR=h1(iAt.xyz);float lift=${cfg.lift}+(iR-.5)*${cfg.jit};vec3 iY2=normalize(iY*cos(lift)+iN*sin(lift)+iX*(iR-.5)*${cfg.yaw});vec3 iN2=normalize(cross(iX,iY2))*-1.;iN2*=sign(dot(iN2,iN)+1e-4);iX=normalize(cross(iY2,iN2));float iS=iAt.w*${cfg.size}*(.78+.44*fract(iR*7.3));vec3 lp=position*iS;objectNormal=normalize(iX*normal.x+iY2*normal.y+iN2*normal.z);objectNormal=normalize(mix(objectNormal,iN,${cfg.round}));`,
   vb:`transformed=iAt.xyz+iX*lp.x+iY2*lp.y+iN2*lp.z-iN*iS*${cfg.sink};vP=iAt.xyz-vec3(0.,uH,0.);vRN=iN;vWho=vec2(iNor.w,iNor.w);vInfo=vec4(0.,iFl.w,.3,.5);vZone=vec4(0.);vFl=iY;vUv2=uv;vRnd=iR;vTone=0.;`,
   fh:'varying vec2 vUv2;varying float vTone;varying float vRnd;',col:cfg.col,nor:cfg.nor||''});return m};
 M.feather=covMat('feather',{lift:'.16',jit:'.22',yaw:'.35',size:'2.35',round:'.45',sink:'.05',cc:.0,col:`{float x=abs(vUv2.x*2.-1.),y=vUv2.y;float w=sqrt(max(0.,1.-pow(y*1.02,5.)))*(.55+.45*smoothstep(0.,.25,y));if(x>w)discard;S0.c=S0.c/.5*(.6+.5*y)*(.8+.4*vRnd);float barb=.5+.5*sin((y*46.+x*22.));S0.c*=.82+.25*barb;S0.c=mix(S0.c,S0.c*1.5+.03,1.-smoothstep(.03,.09,x));S0.c*=mix(1.,.62,smoothstep(.72,.95,y))*mix(.5,1.,smoothstep(0.,.35,y));S0.r=.62;AO*=mix(.45,1.,y);}`});
 M.scale=covMat('scale',{lift:'.13',jit:'.06',yaw:'.1',size:'1.95',round:'.12',sink:'.06',cc:1,col:`{float y=vUv2.y,x=abs(vUv2.x*2.-1.);S0.c=S0.c/.5*(.5+.6*y)*(.75+.5*vRnd);S0.c*=.86+.2*sin(y*42.);S0.c=mix(S0.c,S0.c*1.5,smoothstep(.86,1.,y));S0.r=.42;S0.cc=.35;AO*=mix(.35,1.,smoothstep(.1,.6,y));}`});
 M.fishscale=covMat('fishscale',{lift:'.1',jit:'.05',yaw:'.08',size:'1.75',round:'.35',sink:'.05',cc:1,col:`{float y=vUv2.y;vec3 V=normalize(vViewPosition);S0.c=S0.c/.6*(.55+.6*y)*(.82+.36*vRnd);S0.c=mix(S0.c,pal(vRnd*.3+dot(rn,vec3(.6,.8,.2))*1.1)*1.,.09);S0.r=.24;S0.m=.35;S0.cc=1.;AO*=mix(.4,1.,smoothstep(.1,.7,y));}`});
 M.spike=covMat('spike',{lift:'.55',jit:'.5',yaw:'.5',size:'3.4',round:'0.',sink:'.02',cc:1,col:`{float y=vUv2.y;S0.c=mix(pt(id,1).rgb,pt(id,2).rgb,step(.0,sin(y*17.+vRnd*2.)));S0.c=mix(S0.c,pt(id,0).rgb,1.-smoothstep(.0,.2,y));S0.r=.35;S0.cc=.4;AO*=mix(.3,1.,smoothstep(0.,.4,y));coat(S0,id,vP,1.);}`});
 M.leaf=covMat('leaf',{lift:'.45',jit:'.8',yaw:'1.2',size:'1.9',round:'.35',sink:'.02',cc:.0,col:`{float x=abs(vUv2.x*2.-1.),y=vUv2.y;float w=sin(3.14159*pow(y,.8))*(.62+.38*abs(sin(y*22.)));if(x>w)discard;S0.c=mix(pt(id,1).rgb,mix(pt(id,0).rgb,pt(id,2).rgb,vRnd),.35+.65*y);S0.c*=.8+.5*(1.-smoothstep(.0,.08,x));S0.r=.7;S0.tr=.5;AO*=mix(.35,1.,y);coat(S0,id,vP,.8+.3*y);}`});
 M.crystal=covMat('crystal',{lift:'1.15',jit:'.7',yaw:'.6',size:'1.0',round:'0.',sink:'.15',cc:1,col:`{float y=vUv2.y;S0.c=mix(pt(id,1).rgb,pt(id,2).rgb,.25+.75*y);S0.r=.06;S0.cc=1.;S0.tr=1.5;AO*=mix(.4,1.,y);coat(S0,id,vP,.7+.4*y);}`});
 M.quill=base({side:THREE.DoubleSide,clearcoat:0});patch(M.quill,{key:'quill',vh:`attribute vec4 iAt;attribute vec4 iDir;attribute vec4 iUp;attribute vec4 iPar;varying vec2 vUv2;varying vec3 vK;varying vec3 vRt;uniform float uT;`,
  vn:`vec3 iY=normalize(iDir.xyz),iZ=normalize(iUp.xyz-iY*dot(iUp.xyz,iY)),iX=cross(iY,iZ);objectNormal=normalize(iX*normal.x+iY*normal.y+iZ*normal.z);`,
  vb:`float yy=position.y;vec3 wob=iZ*sin(uT*2.+iAt.x*5.+iAt.z*3.)*.008*yy*yy*iAt.w*2.;transformed=iAt.xyz+iX*position.x*iDir.w+iY*yy*iAt.w+iZ*(position.z*iDir.w-.07*yy*yy*iAt.w)+wob;vP=iAt.xyz-vec3(0.,uH,0.)+iY*yy*iAt.w*.25;vRN=iZ;vWho=vec2(iPar.x);vInfo=vec4(0.,mix(.62,1.,yy),.55,.25+.75*yy);vZone=vec4(0.);vFl=iY;vUv2=uv;vK=iPar.yzw;vRt=iAt.xyz-vec3(0.,uH,0.);`,
  fh:'varying vec2 vUv2;varying vec3 vK;varying vec3 vRt;',col:`{float sx=vUv2.x*2.-1.,x=abs(sx),y=vUv2.y;float asym=sx<0.?.62:1.;float n1=nz(vec3(vK.z*9.,y*26.,3.)).r;vec4 a0=pt(id,0),b0=pt(id,1),c0=pt(id,2);
   if(vK.x<.5){float w=asym*sqrt(max(0.,1.-pow(y,7.)))*(.62+.38*smoothstep(0.,.2,y));if(x>w||(y>.12&&x>.12&&fract(y*7.+vK.z*3.+x*.55)<.035&&n1>.5&&x>w*.55))discard;float bd=vP.x*0.+y;float bar=smoothstep(-.1,.4,sin(y*17.+vK.z*1.5));vec3 base=mix(a0.rgb,c0.rgb,vK.y*.45);S0.c=mix(base,b0.rgb,max(smoothstep(.72,.95,y)*.75,bar*.42*step(3.5,b0.a)));}
   else{float ey=length(vec2(sx*.9,(y-.86)*5.2));float w=y>.72?sqrt(max(0.,1.-pow(abs(y-.86)/.14,2.5))):.16+.5*y*step(.0,sin(y*150.+x*9.)*.5+.5-x*.55);if(x>w)discard;S0.c=mix(a0.rgb,c0.rgb,.3+.3*sin(y*30.));if(ey<.75)S0.c=c0.rgb;if(ey<.55)S0.c=mix(a0.rgb,vec3(.1,.55,.55),.6);if(ey<.33)S0.c=b0.rgb*.5;S0.m=.35;S0.r=.35;}
   float barb=sin(y*150.-x*34.*1.);S0.c*=.86+.16*barb;S0.c=mix(S0.c,vec3(.5,.43,.32)*(.4+.6*a0.rgb),1.-smoothstep(.02,.06,x*(1.+y)));S0.c*=.82+.3*vK.z;if(vK.x<.5){S0.r=.6;S0.m=0.;}int em=int(a0.a+.5);if(em>=21&&em<=23){S0.m=.9;S0.r=.25;}AO=vInfo.y;coat(S0,id,vRt,.85+.2*barb);}`});
 M.eye=base({side:THREE.FrontSide});M.eye.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=`attribute vec4 aEye;attribute vec3 aLoc;varying vec3 vLoc;varying vec4 vEye;\n`+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLoc=aLoc;vEye=aEye;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+COMMON+`uniform vec2 uDn;varying vec3 vLoc;varying vec4 vEye;uniform vec3 uGaze;
  float eyeR=.35,eyeM=0.;vec3 eyeE=vec3(0);
  vec3 eyeCol(int id,int k){vec3 ir=pt(id,5).rgb,L=normalize(vLoc);vec3 g=normalize(vec3(uGaze.x*vEye.z,uGaze.y,1.));vec3 gx=normalize(cross(vec3(0,1,0),g)),gy=cross(g,gx);vec2 q=vec2(dot(L,gx),dot(L,gy));float z=dot(L,g);float r=length(q),a=atan(q.y,q.x);eyeR=.05;
   if(k==6){vec4 v=nz(L*13.);float hx=gs(.0,.2,v.b);vec3 c=mix(ir*.12,ir,hx);c=mix(c,pal(L.x*.8+L.y*1.3+.3)*1.,.28*hx*(.06+.94*gs(.02,.14,max(ir.r,max(ir.g,ir.b)))));eyeR=.16;return c*(.5+.6*v.a);}
   if(k==7){float t=.75+.25*sin(uT*3.+vEye.w*9.);float c=1.-gs(.1,.95,r);eyeE=ir*(c*c*7.+.8)*t;return vec3(.05,.02,.01);}
   if(k==9){eyeE=ir*(1.4+.5*sin(uT*2.))*(.6+.8*nz(L*4.+uT*.2).r);return ir*.4;}
   if(k==8){float rg=gs(.0,.06,abs(fract(r*4.)-.5)-.1);vec3 c=mix(vec3(.02),vec3(.09,.07,.14)+ir*.35*gs(.55,.2,r),rg);return c;}
   float R=k==4?.78:k==3?.8:.66;if(z<0.)r=2.;float vn=1.-gs(.0,.035,abs(nz(L*7.).r-.5));if(k==0||k==1||k==2)R=.84;if(k==10)R=.5;if(z<0.)r=2.;vec3 sc=k==4||k==3?ir*.25:k==10||k==5?vec3(.8,.75,.66):mix(ir*.3,vec3(.28,.22,.17),.6);sc=mix(sc,vec3(.6,.16,.12),vn*.45*gs(R,1.,r))*(1.-.35*gs(.7,1.05,r));
   float fib=nz(vec3(cos(a)*7.,sin(a)*7.,r*2.5)).r,fb2=nz(vec3(cos(a)*16.,sin(a)*16.,r*3.)).r;vec3 ic=ir*(.35+1.1*fib)*(.75+.6*fb2);ic=mix(ic,ir.gbr*.6+ir*.7,.35*(1.-gs(.2,.45,r/R)));ic*=1.-.8*gs(.78,1.,r/R);
   float pu=0.;float rr=r/R;if(k==0||k==10)pu=1.-gs(.3,.36,rr);if(k==1){pu=1.-gs(.0,.05,length(vec2(q.x*4.6,q.y))/R-.82);}if(k==2){vec2 u=abs(q)/R;pu=1.-gs(.0,.06,max(u.x-.6,u.y-.19));}if(k==3){vec2 u=q/R;pu=1.-gs(.0,.05,length(vec2(u.x,u.y*2.1))-.5);}if(k==4)pu=1.-gs(.5,.62,rr);
   if(k==5){ic=mix(vec3(.65,.75,.76),ir,.4)*(.7+.4*fib);pu=.25*(1.-gs(.1,.4,rr));}
   vec3 c=mix(ic,vec3(.004),pu);if(k==1||k==2||k==0)eyeE=ir*.05*(1.-pu)*gs(1.,.6,rr);return mix(c,sc,gs(R-.03,R+.03,r));}`)
  .replace('#include <map_fragment>','int id=int(vEye.x+.5);vec4 vWho=vec4(vEye.x);Su S0;S0.c=eyeCol(id,int(vEye.y+.5));S0.m=0.;S0.e=eyeE;diffuseColor.rgb=S0.c;').replace('#include <roughnessmap_fragment>','float roughnessFactor=.4;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=eyeE;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=1.;material.clearcoatRoughness=eyeR;')
  .replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+GB)};M.eye.customProgramCacheKey=()=>'eye';
 M.fit=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,vertexColors:true,clearcoat:1});M.fit.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec3 aMat;varying vec3 vM3;varying vec3 vP;uniform float uH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM3=aMat;vP=position-vec3(0.,uH,0.);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+COMMON+'varying vec3 vM3;varying vec3 vP;uniform vec2 uDn;\nfloat hf(vec3 p){int k=int(vM3.z+.5);if(k==1)return nz(p*40.).r*1.2;if(k==2)return nz(p*85.).b*.7+nz(p*20.).r*.8;if(k==3)return weave(p,430.)*1.1;if(k==4)return nz(p*vec3(60.,20.,60.)).r*2.;if(k==5)return nz(p*8.+uT*.2).r*2.;return 0.;}')
  .replace('#include <color_fragment>','#include <color_fragment>\nint fk=int(vM3.z+.5);Su S0;S0.c=diffuseColor.rgb;if(fk==1)S0.c=mix(S0.c,vec3(.32,.14,.05),smoothstep(.45,.65,fb(vP*9.)));if(fk==2)S0.c*=.6+.7*nz(vP*30.).r;if(fk==3)S0.c*=.7+.4*weave(vP,430.)-.25*smoothstep(.5,.7,fb(vP*7.));if(fk==4)S0.c*=.5+nz(vP*30.).r;if(fk==5)S0.c+=vec3(.1,.16,0.)*nz(vP*9.).r;S0.e=vec3(0);S0.m=vM3.y;vec4 vWho=vec4(200.);diffuseColor.rgb=S0.c;')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=vM3.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM3.y;').replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(vP),dy=dFdy(vP);float h0=hf(vP);normal=bumpN(normal,-vViewPosition,vec2(hf(vP+dx)-h0,hf(vP+dy)-h0)*.004,faceDirection);}').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=fk==5?1.:0.;').replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+GB)};M.fit.customProgramCacheKey=()=>'fit';
 // clothes: every weave and pattern in one material, and a clear one for lenses
 const cl=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec4 aC2;attribute vec2 aUv;attribute vec4 aMat;attribute float aPc;varying vec4 vC2;varying vec2 vUv2;varying vec4 vM4;varying float vPc;varying vec3 vP;uniform float uH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC2=aC2;vUv2=aUv;vM4=aMat;vPc=aPc;vP=position-vec3(0.,uH,0.);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+COMMON+/*glsl*/`varying vec4 vC2;varying vec2 vUv2;varying vec4 vM4;varying float vPc;varying vec3 vP;uniform vec2 uDn;uniform float uWsel;
   float cw(float x,float w){return clamp(1.-w*1.4,0.,1.)*x;}
   float hc(vec2 q,vec3 p,int k,float w){
    if(k==0)return cw(sin(q.x*1700.)*sin(q.y*1700.)*.5,w*1700./3.)+nz(p*9.).r*1.2;
    if(k==1){vec2 c=q*vec2(118.,140.);float s=abs(fract(c.x)-.5)*2.;float f=fract(c.y+s*.55);return cw((1.-pow(abs(s-.5)*2.,2.))*sin(f*3.1416)*2.4,w*140.)+nz(p*30.).r*.6;}
    if(k==2)return cw(sin((q.x+q.y)*900.)*sin((q.x-q.y)*900.),w*900./3.)*.8+nz(p*90.).r*1.1;
    if(k==3)return nz(p*vec3(8.,5.,8.)).r*.5;
    if(k==4)return nz(p*62.).b*.9+nz(p*15.).r*.8;
    if(k==5)return nz(p*110.).r*1.1+nz(p*30.).r*.6;
    if(k==6){float a=fract(q.y*70.);return cw(sin(a*3.1416)*1.7+.5*sin(q.x*520.+floor(q.y*70.)*3.14),w*90.);}
    if(k==7)return nz(p*30.).r*.12;if(k==9)return nz(p*60.).r*.8;return 0.;}
   vec3 pat(vec2 q,vec3 a,vec3 b,int k,float w){float e=max(w,.0004);vec2 c=q/.06;w/=.06;float s=0.;
    if(k==1)s=smoothstep(-w,w,abs(fract(c.x)-.5)-.25);
    if(k==2)s=smoothstep(-w,w,abs(fract(c.y)-.5)-.25);
    if(k==3){vec2 f=step(.5,fract(c));s=abs(f.x-f.y);}
    if(k==4){vec2 g=c*1.1;g.x+=.5*mod(floor(g.y),2.);s=1.-smoothstep(.25-w,.25+w,length(fract(g)-.5));}
    if(k==5){vec2 g=c*vec2(.8,.5);vec2 f=abs(fract(g)-.5);s=1.-smoothstep(.36-w,.36+w,f.x+f.y);vec2 z=fract(g+.5)-.5;float l=min(abs(abs(z.x)-abs(z.y)),1.);l=abs(fract(g.x-g.y)-.5);float l2=abs(fract(g.x+g.y)-.5);vec3 r=mix(a,b,s);return mix(r,mix(vec3(1.),a,.25),(1.-smoothstep(.012,.012+w*1.5,min(l,l2)))*.75);}
    if(k==6){vec2 f=fract(c*.7);float x=step(.62,f.x),y=step(.62,f.y),t=step(.27,f.x)*step(f.x,.33),v=step(.27,f.y)*step(f.y,.33);vec3 r=mix(a,b,(x+y)*.42);return mix(r,mix(vec3(.9,.75,.3),b,.2),max(t,v)*.6);}
    return mix(a,b,s);}`)
  .replace('#include <color_fragment>',/*glsl*/`#include <color_fragment>
   int ck=int(vM4.z+.5);float fw=max(length(dFdx(vUv2)),length(dFdy(vUv2)));Su S0;S0.c=pat(vUv2/vC2.w,diffuseColor.rgb,vC2.rgb,int(vM4.w+.5),fw/vC2.w);
   if(ck==2){vec4 z=nz(vP*150.);S0.c*=.8+.4*z.r;S0.c=mix(S0.c,vec3(.75,.62,.45),smoothstep(.62,.7,z.a)*.35);}
   if(ck==1)S0.c*=.82+.3*nz(vP*70.).r;if(ck==4)S0.c*=.72+.5*nz(vP*14.).r;if(ck==5)S0.c*=.88+.22*nz(vP*50.).r;if(ck==6)S0.c*=.78+.4*nz(vec3(floor(vUv2.y*70.)*3.,vUv2.x*40.,1.)).r;if(ck==0)S0.c*=.92+.14*nz(vP*20.).r;
   {float rm=pow(1.-min(1.,abs(dot(normalize(vNormal),normalize(vViewPosition)))),2.5);if(ck==9)S0.c=S0.c*.72+(S0.c*1.5+.05)*rm;else if(ck==1||ck==5||ck==2)S0.c+=(S0.c*.6+.04)*rm*.6;}
   S0.e=ck==11?S0.c*2.6:vec3(0.);if(abs(vPc-uWsel)<.25&&uMode==0)S0.e+=vec3(.16,.11,.03)*(.6+.4*sin(uT*5.));S0.m=vM4.y;vec4 vWho=vec4(200.+mod(vPc,50.));diffuseColor.rgb=S0.c;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=vM4.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM4.y;').replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 qx=dFdx(vUv2),qy=dFdy(vUv2);float h0=hc(vUv2,vP,ck,fw);normal=bumpN(normal,-vViewPosition,vec2(hc(vUv2+qx,vP+dx,ck,fw)-h0,hc(vUv2+qy,vP+dy,ck,fw)-h0)*(ck==1?.0028:ck==6?.0022:.0016),faceDirection);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=S0.e;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=ck==8?1.:ck==4?.25:0.;material.clearcoatRoughness=ck==4?.35:.06;').replace('#include <opaque_fragment>','#include <opaque_fragment>\nif(ck!=11)gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(3.));').replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+GB)};
 M.wear=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,vertexColors:true,clearcoat:1});M.wear.onBeforeCompile=cl;M.wear.customProgramCacheKey=()=>'wear';
 M.lens=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,vertexColors:true,transparent:true,opacity:1,roughness:.03,clearcoat:1,clearcoatRoughness:.02,depthWrite:false});M.lens.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform int uMode;\n'+s.fragmentShader.replace('void main() {','void main() {if(uMode>0)discard;').replace('#include <color_fragment>','#include <color_fragment>\nfloat lum=dot(diffuseColor.rgb,vec3(.33));diffuseColor.a=lum<.12?.9:.08;').replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=min(gl_FragColor.rgb,vec3(1.6));')};M.lens.customProgramCacheKey=()=>'lens';
 for(const k in M)M[k].envMapIntensity=1;CU=U;return M}
/* small shapes for the coverings */
export function coverGeo(kind){const p=[],n=[],uv=[],ix=[];const blade=(W,NX,NY,sh,cup,tipz)=>{for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY,x=(u*2-1),w=sh(v);p.push(x*w*W,v,cup*(1-x*x)+tipz*v*v);n.push(x*.55,-.1,1);uv.push(u,v)}for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}};
 if(kind==='feather')blade(.34,2,4,()=>1,.07,-.05);if(kind==='leaf')blade(.3,2,4,()=>1,-.06,-.12);if(kind==='quill')blade(1,4,12,()=>1,.12,0);
 if(kind==='scale')blade(.5,4,5,v=>Math.sqrt(Math.max(0,1-Math.pow(v,3.4)))*(.75+.25*Math.min(1,v*3)),.16,.05);if(kind==='fishscale')blade(.58,4,4,v=>Math.sqrt(Math.max(0,1-Math.pow(v,2.6))),.1,.02);
 if(kind==='spike'||kind==='crystal'){const S=kind==='spike'?5:6,R=kind==='spike'?.035:.2,rows=kind==='spike'?[[0,.8],[.35,1],[1,.0]]:[[0,.8],[.68,1],[1,.05]];for(let j=0;j<rows.length;j++)for(let s=0;s<=S;s++){const a=s/S*6.2832;p.push(Math.cos(a)*R*rows[j][1],rows[j][0],Math.sin(a)*R*rows[j][1]);n.push(Math.cos(a),j>1?.6:0,Math.sin(a));uv.push(s/S,rows[j][0])}for(let j=0;j<rows.length-1;j++)for(let s=0;s<S;s++){const a=j*(S+1)+s;ix.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2)}}
 return{p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),ix}}
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
export function partTexture(A){const n=A.parts.length,W=Math.max(1,n),d=new Float32Array(W*11*4),set=(i,r,v)=>d.set(v,(r*W+i)*4);
 A.insts.forEach((I,i)=>{const p=I.p,S=SKINS[p.skin.id]||SKINS.hide,k=p.skin,c1=lin(k.c1),c2=lin(k.c2),c3=lin(k.c3);set(i,0,[...c1,S.m]);set(i,1,[...c2,PAT[k.pat]||0]);set(i,2,[...c3,(k.ps||1)*Math.pow(I.M.s,.5)]);set(i,3,[p.el?ELS.indexOf(p.el)+1:0,p.ea,(p.seed||0)%13,I.M.s]);
  const sore=['stitched','baseball','stapled','zipped'].includes(p.join)&&I.pi>=0&&S.m!==21&&S.m!==23?1:0;set(i,4,[sore,.5,A.parts[i].fur*(S.m===30?1.2:1),0]);set(i,5,[...lin(p.iris||'#d9a521'),0]);
  const x=hard(p,I.def.cat);set(i,6,[...x.gum,0]);set(i,7,[...x.claw,p.claw||I.def.kind?1:0]);set(i,8,[...x.tooth,0]);set(i,10,[...x.metal,0]);const u=p.mut||{};set(i,9,[u.wither||0,u.melt||0,u.crystal||0,I.clear||0])});
 const t=new THREE.DataTexture(d,W,11,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t}
