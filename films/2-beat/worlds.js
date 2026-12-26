// worlds.js - the places. Each one fills world(p), surf (what a thing is made of), sky, and hole/pane (the way to the next place).
const WORLDS = {};

// ---------- 1. the living room. X0-3 lid, X4 tag, X5 box: how open, squash
WORLDS.room = `
const int STEPS=130; const float NEAR=.02,FAR=30.,BW=.74,BH=1.;
void tree(vec3 p){
  float bd=max(length(p.xz)-1.8,abs(p.y-2.75)-2.95); if(bd>.3){ d=min(d,bd); return; }
  U(cap(p,vec3(0.),vec3(0.,1.,0.),.19,.16),73.);
  float a=atan(p.z,p.x),r=length(p.xz),k0=clamp(floor((p.y-.72)/.62),0.,5.);
  for(int i=0;i<2;i++){ float k=k0-float(i); if(k<0.) break; float R=1.62-k*.245,y=p.y-.72-k*.62,wv=sin(a*9.+k*2.1);
    float Rk=R*(1.+.055*wv),H=1.12; y+=.05*wv*r; float sd=(r-Rk*(1.-y/H))*H/sqrt(H*H+R*R); U(sx(sd,-y,.1)*.8,70.);
    float c=2.*PI/6.,aa=a+k*.9,j=floor(aa/c+.5),ab=j*c-k*.9; vec3 q=p-vec3(cos(ab)*R*.99,.72+k*.62-.1,sin(ab)*R*.99); U(length(q)-.125-.03*h1(k*7.+mod(j,6.)),71.); }
  vec3 q=p-vec3(0.,5.12,0.); q.xz*=r2(X[6].x); float s=star5(q.xy,.42,.46); U(max(s,abs(q.z)-.1*sat(-s*7.+.25))*.7,72.); }
void world(vec3 p){
  U(p.y,60.); U(p.z+4.,61.);
  float r=length(p.xz-vec2(0.,.1)); U((length(vec2(max(r-2.25,0.),max(abs(p.y)-.03,0.)))-.02),62.);
  vec2 wq=abs(p.xy-vec2(-1.3,3.15)); vec2 wf=wq-vec2(1.12,1.38); float fr=max(abs(max(wf.x,wf.y))-.085,abs(p.z+3.96)-.13);
  fr=min(fr,max(max(min(wq.x,wq.y)-.035,max(wf.x,wf.y)),abs(p.z+3.96)-.07)); fr=min(fr,box(p-vec3(-1.3,1.66,-3.85),vec3(1.35,.05,.26),.02)); U(fr,63.);
  vec3 b=p; b.y/=X[5].y; b.xz*=sqrt(X[5].y); gift(b,BH,BW,64.);
  lid(inX(1,p-X[0].xyz),BW+.06,65.);
  vec3 t=p-X[4].xyz; t.xy*=r2(X[4].w); U(box(t-vec3(0.,-.31,0.),vec3(.235,.31,.012),.01),67.);
  U(length(vec2(length(t.xy-vec2(0.,.06))-.1,t.z))-.012,68.);
  tree(p-vec3(1.45,0.,-2.35));
  vec3 g=p-vec3(1.75,0.,-.95); g.xz*=r2(.35); U(box(g-vec3(0.,.42,0.),vec3(.5,.42,.42),.03),80.); if(length(g-vec3(0.,1.,0.))<1.) bow(g-vec3(0.,.86,0.),83.);
  g=p-vec3(-2.05,0.,-2.5); g.xz*=r2(-.3); U(box(g-vec3(0.,.55,0.),vec3(.42,.55,.42),.03),81.);
  g=p-vec3(-1.35,0.,-2.75); g.xz*=r2(.2); U(box(g-vec3(0.,.3,0.),vec3(.5,.3,.4),.03),82.);
  if(X[7].w>0.){ U(length(p-X[7].xyz)-X[7].w,74.); U(cap(p,X[7].xyz+vec3(0.,X[7].w,0.),X[7].xyz+vec3(0.,X[7].w+.09,0.),.09,.09),75.); U(length((p-X[7].xyz).xz)+(p.y<X[7].y?9.:0.)-.008,75.); }
  float d0=d,m0=m; d=1e3; fig(p,0,0.,false); if(uT>19.8&&(m==3.||m==4.)) d=max(d,dot(p-X[0].xyz,X[2].xyz)-.03); if(d0<d){ d=d0; m=m0; }   // the lid presses his hat flat
  bird(p,20.); }
vec3 night(vec2 q){ vec3 c=mix(C(58.,92.,150.),C(10.,20.,58.),smoothstep(-1.,4.5,q.y)); vec2 g=floor(q*7.); vec2 r=h2(g); c+=smoothstep(.09,.0,length(fract(q*7.)-.2-.6*r))*step(.86,r.x)*.8*smoothstep(.5,2.5,q.y);
  float mo=length(q-vec2(-2.6,4.1)); c+=C(255.,240.,205.)*(smoothstep(.42,.4,mo)*2.2+.16/(.35+mo*mo));
  for(int i=0;i<3;i++){ float f=float(i); float hgt=1.7-f*.95+(1.25-f*.3)*abs(fract((q.x+f*1.7)*(.21+f*.07))-.5)*2.+.35*fb2(vec2(q.x*1.7+f*9.,3.)); vec3 mc=mix(C(70.,98.,150.),C(150.,176.,220.),f*.5); float sn=smoothstep(.35,.0,hgt-q.y+.25*n2(q*5.)); mc=mix(mc,C(214.,228.,250.),sn*(1.-f*.3)); c=mix(c,mc,smoothstep(.02,-.02,q.y-hgt)); }
  for(int i=0;i<3;i++){ float f=float(i),z=1.6+f*1.1; vec2 u=q*z+vec2(sin(uT*.6+f)*.4,uT*(1.5+f*.4)); vec2 gi=floor(u),o=h2(gi+f*17.); c+=smoothstep(.085,.03,length(fract(u)-.2-.6*o))*step(.35,o.y)*.55; }
  return c; }
S surf(vec3 p,inout vec3 n,vec3 rd,float t){
  S s=mat(vec3(.5),.1,.1,0.); if(figS(p,n,0,0.,false,s)) return s; if(birdS(p,n,20.,s)) return s;
  if(m==60.){ float i=floor(p.x*2.2); vec2 u=vec2(p.z*.5+h1(i)*5.,p.x*9.); s=mat(mix(C(74.,42.,38.),C(110.,64.,48.),.6*h1(i+floor(u.x)*7.)+.4*n2(vec2(u.x*2.,u.y*3.))),.5,.2,0.); s.c*=smoothstep(.0,.035,abs(fract(p.x*2.2)-.5)*-1.+.5)*.6+.4; return s; }
  if(m==61.){ vec2 w=abs(p.xy-vec2(-1.3,3.15))-vec2(1.1,1.36); if(max(w.x,w.y)<0.){ s=mat(vec3(0.),0.,0.,0.); vec3 q=p+rd*(5./max(-rd.z,.2)); s.e=night(q.xy-vec2(-1.3,2.1))*1.15; return s; }
    if(p.y<1.25){ s=mat(C(86.,46.,62.),.25,.2,0.); float g=abs(fract(p.x*1.6)-.5); n=normalize(n+vec3(smoothstep(.45,.5,g)*sign(fract(p.x*1.6)-.5)*.5,smoothstep(1.17,1.2,p.y)*.6,0.)); }
    else { vec2 u=p.xy*2.4; u.x+=.5*mod(floor(u.y),2.); vec2 g=fract(u)-.5; float k=star5(g,.17,.42); s=mat(mix(C(120.,58.,84.),C(156.,84.,108.),step(k,0.)*.7),.05,.1,0.); } return s; }
  if(m==62.){ float r=length(p.xz-vec2(0.,.1)),a=atan(p.x,p.z-.1); vec2 u=vec2(a*22.,r*13.); vec3 st=stitch(u); float b=mod(floor(st.z/3.),3.); s=mat(b<.5?C(236.,214.,178.):b<1.5?C(168.,32.,54.):C(38.,84.,92.),.02,.6,.1); s.c*=.4+.65*st.x; n=normalize(n+vec3(cos(a*22.)*.12,0.,sin(a*22.)*.12)); return s; }
  if(m==63.){ s=mat(C(238.,222.,200.),.35,.2,0.); return s; }
  if(m==64.||m==65.){ vec3 q=m==65.?inX(1,p-X[0].xyz):p; vec3 nn=m==65.?inX(1,n):n; if(m==65.&&nn.y<-.5){ s=mat(C(250.,214.,140.),.05,.2,0.); return s; } return paper(q,nn,C(14.,86.,98.),C(246.,196.,92.),C(236.,170.,60.),0); }
  if(m==66.||m==83.){ s=mat(m==66.?C(240.,176.,64.):C(236.,226.,206.),.8,.5,.15); return s; }
  if(m==67.){ vec3 q=p-X[4].xyz; q.xy*=r2(X[4].w); vec2 u=vec2(q.x/.47+.5,-q.y/.62); s=mat(C(232.,204.,156.),.03,.3,.15); fuzz(n,p,60.,.12); vec4 a=texture(uArt,vec2(u.x,u.y)*.25); s.c=mix(s.c*(.9+.2*n2(q.xy*70.)),a.rgb,a.a*step(.5,n.z)); if(length(q.xy-vec2(0.,-.045))<.026) s.c*=.15; return s; }
  if(m==68.){ s=mat(C(200.,60.,60.),.1,.3,0.); return s; }
  if(m==74.){ s=mat(C(255.,214.,150.),1.,.05,0.); s.mir=1.; return s; } if(m==75.) return mat(C(236.,170.,60.),.8,.2,0.);
  if(m<74.&&m>=70.){ vec3 q=p-vec3(1.45,0.,-2.35); float a=atan(q.z,q.x),r=length(q.xz),k=clamp(floor((q.y-.66)/.62),0.,5.),R=1.62-k*.245;
    if(m==70.){ fuzz(n,q*vec3(1.,.35,1.),30.,1.1); s=mat(mix(C(14.,74.,52.),C(38.,128.,78.),n3(q*vec3(22.,7.,22.))),.08,.8,.2); s.c*=.55+.5*smoothstep(-.1,.5,fract((q.y-.72)/.62));
      float c=2.*PI/8.,o=.5*mod(k,2.)*c+k*.3,j=floor((a-o)/c+.5),al=j*c+o; vec3 lp=vec3(cos(al)*R*.79,.72+k*.62+.26,sin(al)*R*.79); float dl=length(q-lp); s.e=C(255.,186.,90.)*s.c*.055/(dl*dl+.012); if(dl<.05) s.e=vec3(6.,3.4,1.1); return s; }
    if(m==71.){ float kk=floor((q.y-.3)/.62),j=floor((a+kk*.9)/(2.*PI/6.)+.5); float hh=h1(kk*7.+mod(j,6.)); s=mat(hh<.3?C(206.,24.,40.):hh<.55?C(240.,180.,70.):hh<.8?C(240.,224.,206.):C(40.,140.,150.),1.,.1,0.); s.mir=.45; return s; }
    if(m==72.){ s=mat(C(255.,206.,90.),.6,.3,.3); s.e=C(255.,190.,80.)*(.25+X[6].y); return s; } s=mat(C(96.,60.,40.),.1,.2,0.); return s; }
  if(m>=80.&&m<83.){ vec3 g=p-(m==80.?vec3(1.75,0.,-.95):m==81.?vec3(-2.05,0.,-2.5):vec3(-1.35,0.,-2.75)); float an=m==80.?.35:m==81.?-.3:.2; g.xz*=r2(an); vec3 nn=n; nn.xz*=r2(an); if(m==80.) return paper(g,nn,C(190.,40.,58.),C(244.,214.,190.),C(236.,226.,206.),2); if(m==81.) return paper(g,nn,C(236.,212.,180.),C(200.,60.,70.),C(190.,40.,60.),1); return paper(g,nn,C(110.,84.,170.),C(236.,220.,250.),C(240.,190.,80.),0); }
  return s; }
vec3 sky(vec3 rd){ vec3 c=mix(vec3(.10,.035,.045),vec3(.035,.014,.03),smoothstep(-.2,.6,rd.y)); vec2 u=vec2(atan(rd.x,rd.z),rd.y); c+=C(255.,140.,50.)*1.6*exp(-dot((u-vec2(-.35,-.18))*vec2(2.6,4.),(u-vec2(-.35,-.18))*vec2(2.6,4.))*3.);
  float a=u.x*9.,i=floor(a); c+=C(255.,190.,100.)*3.*smoothstep(.16,.05,length(vec2(fract(a)-.5,(u.y-.42-.09*cos(u.x*4.))*9.))); return c; }
float hole(vec3 o,vec3 r){ if(X[5].x<=0.||r.y>-1e-3) return 1e9; float t=(BH*X[5].y-.07-o.y)/r.y; vec3 p=o+r*t; return t>0.&&max(abs(p.x),abs(p.z))<BW-.05?t:1e9; }
vec4 pane(vec3 o,vec3 r,float t){ return vec4(0.); }
vec3 over(vec3 o,vec3 r,float t){ if(X[5].z<=0.) return vec3(0.);   // light standing on the open box: how close does the ray pass its axis?
  float a=dot(r.xz,r.xz),tc=clamp(-dot(o.xz,r.xz)/max(a,1e-4),0.,t); vec3 p=o+r*tc; float y=p.y-BH;
  return exp(-pow(length(p.xz)/(.62+.22*max(y,0.)),2.)*2.2)*smoothstep(-.05,.1,y)*exp(-max(y,0.)*.55)*C(255.,206.,120.)*X[5].z; }
`;

// shared by the outdoor places: a felt pine, a forest that repeats, a cotton cloud
const OUT = `
float pine(vec3 p,float h){ p/=h; float r=length(p.xz),a=atan(p.z,p.x),y=p.y-.14,k=clamp(floor(y/.27),0.,2.),R=.31-.075*k,f=y-k*.27;
  float e=(r-R*(1.-f/.36)*(1.+.09*sin(a*7.+k*2.)))*.72, c=max(e,-f); c=min(c,max(r-.035,max(-p.y-.2,p.y-.2))); if(k<2.) c=min(c,.27-f+.03); return c*h*.8; }
float cotton(vec3 p,float s){ p/=s; float e=ell(p,vec3(1.5,.55,.8)); e=sm(e,length(p-vec3(-.55,.35,.1))-.6,.25); e=sm(e,length(p-vec3(.35,.5,-.05))-.72,.25); e=sm(e,length(p-vec3(1.05,.2,.1))-.45,.25); return e*s*.9; }
vec3 ridges(vec3 c,vec3 rd,vec3 far,vec3 near,float up){ float a=atan(rd.x,-rd.z); for(int i=0;i<3;i++){ float f=float(i); float s=1.7+f*.9; float x=a*s+f*2.3; float t=abs(fract(x*.5)-.5)*2.; float h=up*(.30-.085*f)*(.35+.65*t)+.05*fb2(vec2(x*5.,f*3.))-.03-.012*f; float e=rd.y/length(rd.xz)-h; vec3 m=mix(far,near,f*.5); float sn=smoothstep(-.10-.05*n2(vec2(x*14.,f)),-.0,e+.05*fb2(vec2(x*9.,e*40.)))*(1.-f*.4); m=mix(m,m*.55+vec3(.42),sn*.75); c=mix(c,m,smoothstep(.0025,-.0025,e)); } return c; }
void forest(vec3 p,float cell,float skip,float id);
`, FOREST = `
void forest(vec3 p,float cell,float skip,float id){ if(p.y>ground(p.xz)+5.5){ d=min(d,max(p.y-ground(p.xz)-5.,.4)); return; } vec2 g=floor(p.xz/cell),o=h2(g),c=(g+.37+.26*o)*cell; vec2 e=abs(fract(p.xz/cell)-.5); float b=(.5-max(e.x,e.y))*cell;
  if(clear(c)<skip||o.y>.72){ d=min(d,b+.42); return; } float h=1.7+2.*o.x; U(pine(p-vec3(c.x,ground(c)-.12,c.y),h),id); d=min(d,b+.42); }
S snow(vec3 p,inout vec3 n,vec3 c,vec3 rd){ S s=mat(c,.12,.35,.55); fuzz(n,p,7.,.18); fuzz(n,p,31.,.12); vec3 g=floor(p*55.); float k=h1(dot(g,vec3(1.,57.,113.))); if(k>.985) s.e=vec3(.9)*pow(sat(dot(normalize(vec3(h1(k*91.)-.5,.6,h1(k*37.)-.5)),normalize(K[0].xyz-rd))),30.); return s; }
S pineS(vec3 p,inout vec3 n,vec3 a,vec3 b){ fuzz(n,p*vec3(1.,.4,1.),17.,.9); S s=mat(mix(a,b,n3(p*vec3(9.,3.,9.))),.05,.7,.2); s.c=mix(s.c,vec3(.8,.78,.85),smoothstep(.25,.75,n.y+.5*n3(p*6.)-.25)); return s; }
`;

// ---------- 2. peace: a rosy hill, arrows that become flowers. X10 bubble centre+radius, X11 when does the bloom start; X12-14 rings on the bubble; X0-3 lid, X5 box
WORLDS.peace = OUT + `
const int STEPS=170; const float NEAR=.02,FAR=95.; const vec3 O=vec3(0.,-26.,0.); const float BW=.74,BH=1.;
float clear(vec2 c){ return length(c); }
float ground(vec2 p){ float r=length(p); return O.y-2.3*(1.-exp(-r*r/70.))+smoothstep(6.,18.,r)*(1.25*sin(p.x*.22+1.)*cos(p.y*.19)+.55*sin(p.x*.47+p.y*.36)); }
`+ FOREST + `
float bornAt(float ring,float j){ if(ring==1.&&j==3.) return 3.62; if(ring==1.&&j==5.) return 4.28; return 4.72+.62*h1(ring*31.+j*7.3); }
void arrows(vec3 p){ vec3 q=p-X[10].xyz; float R=X[10].w,l=length(q); if(l>24.){ d=min(d,l-22.); return; }
  float a=atan(q.z,q.x),ep=asin(clamp(q.y/max(l,1e-3),-1.,1.));
  for(int i=0;i<3;i++){ float ri=float(i),eb=max(l*sin(clamp(abs(ep-(i==0?-.17:i==1?.33:.86))-.2,0.,1.5))-.6,1.5-l),N=i==0?11.:i==1?10.:7.,c=2.*PI/N,j=floor(a/c+.5),jj=mod(j,N),T=bornAt(ri,jj); float hh=h1(ri*13.+jj*3.1);
    float az=j*c+(hh-.5)*.35*c,el=(ri==0.?-.17:ri==1.?.33:.86)+(h1(hh*77.)-.5)*.2; float tip=uT<T?R+.05+(T-uT)*46.:R-.28*(1.-exp(-(uT-T)*9.))+.03*sin((uT-T)*60.)*exp(-(uT-T)*5.);
    float bl=sat((uT-X[11].x-.42*hh-.1*ri)/.34); float gr=bl<=0.?0.:1.+2.7*pow(bl-1.,3.)+1.7*pow(bl-1.,2.); float dr=max(uT-X[11].x-.5,0.); tip+=dr*.35; el-=dr*.10*hh;
    vec3 u=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)); float br=length(q.xz)*sin(max(c*.5-abs(a-j*c),0.)); br=max(br+max(length(q.xz)*sin(.325*c)-.6,0.),eb); if(dot(u,vec3(-.70,.1,.71))>.78){ d=min(d,max(br,.1)+.02); continue; } float s=dot(q,u); vec3 w=q-u*s; float rw=length(w); float L=mix(1.55,.62,smoothstep(0.,1.,bl));
    float e=max(rw-.027,max(tip+.12-s,s-tip-L)); U(e*.9,30.);
    if(bl<1.){ float k=1.-smoothstep(.0,.7,bl); if(k>0.){ float h=(s-tip)/.26; U(max((rw-.085*k*h)*.9,s-tip-.26),31.);
      vec3 t1=normalize(cross(u,vec3(0.,1.,.01))),t2=cross(u,t1); float an=atan(dot(w,t1),dot(w,t2)); float f3=abs(mod(an+PI/3.,2.*PI/3.)-PI/3.); float fin=max(rw*sin(min(f3,1.5))-.009,max(rw-.13*k*smoothstep(tip+1.02,tip+1.3,s),max(tip+1.05-s,s-tip-1.6))); U(fin*.8,32.); } }
    if(gr>0.){ vec3 t1=normalize(cross(u,vec3(0.,1.,.01))),t2=cross(u,t1); vec2 f=vec2(dot(w,t1),dot(w,t2)); float z=s-tip-L; float pn=5.+floor(hh*2.99),an=atan(f.y,f.x)+hh*6.,ca=2.*PI/pn; an=mod(an+ca*.5,ca)-ca*.5; float rr=length(f);
      vec3 g=vec3(rr*cos(an)-.21*gr,rr*sin(an),z-.35*rr*rr/gr-.03); U(ell(g,vec3(.215,.125,.035)*gr)*.7,33.); U(length(vec3(f,z-.04*gr))-.085*gr,34.); }
    d=min(d,max(br,.1)+.02); } }
void world(vec3 p){ U((p.y-ground(p.xz))*.72,60.); forest(p,4.6,10.5,61.);
  vec3 b=p-O; b.y/=X[5].y; b.xz*=sqrt(X[5].y); gift(b,BH,BW,64.); lid(inX(1,p-X[0].xyz),BW+.06,65.);
  for(int i=0;i<4;i++){ float f=float(i); vec3 c=vec3(i==0?-5.5:i==1?6.2:i==2?-7.5:9.,-10.-f*3.2,i==0?-3.:i==1?-4.5:i==2?5.:-9.); c.x+=sin(uT*.15+f)*.6; if(length(p-c)-4.>d) continue; U(cotton(p-c,1.5+.35*f),62.); }
  arrows(p); fig(p,0,0.,false); }
S surf(vec3 p,inout vec3 n,vec3 rd,float t){ S s=mat(vec3(.5),.1,.1,0.); if(figS(p,n,0,0.,false,s)) return s;
  if(m==60.) return snow(p,n,C(246.,190.,214.),rd); if(m==61.) return pineS(p,n,C(60.,44.,96.),C(104.,62.,124.)); if(m==62.) return mat(vec3(.95,.88,.9),0.,.3,.9);
  if(m==64.||m==65.){ vec3 q=m==65.?inX(1,p-X[0].xyz):p-O, nn=m==65.?inX(1,n):n; if(m==65.&&nn.y<-.5) return mat(C(250.,214.,140.),.05,.2,0.); return paper(q,nn,C(244.,238.,232.),C(236.,120.,150.),C(206.,36.,70.),1); }
  if(m==66.) return mat(C(206.,36.,70.),.8,.5,.15);
  if(m==30.) return mat(mix(C(120.,74.,44.),C(90.,150.,80.),smoothstep(X[11].x,X[11].x+.6,uT)),.2,.2,.1); if(m==31.){ s=mat(C(150.,176.,190.),.8,.1,0.); s.mir=.4; return s; } if(m==32.) return mat(C(246.,176.,50.),.1,.5,.4);
  if(m==33.){ vec3 q=normalize(p-X[10].xyz); float h=h1(floor((atan(q.z,q.x)+PI)*1.7)+floor(q.y*3.)*5.); s=mat(h<.35?C(255.,246.,236.):h<.7?C(250.,120.,150.):C(255.,190.,90.),.1,.5,.7); return s; } if(m==34.) return mat(C(250.,190.,50.),.1,.5,.3);
  return s; }
vec3 sky(vec3 rd){ float y=rd.y; vec3 c=mix(C(255.,160.,130.),C(226.,96.,150.),smoothstep(-.02,.22,y)); c=mix(c,C(96.,62.,160.),smoothstep(.12,.7,y)); float s=max(dot(rd,normalize(K[7].yzw)),0.);
  float w=fb2(vec2(atan(rd.x,-rd.z)*3.+uT*.02,rd.y*11.)); c=mix(c,C(255.,190.,176.),smoothstep(.44,.62,w)*smoothstep(.03,.2,y)*.6); c*=.72;
  c=ridges(c,rd,C(176.,92.,160.)*.8,C(84.,48.,122.)*.8,1.); c+=C(255.,170.,110.)*(pow(s,6.)*.22+pow(s,60.)*.35+smoothstep(.9985,.999,s)*4.*step(0.,y)); return y<0.?mix(c,K[6].rgb,smoothstep(0.,-.06,y)):c; }
float hole(vec3 o,vec3 r){ if(X[5].x<=0.||r.y>-1e-3) return 1e9; float t=(O.y+BH*X[5].y-.07-o.y)/r.y; vec3 p=o+r*t; return t>0.&&max(abs(p.x),abs(p.z))<BW-.05?t:1e9; }
vec4 pane(vec3 o,vec3 r,float t){ return vec4(0.); }
vec3 over(vec3 o,vec3 r,float t){ vec3 g=vec3(0.); // the bubble of calm: a soap film, brighter where an arrow has just touched it
  if(X[11].y>0.){ vec3 q=o-X[10].xyz; float b=dot(q,r),c=dot(q,q)-X[10].w*X[10].w,h=b*b-c; if(h>0.){ h=sqrt(h); for(int i=0;i<2;i++){ float k=i==0?-b-h:-b+h; if(k>0.&&k<t){ vec3 n=(q+r*k)/X[10].w; float f=pow(1.-abs(dot(n,r)),2.6); float e=0.; for(int j=0;j<3;j++){ float an=acos(clamp(dot(n,X[12+j].xyz),-1.,1.)),ag=X[12+j].w; if(ag>0.) e+=exp(-pow((an-ag*2.4)*9.,2.))*exp(-ag*2.6); }
    vec3 ir=.55+.45*cos(6.283*(vec3(.0,.33,.67)+f*1.3+n.y*.5+uT*.1)); g+=ir*(f*.8+e*1.3+.02)*X[11].y*(i==0?1.:.5); } } } }
  if(X[5].z>0.){ vec3 q=o-O; float a=dot(r.xz,r.xz),tc=clamp(-dot(q.xz,r.xz)/max(a,1e-4),0.,t); vec3 p=q+r*tc; float y=p.y-BH; g+=exp(-pow(length(p.xz)/(.62+.22*max(y,0.)),2.)*2.2)*smoothstep(-.05,.1,y)*exp(-max(y,0.)*.55)*C(150.,190.,255.)*X[5].z; }
  return g; }
`;

// ---------- 3. no contact: a phone on a blanket at night. X10-13 the app tile, X14 bin lid angle, iris radius, bin squash, ring; X15 iris centre
WORLDS.phone = `
const int STEPS=130; const float NEAR=.02,FAR=46.; const vec3 O=vec3(0.,-60.,0.), BIN=vec3(1.36,-59.8,-.55);
float binR(float y){ return .47+.13*y; }
void world(vec3 p){
  float bl=O.y-.42+.2*sin(p.x*.8+.6)*cos(p.z*.7)+.07*sin(p.x*2.3+p.z*1.1); U((p.y-bl)*.75,60.);
  float ph=box(p-O,vec3(2.1,.2,4.1),.16); ph=max(ph,-box(p-O-vec3(0.,.26,0.),vec3(2.0,.16,4.0),.02)); U(ph,61.); U(max(box(p-O,vec3(2.02,.17,4.02),.02),X[14].y>0.?X[14].y-length((p-O).xz-X[15].xz):-1.),62.);
  float ts=X[10].w; vec3 q=(p-X[10].xyz)/ts; if(length(q)<1.7){ d/=ts; q=inX(11,q); U(length(max(abs(q)-vec3(.34,.34,.06),0.))-.1,63.);
    vec3 b=q-vec3(0.,.43,0.); float e=ell(b-vec3(0.,.12,0.),vec3(.37,.15,.3)); e=sm(e,ell(b-vec3(.02,.31,0.),vec3(.275,.14,.24)),.045); e=sm(e,ell(b-vec3(-.01,.48,0.),vec3(.175,.12,.16)),.045); e=sm(e,cap(b,vec3(0.,.52,0.),vec3(.07,.72,0.),.1,.018),.06); U(e,64.);
    U(length(b-vec3(-.17,.52,-.05))-.075,65.); U(sm(cap(b,vec3(-.2,.56,-.05),vec3(-.42,.6,-.06),.07,.12),cap(b,vec3(-.42,.6,-.06),vec3(-.56,.3+X[13].w,-.04),.12,.015),.06),66.); d*=ts; } else d=min(d,(length(q)-1.5)*ts);
  q=p-BIN; float bs=X[14].z; q.y/=bs; q.xz*=sqrt(bs); if(length(q-vec3(0.,.7,0.))<1.9){ float r=length(q.xz),R=binR(q.y)+.013*sin(atan(q.x,q.z)*22.)*smoothstep(.08,.16,q.y)*smoothstep(1.02,.94,q.y); float o=max((r-R)*.95,abs(q.y-.55)-.55); o=max(o,-max((r-binR(q.y)+.045)*.95,.06-q.y)); U(o*.85,67.); U(length(vec2(r-.61,q.y-1.1))-.035,67.);
    vec3 l=q-vec3(0.,1.13,-.6); l.yz*=r2(X[14].x); l.z-=.6; float lr=length(l.xz); float ld=max(lr-.66,abs(l.y-.05-.09*sqrt(max(1.-lr*lr/.45,0.)))-.03); U(ld*.8,67.); U(ell(l-vec3(0.,.22,0.),vec3(.13,.05,.05)),67.); } else d=min(d,length(q-vec3(0.,.7,0.))-1.6);
  fig(p,0,0.,false); bird(p,20.); }
S surf(vec3 p,inout vec3 n,vec3 rd,float t){ S s=mat(vec3(.5),.1,.1,0.); if(figS(p,n,0,0.,false,s)) return s;
  if(birdS(p,n,20.,s)) return s;
  if(m==60.){ vec2 u=p.xz*vec2(7.,7.); float i=mod(floor(u.x/9.)+floor(u.y/9.),2.); vec3 a=vec3(0.,0.,1.); float h=knitBump(n,a,u,.5); s=mat(mix(C(30.,42.,104.),C(52.,58.,140.),i)*(.4+.7*h),.02,.5,.1); return s; }
  if(m==61.) { s=mat(C(24.,26.,40.),.9,.1,0.); s.mir=.25; return s; }
  if(m==62.){ if(n.y<.6) return mat(vec3(.02),.5,0.,0.); vec2 u=(p.xz-O.xz)/vec2(3.94,7.94)+.5; vec3 a=textureLod(uArt,vec2(.5+u.x*.4961,u.y),0.).rgb; s=mat(vec3(.02),.95,0.,0.); s.e=a*a*1.25; float ir=X[14].y; if(ir>0.) s.e+=C(120.,220.,255.)*4.*exp(-abs(length(p.xz-X[15].xz)-ir)*14.); s.mir=.3; return s; }
  if(m==63.){ vec3 q=inX(11,p-X[10].xyz)/X[10].w; vec2 u=q.xy/.44; vec3 g=mix(C(255.,190.,70.),C(240.,50.,110.),smoothstep(-1.,.35,u.y+.35*u.x)); g=mix(g,C(120.,60.,220.),smoothstep(.1,1.2,u.y-.25*u.x)); s=mat(g,.7,.2,.2); s.e=g*.35; if(abs(q.z)>.1){ vec2 a=u-vec2(0.,.06); float f=min(max(length(max(abs(a)-vec2(.34,.2),0.))-.2,-1.),max(abs(a.x+.2-(a.y+.62)*.35)-.11*(a.y+.75)*1.4,abs(a.y+.42)-.2)); if(f<0.){ s.c=vec3(.95); s.e=vec3(.45); } for(int i=0;i<3;i++) if(length(a-vec2(float(i-1)*.26,0.))<.075){ s.c=C(240.,60.,120.); s.e=s.c*.4; } } return s; }
  if(m==64.){ vec3 b=inX(11,p-X[10].xyz)/X[10].w-vec3(0.,.43,0.); s=mat(C(126.,72.,34.),.75,.3,.1); if(b.z>0.){ for(int i=0;i<2;i++){ float sd=i==0?-1.:1.; vec2 e=b.xy-vec2(sd*.105,.315); eyeball(e,vec2(.05,.07),s,n,X[11].xyz,X[12].xyz); if(min(seg(e,vec2(sd*.035,.05),vec2(sd*.085,.09)),seg(e,vec2(sd*.045,.02),vec2(sd*.1,.045)))<.009) s=mat(DARK,.2,0.,0.); } vec2 g=b.xy-vec2(0.,.2); float u=g.x/.085,a=.03*(u*u-.5)-g.y; if(abs(u)<1.&&a>-.004&&a<.055*sqrt(1.-u*u)){ s=mat(vec3(.16,.012,.02),.3,0.,0.); if(a>.02) s.c=vec3(.8,.15,.18); } vec2 c=(vec2(abs(b.x),b.y)-vec2(.2,.235))/vec2(.05,.035); s.c=mix(s.c,vec3(.9,.25,.25),.6*exp(-dot(c,c))); } return s; }
  if(m==65.) return mat(C(214.,40.,70.),.2,.5,.1); if(m==66.) return mat(C(240.,190.,92.)*(.85+.2*sin(p.x*90.)),.35,.5,.25);
  if(m==67.){ s=mat(C(196.,214.,232.),.75,.3,0.); s.mir=.22; return s; }
  return s; }
vec3 sky(vec3 rd){ vec3 c=mix(C(20.,24.,70.),C(8.,10.,34.),smoothstep(-.1,.7,rd.y)); return c; }
float hole(vec3 o,vec3 r){ if(X[14].y<=0.||r.y>-1e-3) return 1e9; float t=(O.y+.16-o.y)/r.y; vec3 p=o+r*t; return t>0.&&length(p.xz-X[15].xz)<X[14].y&&abs(p.x)<1.95&&abs(p.z)<3.95?t:1e9; }
vec4 pane(vec3 o,vec3 r,float t){ return vec4(0.); }
vec3 over(vec3 o,vec3 r,float t){ return vec3(0.); }
`;


const BALLOON = `
void balloon(vec3 p){ vec3 q=p-X[26].xyz; float bd=length(q)-1.9; if(bd>.3) d=min(d,bd); else { q=inX(27,q); float sq=X[26].w; q.y/=sq; q.xz*=sqrt(sq); float k=1.-.23*smoothstep(.3,-1.2,q.y)*(1.+.35*smoothstep(-.6,-1.25,q.y)); U((length(q/vec3(k,1.17,k))-1.)*.8,71.); U(cap(q,vec3(0.,-1.16,0.),vec3(0.,-1.3,0.),.03,.1),72.); }
  bd=length(p-X[32].xyz)-1.2; if(bd>.2) d=min(d,bd); else for(int i=0;i<4;i++) U(cap(p,X[30+i].xyz,X[31+i].xyz,.016,.016),73.);
  if(X[35].x>0.){ q=p-X[26].xyz-vec3(0.,.1,0.); float c=2.*PI/6.,a=atan(q.z,q.x)+X[35].y,j=floor(a/c+.5); float an=j*c-X[35].y,jj=mod(j,6.),y=.75*sin(jj*2.4+uT*1.2); vec3 h=q-vec3(cos(an)*1.72,y,sin(an)*1.72); h.xz*=r2(sin(uT*2.+jj)*.6); float sc=.16*X[35].x*(1.+.12*sin(uT*7.+jj)); h/=sc; h.x=abs(h.x); float e=sm(length(h-vec3(.42,.3,0.))-.52,cap(h,vec3(.36,.2,0.),vec3(0.,-.72,0.),.46,.08),.25); U(e*sc*.8,74.); d=min(d,max(max(length(q.xz)*sin(max(c*.5-abs(a-j*c),0.)),.12),length(vec2(length(q.xz)-1.72,max(abs(q.y)-.75,0.)))-.34)); } }
bool balloonS(vec3 p,inout vec3 n,inout S s){
  if(m==71.){ vec3 q=inX(27,p-X[26].xyz); s=mat(C(222.,14.,30.),1.,.2,.55); s.mir=.12; vec2 u=(q.xy-vec2(0.,.06))/1.78+.5; if(q.z>0.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ vec4 a=textureLod(uArt,vec2(u.x,1.-u.y)*.25+vec2(0.,.25),0.); s.c=mix(s.c,a.rgb*a.rgb,a.a*.95); } s.e=s.c*.10; return true; }
  if(m==72.){ s=mat(C(190.,14.,30.),.6,.2,.3); return true; } if(m==73.){ s=mat(vec3(.9,.85,.8),.2,.2,.3); return true; } if(m==74.){ s=mat(C(255.,70.,120.),.7,.4,.4); return true; } return false; }
`;

// ---------- 4. the ridge: sunset, a rope between two people. X10-23 rope, X24 rope bounds, X25 box on the snow (x z, open light, on), K10 K11 sky colours
const SKYC = `vec3 dome(vec3 rd){ float y=max(rd.y,0.); vec3 c=mix(K[10].rgb,K[11].rgb,pow(smoothstep(0.,.75,y),.62)); float s=max(dot(rd,normalize(K[7].yzw)),0.); c+=K[1].rgb*(pow(s,5.)*.07+pow(s,50.)*.22+smoothstep(.9975,.9985,s)*5.*K[10].w); 
  if(K[11].w>0.){ vec2 u=vec2(atan(rd.x,-rd.z)*16.,rd.y*20.),g=floor(u),o=h2(g); c+=smoothstep(.10*o.x+.02,0.,length(fract(u)-.2-.6*o))*step(.62,o.y)*K[11].w*2.*smoothstep(.02,.2,rd.y); } return c; }
`;
WORLDS.ridge = OUT + SKYC + BALLOON + `
const int STEPS=170; const float NEAR=.02,FAR=120.; const vec3 O=vec3(0.,-100.,0.), CAB=vec3(-2.9,-97.02,-9.6); const float BW=.74,BH=1.;
float clear(vec2 c){ return min(length(c-vec2(-1.,-5.))*.9,length(c-vec2(1.,3.)))+(c.y>9.?-6.:0.); }
float ground(vec2 p){ return O.y+2.6*smoothstep(3.,-9.,p.y)-.11*p.x*smoothstep(26.,5.,abs(p.x))+smoothstep(9.,26.,length(p-vec2(-1.,-4.)))*(1.3*sin(p.x*.19+2.)*cos(p.y*.16)-1.)+.045*sin(p.x*2.1+sin(p.y*1.3))*sin(p.y*1.7)-X[0].x*max(smoothstep(1.12,.72,length((vec2(abs(p.x-.45)-.60,p.y+3.98))/vec2(.46,.66))),smoothstep(1.12,.72,length((vec2(p.x-.45,p.y+2.92))/vec2(.62,.40)))); }   // X[0]: how deep his snow angel is pressed in
`+ FOREST + `
void world(vec3 p){ U((p.y-ground(p.xz))*.75,60.); forest(p,4.4,8.6,61.);
  vec3 q=p-CAB; q.xz*=r2(-.38); float bd=length(q-vec3(0.,1.2,0.))-3.1; if(bd>.4) d=min(d,bd); else { U(box(q-vec3(0.,.75,0.),vec3(1.55,1.1,1.2),.04)-.02*sin(q.y*19.),62.); vec3 r=q-vec3(0.,1.75,0.); r.z=abs(r.z); vec3 e=r; e.yz=mat2(.8,-.6,.6,.8)*(e.yz-vec2(1.02,0.)); U(box(e-vec3(0.,0.,.86),vec3(1.85,.06,.95),.04),63.); U(box(e-vec3(0.,.13,.86),vec3(1.8,.1+.03*sin(q.x*4.),.93),.09),60.); U(max(abs(q.x)-1.5,max(abs(q.z)*.72+q.y-2.55,1.5-q.y))*.7,62.); U(box(q-vec3(.8,2.75,-.3),vec3(.2,.6,.2),.03),64.); U(box(q-vec3(.8,3.4,-.3),vec3(.24,.08,.24),.06),60.); }
  bd=length(p-X[24].xyz)-X[24].w; if(bd>.2) d=min(d,bd); else for(int i=0;i<13;i++) U(cap(p,X[10+i].xyz,X[11+i].xyz,.05,.05),65.);
  if(X[25].w>0.) gift(p-vec3(X[25].x,ground(X[25].xy)-.05,X[25].y),BH,BW,66.);
  if(X[26].w>0.) balloon(p); fig(p,0,0.,false); fig(p,28,10.,true); bird(p,20.);
  vec3 g=inP(29,p-P[28].xyz)-vec3(0.,.42,0.); if(X[24].w>0.&&length(g)<1.) for(int i=0;i<3;i++) U(length(vec2(length(g.xz)-.47+.03*float(i),g.y+.05-float(i)*.075))-.048,65.); }
S surf(vec3 p,inout vec3 n,vec3 rd,float t){ S s=mat(vec3(.5),.1,.1,0.); if(figS(p,n,0,0.,false,s)) return s; if(figS(p,n,28,10.,true,s)) return s; if(balloonS(p,n,s)) return s; if(birdS(p,n,20.,s)) return s;
  if(m==60.) return snow(p,n,C(246.,238.,246.),rd); if(m==61.) return pineS(p,n,C(30.,52.,70.),C(52.,86.,92.));
  if(m==62.){ vec3 q=p-CAB; q.xz*=r2(-.38); vec3 nn=n; nn.xz*=r2(-.38); s=mat(C(122.,72.,48.)*(.75+.35*n2(vec2((q.x+q.z)*3.,q.y*20.))),.1,.2,0.); vec2 w=vec2(q.x+.62,q.y-.95); if(nn.z>.5&&max(abs(w.x)-.36,abs(w.y)-.36)<0.){ s.e=min(abs(w.x),abs(w.y))<.03?vec3(.05,.02,.01):C(255.,190.,90.)*2.2; } w=vec2(q.x-.55,q.y-.62); if(nn.z>.5&&max(abs(w.x)-.33,abs(w.y)-.72)<0.) s.c=C(150.,40.,44.); return s; }
  if(m==63.) return mat(C(78.,48.,40.),.1,.2,0.); if(m==64.) return mat(C(130.,84.,76.),.1,.2,0.);
  if(m==65.){ float k=0.,b=1e3; vec3 ax=vec3(0.,1.,0.),o=p; for(int i=0;i<13;i++){ vec3 a=X[10+i].xyz,e=X[11+i].xyz-a; float h=sat(dot(p-a,e)/max(dot(e,e),1e-5)),l=length(p-a-e*h); if(l<b){ b=l; k=float(i)+h; ax=normalize(e+1e-5); o=p-a-e*h; } } float tw; if(b>.09){ vec3 g=inP(29,p-P[28].xyz); tw=sin(atan(g.x,g.z)*34.+g.y*70.); } else { vec3 t1=normalize(cross(ax,vec3(.1,1.,.2))); tw=sin(atan(dot(o,t1),dot(o,cross(ax,t1)))*2.+k*14.); } s=mat(C(228.,170.,84.)*(.72+.3*tw),.1,.5,.2); n=normalize(n+ax*tw*.35); return s; }
  if(m==66.){ vec3 q=p-vec3(X[25].x,ground(X[25].xy)-.05,X[25].y); s=paper(q,n,C(14.,86.,98.),C(246.,196.,92.),C(236.,170.,60.),0); if(max(abs(q.x),abs(q.z))<BW-.045){ s.c=vec3(.4,.25,.08); s.e=C(255.,206.,110.)*3.*X[25].z; } return s; }
  return s; }
vec3 sky(vec3 rd){ vec3 c=ridges(dome(rd),rd,mix(K[10].rgb,K[11].rgb,.35)*.8,mix(K[10].rgb*.25,K[11].rgb,.75)*.55,.85); return rd.y<0.?mix(c,K[6].rgb,smoothstep(0.,-.05,rd.y)):c; }
float hole(vec3 o,vec3 r){ return 1e9; } vec4 pane(vec3 o,vec3 r,float t){ return vec4(0.); }
vec3 over(vec3 o,vec3 r,float t){ if(X[25].z<=0.||X[25].w<=0.) return vec3(0.); vec3 q=o-vec3(X[25].x,ground(X[25].xy)-.05,X[25].y); float a=dot(r.xz,r.xz),tc=clamp(-dot(q.xz,r.xz)/max(a,1e-4),0.,t); vec3 p=q+r*tc; float y=p.y-BH; return exp(-pow(length(p.xz)/(.62+.22*max(y,0.)),2.)*2.2)*smoothstep(-.05,.1,y)*exp(-max(y,0.)*.4)*C(255.,206.,120.)*X[25].z*1.2; }
`;

// ---------- 5. above the clouds
WORLDS.sky = OUT + SKYC + BALLOON + `
const int STEPS=150; const float NEAR=.02,FAR=150.; const float DECK=-76.;
float bil(vec2 p){ return 1.-abs(2.*n2(p)-1.); }
// the hole he leaves in the cloud: his own outline, seen from above. X0 head, hat tip; X1 elbows' ends = hands; X2 feet; X3 hips, how open, how big
float c2(vec2 p,vec2 a,vec2 b,float r,float q){ return cap(vec3(p,0.),vec3(a,0.),vec3(b,0.),r,q); }
float shape(vec2 p){ if(X[3].z<=0.) return 1e2; vec2 h=X[0].xy,b=X[3].xy,c=mix(h,b,.45),q=(p-c)/X[3].w+c; if(length(q-c)>4.) return 2.;
  float s=sm(length(q-h)-.66,c2(q,h,X[0].zw,.5,.12),.08); s=min(s,length(q-X[0].zw)-.2); s=sm(s,c2(q,mix(h,b,.5),b,.28,.56),.1); s=sm(s,min(c2(q,mix(h,b,.55),X[1].xy,.15,.17),c2(q,mix(h,b,.55),X[1].zw,.15,.17)),.1); s=sm(s,min(c2(q,b,X[2].xy,.22,.2),c2(q,b,X[2].zw,.22,.2)),.06);
  return s*X[3].w+(1.-X[3].z)*1.3; }
float deck(vec2 p){ float k=smoothstep(5.,2.2,length(p-vec2(.2,-4.))); vec2 o=p; p+=vec2(uT*.35,0.); return mix(DECK+2.6*n2(p*.13)+1.5*bil(p*.31),-73.9,k)+.62*bil(p*.83+3.)+.22*bil(p*2.1+9.); }
void world(vec3 p){ if(p.y>DECK+5.6) d=min(d,p.y-DECK-5.); else { float s=shape(p.xz),y=(p.y-deck(p.xz)-.3*exp(-max(s,0.)*4.)*X[3].z)*.55; U(s<1.5?sx(y,-s*.9,.12):y,60.); }
  for(int i=0;i<4;i++){ float f=float(i); vec3 c=vec3(i==0?-5.:i==1?6.:i==2?-9.:12.,-70.6+f*2.4,i==0?-5.:i==1?-9.:i==2?-16.:-20.); c.x+=uT*.12*(1.+f*.3)-2.; if(length(p-c)-5.>d) continue; U(cotton(p-c,1.1+.5*f),60.); }
  balloon(p);
  fig(p,0,0.,false); bird(p,20.); }
S surf(vec3 p,inout vec3 n,vec3 rd,float t){ S s=mat(vec3(.5),.1,.1,0.); if(figS(p,n,0,0.,false,s)||birdS(p,n,20.,s)) return s;
  if(m==60.){ fuzz(n,p,1.7,.35); s=mat(vec3(.92,.88,.93),0.,.25,.8); if(p.y<-71.) { float g=max(shape(p.xz),0.); s.e=C(255.,150.,50.)*(exp(-g*9.)*.8+exp(-g*2.2)*.12)*X[3].z; } return s; }
  balloonS(p,n,s);
  return s; }
vec3 sky(vec3 rd){ vec3 c=dome(rd); return rd.y<0.?mix(c,K[6].rgb,smoothstep(0.,-.05,rd.y)):c; }
float hole(vec3 o,vec3 r){ if(X[3].z<=0.||r.y>-1e-3) return 1e9; float t=(-74.5-o.y)/r.y; return t>0.&&shape((o+r*t).xz)<0.?t:1e9; } vec4 pane(vec3 o,vec3 r,float t){ return vec4(0.); }
vec3 over(vec3 o,vec3 r,float t){ if(X[3].z<=0.||r.y>-.2) return vec3(0.); float g=0.; for(int i=0;i<5;i++){ float y=-73.2+(float(i)+rA.w)*.6,q=(y-o.y)/r.y; if(q>0.&&q<t) g+=exp(-max(shape((o+r*q).xz),0.)*5.)*exp(-(y+73.2)*.8); } return C(255.,170.,80.)*g*.022*X[3].z; }
`;
