/* The VM mark in polished steel, worked out live on the graphics chip. No model, no video, no libraries. */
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

  /* ================= The steel ================= */
  const HEAD = `#version 300 es
precision highp float;precision highp sampler2DArray;out vec4 frag;
uniform vec2 uRes;uniform float uK,uSweep,uAlpha,uCard,uLean;uniform mat3 uM;uniform vec4 uAt;uniform sampler2D uD;uniform int uN; // uAt: where on the floor the mark stands, and how big it is
const vec2 HALF=vec2(${HX.toFixed(2)},${HY.toFixed(2)});const float CAM=5.,H=.115,C=.024,FOOT=-.503;
vec3 to(vec3 p){return uM*((p-uAt.xyz)/uAt.w+vec3(0.,FOOT,0.));}
vec3 from(vec3 p){return (p*uM-vec3(0.,FOOT,0.))*uAt.w+uAt.xyz;}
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
    col*=.2*(1.+w*.2);col+=around(from(p),reflect(rd,normalize(vec3(0.,w*.05,side)))*uM,1.8)*(.62+w*.4);
  }else{
    float w=line(vec2(p.z*300.,dot(p.xy,vec2(-gr.y,gr.x))*4.))-.5;vec3 q=reflect(rd,normalize(nr+vec3(0.,0.,w*.05)))*uM;
    col=room(q)+around(from(p),q,.8)*1.6;if(fa>fc)col*=.62;
  }
  return col*mix(vec3(.66,.72,.78),vec3(1.),pow(1.-clamp(-dot(nr,rd),0.,1.),5.));
}
vec2 spot(int i){return i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(-.375,.125):vec2(.375,-.125);}
`;

  /* ================= The picture, with a shadow on the page behind ================= */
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

  function start(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), make = (vs, fs, names) => {
      const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
      names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return { p, parts, u: {} };
    };
    const all = [make(VS, ALONE, ['p'])];
    const flat = gl.createVertexArray(); gl.bindVertexArray(flat); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tame = (t, min) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TW, TH, 0, gl.RED, gl.FLOAT, field()); tame(gl.TEXTURE_2D, gl.LINEAR);
    let known = false, bad = false, W = 0, H = 0; const pace = window.Pace();
    return {
      get bad() { return bad; }, get quality() { return pace.q; },
      ready() {
        if (known) return true; if (bad) return false;
        if (par && !all.every(a => gl.getProgramParameter(a.p, par.COMPLETION_STATUS_KHR))) return false;
        const no = all.find(a => !gl.getProgramParameter(a.p, gl.LINK_STATUS)); if (no) { bad = true; console.warn('Mark:', no.parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(no.p)); return false; }
        all.forEach(a => { const n = gl.getProgramParameter(a.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(a.p, i).name; a.u[nm] = gl.getUniformLocation(a.p, nm); } }); return known = true;
      },
      size() { W = canvas.clientWidth; H = canvas.clientHeight; },
      pace(now) { if (pace.step(now) || window.Pace.weak) bad = true; }, // slower chip, fewer pixels; if even that is too much, the still picture
      draw(s) { // yaw, tilt: how it is turned. sweep: where the travelling light is
        const q = pace.q;
        const r = Math.min(devicePixelRatio || 1, 2) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), k = w / W;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cx = Math.cos(s.tilt), sx = Math.sin(s.tilt), K = w / (s.wide || 2.5);
        gl.viewport(0, 0, w, h);
        const use = a => { const u = a.u; gl.useProgram(a.p); gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uK, K); gl.uniform1f(u.uSweep, s.sweep); gl.uniform1f(u.uCard, s.card || 1); gl.uniform1f(u.uLean, s.lean || 0); gl.uniform1f(u.uAlpha, s.alpha); gl.uniform4f(u.uAt, 0, -.503, 0, 1);
          gl.uniformMatrix3fv(u.uM, false, [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]); // world to object
          gl.uniform1i(u.uD, 0); gl.uniform1i(u.uN, q < .6 ? 1 : w * h < 1.1e6 ? 4 : r > 1.5 ? 2 : 4);
          gl.uniform1f(u.uShade, s.shade === undefined ? .5 : s.shade); };
        use(all[0]); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  window.Steel = canvas => { try { return start(canvas); } catch (e) { console.warn('The steel mark is off:', e.message); return null; } };
})();
