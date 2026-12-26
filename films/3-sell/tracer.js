// tracer.js - a small path tracer in WebGL2. Every frame is the average of many full pictures, each with its own moment in time,
// lens point and light ray, so motion blur, lens blur, soft shadows and bounced light are real and not painted on.
const MAXO = 40;                                   // objects per picture, 8 vec4 each
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
`;
const VS = HEAD + 'void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }';
const FS_BAKE = HEAD + `uniform vec4 uS[800]; uniform int uC; out vec4 o;
void main(){ vec2 p=gl_FragCoord.xy/512.*3.-vec2(1.5,.5); float d=1e9,s=1.;
  for(int i=0;i<uC;i++){ vec2 a=uS[i].xy,e=uS[i].zw-a,w=p-a,q=w-e*clamp(dot(w,e)/max(dot(e,e),1e-12),0.,1.); d=min(d,dot(q,q));
    bvec3 c=bvec3(p.y>=a.y,p.y<uS[i].w,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; }
  o=vec4(s*sqrt(d)); }`;
const FS_TRACE = HEAD + `
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
uniform vec4 uO[${MAXO * 8}]; uniform int uN,uB,uI,uNL;
uniform vec4 uC[4];                                // camera: place + tan, right + aspect, up + lens, forward + focus
uniform vec4 uL[16];                               // lights: centre, half side u, half side v, colour
uniform vec4 uW;                                   // the colour wave: centre, radius
uniform vec4 uBg[4];                               // backdrop before/after, studio behind the camera, sky
uniform vec4 uD[9]; uniform vec4 uInk[2];          // three printed texts on object 0: rect, atlas rect, slide
uniform vec2 uR,uJ; uniform sampler2DArray uG; uniform sampler2D uA;
uint rs;
float rnd(){ uint s=rs; rs=rs*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return float(((w>>22u)^w)>>8)*(1./16777216.); }
vec2 rnd2(){ float a=rnd(); return vec2(a,rnd()); }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
float sd(int k,vec3 p){                            // distance to object k in its own space: a flat outline given depth and round edges
  vec4 s=uO[k+3]; p.x-=s.w*p.y*p.y; float d;
  if(s.x>=0.) d=textureLod(uG,vec3(p.x/3.+.5,(p.y+.5)/3.,s.x),0.).r;
  else { vec4 e=uO[k+4]; vec2 q=abs(p.xy-vec2(0.,.5*(e.y+e.z)))-vec2(e.x,.5*(e.z-e.y))-s.x; d=length(max(q,0.))+min(max(q.x,q.y),0.)+s.x; }
  vec2 w=vec2(d+s.z,abs(p.z)-s.y+s.z); return min(max(w.x,w.y),0.)+length(max(w,0.))-s.z; }
vec3 nrm(int k,vec3 p){ vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 e=2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.; n+=e*sd(k,p+e*.0035); } return normalize(n); }
float trace(vec3 ro,vec3 rd,float tmax,bool any,out int id,out vec3 lp){
  float best=tmax; id=-1; lp=vec3(0.);
  for(int i=0;i<uN;i++){ int k=i*8; vec4 a0=uO[k],a1=uO[k+1],a2=uO[k+2],e=uO[k+4];
    vec3 o=vec3(dot(a0.xyz,ro)+a0.w,dot(a1.xyz,ro)+a1.w,dot(a2.xyz,ro)+a2.w),d=vec3(dot(a0.xyz,rd),dot(a1.xyz,rd),dot(a2.xyz,rd));
    float bx=e.x+abs(uO[k+3].w)*4.; vec3 iv=1./d,p0=(vec3(-bx,e.y,-uO[k+3].y)-o)*iv,p1=(vec3(bx,e.z,uO[k+3].y)-o)*iv,mn=min(p0,p1),mx=max(p0,p1);
    float ta=max(max(mn.x,mn.y),max(mn.z,0.)),tb=min(min(mx.x,mx.y),min(mx.z,best));
    if(ta>=tb) continue;
    float s=.94/length(d),t=ta+1e-4;
    for(int j=0;j<90;j++){ vec3 p=o+d*t; float h=sd(k,p); if(h<5e-4){ best=t; id=i; lp=p; break; } t+=h*s; if(t>tb) break; }
    if(any&&id>=0) return best; }
  return best; }
float flip(vec3 p){ return smoothstep(-.35,.35,uW.w-length(p-uW.xyz)); }
vec3 env(vec3 ro,vec3 rd){ vec3 b=mix(uBg[0].rgb,uBg[1].rgb,flip(ro+rd*26.)); return mix(mix(b,uBg[2].rgb,smoothstep(-.25,.35,rd.z)),uBg[3].rgb,smoothstep(.1,.75,rd.y)); }
mat3 basis(vec3 n){ vec3 a=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),u=normalize(cross(a,n)); return mat3(u,cross(n,u),n); }
vec3 direct(vec3 p,vec3 n,vec3 v,vec3 alb,float ro,int l,vec2 x){   // light arriving straight from one lamp, matte part and rough shine
  l*=4; vec3 c=uL[l].xyz,u=uL[l+1].xyz,w=uL[l+2].xyz,q=c+u*(2.*x.x-1.)+w*(2.*x.y-1.),r=q-p,cr=cross(u,w); float d2=dot(r,r),d=sqrt(d2); r/=d;
  float cs=dot(n,r),cl=dot(r,cr)*4.; if(cs<=0.||cl<=0.) return vec3(0.);
  int id; vec3 lp; trace(p+n*.003,r,d-.01,true,id,lp); if(id>=0) return vec3(0.);
  vec3 h=normalize(r+v); float nh=max(dot(n,h),0.),nv=max(dot(n,v),1e-3),f=.04+.96*pow(1.-max(dot(h,v),0.),5.),spec=0.;
  if(ro>=.15){ float a=ro*ro,a2=a*a,dd=nh*nh*(a2-1.)+1.,k=(ro+1.)*(ro+1.)/8.; spec=a2/(3.14159*dd*dd)*f/(4.*(nv*(1.-k)+k)*(cs*(1.-k)+k)); }
  return uL[l+3].rgb*(alb*(1.-f)/3.14159+spec)*cs*cl/d2; }
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy); rs=uint(ip.x)*1973u+uint(ip.y)*9277u*7u+26699u; rnd(); rnd();
  vec2 h1=rnd2(),h2=rnd2(),h3=rnd2(); rs^=uint(uI+1)*0x9E3779B9u; rnd(); float fi=float(uI);
  vec2 s1=fract(h1+fi*vec2(.7548776662,.5698402910)),s2=fract(h2+fi*vec2(.8191725134,.6710436067)),s3=fract(h3+fi*vec2(.7548776662,.5698402910));
  vec2 q=((gl_FragCoord.xy-.5+uJ)/uR*2.-1.)*vec2(uC[1].w,1.)*uC[0].w; vec3 dir=normalize(uC[3].xyz+q.x*uC[1].xyz+q.y*uC[2].xyz);
  float la=6.2831853*s3.x,lr=sqrt(s3.y)*uC[2].w; vec3 ro=uC[0].xyz+(cos(la)*uC[1].xyz+sin(la)*uC[2].xyz)*lr;
  vec3 rd=normalize(uC[0].xyz+dir*(uC[3].w/dot(dir,uC[3].xyz))-ro),L=vec3(0.),T=vec3(1.),A=vec3(1.),N=vec3(0.); float Z=60.; bool sp=true;
  for(int b=0;b<uB;b++){
    int id; vec3 lp; float t=trace(ro,rd,90.,false,id,lp);
    if(sp&&b>0){ bool lit=false; for(int l=0;l<uNL;l++){ vec3 c=uL[l*4].xyz,u=uL[l*4+1].xyz,w=uL[l*4+2].xyz,g=cross(u,w); float dn=dot(rd,g); if(dn<=0.) continue;
        float tl=dot(c-ro,g)/dn; if(tl<0.||tl>t) continue; vec3 r=ro+rd*tl-c; if(abs(dot(r,u))<dot(u,u)&&abs(dot(r,w))<dot(w,w)){ L+=T*uL[l*4+3].rgb; lit=true; break; } } if(lit) break; }
    if(id<0){ vec3 e=env(ro,rd); L+=T*e; if(b==0) A=e; break; }
    int k=id*8; vec4 m0=uO[k+5],m1=uO[k+6],tx=uO[k+7],bb=uO[k+4]; vec3 p=ro+rd*t,ln=nrm(k,lp),n=normalize(uO[k].xyz*ln.x+uO[k+1].xyz*ln.y+uO[k+2].xyz*ln.z);
    if(dot(n,rd)>0.) n=normalize(n-rd*dot(n,rd)*1.02);
    float f=flip(p),rough=m0.w; vec3 alb=mix(m0.rgb,m1.rgb,f),E=vec3(0.);
    if(tx.z>tx.x&&ln.z>.5){ vec4 c=textureLod(uA,mix(tx.xy,tx.zw,vec2((lp.x+bb.x)/(2.*bb.x),1.-(lp.y-bb.y)/(bb.z-bb.y))),0.); alb=mix(alb,c.rgb,c.a); if(m1.w>0.){ E=alb*m1.w; alb*=.05; } }
    if(id==0&&ln.z>.5) for(int j=0;j<9;j+=3){ vec4 r=uD[j]; vec2 u=(p.xy-r.xy)/(r.zw-r.xy); if(r.z<=r.x||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))) continue;
        u.y=1.-u.y-uD[j+2].x; if(u.y<0.||u.y>1.) continue; float a=textureLod(uA,mix(uD[j+1].xy,uD[j+1].zw,u),0.).a; alb=mix(alb,mix(uInk[0].rgb,uInk[1].rgb,f),a*uD[j+2].y); }
    if(b==0){ A=alb+E+.02; N=n; Z=t; if(uB==1) break; }
    L+=T*E; vec3 v=-rd; float f0=rough<.1?.1:.04,F=f0+(max(1.-rough,f0)-f0)*pow(1.-max(dot(n,v),0.),5.);
    int li=b==0?uI%uNL:int(rnd()*float(uNL)); if(id!=1||li!=1) L+=T*direct(p,n,v,alb,rough,li,b==0?s1:rnd2())*float(uNL);   // lamp 1 never lights object 1, like a flag in a photo studio
    float ps=clamp(F*1.5,.12,.5); vec2 x=b==0?s2:rnd2();
    if(rnd()<ps){ T*=F/ps; float a2=pow(rough,4.),ct=sqrt((1.-x.y)/(1.+(a2-1.)*x.y)),st=sqrt(max(0.,1.-ct*ct)),g=6.2831853*x.x; rd=reflect(rd,basis(n)*vec3(cos(g)*st,sin(g)*st,ct)); if(dot(rd,n)<=0.) break; sp=rough<.15; }
    else { T*=alb*(1.-F)/(1.-ps); float r=sqrt(x.x),g=6.2831853*x.y; rd=normalize(basis(n)*vec3(r*cos(g),r*sin(g),sqrt(max(0.,1.-x.x)))); sp=false; }
    ro=p+n*.003;
    if(b>1){ float m=max(T.r,max(T.g,T.b)); if(rnd()>m) break; T/=max(m,.05); } }
  L=min(L,vec3(7.)); float y=min(lum(L/A),200.); o0=vec4(L,y); o1=vec4(N,Z); o2=vec4(A,y*y); }`;
// first clean-up step: light without the surface colour, plus how uncertain it is
const FS_SPLIT = HEAD + `uniform sampler2D u0,u2; uniform float uK; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 a=texelFetch(u0,p,0),b=texelFetch(u2,p,0); o=vec4(a.rgb/b.rgb,max(0.,b.a-a.a*a.a)*uK); }`;
const FS_CLEAN = HEAD + `uniform sampler2D u0,u1; uniform float uP; uniform int uS; out vec4 o; float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(u0,0)-1; vec4 c=texelFetch(u0,p,0),g=texelFetch(u1,p,0); float gz=max(abs(dFdx(g.w)),abs(dFdy(g.w))),l=lum(c.rgb),va=0.,w=1.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) va+=texelFetch(u0,clamp(p+ivec2(x,y),ivec2(0),m),0).a*(x==0?.5:.25)*(y==0?.5:.25); float sl=uP*sqrt(va)+.004; vec3 s=c.rgb; float v=c.a;
  float K[3]=float[3](1.,.667,.167);
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; ivec2 q=p+ivec2(x,y)*uS; if(any(lessThan(q,ivec2(0)))||any(greaterThan(q,m))) continue;
    vec4 d=texelFetch(u0,q,0),h=texelFetch(u1,q,0); vec3 dn=g.xyz-h.xyz; float r=length(vec2(x,y))*float(uS);
    float k=K[abs(x)]*K[abs(y)]*exp(-dot(dn,dn)*60.-abs(g.w-h.w)/(gz*r+.02)-abs(l-lum(d.rgb))/sl); s+=d.rgb*k; v+=d.a*k*k; w+=k; }
  o=vec4(s/w,v/(w*w)); }`;
// With 'half' the light is worked out at half size (it is smooth anyway) and every full-size pixel takes it from the neighbours that lie on the same surface.
const FS_OUT = HEAD + `uniform sampler2D u0,u1,u2,u3; uniform float uE,uV,uT; uniform int uH; uniform vec4 uF; out vec4 o;
vec3 light(ivec2 p){ if(uH==0) return texelFetch(u0,p,0).rgb;
  vec2 q=(vec2(p)+.5)*.5-.5; ivec2 b=ivec2(floor(q)),m=textureSize(u0,0)-1; vec4 g=texelFetch(u3,p,0); float gz=max(abs(dFdx(g.w)),abs(dFdy(g.w))),w=0.,w0=0.; vec3 s=vec3(0.),s0=s;
  for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ ivec2 t=clamp(b+ivec2(x,y),ivec2(0),m); vec2 d=vec2(b+ivec2(x,y))-q; vec3 c=texelFetch(u0,t,0).rgb; vec4 h=texelFetch(u1,t,0); vec3 n=g.xyz-h.xyz;
    float k=exp(-dot(d,d)*1.2); s0+=c*k; w0+=k; k*=exp(-dot(n,n)*40.-abs(g.w-h.w)/(gz*3.+.03)); s+=c*k; w+=k; }
  return (s+s0*.03)/(w+w0*.03); }
vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float q=1.-.0576/(p+.24-.76); c*=q/p; return mix(c,vec3(q),1.-1./(.15*(p-q)+1.)); }
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec2 r=vec2(textureSize(u2,0)),u=(gl_FragCoord.xy/r-.5)*vec2(r.x/r.y,1.);
  vec3 c=light(p)*texelFetch(u2,p,0).rgb*uE; c*=1.-uV*smoothstep(.25,1.15,length(u)); c=tone(c); c=mix(c,uF.rgb,uF.a);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(gl_FragCoord.xy+uT*61.7)+h(gl_FragCoord.yx+uT*37.1+9.)-1.)*.011; o=vec4(c,1.); }`;

function makeTracer(canvas, half = false) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' });
  for (const e of ['EXT_color_buffer_float', 'OES_texture_float_linear']) if (!gl.getExtension(e)) throw new Error('missing ' + e);
  const W = canvas.width, H = canvas.height, w1 = half ? W >> 1 : W, h1 = half ? H >> 1 : H;   // w1 x h1: the size of the light
  const program = (fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); at[k] = gl.getUniformLocation(p, k); }
    return { p, at };
  };
  const tex = (fmt, w, h, filter = gl.NEAREST) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const frame = (...ts) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  const bind = (unit, t, target = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); };
  const draw = (fb, w = W, h = H) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  // letters: exact distance to the outline, one layer each
  const names = Object.keys(GLYPHS), glyphs = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, glyphs); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R32F, 512, 512, names.length);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  const bake = program(FS_BAKE), bf = gl.createFramebuffer(); gl.useProgram(bake.p); gl.bindFramebuffer(gl.FRAMEBUFFER, bf);
  names.forEach((n, i) => { const s = segments(n); if (s.length > 3200) throw new Error('too many line pieces in ' + n); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, glyphs, 0, i); gl.uniform4fv(bake.at.uS, new Float32Array(s)); gl.uniform1i(bake.at.uC, s.length / 4); draw(bf, 512, 512); });
  const P = program(FS_TRACE), S = program(FS_SPLIT), C = program(FS_CLEAN), O = program(FS_OUT);
  const acc = [0, 1, 2].map(() => tex(gl.RGBA16F, w1, h1)), fa = frame(...acc), pp = [0, 1].map(() => tex(gl.RGBA16F, w1, h1)), fp = pp.map((t) => frame(t));
  const big = half ? [0, 1].map(() => tex(gl.RGBA16F, W, H)) : [acc[1], acc[2]]; let fb = null;   // normals + distance, colours, full size
  if (half) { fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); big.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]); gl.readBuffer(gl.COLOR_ATTACHMENT1); }
  let atlas = null; const px = new Float32Array(4);
  return {
    gl,
    setAtlas(cv) { atlas ??= tex(gl.SRGB8_ALPHA8, cv.width, cv.height, gl.LINEAR); bind(6, atlas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv); cv.width = cv.height = 0; },
    // sceneAt(k) gives the scene for a moment k in -0.5 .. 0.5 of the shutter
    frame(sceneAt, { spp, edges = 32, bounces = 4, exposure = 1, vignette = .2, seed = 0, flash = [0, 0, 0, 0], clean = 4 }) {
      gl.useProgram(P.p); bind(5, glyphs, gl.TEXTURE_2D_ARRAY); bind(6, atlas); gl.uniform1i(P.at.uG, 5); gl.uniform1i(P.at.uA, 6);
      gl.enable(gl.BLEND); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.clearColor(0, 0, 0, 0);   // the picture is always the average so far
      const pass = (fbo, w, h, n, bounces) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(P.at.uR, w, h); gl.uniform1i(P.at.uB, bounces); for (let i = 0; i < n; i++) {
        const s = sceneAt(((i * .6180339887 + .5) % 1) - .5);
        if (s.n > MAXO) throw new Error('too many objects: ' + s.n);
        gl.uniform4fv(P.at.uO, s.objects.subarray(0, s.n * 32)); gl.uniform1i(P.at.uN, s.n); gl.uniform4fv(P.at.uC, s.camera(W / H));
        gl.uniform4fv(P.at.uL, s.lights); gl.uniform1i(P.at.uNL, s.lights.length / 16); gl.uniform4fv(P.at.uW, s.wave); gl.uniform4fv(P.at.uBg, s.bg); gl.uniform4fv(P.at.uD, s.decals); gl.uniform4fv(P.at.uInk, s.ink);
        gl.uniform1i(P.at.uI, i); const r = Math.sqrt(-2 * Math.log(1 - .92 * ((i * .7548776662) % 1))) * .42, a = 6.2831853 * ((i * .569840291) % 1);   // soft round pixel
        gl.uniform2f(P.at.uJ, .5 + r * Math.cos(a), .5 + r * Math.sin(a)); gl.blendColor(0, 0, 0, 1 / (i + 1)); draw(fbo, w, h);
        if (i % 16 === 15) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px);   // keep the queue short
      } };
      pass(fa, w1, h1, spp, bounces); if (half) pass(fb, W, H, edges, 1);
      gl.disable(gl.BLEND);
      gl.useProgram(S.p); bind(0, acc[0]); bind(1, acc[1]); bind(2, acc[2]); gl.uniform1i(S.at.u0, 0); gl.uniform1i(S.at.u2, 2); gl.uniform1f(S.at.uK, 1 / spp); draw(fp[0], w1, h1);
      gl.useProgram(C.p); gl.uniform1i(C.at.u0, 3); gl.uniform1i(C.at.u1, 1); gl.uniform1f(C.at.uP, half ? 4 : 3); let from = 0;
      for (let i = 0; i < clean; i++) { bind(3, pp[from]); gl.uniform1i(C.at.uS, 1 << i); draw(fp[1 - from], w1, h1); from = 1 - from; }
      gl.useProgram(O.p); bind(3, pp[from]); bind(2, big[1]); bind(4, big[0]); gl.uniform1i(O.at.u0, 3); gl.uniform1i(O.at.u1, 1); gl.uniform1i(O.at.u2, 2); gl.uniform1i(O.at.u3, 4); gl.uniform1i(O.at.uH, +half); gl.uniform1f(O.at.uE, exposure); gl.uniform1f(O.at.uV, vignette); gl.uniform1f(O.at.uT, seed); gl.uniform4f(O.at.uF, ...flash); draw(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    },
  };
}

// 3x4 matrices, row by row: [r00 r01 r02 tx, r10 ...]
const M = {
  mul: (a, b) => { const o = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return o; },
  inv: (m) => { const [a, b, c, x, d, e, f, y, g, h, i, z] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, k = 1 / (a * A + b * B + c * C);
    const r = [A * k, (c * h - b * i) * k, (b * f - c * e) * k, B * k, (a * i - c * g) * k, (c * d - a * f) * k, C * k, (b * g - a * h) * k, (a * e - b * d) * k];
    return [r[0], r[1], r[2], -(r[0] * x + r[1] * y + r[2] * z), r[3], r[4], r[5], -(r[3] * x + r[4] * y + r[5] * z), r[6], r[7], r[8], -(r[6] * x + r[7] * y + r[8] * z)]; },
  at: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z], size: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  rx: (a, c = Math.cos(a), s = Math.sin(a)) => [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0], ry: (a, c = Math.cos(a), s = Math.sin(a)) => [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0], rz: (a, c = Math.cos(a), s = Math.sin(a)) => [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0],
  all: (...ms) => ms.reduce(M.mul),
};
