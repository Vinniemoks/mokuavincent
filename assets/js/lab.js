/* The lab: a dye that diffuses across the page, and a few thousand grains that
   rebuild themselves into the things in Vincent's story. Plain WebGL. */
(function () {
  'use strict';

  const small = () => innerWidth <= 820;
  const N = small() ? 5200 : 10500;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const TAU = Math.PI * 2;
  const INK = 0, WHITE = 1, ACCENT = 2;

  /* ---------- Shapes: each returns N points of x, y, z, tone ---------- */

  function collect(make) {
    const out = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const p = make(i / N, i);
      out[i * 4] = p[0]; out[i * 4 + 1] = p[1]; out[i * 4 + 2] = p[2]; out[i * 4 + 3] = p[3];
    }
    return out;
  }

  // Erlenmeyer flask, turned on a lathe
  function flask() {
    const prof = [[.27, .98], [.27, .9], [.2, .88], [.2, .4], [.76, -.68], [.77, -.78], [.68, -.88], [0, -.88]];
    const wall = y => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if (y <= a[1] && y >= b[1]) return a[0] + (b[0] - a[0]) * ((a[1] - y) / ((a[1] - b[1]) || 1)); } return 0; };
    const top = -.08;
    return collect(u => {
      const a = rnd(TAU);
      if (u < .4) { // glass
        const y = u < .33 ? rnd(-.88, .98) : (u < .36 ? .97 : (u < .38 ? .4 : -.86));
        const r = wall(y);
        // favour the silhouette so the outline stays crisp
        const e = Math.random() < .62 ? (Math.random() < .5 ? 0 : Math.PI) + rnd(-.34, .34) : a;
        return [Math.cos(e) * r, y, Math.sin(e) * r, INK];
      }
      if (u < .44) { // graduations on the neck side
        const k = Math.floor(rnd(5)), y = -.6 + k * .2, r = wall(y);
        const e = Math.PI / 2 + rnd(-.32, k % 2 ? .05 : .32);
        return [Math.cos(e) * r, y, Math.sin(e) * r, INK];
      }
      if (u < .54) { const r = Math.sqrt(Math.random()) * (wall(top) - .03); return [Math.cos(a) * r, top + rnd(-.008, .008), Math.sin(a) * r, WHITE]; }
      let y, r;
      do { y = rnd(-.85, top); r = wall(y) - .04; } while (Math.random() * .74 > r);
      const q = Math.sqrt(Math.random()) * r;
      return [Math.cos(a) * q, y, Math.sin(a) * q, Math.random() < .05 ? WHITE : ACCENT];
    });
  }

  // Three stacks of coins
  function coins() {
    const st = [[-.62, .1, 4], [.02, -.12, 8], [.64, .14, 6]], R = .33, h = .165, base = -.72;
    const tot = 18;
    return collect(u => {
      let k = Math.floor(rnd(tot)), s = 0;
      while (k >= st[s][2]) { k -= st[s][2]; s++; }
      const [cx, cz, n] = st[s], a = rnd(TAU), v = Math.random();
      if (u < .26) { // the top coin's face
        const s2 = st[Math.floor(rnd(3))], y = base + s2[2] * h, r = v < .3 ? R * .7 : Math.sqrt(Math.random()) * R;
        return [s2[0] + Math.cos(a) * r, y, s2[1] + Math.sin(a) * r, v < .3 ? INK : ACCENT];
      }
      const y = base + (k + (v < .6 ? (Math.random() < .5 ? .04 : .9) : Math.random())) * h;
      return [cx + Math.cos(a) * R, y, cz + Math.sin(a) * R, v < .6 ? INK : (v < .75 ? WHITE : ACCENT)];
    });
  }

  // Benzene, ball and stick
  function molecule() {
    const at = [], bonds = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; at.push([Math.cos(a) * .52, Math.sin(a) * .52, 0, .155, INK]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; at.push([Math.cos(a) * .95, Math.sin(a) * .95, 0, .1, WHITE]); }
    for (let i = 0; i < 6; i++) { bonds.push([i, (i + 1) % 6, i % 2, INK]); bonds.push([i, i + 6, 0, INK]); }
    const cx = Math.cos(.5), sx = Math.sin(.5);
    return collect(u => {
      let p;
      if (u < .66) {
        const k = at[u < .5 ? Math.floor(rnd(6)) : 6 + Math.floor(rnd(6))], z = rnd(-1, 1), a = rnd(TAU), r = Math.sqrt(1 - z * z);
        p = [k[0] + r * Math.cos(a) * k[3], k[1] + r * Math.sin(a) * k[3], z * k[3], Math.random() < .14 ? ACCENT : k[4]];
      } else {
        const b = bonds[Math.floor(rnd(bonds.length))], A = at[b[0]], B = at[b[1]], t = Math.random();
        let x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, tone = b[3];
        if (b[2] && Math.random() < .5) { x *= .8; y *= .8; tone = ACCENT; }
        p = [x + rnd(-.016, .016), y + rnd(-.016, .016), rnd(-.02, .02), tone];
      }
      return [p[0], p[1] * cx - p[2] * sx, p[1] * sx + p[2] * cx, p[3]];
    });
  }

  // An open book
  function book() {
    const cx = Math.cos(-.95), sx = Math.sin(-.95);
    return collect(u => {
      const side = Math.random() < .5 ? -1 : 1, v = Math.random();
      let s = Math.random(), y = rnd(-.68, .68), tone = WHITE, lift = 0;
      if (u < .3) { // lines of writing
        const row = Math.floor(rnd(8)); y = .5 - row * .14; s = .14 + Math.random() * (row === 7 ? .4 : .72); tone = INK;
      } else if (u < .52) { // page edges
        if (v < .5) y = (Math.random() < .5 ? -1 : 1) * .68; else s = v < .8 ? 1 : 0;
        tone = INK;
      } else if (u < .66) { // thickness under the page
        lift = -rnd(.12); if (v < .5) y = -.68; else s = 1; tone = ACCENT;
      }
      const x = side * s * .98, z = .3 * Math.sin(Math.min(1, s * 1.15) * Math.PI * .72) + lift;
      return [x, y * cx - z * sx - .05, y * sx + z * cx, tone];
    });
  }

  // Draw in 2D, then give it a little depth. Black is ink, red is white, blue is accent.
  function drawn(draw, depth = .1) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.lineCap = g.lineJoin = 'round'; draw(g);
    const d = g.getImageData(0, 0, S, S).data, pts = [];
    for (let y = 0; y < S; y += 1) for (let x = 0; x < S; x += 1) {
      const i = (y * S + x) * 4;
      if (d[i + 3] > 140) pts.push([x, y, d[i] > 140 ? WHITE : d[i + 2] > 140 ? ACCENT : INK]);
    }
    if (!pts.length) return collect(() => [rnd(-1, 1), rnd(-1, 1), 0, INK]);
    return collect(() => {
      const p = pts[Math.floor(rnd(pts.length))];
      return [(p[0] + rnd()) / S * 2 - 1, 1 - (p[1] + rnd()) / S * 2, rnd(-depth, depth), p[2]];
    });
  }
  const K = '#000', W = '#f00', A = '#00f';

  const nib = () => drawn(g => {
    g.translate(210, 210); g.rotate(.62); g.translate(-210, -210);
    g.fillStyle = A; g.fillRect(142, 6, 136, 74);
    g.strokeStyle = K; g.lineWidth = 9; g.strokeRect(142, 6, 136, 74);
    g.beginPath(); g.moveTo(150, 84); g.lineTo(270, 84); g.bezierCurveTo(292, 176, 262, 268, 210, 392); g.bezierCurveTo(158, 268, 128, 176, 150, 84); g.closePath();
    g.fillStyle = W; g.fill(); g.lineWidth = 13; g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(210, 226); g.lineTo(210, 382); g.stroke();
    g.fillStyle = K; g.beginPath(); g.arc(210, 210, 18, 0, TAU); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(166, 118); g.lineTo(254, 118); g.stroke();
  }, .07);

  const scale = () => drawn(g => {
    g.strokeStyle = K; g.fillStyle = W; g.lineWidth = 13;
    g.beginPath(); g.arc(210, 168, 122, 0, TAU); g.fill(); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.arc(210, 28, 17, .9, TAU + 2.2); g.stroke();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, r = i % 6 ? 98 : 84; g.lineWidth = i % 6 ? 4 : 8;
      g.beginPath(); g.moveTo(210 + Math.sin(a) * r, 168 - Math.cos(a) * r); g.lineTo(210 + Math.sin(a) * 108, 168 - Math.cos(a) * 108); g.stroke();
    }
    g.strokeStyle = A; g.lineWidth = 12; g.beginPath(); g.moveTo(190, 194); g.lineTo(270, 98); g.stroke();
    g.fillStyle = A; g.beginPath(); g.arc(210, 168, 17, 0, TAU); g.fill();
    g.strokeStyle = K; g.lineWidth = 8; g.beginPath(); g.moveTo(210, 292); g.lineTo(210, 318); g.moveTo(210, 318); g.lineTo(92, 356); g.moveTo(210, 318); g.lineTo(328, 356); g.stroke();
    g.fillStyle = K; g.beginPath(); g.moveTo(66, 354); g.lineTo(354, 354); g.quadraticCurveTo(330, 402, 210, 402); g.quadraticCurveTo(90, 402, 66, 354); g.fill();
  }, .08);

  const browser = () => drawn(g => {
    g.fillStyle = W; g.strokeStyle = K; g.lineWidth = 12;
    g.beginPath(); g.roundRect(16, 62, 388, 286, 22); g.fill(); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.moveTo(20, 116); g.lineTo(400, 116); g.stroke();
    g.fillStyle = K; [50, 78, 106].forEach(x => { g.beginPath(); g.arc(x, 90, 9, 0, TAU); g.fill(); });
    g.fillRect(48, 146, 150, 26); g.fillRect(48, 184, 104, 26);
    g.fillRect(48, 232, 132, 8); g.fillRect(48, 250, 112, 8);
    g.fillStyle = A; g.beginPath(); g.roundRect(48, 282, 92, 36, 8); g.fill();
    g.fillStyle = A; g.beginPath(); g.roundRect(226, 146, 148, 172, 10); g.fill();
    g.save(); g.translate(262, 218); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 158); g.lineTo(40, 122); g.lineTo(66, 182); g.lineTo(96, 168); g.lineTo(70, 110); g.lineTo(122, 106); g.closePath();
    g.fillStyle = K; g.fill(); g.restore();
  }, .06);

  const handset = () => drawn(g => {
    g.save(); g.translate(196, 226); g.rotate(-.72);
    g.fillStyle = K;
    g.beginPath(); g.moveTo(-168, -34); g.bezierCurveTo(-120, -84, 120, -84, 168, -34); g.lineTo(168, 34); g.quadraticCurveTo(166, 52, 148, 52); g.lineTo(92, 52); g.quadraticCurveTo(74, 52, 74, 34); g.lineTo(72, 6); g.quadraticCurveTo(0, -16, -72, 6); g.lineTo(-74, 34); g.quadraticCurveTo(-74, 52, -92, 52); g.lineTo(-148, 52); g.quadraticCurveTo(-166, 52, -168, 34); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = A; g.lineWidth = 15;
    [46, 84, 122].forEach(r => { g.beginPath(); g.arc(272, 132, r, -1.35, .08); g.stroke(); });
  }, .1);

  const dust = () => collect(() => [rnd(-2.6, 2.6), rnd(-1.5, 1.5), rnd(-.8, .8), Math.random() < .5 ? INK : (Math.random() < .5 ? WHITE : ACCENT)]);
  const halo = () => collect(() => { const a = rnd(TAU), r = 1.05 + Math.pow(Math.random(), 2) * .75; return [Math.cos(a) * r * 1.75, Math.sin(a) * r, rnd(-.5, .5), Math.random() < .55 ? INK : (Math.random() < .5 ? WHITE : ACCENT)]; });

  /* ---------- GL ---------- */

  const DYE_FS = `precision mediump float;
uniform vec2 uR,uO;uniform vec3 uA,uB;uniform float uP,uT;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.29+n(p*4.3+3.)*.16;}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;vec2 p=vec2(uv.x*asp,uv.y),o=vec2(uO.x*asp,uO.y);
  vec2 q=vec2(fb(p*1.5+uT*.02),fb(p*1.5+9.-uT*.017));
  float f=fb(p*1.3+q*1.7);
  float d=distance(p,o)*.62+(f-.5)*1.15;
  float far=length(vec2(asp,1.))*.62+.6;
  float e=uP*(far+.7)-.45-d;
  float m=smoothstep(0.,.2,e);
  vec3 c=mix(uA,uB,m);
  float rim=smoothstep(-.02,.1,e)*(1.-smoothstep(.1,.42,e));
  c=mix(c,uB*.86,rim*.55*step(.001,uP)*(1.-step(.999,uP)));
  c*=1.+(f-.5)*.075;
  gl_FragColor=vec4(c,1.);
}`;
  const GRAIN_VS = `attribute vec4 aA,aB;attribute vec4 aR;
uniform float uM,uT,uS,uD,uAsp,uBurst,uSize,uYaw,uTilt;uniform vec2 uPos,uMouse;
varying vec3 vT;varying float vA;
void main(){
  float t=clamp(uM*1.7-aR.x*.7,0.,1.);t=t*t*(3.-2.*t);
  vec3 p=mix(aA.xyz,aB.xyz,t);
  float tone=t<.5?aA.w:aB.w;
  float fly=sin(t*3.14159);
  p+=(aR.yzw-.5)*fly*1.5;
  p+=normalize(aR.yzw-.5)*uBurst*(.15+aR.x*.8);
  p+=sin(uT*(.6+aR.y)+aR.yzw*6.283)*.007;
  if(tone>1.5)p.y+=sin(uT*1.3+p.x*5.+aR.z)*.012;
  float cy=cos(uYaw),sy=sin(uYaw);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  float cx=cos(uTilt),sx=sin(uTilt);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  float w=1./(1.-p.z*.22);
  vec2 s=uPos+vec2(p.x/uAsp,p.y)*uS*w;
  vec2 dm=(s-uMouse)*vec2(uAsp,1.);float d2=dot(dm,dm);
  s+=dm/vec2(uAsp,1.)*exp(-d2*22.)*1.5;
  gl_Position=vec4(s,0.,1.);
  gl_PointSize=uSize*uD*w*(.72+.75*aR.w)*(tone>1.5?1.22:1.);
  vT=vec3(tone<.5?1.:0.,tone>.5&&tone<1.5?1.:0.,tone>1.5?1.:0.);
  vA=1.;
}`;
  const GRAIN_FS = `precision mediump float;uniform vec3 uI,uW,uC;uniform float uAl;varying vec3 vT;varying float vA;
void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.36,.5,d);if(a<.02)discard;
gl_FragColor=vec4(uI*vT.x+uW*vT.y+uC*vT.z,1.)*(a*uAl*vA);}`;

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => {
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u, a: k => gl.getAttribLocation(p, k) };
  }

  function Lab() {
    const cd = document.getElementById('dye'), cg = document.getElementById('grains');
    const opt = { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' };
    const g1 = cd.getContext('webgl', opt);
    const g2 = cg.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!g1 || !g2) return null;

    const dye = program(g1, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', DYE_FS);
    g1.useProgram(dye.p);
    g1.bindBuffer(g1.ARRAY_BUFFER, g1.createBuffer());
    g1.bufferData(g1.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g1.STATIC_DRAW);
    g1.enableVertexAttribArray(dye.a('p')); g1.vertexAttribPointer(dye.a('p'), 2, g1.FLOAT, false, 0, 0);

    const gr = program(g2, GRAIN_VS, GRAIN_FS);
    g2.useProgram(gr.p); g2.enable(g2.BLEND); g2.blendFunc(g2.ONE, g2.ONE_MINUS_SRC_ALPHA);
    const loc = { A: gr.a('aA'), B: gr.a('aB'), R: gr.a('aR') };
    const rb = g2.createBuffer(); g2.bindBuffer(g2.ARRAY_BUFFER, rb);
    g2.bufferData(g2.ARRAY_BUFFER, new Float32Array(N * 4).map(Math.random), g2.STATIC_DRAW);
    g2.enableVertexAttribArray(loc.R); g2.vertexAttribPointer(loc.R, 4, g2.FLOAT, false, 0, 0);

    const makers = { flask, coins, molecule, nib, book, scale, browser, handset, dust, halo }, bufs = {};
    const buf = k => {
      if (!bufs[k]) { bufs[k] = g2.createBuffer(); g2.bindBuffer(g2.ARRAY_BUFFER, bufs[k]); g2.bufferData(g2.ARRAY_BUFFER, makers[k](), g2.STATIC_DRAW); }
      return bufs[k];
    };
    // Build the rest while the browser is idle, so the first morph never stutters
    const queue = Object.keys(makers);
    const idle = window.requestIdleCallback || (f => setTimeout(f, 60));
    (function next() { const k = queue.shift(); if (k) idle(() => { buf(k); next(); }); })();

    let W = 1, H = 1, dpr = 1, lastDye = '';
    function size() {
      const r = cg.getBoundingClientRect(); W = r.width || innerWidth; H = r.height || innerHeight;
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      cg.width = Math.round(W * dpr); cg.height = Math.round(H * dpr);
      const k = small() ? .5 : .36; cd.width = Math.max(2, Math.round(W * k)); cd.height = Math.max(2, Math.round(H * k));
      lastDye = '';
    }
    size();

    return {
      size,
      get w() { return W; }, get h() { return H; },
      drawDye(a, b, p, o, t) {
        // The dye only needs redrawing while it moves, plus a slow drift
        const key = [a, b, p.toFixed(4), Math.floor(t * 12)].join();
        if (key === lastDye) return; lastDye = key;
        g1.viewport(0, 0, cd.width, cd.height);
        g1.uniform2f(dye.u.uR, cd.width, cd.height); g1.uniform2f(dye.u.uO, o[0], 1 - o[1]);
        g1.uniform3fv(dye.u.uA, a); g1.uniform3fv(dye.u.uB, b); g1.uniform1f(dye.u.uP, p); g1.uniform1f(dye.u.uT, t);
        g1.drawArrays(g1.TRIANGLES, 0, 3);
      },
      drawGrains(s) {
        g2.viewport(0, 0, cg.width, cg.height); g2.clearColor(0, 0, 0, 0); g2.clear(g2.COLOR_BUFFER_BIT);
        if (s.alpha < .01) return;
        const a = buf(s.a), b = buf(s.b), u = gr.u;
        g2.bindBuffer(g2.ARRAY_BUFFER, a); g2.enableVertexAttribArray(loc.A); g2.vertexAttribPointer(loc.A, 4, g2.FLOAT, false, 0, 0);
        g2.bindBuffer(g2.ARRAY_BUFFER, b); g2.enableVertexAttribArray(loc.B); g2.vertexAttribPointer(loc.B, 4, g2.FLOAT, false, 0, 0);
        g2.uniform1f(u.uM, s.mix); g2.uniform1f(u.uT, s.t); g2.uniform1f(u.uD, dpr); g2.uniform1f(u.uAsp, W / H);
        g2.uniform1f(u.uS, s.scale / H * 2); g2.uniform2f(u.uPos, s.x / W * 2 - 1, 1 - s.y / H * 2);
        g2.uniform2f(u.uMouse, s.mx / W * 2 - 1, 1 - s.my / H * 2);
        g2.uniform1f(u.uBurst, s.burst); g2.uniform1f(u.uSize, s.size); g2.uniform1f(u.uYaw, s.yaw); g2.uniform1f(u.uTilt, s.tilt);
        g2.uniform3fv(u.uI, s.ink); g2.uniform3fv(u.uW, s.white); g2.uniform3fv(u.uC, s.accent); g2.uniform1f(u.uAl, s.alpha);
        g2.drawArrays(g2.POINTS, 0, N);
      }
    };
  }

  window.Lab = function () { try { return Lab(); } catch (e) { console.warn('Drawing is off:', e.message); return null; } };
})();
