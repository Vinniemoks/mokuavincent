/* The VM mark in polished steel, worked out live on the graphics chip. No model, no video, no libraries.
   Steel(canvas) draws it alone. Steel(canvas, true) stands it in a dark hall, on a polished floor,
   between four screens that show the live sites; the steel and the floor reflect them. */
(function () {
  'use strict';

  // The same outline as the logo in index.html, 179 wide and 100 high
  const EDGE = [[0, 0], [35, 0], [35, 4], [28.3, 4], [49, 66.7], [67.8, 4], [61, 4], [61, 0], [108, 0], [132.4, 61.1], [152, 0], [179, 0], [179, 4], [171, 4], [171, 96], [179, 96], [179, 100], [144, 100], [144, 96], [152, 96], [152, 21.9], [127.4, 98.6], [94.5, 16.3], [94.5, 96], [102.5, 96], [102.5, 100], [80, 100], [80, 96], [88, 96], [88, 4], [74.8, 4], [46, 100], [40, 100], [8.3, 4], [0, 4]]
    .map(([x, y]) => [(x - 89.5) / 100, (50 - y) / 100]);
  const HX = 1.1, HY = .7, K = innerWidth <= 820 ? .7 : 1, TW = Math.round(528 * K), TH = Math.round(336 * K);

  function field() { // how far every point is from the outline, worked out once
    const out = new Float32Array(TW * TH), n = EDGE.length;
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
      const x = ((i + .5) / TW * 2 - 1) * HX, y = ((j + .5) / TH * 2 - 1) * HY; let best = 9, inside = false;
      for (let k = 0, m = n - 1; k < n; m = k++) {
        const ax = EDGE[k][0], ay = EDGE[k][1], ex = EDGE[m][0] - ax, ey = EDGE[m][1] - ay, wx = x - ax, wy = y - ay;
        const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), dx = wx - ex * t, dy = wy - ey * t, d = dx * dx + dy * dy;
        if (d < best) best = d;
        if ((ay > y) !== (EDGE[m][1] > y) && x < ex * (y - ay) / ey + ax) inside = !inside;
      }
      out[j * TW + i] = (inside ? -1 : 1) * Math.sqrt(best);
    }
    return out;
  }

  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  /* ================= The steel, shared by both pictures ================= */
  const HEAD = `#version 300 es
precision highp float;precision highp sampler2DArray;out vec4 frag;
uniform vec2 uRes;uniform float uK,uSweep,uAlpha,uCard,uLean;uniform mat3 uM;uniform sampler2D uD;uniform int uN;
const vec2 HALF=vec2(${HX.toFixed(2)},${HY.toFixed(2)});const float CAM=5.,H=.115,C=.024;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float line(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float flat2(vec2 p){vec2 uv=p/(2.*HALF)+.5,c=clamp(uv,.003,.997);return texture(uD,c).r+length((uv-c)*2.*HALF);}
float scene(vec3 p){float a=flat2(p.xy),b=abs(p.z)-H;return max(max(a,b),(a+b+C)*.7071);}
float box(vec3 d,vec3 c,vec3 u,vec2 hs,float s){
  float k=dot(d,c);if(k<=.02)return 0.;vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k;vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;
}
// A dark studio: a grey card in front so the faces read as metal, soft lights left, right and above, and one tall light that travels
vec3 room(vec3 d){
  vec3 c=mix(vec3(.006,.014,.03),vec3(.045,.095,.17),smoothstep(-.7,.9,d.y));
  c+=uCard*vec3(.31,.385,.47)*smoothstep(-.35,.75,d.y+d.x*.25)*smoothstep(.1,.95,d.z);
  c+=vec3(.78,.89,1.)*3.1*box(d,normalize(vec3(-.74,.42,.52)),normalize(vec3(.575,0.,.818)),vec2(.3,.6),.16);
  c+=vec3(.55,.77,1.)*2.2*box(d,normalize(vec3(.94,.1,.3)),normalize(vec3(-.304,0.,.953)),vec2(.1,.9),.09);
  c+=vec3(.85,.93,1.)*2.6*box(d,normalize(vec3(.05,.96,.28)),vec3(1.,0.,0.),vec2(.9,.22),.16);
  float a=atan(d.x,d.z)+d.y*.35-uSweep;c+=vec3(.86,.94,1.)*1.5*exp(-a*a*42.)*smoothstep(-.9,.2,d.y);
  return c;
}
vec3 show(vec3 c){vec3 k=max(c-.72,0.);c=min(c,.72)+.28*(1.-exp(-k/.28));return pow(max(c,0.),vec3(1./2.2));}
vec3 around(vec3 p,vec3 d,float blur); // what else is in the room to be reflected
float meet(vec3 ro,vec3 rd,int most){ // distance to the metal, or -1
  vec3 e=vec3(HALF.x-.19,.503,H+.003),m=1./rd,n=m*ro,k=abs(m)*e,t1=-n-k,t2=-n+k;
  float a=max(max(t1.x,t1.y),t1.z),b=min(min(t2.x,t2.y),t2.z);if(a>b||b<0.)return -1.;
  float t=max(a,0.);for(int i=0;i<64;i++){if(i>=most)break;float d=scene(ro+rd*t);if(d<.0006)return t;t+=d;if(t>b)break;}
  return -1.;
}
vec3 steel(vec3 p,vec3 rd){
  const float s=.0052;
  vec2 gr=normalize(vec2(flat2(p.xy+vec2(s,0.))-flat2(p.xy-vec2(s,0.)),flat2(p.xy+vec2(0.,s))-flat2(p.xy-vec2(0.,s)))+1e-5);
  float fa=flat2(p.xy),fb=abs(p.z)-H,fc=(fa+fb+C)*.7071,side=sign(p.z);
  vec3 nr=fc>fa&&fc>fb?normalize(vec3(gr,side)):fb>fa?vec3(0.,0.,side):vec3(gr,0.),col=vec3(0.);
  if(fb>=fa&&fb>=fc){ // brushed across, so what it reflects smears up and down
    float w=line(vec2(p.x*3.,p.y*420.))*.6+line(vec2(p.x*9.+7.,p.y*900.))*.4-.5;
    for(int i=0;i<5;i++){vec3 q=normalize(vec3(0.,(float(i)-2.)*.085+w*.09+uLean,side));col+=room(reflect(rd,q)*uM);}
    col*=.2*(1.+w*.2);col+=around(p*uM,reflect(rd,normalize(vec3(0.,w*.05,side)))*uM,4.6)*(.5+w*.3);
  }else{
    float w=line(vec2(p.z*300.,dot(p.xy,vec2(-gr.y,gr.x))*4.))-.5;vec3 q=reflect(rd,normalize(nr+vec3(0.,0.,w*.05)))*uM;
    col=room(q)+around(p*uM,q,2.)*1.6;if(fa>fc)col*=.62;
  }
  return col*mix(vec3(.66,.72,.78),vec3(1.),pow(1.-clamp(-dot(nr,rd),0.,1.),5.));
}
vec2 spot(int i){return i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(-.375,.125):vec2(.375,-.125);}
`;

  /* ================= On its own, with a shadow on the page behind ================= */
  const ALONE = HEAD + `
vec3 around(vec3 p,vec3 d,float blur){return vec3(0.);}
uniform float uShade;
vec4 look(vec2 o){
  vec3 wd=normalize(vec3(o,-CAM)),ro=uM*vec3(0.,0.,CAM),rd=uM*wd;
  float g=max(abs(uM[0].x),.35),dark=uShade*smoothstep(.16,-.1,flat2(vec2((o.x-.14)/g,o.y+.13))),t=meet(ro,rd,64);
  return t<0.?vec4(0.,0.,0.,dark):vec4(show(steel(ro+rd*t,rd)),1.);
}
void main(){
  vec2 o=(gl_FragCoord.xy-.5*uRes)/uK;vec4 c=vec4(0.);
  for(int i=0;i<4;i++){if(i>=uN)break;c+=look(o+(uN==1?vec2(0.):spot(i))/uK);}
  c/=float(uN);c.rgb+=(hash(gl_FragCoord.xy)-.5)*.006*c.a;frag=c*uAlpha;
}`;

  /* ================= In the hall ================= */
  const HALL = HEAD + `
uniform vec2 uMid;uniform vec3 uEye,uPage,uPool;uniform vec3 uPc[4],uPx[4],uPy[4];uniform float uLit[4],uGlow,uFoot,uR,uSpin,uRing;uniform mat3 uT;uniform sampler2DArray uS;uniform sampler2D uW;
const float FLOOR=-.503;
// The nearest screen along a ray: its picture, and how much of it this ray sees
vec4 screens(vec3 o,vec3 d,float blur,float foot,out float far){
  vec4 r=vec4(0.);far=1e3;
  for(int i=0;i<4;i++){
    vec3 n=cross(uPx[i],uPy[i]);float dn=dot(d,n);if(abs(dn)<1e-4)continue;
    float t=dot(uPc[i]-o,n)/dn;if(t<.02||t>far)continue;
    vec3 q=o+d*t-uPc[i];float lx=length(uPx[i]),ly=length(uPy[i]);vec2 k=vec2(dot(q,uPx[i])/(lx*lx),dot(q,uPy[i])/(ly*ly));
    float px=foot*t,slope=max(abs(dn)/(lx*ly),.12);vec2 w=vec2(px/slope,px)/vec2(lx,ly)+blur*.012,e=1.-smoothstep(1.-w,1.+w,abs(k));float a=e.x*e.y;if(a<.004)continue;
    vec3 c=dn<0.?pow(textureLod(uS,vec3(k.x*.5+.5,.5-k.y*.5,float(i)),max(log2(max(px*800./(2.*lx),1e-3))+.15,0.)+blur).rgb,vec3(2.2)):vec3(.004,.008,.014);
    c*=uLit[i];float rim=smoothstep(.985,1.,max(abs(k.x),abs(k.y)));c+=vec3(.25,.4,.6)*.12*rim*uLit[i];
    r=vec4(c,a);far=t;
  }
  return r;
}
vec3 around(vec3 p,vec3 d,float blur){ // the screens, and four more behind whoever is looking, which is what the faces pick up
  float f;vec4 a=screens(p,d,blur,.002,f);if(d.z>0.){vec4 b=screens(vec3(p.x,p.y,5.6-p.z),vec3(d.x,d.y,-d.z),blur,.002,f);a=b;a.rgb*=.8;}
  return a.rgb*a.a*uGlow;
}
vec3 air(vec3 d,vec2 o){ // a wall of haze with one pool of light in it
  vec2 w=vec2(o.x*.62,(o.y-.12)*.9);vec3 c=mix(uPage,uPool,exp(-dot(w,w)*.95)*uGlow);
  return pow(c,vec3(2.2))*mix(.62,1.,uGlow);
}
// The words that go round the mark: a ring of letters with some thickness. side -1 is the half nearest to you, 1 the far half
vec4 words(vec3 o,vec3 d,float end,float side,out float dark){
  dark=0.;vec3 p=uT*(o-vec3(0.,.13,0.)),q=uT*d;float a=dot(q.xz,q.xz),b=dot(p.xz,q.xz),h=uR*.19635*.5;vec4 r=vec4(0.);if(uRing<.004)return r;
  for(int i=0;i<4;i++){
    float k=side<0.?float(i):float(3-i),R=uR-k*.011,e=b*b-a*(dot(p.xz,p.xz)-R*R);if(e<=0.)continue;
    float t=(-b+side*sqrt(e))/a;if(t<.05||t>end)continue;vec3 s=p+q*t;float y=s.y/h;if(abs(y)>1.)continue;
    float face=abs(dot(normalize(s.xz),normalize(q.xz))),lod=max(log2(uFoot*t/(uR*3.14159/float(textureSize(uW,0).x))),0.)+.4*log2(1./max(face,.12));
    vec2 uv=vec2(atan(s.x,s.z)*.31831+uSpin,.5-y*.5);float m=textureLod(uW,uv,lod).r*smoothstep(.06,.3,face);
    if(i==0)dark=textureLod(uW,uv,lod+3.6).r*smoothstep(.06,.3,face);
    vec3 c=i==0?mix(vec3(.62,.84,1.),vec3(1.),smoothstep(-.5,.6,y))*1.25:vec3(.05,.17,.34);
    r.rgb+=(1.-r.a)*m*c;r.a+=(1.-r.a)*m;
  }
  dark*=uRing;return r*uRing;
}
vec3 view(vec2 o,bool fine){
  vec3 ro=vec3(uEye.xy,CAM+uEye.z),rd=normalize(vec3(o,0.)-ro);
  float t=meet(uM*ro,uM*rd,64);vec3 back=air(rd,o);
  float far;vec4 s=screens(ro,rd,1.05,uFoot,far);float fl=rd.y<0.?(FLOOR-ro.y)/rd.y:1e3,sh;vec3 c=back;
  if(t>0.)c=mix(back,steel(uM*ro+uM*rd*t,uM*rd),uAlpha);
  else if(fl<far&&fl<40.){
    vec3 p=ro+rd*fl,up=vec3(rd.x,-rd.y,rd.z);float g=pow(1.-min(abs(rd.y)*2.2,1.),3.),mirror=mix(.16,.62,g);
    vec3 m=vec3(0.);float f2;
    for(int i=0;i<3;i++){vec3 q=normalize(up+vec3(0.,(float(i)-1.)*.012,0.));vec4 k=screens(p,q,2.6,uFoot*2.,f2);m+=mix(back*.55,k.rgb,k.a);}
    m/=3.;
    vec3 qo=uM*p,qd=uM*up;float v=meet(qo,qd,40);
    if(v>0.){float h=(p+up*v).y-FLOOR;m=mix(m,steel(qo+qd*v,qd)*.8,uAlpha*exp(-h*1.5));}
    for(int i=0;i<2;i++){vec4 z=words(p,up,v>0.?v:1e3,i==0?1.:-1.,sh);m=m*(1.-z.a*.25)+z.rgb*.14;}
    c=back*.36+m*mirror;
    // Light falling from each screen, and the dark under the letters
    for(int i=0;i<4;i++){vec3 z=p-vec3(uPc[i].x,FLOOR,uPc[i].z);c+=pow(textureLod(uS,vec3(.5,.5,float(i)),7.).rgb,vec3(2.2))*uLit[i]*uGlow*.09*exp(-dot(z,z)*.8);}
    vec3 l=uM*p;vec2 b=max(abs(l.xz)-vec2(.88,H),0.);
    c*=1.-uAlpha*(.62*exp(-dot(b,b)*46.)+.25*exp(-dot(b,b)*6.));
    c=mix(c,back,smoothstep(5.5,17.,fl));
  }else if(s.a>0.){c=mix(back,mix(s.rgb*uGlow,back,1.-exp(-max(far-4.,0.)*.055)),s.a);}
  float end=t>0.?t:fl;vec4 w=words(ro,rd,end,1.,sh);c=c*(1.-w.a*.75)+w.rgb*.55; // behind the mark, seen from the inside
  w=words(ro,rd,end,-1.,sh);c*=1.-min(sh*1.5,.72);return c*(1.-w.a)+w.rgb;
}
void main(){
  vec2 o=(gl_FragCoord.xy-uMid)/uK;vec3 c=vec3(0.);
  // Several looks where the metal is, one everywhere else
  int n=abs(o.x)<1.12&&abs(o.y)<.66?uN:1;
  for(int i=0;i<4;i++){if(i>=n)break;c+=show(view(o+(n==1?vec2(0.):spot(i))/uK,true));}
  c/=float(n);
  float low=gl_FragCoord.y/uRes.y;c=mix(uPage*.9,c,smoothstep(-.02,.42,low)); // calm ground for the words
  c*=mix(1.,.42,smoothstep(.84,1.,low)); // and for the header
  c+=(hash(gl_FragCoord.xy)-.5)*.007;frag=vec4(c,1.);
}`;

  function start(canvas, hall) {
    const gl = canvas.getContext('webgl2', { alpha: !hall, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: hall ? 'high-performance' : 'default', failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram();
    const parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, hall ? HALL : ALONE]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tame = (t, min) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TW, TH, 0, gl.RED, gl.FLOAT, field()); tame(gl.TEXTURE_2D, gl.LINEAR);
    const on = [0, 0, 0, 0];
    if (hall) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, 800, 500, 4); tame(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR); }
    // The words for the ring, once around half of it, so they go round twice. Standing still, they are set smaller so all of them face you
    if (hall) {
      const say = 'Healing the world, one code at a time', w = innerWidth <= 820 ? 2048 : 4096, h = w / 16, sheet = document.createElement('canvas'), g = sheet.getContext('2d'), tex = gl.createTexture(), sharp = gl.getExtension('EXT_texture_filter_anisotropic'); sheet.width = w; sheet.height = h;
      const write = () => {
        if (gl.isContextLost()) return; const face = n => `${n}px "Hedvig Letters Serif", Georgia, serif`;
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = face(100); const n = Math.min(h * .84, 100 * w * (matchMedia('(prefers-reduced-motion: reduce)').matches ? .62 : .9) / g.measureText(say).width); g.font = face(n); g.fillText(say, w / 2, h * .5 + n * .25);
        [0, w].forEach(x => { g.beginPath(); g.arc(x, h * .52, h * .07, 0, 7); g.fill(); });
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      };
      write(); document.fonts.load('100px "Hedvig Letters Serif"', say).then(write, () => {});
    }
    let u = null, bad = false, q = 1, slow = 0, quick = 0, prev = 0, W = 0, H = 0;
    return {
      on, get bad() { return bad; }, get quality() { return q; },
      picture(i, img) { gl.activeTexture(gl.TEXTURE1); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 800, 500, 1, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); on[i] = 1; },
      ready() {
        if (u) return true; if (bad) return false;
        if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; console.warn('Mark:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p)); return false; }
        u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return true;
      },
      size() { W = canvas.clientWidth; H = canvas.clientHeight; },
      pace(now) { // slower chip, fewer pixels
        const d = now - prev; prev = now; if (d > 250 || d <= 0) return;
        if (d > 23) { slow += d > 45 ? 3 : 1; quick = 0; } else { quick++; slow = Math.max(0, slow - .34); }
        if (slow > 12 && q > .4) { slow = 0; q *= .82; } else if (quick > 500 && q < 1) { q = Math.min(1, q * 1.1); quick = 0; }
      },
      draw(s) { // yaw, tilt: how it is turned. sweep: where the travelling light is
        const r = Math.min(devicePixelRatio || 1, hall ? 1.6 : 2) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), k = w / W;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cx = Math.cos(s.tilt), sx = Math.sin(s.tilt), K = hall ? s.k * k : w / (s.wide || 2.5);
        gl.viewport(0, 0, w, h); gl.useProgram(p); gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uK, K); gl.uniform1f(u.uSweep, s.sweep); gl.uniform1f(u.uCard, s.card || 1); gl.uniform1f(u.uLean, s.lean || 0); gl.uniform1f(u.uAlpha, s.alpha);
        gl.uniformMatrix3fv(u.uM, false, [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]); // world to object
        gl.uniform1i(u.uD, 0); gl.uniform1i(u.uN, q < .6 ? 1 : w * h < 1.1e6 ? 4 : r > 1.5 || (hall && q < .8) ? 2 : 4);
        if (hall) {
          gl.uniform2f(u.uMid, s.x * k, h - s.y * k); gl.uniform3fv(u.uEye, s.eye); gl.uniform3fv(u.uPage, s.page); gl.uniform3fv(u.uPool, s.pool); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uFoot, 1 / (K * 5));
          gl.uniform3fv(u.uPc, s.screens.flatMap(a => a.c)); gl.uniform3fv(u.uPx, s.screens.flatMap(a => a.x)); gl.uniform3fv(u.uPy, s.screens.flatMap(a => a.y)); gl.uniform1fv(u.uLit, s.screens.map((a, i) => a.lit * on[i])); gl.uniform1i(u.uS, 1);
          const ct = Math.cos(s.dip), st = Math.sin(s.dip), c = Math.cos(s.roll), d = Math.sin(s.roll); // the ring dips towards you and leans a little
          gl.uniformMatrix3fv(u.uT, false, [c, -ct * d, st * d, d, ct * c, -st * c, 0, st, ct]); gl.uniform1i(u.uW, 2); gl.uniform1f(u.uR, s.ring); gl.uniform1f(u.uSpin, s.spin % 1); gl.uniform1f(u.uRing, s.words);
        } else gl.uniform1f(u.uShade, s.shade === undefined ? .5 : s.shade);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  window.Steel = (canvas, hall) => { try { return start(canvas, hall); } catch (e) { console.warn('The steel mark is off:', e.message); return null; } };
})();
