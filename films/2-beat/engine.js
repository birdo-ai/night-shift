// engine.js - draws one moment t: several light samples per pixel, each at a slightly different time (motion blur), lens point
// (depth of field) and light point (soft shadows), added up; then little lights and snow, glow, colours, words.
const W = 1080, H = 1920, SC = window.Q?.scale || 1, SPP = window.Q?.spp || 24, w = W * SC | 0, h = H * SC | 0;
const cv = document.getElementById('gl'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
cv.width = w; cv.height = h;
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
const FULL = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
function prog(vs, fs, name) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(o); window.FAIL = name + ': ' + e + '\n' + (e.match(/0:(\d+)/) ? s.split('\n')[+e.match(/0:(\d+)/)[1] - 1] : ''); throw new Error(window.FAIL); } }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { window.FAIL = name + ' link: ' + gl.getProgramInfoLog(p); throw new Error(window.FAIL); }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
  return { p, u };
}
const tex = (tw, th, int, fmt, type, data = null, filt = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, int, tw, th, 0, fmt, type, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filt], [gl.TEXTURE_MAG_FILTER, filt], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const fbo = (tw, th, n = 1) => { const f = gl.createFramebuffer(), t = []; for (let i = 0; i < n; i++) t.push(tex(tw, th, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return { f, t, w: tw, h: th }; };

// noise texture: the second channel is the first one shifted, so one lookup gives two layers of 3D noise
const rnd = ((a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261224);
const N0 = Float32Array.from({ length: 65536 }, rnd), ND = new Float32Array(65536 * 4);
for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x; ND[i * 4] = N0[i]; ND[i * 4 + 1] = N0[((y + 239) & 255) * 256 + ((x + 37) & 255)]; }
const TN = tex(256, 256, gl.RGBA16F, gl.RGBA, gl.FLOAT, ND, gl.LINEAR, gl.REPEAT);
const TA = tex(2048, 2048, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);

const ACC = fbo(w, h, 2), TMP = fbo(w, h, 2), HDR = fbo(w, h), MIPS = [1, 2, 3, 4, 5, 6].map((i) => fbo(Math.max(1, w >> i), Math.max(1, h >> i)));
const progs = Object.fromEntries(Object.entries(WORLDS).map(([k, s]) => [k, prog(FULL, HEAD + s + TAIL, k)]));
const TEXF = `#version 300 es
precision highp float; uniform sampler2D A,B; uniform vec4 V; uniform vec2 R; out vec4 o; vec4 S(vec2 u){ return textureLod(A,u,0.); } `;
// average the samples. Blurred areas show the weave of the sample pattern, so there each pixel also takes in its neighbours; anything sharp stays untouched
const pSum = prog(FULL, TEXF + `uniform vec4 L; vec2 D(vec2 u){ return textureLod(B,u,0.).xy*V.x; } float coc(float z){ return L.y*abs(z-L.z)/max(z*L.z,1e-3)*L.x; }
void main(){ vec2 u=gl_FragCoord.xy/R,d=D(u); vec3 c=S(u).rgb; float r=min(coc(d.x)*.45,3.*R.y/1920.)*smoothstep(1.,.85,d.y),n=1.;
  if(r>.35){ vec3 a=c; float lo=d.y,hi=d.y; for(int i=0;i<14;i++){ float g=float(i)*2.39996+.5; vec2 k=u+vec2(cos(g),sin(g))*r*sqrt((float(i)+.8)/14.)/R; float f=D(k).y; lo=min(lo,f); hi=max(hi,f); a+=S(k).rgb; n+=1.; } c=mix(a/n,c,smoothstep(.45,.75,hi-lo)); }
  o=vec4(c*V.x,d.x); }`, 'sum');
const pDown = prog(FULL, TEXF + `void main(){ vec2 u=gl_FragCoord.xy/R,e=.5/R; vec3 c=S(u).rgb*4.; for(int i=0;i<4;i++){ vec2 k=vec2(i&1,i>>1)*2.-1.; c+=S(u+k*e*2.).rgb; } c/=8.; if(V.x>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(V.x*.55,V.x*1.6,l); } o=vec4(min(c,vec3(12.)),1.); }`, 'down');
const pUp = prog(FULL, TEXF + `void main(){ vec2 u=gl_FragCoord.xy/R,e=1./R; vec3 c=S(u).rgb*4.; for(int i=0;i<4;i++){ vec2 k=vec2(i&1,i>>1)*2.-1.; c+=S(u+k*e*1.4).rgb*2.; } c+=S(u+vec2(e.x*2.4,0.)).rgb+S(u-vec2(e.x*2.4,0.)).rgb+S(u+vec2(0.,e.y*2.4)).rgb+S(u-vec2(0.,e.y*2.4)).rgb; o=vec4(c/16.*V.x,1.); }`, 'up');
const pEnd = prog(FULL, TEXF + `uniform vec4 G,T; uniform float Y; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 film(vec3 x){ x*=V.x; vec3 a=x*(x*2.35+.06)/(x*(x*2.25+.62)+.12); return clamp(a,0.,1.); }
void main(){ vec2 u=gl_FragCoord.xy/R,q=u-.5; float ca=dot(q,q)*V.w; vec3 c=vec3(S(u-q*ca).r,S(u).g,S(u+q*ca).b);
  c+=texture(B,u).rgb*V.y; c*=1.-V.z*smoothstep(.12,.95,dot(q*vec2(1.05,1.),q*vec2(1.05,1.))*2.6); vec2 p=q*vec2(R.x/R.y,1.); float an=atan(p.y,p.x),rr=length(p),st=0.; for(int i=0;i<4;i++){ float f=float(i); st+=Y<17.?sin(q.x*(9.+f*13.)+f*2.4+sin(q.y*2.+f)*.8)*cos(q.y*(2.5+f*1.3)-Y*(34.+f*9.)+f*1.7):sin(an*(7.+f*6.)+f*2.4)*cos(rr*(5.+f*2.)-Y*(40.+f*9.)+f*1.7)*smoothstep(0.,.3,rr); }
  c=mix(c,T.rgb*(1.+.13*st),T.a);   // flying through a cloud: soft streaks upwards; the gold flash uses the ones from the middle
  c=film(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,G.x),0.); c=mix(c,c*c*(3.-2.*c),G.y); c=pow(c,vec3(1./2.2));
  c+=(h(gl_FragCoord.xy+G.w)+h(gl_FragCoord.yx+G.w*1.7)-1.)*G.z; o=vec4(c,1.); }`, 'end');
// little lights, snow, sparks: x y z size | r g b kind (0 glow, 1 snow)
const pDot = prog(`#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec3 uCo,uCx,uCy,uCz,uDo,uDx,uDy,uDz; uniform vec4 uLens; uniform vec2 uRes; out vec4 vc; flat out float vz,vr,vs,vq; flat out vec2 vv;
vec2 at(vec3 q,vec3 x,vec3 y,vec3 z){ return vec2(dot(q,x),dot(q,y))*uLens.x/max(dot(q,z),.05)*uRes.y*.5; }
void main(){ vec3 q=a.xyz-uCo; float z=dot(q,uCz),f=uLens.x*uRes.y*.5; vec2 A=at(q,uCx,uCy,uCz),B=at(a.xyz-uDo,uDx,uDy,uDz); vv=(B-A)*.5; vv*=min(1.,.09*uRes.y/(length(vv)+1e-3)); vec2 s=A+vv; float l=length(vv);
  float r=a.w/max(z,.01)*f, k=uLens.y*abs(z-uLens.z)/max(z*uLens.z,1e-3)*f, R=min(sqrt(r*r+k*k)+.8,uRes.y*.2); vz=z; vr=R; vs=clamp(k/(r+k+1e-3),0.,1.); vc=vec4(b.rgb*smoothstep(1.2,3.6,z)*(b.w<.5?mix(1.,max(r*r*7./(R*R),.0),vs):min(1.,r*r*2.4/(R*R)+.06))*R/(R+1.1*l),b.w);
  gl_Position=z<.05?vec4(9.,9.,9.,1.):vec4(s/(uRes*.5),0.,1.); vq=2.*(R*(b.w<.5?1.7:1.)+l)+2.; gl_PointSize=vq; }`,
`#version 300 es
precision highp float; uniform sampler2D A; uniform vec2 uRes; uniform float uN; in vec4 vc; flat in float vz,vr,vs,vq; flat in vec2 vv; out vec4 o;
void main(){ float D=texelFetch(A,ivec2(gl_FragCoord.xy),0).x/uN; if(vz>D+.12) discard; vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.)*vq; float q=length(p-vv*clamp(dot(p,vv)/max(dot(vv,vv),1e-4),-1.,1.))/vr;
  float disc=smoothstep(1.+1.5/vr,1.-1.5/vr,q)*(.75+.35*q*q), soft=exp(-q*q*5.)+.12*exp(-q*2.2); float k=vc.w<.5?mix(soft*1.5,disc,smoothstep(.55,.85,vs)):smoothstep(1.,mix(.3,.8,vs),q);
  o=vec4(vc.rgb*k,0.); }`, 'dot');
const vb = gl.createBuffer(), vao = gl.createVertexArray(), va0 = gl.createVertexArray();
gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);

const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
function lens(u, c) { gl.uniform3fv(u.uCo, c.pos); gl.uniform3fv(u.uCx, c.x); gl.uniform3fv(u.uCy, c.y); gl.uniform3fv(u.uCz, c.z); gl.uniform4f(u.uLens, c.foc, c.ap, c.focus, 0); gl.uniform2f(u.uRes, w, h); }
function pass(name, f, part, s, target, mask) {
  const { p, u } = progs[name]; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); gl.viewport(0, 0, w, h);
  lens(u, f.cam); gl.uniform1i(u.uS, s); gl.uniform1f(u.uT, f.t); gl.uniform1f(u.uF, Math.round(f.t * 60));
  gl.uniform4fv(u.P, f.P); gl.uniform4fv(u.B, f.B); gl.uniform4fv(u.X, part.X); gl.uniform4fv(u.K, part.K);
  bind(0, TN); bind(1, TA); gl.uniform1i(u.uNoise, 0); gl.uniform1i(u.uArt, 1); gl.uniform1i(u.uHas, mask ? 1 : 0); gl.uniform1i(u.uMask, 2); gl.uniform1i(u.uMaskD, 3); bind(2, mask ? mask.t[0] : null); bind(3, mask ? mask.t[1] : null);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush();
}
function quad(pr, target, a, b, V, extra) {
  gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null); const tw = target ? target.w : w, th = target ? target.h : h; gl.viewport(0, 0, tw, th);
  bind(0, a); gl.uniform1i(pr.u.A, 0); if (b) { bind(1, b); gl.uniform1i(pr.u.B, 1); } gl.uniform2f(pr.u.R, tw, th); gl.uniform4f(pr.u.V, ...V); extra?.(pr.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
window.render = (t) => {
  t = Math.max(0, Math.min(DUR - 1e-3, t)); const F = frame(t);
  if (F.art) { bind(1, TA); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, F.art); }
  gl.bindVertexArray(va0); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, ACC.f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (let s = 0; s < SPP; s++) {
    const f = frame(t + ((s + .5) / SPP - .5) * .0125);          // the shutter is open three quarters of a frame
    if (f.below) { gl.disable(gl.BLEND); pass(f.world, f, f.parts[0], s, TMP); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pass(f.below, f, f.parts[1], s, ACC, TMP); }
    else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pass(f.world, f, f.parts[0], s, ACC); }
  }
  gl.disable(gl.BLEND); quad(pSum, HDR, ACC.t[0], ACC.t[1], [1 / SPP, 0, 0, 0], (u) => gl.uniform4f(u.L, F.cam.foc * h * .5, F.cam.ap, F.cam.focus, 0));
  if (F.dots.length) {
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F.dots), gl.DYNAMIC_DRAW);
    // depth is read from ACC (sum over samples), so scale it back in the shader through a copy of the average
    gl.useProgram(pDot.p); gl.bindFramebuffer(gl.FRAMEBUFFER, HDR.f); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); lens(pDot.u, F.cam); { const c = eye_(cam(t + .0125)); gl.uniform3fv(pDot.u.uDo, c.pos); gl.uniform3fv(pDot.u.uDx, c.x); gl.uniform3fv(pDot.u.uDy, c.y); gl.uniform3fv(pDot.u.uDz, c.z); } bind(0, ACC.t[1]); gl.uniform1i(pDot.u.A, 0); gl.uniform1f(pDot.u.uN, SPP);
    gl.drawArrays(gl.POINTS, 0, F.dots.length / 8); gl.disable(gl.BLEND); gl.bindVertexArray(va0);
  }
  const g = F.grade; quad(pDown, MIPS[0], HDR.t[0], null, [g.thr, 0, 0, 0]); for (let i = 1; i < MIPS.length; i++) quad(pDown, MIPS[i], MIPS[i - 1].t[0], null, [0, 0, 0, 0]);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = MIPS.length - 1; i > 0; i--) quad(pUp, MIPS[i - 1], MIPS[i].t[0], null, [.92, 0, 0, 0]); gl.disable(gl.BLEND);
  quad(pEnd, null, HDR.t[0], MIPS[0].t[0], [g.exp, g.bloom, g.vig, .012], (u) => { gl.uniform4f(u.G, g.sat, g.con, .018, Math.round(t * 60) % 97 * 3.1); gl.uniform4f(u.T, ...g.tint); gl.uniform1f(u.Y, t); });
  gl.finish(); words(t);
};
window.DUR = 30;
(document.fonts?.ready || Promise.resolve()).then(() => { bakeAll(); window.READY = true; });
