/* The first screen: a wall of steel pins that pushes itself into shapes, worked out live on the graphics chip.
   It starts as the VM, then acts out the sentence under the headline: a trip (an elephant against the sun),
   an order by weight (a kitchen scale) and a repair (a dripping tap). No model, no video, no libraries.
   Wall(canvas) returns null when the browser can't draw it; the still picture takes over. */
(function () {
  'use strict';

  /* ================= The shapes =================
     Each is a few solid bodies, 2 wide and 2 high around its middle. For every pin a shape says how far out it stands and in which colour. */
  let Z = 0, C = null, SOFT = 0;
  const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const put = (z, c) => { // the body that stands out furthest wins; soft shapes melt into each other
    if (z > Z) { if (SOFT && Z > .16) { const h = Math.max(SOFT - (z - Z), 0) / SOFT; Z = z + h * h * SOFT * .25; } else Z = z; C = c; }
    else if (SOFT && z > .16) { const h = Math.max(SOFT - (Z - z), 0) / SOFT; Z += h * h * SOFT * .25; }
  };
  const ball = (x, y, cx, cy, rx, ry, z, rz, c, turn = 0) => {
    let dx = x - cx, dy = y - cy; if (turn) { const s = Math.sin(turn), k = Math.cos(turn), d = dx * k + dy * s; dy = dy * k - dx * s; dx = d; }
    const q = 1 - dx * dx / (rx * rx) - dy * dy / (ry * ry); if (q > 0) put(z + rz * Math.sqrt(q), c);
  };
  const limb = (x, y, ax, ay, bx, by, ra, rb, z, c, deep = 1) => { // a rounded limb from a to b
    const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)), dx = x - ax - ex * t, dy = y - ay - ey * t, r = ra + (rb - ra) * t, q = r * r - dx * dx - dy * dy;
    if (q > 0) put(z + Math.sqrt(q) * deep, c);
  };
  const slab = (x, y, cx, cy, hx, hy, r, z, c, edge = .06) => { // a block with rounded corners and edges
    const dx = Math.abs(x - cx) - hx + r, dy = Math.abs(y - cy) - hy + r, d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
    if (d < 0) { const e = clamp(1 + d / edge); put(z - edge * .8 * e * e, c); }
  };
  const disc = (x, y, cx, cy, r, z, c) => { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy < r * r) put(z, c); };

  const WHITE = rgb('f4f9ff'), ICE = rgb('90d5ff'), STEEL = rgb('a9bdd0'), GREY = rgb('5f7d9c'), DARK = rgb('39587a'), CORAL = rgb('ff5d5d'), CRIMSON = rgb('e0213f'), INK = rgb('12305a'), DROP = rgb('8fdcff');

  // The logo's outline, as in mark.js
  const EDGE = [[0, 0], [35, 0], [35, 4], [28.3, 4], [49, 66.7], [67.8, 4], [61, 4], [61, 0], [108, 0], [132.4, 61.1], [152, 0], [179, 0], [179, 4], [171, 4], [171, 96], [179, 96], [179, 100], [144, 100], [144, 96], [152, 96], [152, 21.9], [127.4, 98.6], [94.5, 16.3], [94.5, 96], [102.5, 96], [102.5, 100], [80, 100], [80, 96], [88, 96], [88, 4], [74.8, 4], [46, 100], [40, 100], [8.3, 4], [0, 4]]
    .map(([x, y]) => [(x - 89.5) / 91, (50 - y) / 91]);
  const inLogo = (x, y) => { let inside = false; for (let k = 0, m = EDGE.length - 1; k < EDGE.length; m = k++) { const a = EDGE[k], b = EDGE[m]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; };

  const SHAPES = [
    { // the VM. How much of a pin the letters cover is worked out once
      hold: 3.6, logo: true,
      at(x, y, t, cover) { if (cover > .3) put(.5 * Math.min(1, cover * 1.3), mix(ICE, WHITE, clamp(.55 + y))); }
    },
    { // price a trip
      hold: 6.2,
      at(x, y, t) {
        disc(x, y, .06, .12, .86, .1, mix(rgb('b3124f'), rgb('ff4b5c'), clamp(.5 + y * .75)));
        if (y < -.7) { if (Math.abs(x) < .98 - (y + .7) * -.9 && y > -.86) put(.13, rgb('4a1f8f')); }
        SOFT = .09; const sway = Math.sin(t * 1.5) * .05, flap = 1 + Math.sin(t * 2.1) * .1, skin = mix(GREY, WHITE, clamp(.62 + y * .7)), dark = mix(DARK, STEEL, clamp(.45 + y));
        limb(x, y, .16, -.2, .14, -.74, .115, .1, .1, dark); limb(x, y, .47, -.2, .5, -.74, .12, .1, .1, dark); // the legs further away
        ball(x, y, .3, .1, .52, .4, .1, .46, skin); ball(x, y, .56, .02, .33, .4, .1, .38, skin); // body
        limb(x, y, -.05, -.12, -.07, -.74, .15, .115, .2, skin); limb(x, y, .7, -.1, .7, -.74, .16, .115, .2, skin);
        ball(x, y, -.36, .24, .27, .29, .2, .42, skin); ball(x, y, -.33, .42, .2, .15, .26, .3, skin); // head
        limb(x, y, -.53, .16, -.68 + sway * .4, -.16, .15, .11, .34, skin); limb(x, y, -.68 + sway * .4, -.16, -.7 + sway, -.46, .11, .075, .34, skin); limb(x, y, -.7 + sway, -.46, -.82 + sway * 1.6, -.6, .075, .055, .34, skin); limb(x, y, -.82 + sway * 1.6, -.6, -.93 + sway * 1.8, -.53, .055, .045, .34, skin); // trunk
        SOFT = 0; ball(x, y, -.1, .19, .235 * flap, .35, .5, .22, mix(DARK, STEEL, clamp(.62 + y * .9)), .16); // ear
        limb(x, y, -.47, .02, -.62, -.16, .05, .045, .56, WHITE); limb(x, y, -.62, -.16, -.84, -.17, .045, .025, .56, WHITE); // tusk
        limb(x, y, .87, .12, .95, -.26, .035, .03, .2, dark); if (Math.hypot(x + .47, y - .29) < .045) { Z = .48; C = INK; }
      }
    },
    { // order by weight
      hold: 5.6,
      at(x, y, t) {
        disc(x, y, 0, 0, .95, .09, mix(rgb('3a2bb5'), rgb('9d4dff'), clamp(.5 + y * .75)));
        const press = Math.exp(-t * 1.6) * Math.cos(t * 9) * .05; // the pan gives a little, and settles
        const w = .5 + (.12 - y) * .16; if (y < .1 && y > -.8) slab(x, y, 0, -.34, w, .44, .12, .44, mix(GREY, WHITE, clamp(.82 + y * .7)), .09);
        slab(x, y, 0, .16 + press, .13, .09, .02, .34, STEEL); slab(x, y, 0, .27 + press, .68, .055, .05, .56, WHITE, .05);
        const mx = x, my = y - press; SOFT = .05; ball(mx, my, -.12, .47, .4, .17, .2, .34, CRIMSON, .06); ball(mx, my, .26, .45, .26, .14, .2, .3, CRIMSON, -.2); SOFT = 0; // the cut
        limb(mx, my, -.5, .43, -.2, .62, .045, .045, .4, WHITE); limb(mx, my, -.2, .62, .2, .6, .045, .04, .4, WHITE); limb(mx, my, .2, .6, .5, .46, .04, .035, .4, WHITE); limb(mx, my, -.06, .48, .2, .45, .05, .04, .5, WHITE); // its fat and bone
        const d = Math.hypot(x, y + .36); if (d < .33) { put(.5, d > .285 ? INK : WHITE); const a = Math.atan2(x, y + .36); if (d > .2 && d < .27 && Math.abs(((a / .5236 % 1) + 1.5) % 1 - .5) < .13) { C = INK; } }
        const a = -2.2 + 3.1 * (1 - Math.exp(-t * 1.9) * Math.cos(t * 7)); limb(x, y, 0, -.36, Math.sin(a) * .23, -.36 + Math.cos(a) * .23, .036, .026, .54, CORAL, 2); ball(x, y, 0, -.36, .06, .06, .54, .07, CORAL); // the needle finds the weight
      }
    },
    { // track a repair
      hold: 6.6, drip: 1.65,
      at(x, y, t) {
        disc(x, y, 0, 0, .95, .09, mix(rgb('04625f'), rgb('19c7a8'), clamp(.5 + y * .75)));
        const metal = mix(GREY, WHITE, clamp(.55 + y * .9)); SOFT = .06;
        limb(x, y, .7, .22, -.2, .22, .155, .155, .24, metal); limb(x, y, -.2, .22, -.42, .1, .155, .145, .24, metal); limb(x, y, -.42, .1, -.47, -.1, .145, .14, .24, metal);
        limb(x, y, .12, .3, .12, .56, .09, .08, .26, metal); SOFT = 0;
        slab(x, y, .72, .22, .075, .29, .05, .44, WHITE, .05); slab(x, y, -.47, -.15, .19, .06, .03, .48, WHITE, .05); slab(x, y, .12, .4, .15, .05, .03, .44, WHITE, .05);
        limb(x, y, -.26, .66, .5, .66, .085, .085, .36, CORAL); ball(x, y, .12, .66, .13, .13, .36, .22, WHITE); // the handle
        const p = t % 1.65 / 1.65; // a drop swells, lets go and lands
        if (p < .5) ball(x, y, -.47, -.25 - p * .09, .05 + p * .09, .05 + p * .12, .3, .16 + p * .2, DROP); else { const f = (p - .5) * 2, dy = -.3 - f * f * .56; if (f < .98) { ball(x, y, -.47, dy, .1, .12, .3, .28, DROP); limb(x, y, -.47, dy, -.47, dy + .18, .075, .02, .34, DROP); } }
      }
    }
  ];
  const EASE = .62; // seconds a change takes to run across the shape

  /* ================= The pins ================= */
  const TALL = 26, VS = `#version 300 es
precision highp float;
in vec3 v;in vec4 iA,iL;uniform vec2 uRes,uMid;uniform float uK,uD;uniform mat3 uM;
out vec3 vP;out vec3 vQ;flat out vec4 vI;flat out vec4 vL;
void main(){
  float top=iL.x,r=.47;vP=vec3(iA.xy+v.xy*r,v.z<.5?-2.5:top+(v.z-1.)*.3);
  vQ=vec3(v.xy,v.z);vI=iA;vL=iL;vec3 p=uM*vP;float w=(uD-p.z)/uD;
  gl_Position=vec4((p.xy*uK+uMid*w)/(uRes*.5)-w,w*1.2222-.6667,w);
}`;
  const FS = `#version 300 es
precision highp float;out vec4 frag;
in vec3 vP;in vec3 vQ;flat in vec4 vI;flat in vec4 vL; // vI: where the pin is, its place in the map. vL: how far out, how awake, chance, logo finish
uniform vec2 uRes,uGrid;uniform vec3 uEye,uPage;uniform bool uLight;uniform mat3 uM;uniform float uSweep,uGlow,uSize,uBar;uniform vec4 uCalm;uniform sampler2D uT;
const float TALL=${TALL}.;const vec3 L=vec3(-.52,.6,.61);
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float box(vec3 d,vec3 c,vec3 u,vec2 hs,float s){float k=dot(d,c);if(k<=.02)return 0.;vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k,e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;}
vec3 room(vec3 d){ // a dark studio with soft lights left, above and right, and one tall light that travels
  vec3 c=mix(vec3(.012,.026,.05),vec3(.09,.17,.28),smoothstep(-.6,.9,d.y));
  if(uLight) c=mix(vec3(.075,.12,.19),vec3(.72,.84,.95),smoothstep(-.4,.8,d.y));
  c+=vec3(.86,.93,1.)*3.4*box(d,normalize(vec3(-.62,.5,.6)),normalize(vec3(.695,0.,.719)),vec2(.36,.5),.2);
  c+=vec3(.5,.74,1.)*2.6*box(d,normalize(vec3(.93,.05,.36)),normalize(vec3(-.361,0.,.932)),vec2(.14,.9),.12);
  c+=vec3(.9,.96,1.)*1.8*box(d,normalize(vec3(.1,.95,.3)),vec3(1.,0.,0.),vec2(.8,.2),.2);
  float a=atan(d.x,d.z)-uSweep;return c+vec3(.9,.96,1.)*1.5*exp(-a*a*30.);
}
vec3 show(vec3 c){vec3 k=max(c-.7,0.);c=min(c,.7)+.3*(1.-exp(-k/.3));return pow(max(c,0.),vec3(1./2.2));}
float high(vec2 cell,float lod){return textureLod(uT,cell/uGrid,lod).a*TALL;}
void main(){
  vec2 cell=vI.zw+.5;vec4 own=texelFetch(uT,ivec2(vI.zw),0);vec3 rd=normalize(vP-uEye),n,tint=pow(own.rgb,vec3(2.2));float cap=step(1.,vQ.z),wake=vL.y;
  if(cap>.5)n=normalize(vec3(vQ.xy*(.34+.5*dot(vQ.xy,vQ.xy)),1.));else n=vec3(normalize(vQ.xy),0.);
  // the metal: dark blue steel at rest, brighter and coloured the further a pin comes out
  float off=dot(vI.xy,vI.xy)/(uSize*uSize);vec3 rest=vec3(.055,.115,.235)*(.7+.6*vL.z)*mix(.34,1.12,exp(-off*.34)),f=mix(rest,tint,wake);
  if(uLight){
    // Satin aluminium on the wall. Cool blue steel on the raised silver pins.
    vec3 pearl=vec3(.66,.76,.86)*(.87+.26*vL.z);
    vec3 steel=tint*mix(vec3(.66),vec3(.045,.155,.32),vL.w);
    f=mix(pearl,steel,wake);
  }
  vec2 here=cell+vec2(vQ.xy)*.47*vec2(1.,1.1547);float z=vP.z,shade=1.;
  for(int i=1;i<9;i++){float d=float(i)*float(i)*.16+.5;shade=min(shade,1.-smoothstep(.15,1.6,high(here+L.xy*vec2(1.,1.1547)*d*1.25,float(i)*.22)-z-d*.98-.35));}
  float hb=high(cell,2.),deep=cap>.5?1.-.6*smoothstep(0.,5.,hb-z):exp(-max(vL.x-z,0.)*.2)*(1.-.75*smoothstep(0.,4.,hb-z));
  vec3 r=reflect(rd,n);r=uM*r;float lit=max(dot(n,L),0.),face=pow(1.-clamp(-dot(n,rd),0.,1.),4.);
  vec3 c=f*(room(r)*mix(.5,1.,shade)*mix(.6,.8,wake)+vec3(.95,.98,1.)*lit*mix(.12,1.,shade)*mix(.65,.78,wake)+vec3(.05,.08,.13)*wake);
  c+=vec3(.9,.96,1.)*pow(max(dot(r,normalize(vec3(-.5,.56,.66))),0.),36.)*shade*mix(.1,.62,wake)*cap; // a bead of light on each end
  c+=room(r)*face*.12*shade;
  // light from the bright pins falls on the dark ones around them
  vec3 near=textureLod(uT,cell/uGrid,2.4).rgb,wide=textureLod(uT,cell/uGrid,3.8).rgb;c+=(near*near*.16+wide*wide*.32)*(1.-wake*.8)*(cap>.5?1.:.7);
  if(uLight) c+=f*vec3(.22,.24,.26)*mix(.28,1.,shade)*(1.-.6*wake);
  c*=deep*uGlow;
  // calm ground for the words and for the header
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes;float quiet=uCalm.w>.5?smoothstep(uCalm.x,uCalm.y,px.x+(.5-px.y)*.1):1.-smoothstep(uCalm.x,uCalm.y,px.y),none=uCalm.w>.5?smoothstep(.08,.42,px.x):1.-smoothstep(uCalm.y-.02,uCalm.y+.025,px.y);
  float header=smoothstep(uBar*.2,mix(uBar*1.5,min(uBar*2.6,uBar+.15),uCalm.w),px.y);
  float coverage=mix(uCalm.z*none,1.,quiet);
  // Ease the texture away behind the copy. Keep shadows close to the relief.
  if(uLight){
    coverage=mix(.065*none,1.,mix(quiet*quiet,1.,wake*smoothstep(.08,.55,quiet)));
    float relief=max(wake,smoothstep(.08,.5,1.-shade));
    coverage*=mix(.64+.24*exp(-off*.65),1.,relief);
  }
  vec3 s=uLight ? mix(uPage,show(c),coverage*header)
                : mix(uPage*.62,show(c),coverage)*mix(.3,1.,header);
  frag=vec4(s+(hash(gl_FragCoord.xy)-.5)*.008,1.);
}`;

  function start(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), prog = gl.createProgram(), parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); return s; });
    ['v', 'iA', 'iL'].forEach((n, i) => gl.bindAttribLocation(prog, i, n)); gl.linkProgram(prog);
    // One pin: a round shaft with a domed end
    const N = innerWidth <= 820 ? 7 : 9, mesh = [], order = [], at = (k, i) => k * N + i % N;
    [[1, 0], [1, 1], [.62, 1.8]].forEach(([r, z]) => { for (let i = 0; i < N; i++) mesh.push(Math.cos(i / N * 6.28319) * r, Math.sin(i / N * 6.28319) * r, z); }); mesh.push(0, 0, 2.1);
    for (let i = 0; i < N; i++) { for (let k = 0; k < 2; k++) order.push(at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k, i), at(k + 1, i + 1), at(k + 1, i)); order.push(at(2, i), at(2, i + 1), 3 * N); }
    const vao = gl.createVertexArray(), fixedBuf = gl.createBuffer(), liveBuf = gl.createBuffer(), map = gl.createTexture();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(order), gl.STATIC_DRAW);
    [fixedBuf, liveBuf].forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(i + 1, 1); });

    const D = 230, HY = .8660254; let S = 30, n = 0, cols = 0, rows = 0, fixed, live, tex, pins = [], key = '', W = 0, H = 0, place = null, known = false, bad = false;
    const pace = window.Pace(), u = {}; let clock = 0, shape = 0, since = 0, before = -1, beforeT = 0, waves = [], dripped = -1;
    const turnOf = (yaw, tilt) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(tilt), sx = Math.sin(tilt); return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; }; // columns: wall to camera

    const VIEWS = [[-.5, -.17], [-.16, .01], [-.5, .01], [-.16, -.17]].map(a => turnOf(...a)); // as far as the wall ever turns
    function gather() { // pins only where the screen shows them
      const { k, x, y } = place; let seed = 7; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
      const seenAt = (px, py, m) => { const m0 = m, dx = (px - x) / k, dy = (y - py) / k, dir = [dx, dy, -D], o = [0, 0, D], T = v => [m0[0] * v[0] + m0[1] * v[1] + m0[2] * v[2], m0[3] * v[0] + m0[4] * v[1] + m0[5] * v[2], m0[6] * v[0] + m0[7] * v[1] + m0[8] * v[2]], a = T(o), b = T(dir), t = -a[2] / b[2]; return [a[0] + b[0] * t, a[1] + b[1] * t]; };
      const spots = []; VIEWS.forEach(m => { [[place.from, 0], [W, 0], [place.from, place.end], [W, place.end]].forEach(([px, py]) => spots.push(seenAt(px, py, m))); });
      const x0 = Math.floor(Math.min(...spots.map(s => s[0]))) - 2, x1 = Math.ceil(Math.max(...spots.map(s => s[0]))) + 2, y0 = Math.floor(Math.min(...spots.map(s => s[1])) / HY) - 2, y1 = Math.ceil(Math.max(...spots.map(s => s[1])) / HY) + 2;
      cols = x1 - x0 + 1; rows = y1 - y0 + 1; pins = []; 
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const X = x0 + i + ((j + y0) & 1 ? .5 : 0), Y = (y0 + j) * HY; let on = false;
        for (const m of VIEWS) { const cx = m[0] * X + m[3] * Y, cy = m[1] * X + m[4] * Y, cz = m[2] * X + m[5] * Y, w = (D - cz) / D, px = x + cx * k / w, py = y - cy * k / w; if (w > .25 && px > place.from - 30 && px < W + 40 && py > -40 && py < place.end + 60) { on = true; break; } }
        if (!on) continue; const ux = X / S, uy = Y / S, inside = Math.abs(ux) < 1.02 && Math.abs(uy) < 1.02; let cover = 0;
        if (inside && Math.abs(uy) < .6) for (let a = 0; a < 16; a++) if (inLogo(ux + ((a % 4 + .5) / 4 - .5) / S, uy + ((a >> 2) + .5 - 2) / 4 / S)) cover += 1 / 16;
        pins.push({ X, Y, i, j, ux, uy, inside, cover, luck: rnd(), h: 0, v: 0, on: 0, r: 0, g: 0, b: 0 });
      }
      n = pins.length; fixed = new Float32Array(n * 4); live = new Float32Array(n * 4); tex = new Uint8Array(cols * rows * 4); pins.forEach((p, k2) => fixed.set([p.X, p.Y, p.i, p.j], k2 * 4));
      gl.bindBuffer(gl.ARRAY_BUFFER, fixedBuf); gl.bufferData(gl.ARRAY_BUFFER, fixed, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferData(gl.ARRAY_BUFFER, live, gl.DYNAMIC_DRAW);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, tex); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    const wave = (X, Y, high, speed) => { waves.push({ X, Y, high, speed, at: clock }); if (waves.length > 6) waves.shift(); };
    function onWall(px, py, m) { // which spot on the wall is under this pixel
      const dx = (px - place.x) / place.k, dy = (place.y - py) / place.k, T = (a, b, c) => [m[0] * a + m[1] * b + m[2] * c, m[3] * a + m[4] * b + m[5] * c, m[6] * a + m[7] * b + m[8] * c], o = T(0, 0, D), d = T(dx, dy, -D), t = (3 - o[2]) / d[2]; return [o[0] + d[0] * t, o[1] + d[1] * t];
    }
    let turn = turnOf(-.4, -.08);
    return {
      get bad() { return bad; }, get quality() { return pace.q; }, get pins() { return n; }, get shape() { return shape; },
      ready() {
        if (known) return true; if (bad) return false; if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) return false;
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { bad = true; console.warn('Wall:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(prog)); return false; }
        for (let i = 0, m = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < m; i++) { const nm = gl.getActiveUniform(prog, i).name; u[nm] = gl.getUniformLocation(prog, nm); } return known = true;
      },
      fit(p) { // p: k, pixels between two pins. size: how many pins half a shape is. x, y: its middle. from, end: how far left and how far down pins are needed. calm: where the words are
        W = canvas.clientWidth; H = canvas.clientHeight; place = p; const next = [W, H, p.k, p.x, p.y, p.size, p.end, p.from].map(Math.round).join() + p.k; if (next === key) return; key = next; S = p.size; gather();
      },
      show(i, t = 0) { shape = i; since = clock - t; before = -1; waves = []; }, // for the still picture
      touch(px, py) { const [X, Y] = onWall(px, py, turn); wave(X, Y, 5, 46); },
      pace(now) { if (pace.step(now) || window.Pace.weak) bad = true; },
      step(dt, over) { // over: where the pointer is, in pixels
        clock += dt; const now = SHAPES[shape];
        if (clock - since > now.hold) { before = shape; beforeT = since; shape = (shape + 1) % SHAPES.length; since = clock; dripped = -1; wave(-S * 1.5, -S * .7, 3.2, S * 2.5 / EASE * .62); }
        const T = clock - since, cur = SHAPES[shape], old = before < 0 ? null : SHAPES[before], oldT = clock - beforeT; if (T > 2.2) before = -1;
        if (cur.drip) { const c = Math.floor(T / cur.drip); if (c > dripped && T > .9) { if (dripped >= 0) wave(-.47 * S, -.9 * S, 2.6, 30); dripped = c; } } // each drop sends a ring through the wall
        const hand = over && onWall(over[0], over[1], turn), front = S * 2.5 / EASE * .62; waves = waves.filter(w => (clock - w.at) * w.speed < S * 8);
        for (let k = 0; k < n; k++) {
          const p = pins[k]; let want = .9 + .8 * Math.sin(clock * .8 + p.X * .11 + p.Y * .07) * Math.sin(clock * .5 - p.Y * .12 + p.X * .03) + p.luck * .3, r = 36, g = 104, b = 242, awake = 0, logo = 0;
          if (p.inside) {
            const come = Math.hypot(p.X + S * 1.5, p.Y + S * .7) / front + p.luck * .1, mine = !old || T > come; Z = 0; C = null; SOFT = 0; if (mine) cur.at(p.ux, p.uy, Math.max(T - .5, 0), p.cover); else old.at(p.ux, p.uy, Math.max(oldT - .5, 0), p.cover); SOFT = 0;
            if (C) { logo = (mine ? cur : old).logo ? 1 : 0; want = Z * S * .82; r = C[0]; g = C[1]; b = C[2]; awake = 1; }
          }
          let crest = 0; for (const w of waves) { const d = Math.hypot(p.X - w.X, p.Y - w.Y), q = ((clock - w.at) * w.speed - d) / 3.4; if (q > -2.4 && q < 2.4) crest += w.high * Math.exp(-q * q) * Math.exp(-d / (S * 3.2)); }
          if (hand) { const dx = p.X - hand[0], dy = p.Y - hand[1], q = dx * dx + dy * dy; if (q < 160) crest += 3.4 * Math.exp(-q / 34); }
          want += crest; if (!awake) awake = clamp(crest / 3.6) * .85;
          p.v += ((want - p.h) * 128 - p.v * 14) * dt; p.h += p.v * dt; const e = Math.min(1, dt * 11); p.on += (awake - p.on) * e; p.r += (r - p.r) * e; p.g += (g - p.g) * e; p.b += (b - p.b) * e;
          const q = k * 4, m = (p.j * cols + p.i) * 4; live[q] = p.h; live[q + 1] = p.on; live[q + 2] = p.luck; live[q + 3] += (logo - live[q + 3]) * e;
          tex[m] = p.r * p.on; tex[m + 1] = p.g * p.on; tex[m + 2] = p.b * p.on; tex[m + 3] = clamp(p.h / TALL) * 255;
        }
      },
      draw(s) { // yaw, tilt: how the wall is turned. sweep: where the travelling light is
        const r = Math.min(devicePixelRatio || 1, 1.6) * pace.q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), k = w / W; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        turn = turnOf(s.yaw, s.tilt); gl.viewport(0, 0, w, h); const base = s.light ? 1 : .62; gl.clearColor(s.page[0] * base, s.page[1] * base, s.page[2] * base, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, tex); gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, live); gl.useProgram(prog); gl.bindVertexArray(vao);
        gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uMid, place.x * k, h - place.y * k); gl.uniform1f(u.uK, place.k * k); gl.uniform1f(u.uD, D); gl.uniformMatrix3fv(u.uM, false, turn);
        gl.uniform3f(u.uEye, turn[2] * D, turn[5] * D, turn[8] * D); gl.uniform2f(u.uGrid, cols, rows); gl.uniform3fv(u.uPage, s.page); gl.uniform1i(u.uLight, s.light); gl.uniform1f(u.uSweep, s.sweep); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uSize, S); gl.uniform1f(u.uBar, place.bar); gl.uniform4fv(u.uCalm, place.calm); gl.uniform1i(u.uT, 0);
        gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_BYTE, 0, n);
      }
    };
  }
  window.Wall = canvas => { try { return start(canvas); } catch (e) { console.warn('The wall of pins is off:', e.message); return null; } };
})();
