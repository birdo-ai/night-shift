// glsl.js - what every world shares: noise, shapes, the two people, the bird, presents, cloth, light, and the camera ray.
// Each pixel asks "how far is the nearest thing?" (world(p) fills d and m), walks there, and lights what it finds.
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oD;
uniform vec2 uRes; uniform int uS,uHas; uniform float uT,uF;
uniform vec3 uCo,uCx,uCy,uCz; uniform vec4 uLens;            // lens: focal length, opening, focus distance
uniform vec4 P[56],B[16],X[40],K[14];                        // people, bird, props, lights
uniform sampler2D uNoise,uArt,uMask,uMaskD;
#define sat(x) clamp(x,0.,1.)
#define C(r,g,b) pow(vec3(r,g,b)/255.,vec3(2.2))
const float PI=3.14159265;
float d,m; void U(float x,float i){ if(x<d){ d=x; m=i; } }
vec4 rA,rB;
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float sx(float a,float b,float k){ return -sm(-a,-b,k); }
mat2 r2(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float n3(vec3 x){ vec3 p=floor(x),f=x-p; f=f*f*(3.-2.*f); vec2 g=textureLod(uNoise,(p.xy+vec2(37.,239.)*p.z+f.xy+.5)/256.,0.).xy; return mix(g.x,g.y,f.z); }
float n2(vec2 x){ vec2 p=floor(x),f=x-p; f=f*f*(3.-2.*f); return textureLod(uNoise,(p+f+.5)/256.,0.).x; }
float fb(vec3 p){ return .5*n3(p)+.25*n3(p*2.03+7.1)+.125*n3(p*4.1+3.7); }
float fb2(vec2 p){ return .5*n2(p)+.25*n2(p*2.03+7.1)+.125*n2(p*4.1+3.7); }
float cap(vec3 p,vec3 a,vec3 b,float r,float s){ vec3 q=p-a,e=b-a; float h=sat(dot(q,e)/max(dot(e,e),1e-5)); return length(q-e*h)-mix(r,s,h); }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*sat(dot(q,e)/dot(e,e))); }
float star5(vec2 p,float r,float f){ const vec2 a=vec2(.809016994,-.587785252),b=vec2(-.809016994,-.587785252); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r;
  vec2 e=f*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,e)/dot(e,e),0.,r); return length(p-e*h)*sign(p.y*e.x-p.x*e.y); }
float fluff(vec3 p){ return n3(p*13.)+.6*n3(p*29.)-.8; }
vec3 inP(int o,vec3 p){ return vec3(dot(P[o].xyz,p),dot(P[o+1].xyz,p),dot(P[o+2].xyz,p)); }
vec3 inB(vec3 p){ return vec3(dot(B[1].xyz,p),dot(B[2].xyz,p),dot(B[3].xyz,p)); }
vec3 inX(int o,vec3 p){ return vec3(dot(X[o].xyz,p),dot(X[o+1].xyz,p),dot(X[o+2].xyz,p)); }

// ---------- a person (o = where the pose starts in P, id = first material; hair instead of a hat for the girl)
// materials: 0 head, 1 limbs, 2 wool, 3 hat, 4 fluff, 5 hair, 6 hair tie
vec3 torso(vec3 p,int o){ vec3 q=inP(o+1,p-P[o].xyz); float s=P[o].w; q.y/=s; q.xz*=sqrt(s); float h=sat((.98-q.y)/1.05); q.xz-=P[o+26].yz*h*h; return q; }
float bell(vec3 q){ float h=sat((.98-q.y)/1.05),a=atan(q.x,q.z),r=length(q.xz);
  float R=mix(.19,.56,pow(h,.72))+.016*h*h*sin(a*7.+1.), hem=-.02-.15*pow(abs(cos(a)),2.5);
  return sx((r-R)*.86,max(hem-q.y,q.y-.98),.09)*.9; }
void fig(vec3 p,int o,float id,bool girl){
  vec4 bs=P[o+27]; float bd=length(p-bs.xyz)-bs.w; if(bd>.25){ d=min(d,bd); return; } if(bd>d) return;
  float b=bell(torso(p,o))*min(P[o].w,1.);
  vec3 eL=P[o+9].xyz,hL=P[o+10].xyz,eR=P[o+12].xyz,hR=P[o+13].xyz;
  b=sm(b,min(cap(p,P[o+8].xyz,eL,.155,.135),cap(p,eL,mix(eL,hL,.8),.135,.13)),.12);
  b=sm(b,min(cap(p,P[o+11].xyz,eR,.155,.135),cap(p,eR,mix(eR,hR,.8),.135,.13)),.12);
  U(b,id+2.);
  float l=min(length(p-hL),length(p-hR))-.135;
  l=min(l,sm(cap(p,P[o+14].xyz,P[o+15].xyz,.17,.165),cap(p,P[o+15].xyz,P[o+16].xyz,.165,.175),.06));
  l=min(l,sm(cap(p,P[o+17].xyz,P[o+18].xyz,.17,.165),cap(p,P[o+18].xyz,P[o+19].xyz,.165,.175),.06));
  U(l,id+1.);
  vec3 k=inP(o+5,p-P[o+4].xyz); float hs=P[o+4].w; k.y/=hs; k.xz*=sqrt(hs);
  U((length(k)-.62)*min(hs,1.),id);
  vec3 c1=P[o+20].xyz,c2=P[o+21].xyz,c3=P[o+22].xyz;
  if(!girl){
    vec3 g=k-vec3(0.,.33,-.03); g.yz*=r2(.2);
    float t=length(vec2(length(g.xz)-.505,g.y*.82))-.098; if(t<.12) t+=.05*fluff(k); U(t*.8,id+4.);
    vec3 h0=P[o+4].xyz+P[o+6].xyz*.33*hs;
    float z=P[o+20].w,h=cap(p,h0,c1,.5*z,.33*z); h=sm(h,cap(p,c1,c2,.33*z,.19*z),.1); h=sm(h,cap(p,c2,c3,.19*z,.08),.06); U(h,id+3.);
    t=length(p-c3)-.155; if(t<.12) t+=.06*fluff((p-c3)*1.2+3.); U(t*.8,id+4.);
  } else {
    float e=length(k-vec3(0.,.035,-.045))-.665; vec2 w=(k.xy-vec2(.03,-.22-.16*k.x))/vec2(.5,.56);
    float win=k.z>0.?(length(w)-1.)*.45:1.; e=sx(e,-win,.07); e=max(e,-.42-k.y+.25*k.z);
    float st=atan(k.x+.12,k.y+.34); e+=.011*sin(st*15.+2.*sin(st*4.+k.z*3.))*smoothstep(.06,.0,abs(e)); U(e*.85,id+5.);
    U(length(p-c1)-.13,id+6.);
    float h=sm(cap(p,c1,c2,.14,.21),cap(p,c2,c3,.21,.03),.08); U(h,id+5.);
  }
}
// ---------- Mr. Bird. materials: 0 body, 1 beak, 2 hat, 3 fluff, 4 feet, 5 wings
vec3 birdQ(vec3 p){ vec3 q=inB(p-B[0].xyz); float s=B[0].w; q.y/=s; q.xz*=sqrt(s); q.xz-=B[4].xy*q.y*q.y; return q; }
void bird(vec3 p,float id){
  vec4 bs=B[15]; float bd=length(p-bs.xyz)-bs.w; if(bd>.2){ d=min(d,bd); return; } if(bd>d) return;
  vec3 q=birdQ(p); float s=min(B[0].w,1./sqrt(B[0].w))*.95;
  vec2 rc=vec2(length(q.xz),q.y-.33); float k=dot(rc,vec2(-.1413,.98997)), b=k<0.?length(rc)-.345:k>.4554?length(rc-vec2(0.,.46))-.28:dot(rc,vec2(.98997,.1413))-.345;   // a cone that touches both spheres, so there is no crease
  b=sm(b,cap(q,vec3(0.,.3,-.2),vec3(0.,.5,-.56),.13,.075),.12); U(b*s,id);
  float w=min(cap(q,vec3(-.24,.55,.02),B[5].xyz,.13,.1),cap(q,vec3(.24,.55,.02),B[6].xyz,.13,.1)); U(sm(w,b+.03,.05)*s,id+5.);
  float o=B[12].x; U(min(ell(q-vec3(0.,.715+o*.03,.34),vec3(.1,.055,.14)),ell(q-vec3(0.,.665-o*.055,.31),vec3(.08,.04,.11)))*s,id+1.);
  vec3 f=q; float lg=B[12].y*(1.+sign(q.x)*B[12].z); f.x=abs(f.x); float ft=ell(f-vec3(.13,.02-lg,.1),vec3(.1,.045,.15)); if(lg>.01) ft=min(ft,cap(f,vec3(.13,.1,.02),vec3(.13,.02-lg,.03),.036,.036)); U(ft*s*.9,id+4.);
  vec3 g=q-vec3(0.,.985,-.02); g.yz*=r2(.16); float t=length(vec2(length(g.xz)-.235,g.y*.85))-.06; if(t<.1) t+=.035*fluff(q*1.5); U(t*.8*s,id+3.);
  vec3 c1=B[8].xyz,c2=B[9].xyz,c3=B[10].xyz,h0=B[7].xyz;
  t=sm(cap(p,h0,c1,.235,.15),cap(p,c1,c2,.15,.085),.05); t=sm(t,cap(p,c2,c3,.085,.04),.03); U(t,id+2.);
  t=length(p-c3)-.085; if(t<.1) t+=.035*fluff((p-c3)*1.6); U(t*.8,id+3.);
}
// ---------- presents. gift: open box standing on y=0. lid: its origin is the middle of the lid's underside
float bandOf(vec3 p,float w){ return min(abs(p.x),abs(p.z))-w; }
void gift(vec3 p,float hh,float w,float id){
  float bd=box(p-vec3(0.,hh*.5,0.),vec3(w,hh*.5,w),0.); if(bd>.2){ d=min(d,bd); return; }
  float o=box(p-vec3(0.,hh*.5,0.),vec3(w,hh*.5,w),.03)-.012*smoothstep(.006,-.006,bandOf(p,.13));
  float i=box(p-vec3(0.,hh*.5+.1,0.),vec3(w-.05,hh*.5,w-.05),.02); U(max(o,-i),id); }
void bow(vec3 p,float id){ vec3 b=p; b.x=abs(b.x); vec3 e=b-vec3(.28,.13,0.); e.xy*=r2(.42); e.yz*=r2(.62);
  float w=.17*(.4+.6*smoothstep(-.28,.1,e.x)), l=length(vec2(length(e.xy*vec2(1.,1.5))-.23,max(abs(e.z)-w,0.)))-.028; U(l*.62,id);
  vec3 t=b-vec3(.24,-.02,.2); t.xz*=r2(-.75); U(box(t-vec3(.1,-.03+.03*sin(t.x*14.),0.),vec3(.3,.012,.075),.01)*.8,id);
  U(ell(p-vec3(0.,.06,0.),vec3(.12,.1,.14)),id); }
void lid(vec3 p,float w,float id){
  float bd=length(p-vec3(0.,.25,0.))-w*1.55; if(bd>.25){ d=min(d,bd); return; }
  float o=box(p-vec3(0.,.12,0.),vec3(w,.14,w),.035)-.012*smoothstep(.006,-.006,bandOf(p,.13));
  U(max(o,-box(p-vec3(0.,-.03,0.),vec3(w-.06,.14,w-.06),.02)),id); bow(p-vec3(0.,.28,0.),id+1.); }

void world(vec3 p);
float map(vec3 p){ d=1e3; m=0.; world(p); return d; }

// ---------- cloth and other surfaces
struct S{ vec3 c,e; float gl,sh,mir,tr; };                   // colour, own light, gloss, soft edge light, mirror, light passing through
vec3 stitch(vec2 u){ float x=abs(fract(u.x)-.5)*2.,y=u.y+x*.6; return vec3(sqrt(sat(sin(PI*fract(y))))*(.6+.4*sin(PI*x)),floor(u.x),floor(y)); }
float knitBump(inout vec3 n,vec3 ax,vec2 u,float k){ vec3 t=normalize(cross(ax,n)+1e-4),b=cross(n,t); float h=stitch(u).x; n=normalize(n-k*((stitch(u+vec2(.12,0.)).x-h)*t+(stitch(u+vec2(0.,.12)).x-h)*b)*4.); return h; }
void fuzz(inout vec3 n,vec3 p,float f,float k){ vec3 q=p*f; n=normalize(n+k*(vec3(n3(q),n3(q+31.3),n3(q+57.7))-.5)); }
float fair(float i,float j){                                  // knitted pattern: 1 = cream stitch
  float c=abs(mod(i,8.)-4.),e=c+abs(j-5.); if(j<1.) return 1.; if(j==1.||j==9.) return mod(i,2.); return j<9.&&(e<1.5||(e>2.5&&e<3.5))?1.:0.; }
S mat(vec3 c,float gl,float sh,float tr){ return S(c,vec3(0.),gl,sh,0.,tr); }
const vec3 CREAM=vec3(.905,.745,.49), DARK=vec3(.012,.009,.012);
void eyeball(vec2 e,vec2 r,inout S s,inout vec3 n,vec3 x,vec3 y){ vec2 q=e/r; float l=dot(q,q); if(l<1.){ s=mat(DARK,1.,0.,0.); n=normalize(n+.7*(x*q.x+y*q.y)); if(length(e-r*vec2(.3,.42))<r.x*.36) s.e=vec3(1.5); if(length(e+r*vec2(.32,.45))<r.x*.17) s.e=vec3(.6); } }
void face(vec3 k,int o,bool girl,inout S s,inout vec3 n){
  if(k.z<-.05) return; vec4 E=P[o+23],M=P[o+24],W=P[o+25]; float cs=P[o+26].x; vec3 ax=P[o+5].xyz,ay=P[o+6].xyz;
  vec2 f=vec2(atan(k.x,k.z),atan(k.y,length(k.xz)))*.62-E.zw;
  vec2 ch=(vec2(abs(f.x),f.y)-vec2(.29,-.13))/vec2(.1,.075); s.c=mix(s.c,vec3(.9,.25,.2),P[o+26].w*exp(-dot(ch,ch)));
  if(girl){ vec2 g=abs(vec2(abs(f.x)-.24,f.y+.11)); if(min(length(g-vec2(.02,.012)),length(vec2(g.x,g.y-.03)))<.011) s.c=vec3(.75,.2,.1); }
  for(int i=0;i<2;i++){ float sd=i==0?-1.:1.,op=i==0?E.x:E.y; vec2 e=f-vec2(sd*.135,0.); float l;
    if(op>.22){ eyeball(e,vec2(.066,.1*op),s,n,ax,ay); }
    else { if(cs>1.5) l=min(seg(e*vec2(-sd,1.),vec2(-.055,0.),vec2(.06,.05)),seg(e*vec2(-sd,1.),vec2(-.055,0.),vec2(.06,-.05)));
      else l=abs(e.y-cs*(.028-8.*e.x*e.x))/sqrt(1.+256.*e.x*e.x)+max(abs(e.x)-.075,0.); if(l<.0145) s=mat(DARK,.2,0.,0.); }
    if(girl){ vec2 g=vec2(e.x*sd,e.y-.05*op); if(min(seg(g,vec2(.045,.02),vec2(.105,.06)),seg(g,vec2(.055,-.01),vec2(.12,.015)))<.011) s=mat(DARK,.2,0.,0.); }
    float an=i==0?W.x:W.y; vec2 w=e-vec2(0.,.175+W.z); w*=r2(-an*sd); if(W.w>.5&&seg(w,vec2(-.055,0.),vec2(.055,0.))<.0155) s=mat(DARK,.2,0.,0.); }
  vec2 g=f-vec2(0.,-.18); float u=g.x/max(M.x,.001),yc=M.y*(u*u-.5);
  if(M.w>.5){ vec2 q=abs(g-vec2(0.,yc))-vec2(M.x,M.z); float b=max(q.x,q.y); if(b<.013){ s=mat(vec3(.9),.6,0.,0.); if(b>-.002||abs(g.y-yc)<.007||abs(fract(g.x/.052)-.5)>.43) s=mat(DARK,.2,0.,0.); } }
  else if(M.z>.012){ float op=M.z*sqrt(max(1.-u*u,0.)),a=yc-g.y; if(abs(u)<1.&&a>-.35*op&&a<op){ s=mat(vec3(.16,.012,.02),.5,0.,0.); if(a>op*.42) s.c=vec3(.75,.12,.13); } }
  else if(abs(u)<1.&&abs(g.y-yc)<.0135) s=mat(DARK,.2,0.,0.); }
bool figS(vec3 p,inout vec3 n,int o,float id,bool girl,inout S s){
  float k=m-id; if(k<-.5||k>6.5) return false;
  if(k<.5){ vec3 q=inP(o+5,p-P[o+4].xyz); s=mat(CREAM,.12,.5,.35); fuzz(n,q,34.,.16); face(q,o,girl,s,n); }
  else if(k<1.5){ s=mat(CREAM,.12,.5,.35); fuzz(n,p-P[o].xyz,34.,.16); }
  else if(k<2.5){ vec3 q=torso(p,o); float b=bell(q); vec3 a=P[o+8].xyz,e=P[o+9].xyz,w=P[o+10].xyz; float bl=min(cap(p,a,e,.155,.135),cap(p,e,w,.135,.13)),br=min(cap(p,P[o+11].xyz,P[o+12].xyz,.155,.135),cap(p,P[o+12].xyz,P[o+13].xyz,.135,.13));
    vec3 col=girl?C(38.,122.,128.):C(188.,28.,62.), lt=girl?C(250.,236.,205.):C(250.,236.,205.); vec2 u; vec3 ax; float pt;
    if(b<min(bl,br)+.015){ u=vec2(atan(q.x,q.z)/(2.*PI)*48.,q.y*15.+2.4*pow(abs(cos(atan(q.x,q.z))),2.5)+.4); ax=P[o+2].xyz; vec3 st=stitch(u); pt=fair(st.y,st.z); if(q.y>.9) pt=1.; if(dot(n,ax)<-.8) { s=mat(col*.35,.05,.4,.1); return true; } }
    else { if(br<bl){ a=P[o+11].xyz; e=P[o+12].xyz; w=P[o+13].xyz; } bool up=cap(p,a,e,.155,.135)<cap(p,e,w,.135,.13); vec3 A=up?a:e,Z=up?e:w; ax=normalize(Z-A); vec3 r=p-A; vec3 t1=normalize(cross(ax,vec3(.13,.31,.94))),t2=cross(ax,t1);
      u=vec2(atan(dot(r,t1),dot(r,t2))/(2.*PI)*14.,dot(r,ax)*15.); pt=(!up&&dot(p-w,ax)>-.2)?1.:0.; }
    float h=knitBump(n,ax,u,.34); s=mat(mix(col,lt,pt)*(.42+.62*h),.05,.7,.15); }
  else if(k<3.5){ s=mat(C(214.,22.,28.),.06,.8,.12); fuzz(n,p*1.7,40.,.35); }
  else if(k<4.5){ s=mat(vec3(.92,.89,.84),.02,.6,.6); fuzz(n,p,30.,.5); }
  else if(k<5.5){ vec3 q=inP(o+5,p-P[o+4].xyz); float w=sin(atan(q.x+.12,q.y+.34)*42.+q.z*11.); s=mat(C(240.,190.,92.)*(.82+.2*w),.35,.5,.25); }
  else s=mat(C(214.,40.,70.),.2,.5,.1);
  return true; }
bool birdS(vec3 p,inout vec3 n,float id,inout S s){
  float k=m-id; if(k<-.5||k>5.5) return false; vec3 q=birdQ(p);
  if(k<.5||k>4.5){ s=mat(C(124.,80.,210.),.08,.9,.2); fuzz(n,q,38.,.3); if(k<.5){ float be=length((q.xy-vec2(0.,.36))/vec2(.22,.3)); if(q.z>0.) s.c=mix(s.c,C(158.,124.,228.),smoothstep(1.1,.8,be));
      if(q.z>.05) for(int i=0;i<2;i++){ float sd=i==0?-1.:1.,op=i==0?B[11].x:B[11].y; vec2 e=q.xy-vec2(sd*.098,.862)-B[11].zw; if(op>.22) eyeball(e,vec2(.054,.08*op),s,n,B[1].xyz,B[2].xyz); else if(abs(e.y-(.02-10.*e.x*e.x))/sqrt(1.+400.*e.x*e.x)+max(abs(e.x)-.058,0.)<.012) s=mat(DARK,.2,0.,0.); } } }
  else if(k<1.5){ s=mat(C(246.,170.,40.),.5,.2,.2); if(B[12].x>.12&&abs(q.y-.69)<.018*B[12].x+.004&&q.z<.4) s.c=vec3(.12,.02,.01); }
  else if(k<2.5){ s=mat(C(214.,22.,28.),.06,.8,.12); fuzz(n,p*1.7,40.,.35); }
  else if(k<3.5){ s=mat(vec3(.92,.89,.84),.02,.6,.6); fuzz(n,p,34.,.5); }
  else s=mat(C(240.,140.,40.),.3,.3,.2);
  return true; }
// wrapping paper with a satin ribbon; pat 0 stars, 1 dots, 2 stripes
S paper(vec3 p,vec3 n,vec3 col,vec3 ink,vec3 rib,int pat){
  vec3 a=abs(n); vec2 u=a.y>.6?p.xz:(a.x>.6?p.zy:p.xy); if(bandOf(p,.13)<0.&&(a.y>.6||(a.x>.6?abs(p.z):abs(p.x))<.13)){ float w=a.x>.6?p.z:p.x; S s=mat(rib,.75,.4,.05); s.c*=.9+.1*sin((a.y>.6?p.x+p.z:w)*180.); return s; }
  vec2 g=u*3.2; vec2 i=floor(g); g=fract(g)-.5; if(mod(i.x+i.y,2.)<.5) g=vec2(9.); float w=pat==0?star5(g,.3,.45):pat==1?length(g)-.22:abs(fract(u.x*3.+u.y*3.)-.5)-.18;
  return mat(mix(col,ink,step(w,0.)),.45,.25,.05); }
`;
const TAIL = `
float march(vec3 ro,vec3 rd,float t,float far,int n){ float h=0.; for(int i=0;i<n;i++){ h=map(ro+rd*t); if(h<.0005*t+.0003) return t; t+=h*.92; if(t>far) return 1e4; } return h<.004*t+.02?t:1e4; }
vec3 nrm(vec3 p,float e){ vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=k*map(p+k*e); } return normalize(n); }
float shade(vec3 p,vec3 l,float far){ float t=.02+.03*rB.z; for(int i=0;i<40;i++){ float h=map(p+l*t); if(h<.0015) return 0.; t+=clamp(h,.015,1.5); if(t>far) break; } return 1.; }
vec3 lit(vec3 p,vec3 n,vec3 rd,S s,bool full){
  vec3 L=normalize(K[0].xyz+K[0].w*(rB.xyz*2.-1.)); float nv=max(dot(n,-rd),0.),nl=dot(n,L),w=.12+.5*s.tr;
  float dif=sat((nl+w)/(1.+w)); float sh=full&&dif>0.?shade(p+n*.012,L,12.):1.; sh=mix(sh,1.,s.tr*.25);
  float ao=1.; if(full){ vec3 r=normalize(rA.xyz*2.-1.+1e-3); vec3 q=normalize(n+.9*r); float h=.03+.62*rA.w*rA.w; ao=sat(map(p+n*.004+q*h)/(h*max(dot(n,q),.15))); }
  vec3 am=mix(K[3].rgb,K[2].rgb,.5+.5*n.y), c=s.c*(K[1].rgb*dif*sh+am*mix(ao,1.,.12));
  vec3 lp=K[4].xyz-p; float ll=dot(lp,lp); vec3 pl=K[5].rgb*sat((dot(n,normalize(lp))+.35)/1.35)/(K[4].w+ll); c+=s.c*pl*mix(ao,1.,.4);
  vec3 l2=K[12].xyz-p; c+=s.c*K[13].rgb*sat((dot(n,normalize(l2))+.35)/1.35)/(K[12].w+dot(l2,l2))*mix(ao,1.,.4);
  vec3 h=normalize(L-rd); float g=mix(10.,260.,s.gl*s.gl); c+=K[1].rgb*sh*s.gl*(g+6.)*.03*pow(max(dot(n,h),0.),g)*step(0.,nl);
  h=normalize(normalize(lp)-rd); c+=pl*s.gl*(g+6.)*.02*pow(max(dot(n,h),0.),g);
  float fr=pow(1.-nv,3.); c+=(s.c*.6+.12)*s.sh*fr*(am*1.6+K[1].rgb*dif*sh*.5)*ao;
  c+=(s.c*.8+.08)*K[9].rgb*pow(1.-nv,2.2)*sat(dot(n,normalize(K[8].xyz))*.8+.2)*mix(ao,1.,.3);
  return c+s.e; }
vec3 fog(vec3 c,vec3 rd,float t){ return mix(c,K[6].rgb,1.-exp(-K[6].w*max(t-K[7].x,0.))); }
vec3 look(vec3 ro,vec3 rd,float t,bool full){ vec3 p=ro+rd*t; map(p); float mm=m; vec3 n=nrm(p,.0012+.0006*t); m=mm; S s=surf(p,n,rd,t);
  vec3 c=lit(p,n,rd,s,full);
  if(full&&s.mir>0.){ float f=s.mir>=1.?.94:s.mir*mix(.35,1.,pow(1.-max(dot(n,-rd),0.),3.)); vec3 r=reflect(rd,n); float q=march(p+n*.03,r,.02,FAR,60); vec3 e; if(q<FAR){ vec3 a=p+n*.03; vec3 pp=a+r*q; map(pp); float m2=m; vec3 n2=nrm(pp,.003+.001*q); m=m2; S s2=surf(pp,n2,r,q); e=fog(lit(pp,n2,r,s2,false),r,q); } else e=sky(r); c=mix(c,e*mix(vec3(1.),s.c*1.4,.5),f); }
  return fog(c,rd,t); }
float ig(vec2 q){ return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715)))); }
void main(){
  vec4 un=vec4(0.); vec2 ud=vec2(0.); if(uHas==1){ un=texelFetch(uMask,ivec2(gl_FragCoord.xy),0); ud=texelFetch(uMaskD,ivec2(gl_FragCoord.xy),0).xy; if(un.a>.999){ oC=vec4(un.rgb,1.); oD=vec4(ud,0.,1.); return; } }
  float s=float(uS); vec2 q=gl_FragCoord.xy+5.588238*mod(uF,61.);
  rA=fract(vec4(ig(q),ig(q+vec2(47.3,17.9)),ig(q+vec2(91.7,53.1)),ig(q+vec2(13.1,77.7)))+s*vec4(.7548776662,.5698402910,.8191725134,.6710436067));
  rB=fract(vec4(ig(q+vec2(23.9,11.3)),ig(q+vec2(63.1,37.9)),ig(q+vec2(7.7,97.3)),ig(q+vec2(33.3,41.7)))+s*vec4(.5698402910,.7548776662,.6180339887,.4142135624));
  vec2 aa=fract(vec2(.5)+s*vec2(.7548776662,.5698402910)); vec2 uv=(gl_FragCoord.xy-.5+aa-.5*uRes)/(.5*uRes.y);
  vec3 r=normalize(vec3(uv,uLens.x)), rd=uCx*r.x+uCy*r.y+uCz*r.z, ro=uCo; float lr=uLens.y*sqrt(rB.w),la=2.*PI*rA.x; vec3 fp=ro+rd*uLens.z/r.z; ro+=uCx*lr*cos(la)+uCy*lr*sin(la); rd=normalize(fp-ro);
  float t=march(ro,rd,NEAR,FAR,STEPS),a=1.,th=hole(ro,rd); vec3 c;
  if(th<t){ vec4 g=pane(ro,rd,th); c=g.rgb; a=g.a; t=th; } else if(t<FAR) c=look(ro,rd,t,true); else { c=sky(rd); t=FAR; }
  c+=over(ro,rd,min(t,FAR)); c=clamp(c,0.,40.);
  oC=vec4(un.rgb+(1.-un.a)*c,a); float sharp=uLens.y*abs(t-uLens.z)/max(t*uLens.z,1e-3)*uLens.x*uRes.y*.5<1.2?1.:0.; oD=vec4(mix(vec2(t,sharp),ud,un.a),0.,1.); }
`;
