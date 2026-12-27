/* My Values, on one white stage. A spark runs along a line on the floor and sets off each value as it passes:
   a block takes the shape it is needed in, a question straightens into an answer, a key opens a lock.
   Drawn live on the graphics chip, no libraries. motion.js fetches this file when the section is near. */
(function () {
  'use strict';

  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;out vec4 frag;
uniform vec2 uOff,uRes,uMid,uEye;uniform vec3 uA,uC;uniform float uK,uT,uYaw,uSince,uFlash,uLight,uSpark,uP[10];uniform int uS,uN;
const float CAM=6.,FLOOR=-.95,LINE=.78,PI=3.14159265;
const vec3 PAPER=vec3(244.,246.,248.)/255.,SUN=vec3(-.415,.783,.463);
float gM;vec3 gQ,gC; // what the nearest thing is made of: 0 steel, 1 enamel in colour gC, 2 the steel around the keyhole, 3 the plate that gets measured
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float b3(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.))-r;}
float ex(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float heart(vec2 p){p.x=abs(p.x);p.y+=.5;return p.y+p.x>1.?length(p-vec2(.25,.75))-.35355:sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
float star(vec2 p){const vec2 a=vec2(.809016994,-.587785252),b=vec2(-a.x,a.y);p.x=abs(p.x);p-=2.*max(dot(a,p),0.)*a;p-=2.*max(dot(b,p),0.)*b;p.x=abs(p.x);p.y-=.54;vec2 e=.52*vec2(-a.y,a.x)-vec2(0.,1.);float h=clamp(dot(p,e)/dot(e,e),0.,.54);return length(p-e*h)*sign(p.y*e.x-p.x*e.y)-.055;}
void add(inout float d,float e,float m,vec3 c,vec3 q){if(e<d){d=e;gM=m;gC=c;gQ=q;}}

float shape(vec2 p,vec2 w){ // a plain block, on its way to a star or a heart
  float s=1.-w.x-w.y,d=0.;if(s>.001)d+=s*bx(p,vec2(.4),.09);if(w.x>.001)d+=w.x*star(p);if(w.y>.001)d+=w.y*heart(p/.98)*.98;return d;
}
// Made to measure: whatever the opening, the block becomes it
float fit(vec3 p){
  vec3 q=p;q.x+=.13;q.y-=FLOOR+.89;q.xz=rot(uYaw)*q.xz;float d=9.,b=bx(q.xy,vec2(.86),.2);
  add(d,ex(max(b,.035-shape(q.xy,vec2(uP[2],uP[3]))),q.z,.1,.03),3.,uA,q);add(d,ex(abs(b)-.026,q.z,.13,.02),0.,uA,q);
  vec3 a=q-vec3(uP[4],uP[5],uP[6]);a.xz=rot(uP[8])*a.xz;a.xy=rot(uP[7])*a.xy;add(d,ex(shape(a.xy,vec2(uP[0],uP[1])),a.z,.14,.055)*.88,1.,uC,a);return d;
}
// Straight answers: a rod bent into a question, let go
vec2 bend(inout vec2 p,float l,float a){ // distance to a piece of the rod, and how far along it. p goes on in the frame of the far end
  float s=a<0.?-1.:1.;a=max(abs(a),.004);float r=l/a;vec2 q=vec2(s*p.x-r,p.y);float g=mod(atan(q.y,-q.x)-a*.5+PI,2.*PI)-PI+a*.5,k=clamp(g,0.,a);
  float d=length(q-r*vec2(-cos(k),sin(k)));vec2 e=q-r*vec2(-cos(a),sin(a));p=vec2(s*(e.x*cos(a)-e.y*sin(a)),e.x*sin(a)+e.y*cos(a));return vec2(d,k/a);
}
float answer(vec3 p){
  vec3 q=p;q.xz=rot(uYaw)*q.xz;float d=9.,b=uP[0],k=clamp(1.-b,0.,1.),sq=uP[4];
  vec3 slate=vec3(.055,.085,.15),v=q-vec3(0.,FLOOR+.18*sq+uP[3],0.);float w=1./sqrt(sq);
  add(d,(length(v/vec3(w,sq,w))-.18)*min(sq,w)*.96,1.,mix(slate,uC,smoothstep(0.,.12,uP[2])),v);
  v=q-vec3(.07*b,FLOOR+.56+uP[5],0.);vec2 u=v.xy;float s=.08*clamp(u.y*10.,0.,1.),e=length(vec2(u.x,u.y-clamp(u.y,0.,.1)));u.y-=.1;
  vec2 m=bend(u,mix(.3,.2,k),.75*b);if(m.x<e){e=m.x;s=.08+m.y*.17;}m=bend(u,mix(1.62,.8,k),-3.95*b);if(m.x<e){e=m.x;s=.25+m.y*.75;}
  add(d,(length(vec2(e,v.z))-mix(.155,mix(.12,.215,s),k))*.9,1.,mix(slate,mix(uC,uA,smoothstep(.1,.95,s)),smoothstep(s,s+.12,uP[2]*1.14)),v);return d;
}
// Yours to keep: the key is in your hand
float lock(vec3 p){
  vec3 q=p;q.x+=.26;q.y-=FLOOR+.45+uP[4];q.xz=rot(uYaw)*q.xz;float d=9.;
  add(d,b3(q,vec3(.58,.45,.24),.13),1.,uA,q);add(d,ex(abs(bx(q.xy,vec2(.58,.45),.13)+.05)-.022,q.z-.235,.016,.01),0.,uA,q);add(d,ex(length(q.xy)-.2,q.z-.23,.045,.02),2.,uA,q);
  vec3 s=q-vec3(-.35,.45+uP[2],0.);s.xz=rot(uP[3])*s.xz;s.x-=.35;float e=s.y>.16?abs(length(s.xy-vec2(0.,.16))-.35):length(vec2(abs(s.x)-.35,min(s.y+(s.x>0.?.12:.5),0.)));add(d,(length(vec2(e,s.z))-.088)*.95,0.,uA,s);
  vec3 k=q-vec3(0.,0.,.02+uP[0]);k.xy=rot(uP[1])*k.xy;add(d,length(vec3(k.xy,k.z-clamp(k.z,0.,.66)))-.05,0.,uA,k);add(d,min(b3(k-vec3(0.,-.09,.05),vec3(.026,.1,.04),.012),b3(k-vec3(0.,-.07,.17),vec3(.026,.08,.035),.012)),0.,uA,k);
  add(d,b3(k-vec3(0.,0.,.6),vec3(.085,.085,.035),.03),0.,uA,k);add(d,length(vec2(length(k.yz-vec2(0.,.87))-.2,k.x))-.062,1.,uC,k);return d;
}
float map(vec3 p){gM=0.;return uS==0?fit(p):uS==1?answer(p):lock(p);}

float lamp(vec3 d,vec3 c,vec3 u,vec2 hs,float s){float k=dot(d,c);if(k<=.02)return 0.;vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k;vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;}
vec3 room(vec3 d){ // a white studio with black flags in it, so that steel has something to show
  vec3 c=mix(vec3(.30,.33,.39),vec3(.74,.79,.87),smoothstep(-.55,.75,d.y));
  c*=1.-.9*lamp(d,normalize(vec3(.75,.12,.65)),normalize(vec3(.65,0.,-.75)),vec2(.13,1.6),.1);c*=1.-.86*lamp(d,normalize(vec3(-.25,.1,.97)),normalize(vec3(.97,0.,.25)),vec2(.1,1.4),.12);
  c+=vec3(.9,.95,1.)*.9*lamp(d,normalize(vec3(.45,.5,.75)),normalize(vec3(.86,0.,-.52)),vec2(.42,.3),.34);c+=vec3(.96,.98,1.)*2.8*lamp(d,normalize(vec3(-.68,.52,.52)),normalize(vec3(.6,0.,.8)),vec2(.26,.5),.08);
  return c+vec3(1.)*2.*lamp(d,normalize(vec3(.1,.97,.2)),vec3(1.,0.,0.),vec2(.8,.24),.1)+uC*.12*lamp(d,normalize(vec3(.95,-.1,.2)),normalize(vec3(-.2,0.,.95)),vec2(.3,.6),.2);
}
vec3 show(vec3 c){vec3 k=max(c-.7,0.);c=min(c,.7)+.3*(1.-exp(-k/.3));return pow(max(c,0.),vec3(1./2.2));}
vec3 shade(vec3 p,vec3 rd){
  map(p);float m=gM;vec3 q=gQ,b=gC,n=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+e*.0012);}n=normalize(n);
  float fr=pow(1.-clamp(-dot(n,rd),0.,1.),5.),key=max(dot(n,SUN),0.),up=.5+.5*n.y,ao=clamp(map(p+n*.14)/.14,0.,1.)*.45+.55;vec3 r=room(reflect(rd,n));
  if(m<.5||(m>1.5&&m<2.5)){
    vec3 c=r*mix(vec3(.80,.84,.90),vec3(1.),fr)*ao;
    if(m>1.5){float h=min(length(q.xy-vec2(0.,.04))-.06,max(abs(q.x)-.026-.012*smoothstep(.0,-.12,q.y),abs(q.y+.05)-.08));c=mix(vec3(.012,.02,.03),c,smoothstep(-.004,.006,h)+step(q.z,.24));}
    return c;
  }
  vec3 c=b*(.42+1.05*key+.42*up)*ao+max(r-.42,0.)*(.09+.8*fr)+vec3(1.)*pow(max(dot(reflect(rd,n),SUN),0.),70.)*.7;
  if(m>2.5&&uP[9]>0.){ // the measuring light, once round the opening
    float h=abs(shape(q.xy,vec2(uP[2],uP[3]))-.085),a=fract(atan(q.x,q.y)/(2.*PI)),g=step(a,uP[9])*smoothstep(1.35,1.05,uP[9]),z=step(.06,q.z);
    c+=(uC*1.3+.25)*z*g*smoothstep(.02,.008,h);c+=vec3(1.3)*z*smoothstep(.07,.0,length(vec2(h,min(abs(a-uP[9]),1.)*2.6)))*step(uP[9],1.);
  }
  return c;
}
float seg(vec2 p,float a,float b){return length(vec2(p.x-clamp(p.x,a,b),p.y));}
vec3 cheer(vec2 o,vec3 c,float win){ // when it clicks: one ring and a burst of strokes, behind the thing itself
  float u=uSince,e=1.-exp(-u*4.2),r=length(o),f=smoothstep(1.15,.25,u)*win;if(f<=0.)return c;vec3 a=show(uA),b=show(uC);
  c=mix(c,mix(a,c,.35),f*smoothstep(.02+.05*e,0.,abs(r-mix(.3,1.42,e)))*.55);
  float g=atan(o.y,o.x)/(2.*PI)*22.,id=floor(g+.5),h=(g-id)/22.*2.*PI,odd=mod(id,2.);vec2 q=r*vec2(cos(h),sin(h));float s=mix(.55,1.02,e)+odd*.12,l=.26*smoothstep(.95,.2,u);
  c=mix(c,odd<.5?b:a,f*smoothstep(.026,.014,seg(q,s,s+l)));float g2=g+.5,i2=floor(g2+.5),h2=(g2-i2)/22.*2.*PI;return mix(c,mix(a,b,.5),f*smoothstep(.03,.018,length(r*vec2(cos(h2),sin(h2))-vec2(mix(.5,1.3,e),0.)))*step(mod(i2,3.),.5));
}
vec3 look(vec2 o,float win){
  vec3 ro=vec3(uEye,CAM),rd=normalize(vec3(o,0.)-ro);float tf=rd.y<0.?(FLOOR-ro.y)/rd.y:1e3,iz=1./rd.z,t=max((2.3-ro.z)*iz,0.),e=min((-1.3-ro.z)*iz,tf);
  for(int i=0;i<90;i++){if(t>e)break;float d=map(ro+rd*t);if(d<.0012)return show(shade(ro+rd*t,rd)+uC*uFlash*.12);t+=d*.92;}
  float glow=exp(-dot(o*vec2(.95,1.05),o*vec2(.95,1.05))*1.7);vec3 c=PAPER;c=mix(c,mix(show(uA),show(uC),smoothstep(-.8,.9,o.x+o.y*.5)),glow*win*(.10+.16*uFlash)*uLight);c=cheer(o,c,win);
  if(tf<40.){
    vec3 p=ro+rd*tf;float r=length(p.xz);
    if(r<3.){
      float s=1.,k=.03;for(int i=0;i<18;i++){float h=map(p+SUN*k);s=min(s,7.*h/k);if(s<.01||k>2.6)break;k+=clamp(h,.045,.28);}s=clamp(s,0.,1.);
      float near=clamp(map(p+vec3(0.,.16,0.))/.16,0.,1.);c*=mix(vec3(1.),mix(vec3(.70,.74,.82),show(uA)*.35+.62,.35),(1.-s*s*(3.-2.*s))*win*smoothstep(3.,1.6,r));c*=1.-(1.-near)*.3*win;
      vec3 up=vec3(rd.x,-rd.y,rd.z),a=p+vec3(0.,.002,0.);k=.01;for(int i=0;i<34;i++){float h=map(a+up*k);if(h<.003){vec3 z=a+up*k;c=mix(c,show(shade(z,up)),.26*exp(-(z.y-FLOOR)*1.9)*win);break;}k+=h;if(k>3.2)break;}
    }
  }
  return c;
}
void main(){
  vec2 g=gl_FragCoord.xy-uOff,o=(g-uMid)/uK,v=g/uRes;float win=smoothstep(0.,.14,v.x)*smoothstep(1.,.86,v.x)*smoothstep(0.,.07,v.y)*smoothstep(1.,.9,v.y);vec3 c=vec3(0.);
  for(int i=0;i<4;i++){if(i>=uN)break;vec2 j=uN==1?vec2(0.):uN==2?(i==0?vec2(.25,.25):vec2(-.25,-.25)):i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(-.375,.125):vec2(.375,-.125);c+=look(o+j/uK,win);}
  c/=float(uN);
  // The line along the front of the floor, and the spark on it. It runs on from one stage to the next
  float y=o.y-(uEye.y+(FLOOR-uEye.y)*CAM/(CAM-LINE)),px=1./uK,x=(gl_FragCoord.x/uRes.x),d=uSpark-o.x,tail=d>0.?exp(-d*1.5):0.;
  c=mix(c,vec3(.62,.70,.80),smoothstep(1.4*px,.4*px,abs(y))*.7*step(uSpark,90.)); // not in the still pictures
  vec3 hot=mix(vec3(.10,.42,1.),vec3(1.,.22,.52),clamp(d*.9,0.,1.));c=mix(c,hot,tail*smoothstep(.022,.006,abs(y))*.95);
  float h=length(vec2(d,y));c=mix(c,vec3(.25,.58,1.),exp(-h*h*90.)*.75);c=mix(c,vec3(1.),smoothstep(.034,.020,h));frag=vec4(c,1.);
}`;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), step = (a, b, t) => ease(clamp((t - a) / (b - a))), PI = Math.PI;
  const spring = (t, stiff = 9, calm = 4) => t <= 0 ? 0 : 1 - Math.exp(-calm * t) * Math.cos(stiff * t), hop = (t, long) => t > 0 && t < long ? Math.sin(t / long * PI) : 0;
  const gem = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

  // One round is LONG seconds; the spark reaches the middle of a stage at HIT, and the next stage GAP seconds later. t is seconds into the round, c a clock for what never stops
  const LONG = 10, HIT = .9, GAP = 1.7;
  const ACTS = {
    fit: { gem: ['#1f63ff', '#ff4d5e'], best: 3.02, clicks: [2.75, 7.05], play: (t, c) => {
      const turn = (a, w) => { // once: out to the side, over the opening, in
        const over = step(a + .9, a + 1.5, t), home = Math.pow(clamp((t - a - 1.6) / .25), 2.2); return { over, home, w };
      };
      const one = turn(HIT, 0), two = turn(HIT + 4.3, 0), out = step(5, 5.5, t), back = step(8.9, 9.5, t);
      const over = t < 5 ? one.over : t < 8.9 ? lerp(1 - out, 1, two.over) : 1 - back, home = t < 5 ? one.home : t < 8.9 ? Math.max(1 - step(4.98, 5.2, t), two.home) : 1 - step(8.9, 9.1, t);
      const star = step(1.15, 1.95, t) * (1 - step(5.45, 6.2, t)), heart = step(5.45, 6.2, t) * (1 - step(9.1, 9.8, t)), h2 = step(5.2, 5.75, t) * (1 - step(9.2, 9.8, t)), aside = 1 - over, shake = this_(t, 2.75) + this_(t, 7.05);
      const scan = t > HIT && t < 2.4 ? (t - HIT) / 1.05 : t > 5.5 && t < 7 ? (t - 5.5) / .95 : 0;
      return { p: [star, heart, 1 - h2, h2, aside * .46, aside * (.4 + .05 * Math.sin(c * 1.7)), lerp(.62, .03, home), -2 * PI * (step(1.1, 2.3, t) + step(5.4, 6.6, t)), aside * (.5 + .25 * Math.sin(c * 1.1)), scan], yaw: -.52 + .1 * Math.sin(c * .6) + shake * .09 };
    } },
    answer: { gem: ['#8a2be8', '#ff3f97'], best: 1.75, clicks: [1.45], play: (t, c) => {
      const u = t - 1.15, let_ = u <= 0 ? 1 : Math.exp(-3 * u) * Math.cos(8.5 * u), again = step(8.7, 9.7, t), b = t < 8 ? let_ : again, joy = hop(t - 4.6, .55) + hop(t - 6.6, .55);
      return { p: [b * (1 + (t < 1 || t > 9.7 ? .035 * Math.sin(c * 1.9) : 0)), 0, step(1.05, 1.75, t) * (1 - step(8.6, 9.5, t)), .42 * hop(t - .98, .62) + .16 * joy, 1 - .3 * hop(t - HIT + .02, .14) - .2 * hop(t - 1.6, .16), .1 * hop(t - 1.5, .5) + .24 * joy, 0, 0, 0, 0], yaw: -.35 + .22 * Math.sin(c * .8) + 2 * PI * (1 - Math.pow(1 - clamp((t - 1.1) / 1.5), 3)) };
    } },
    lock: { gem: ['#00b67f', '#ff5a3c'], best: 2.72, clicks: [2.3], play: (t, c) => {
      const go = step(1, 1.75, t) * (1 - step(9.1, 9.9, t)), off = step(8.3, 8.7, t);
      return { p: [lerp(.92 + .05 * Math.sin(c * 1.6), 0, go), PI / 2 * step(1.85, 2.2, t) * (1 - step(8.75, 9.05, t)) + (1 - go) * .16 * Math.sin(c * 1.2), .27 * spring(t - 2.25, 14, 6) * (1 - step(8.45, 8.75, t)), 1.15 * spring(t - 2.45, 6, 3.2) * (1 - off), .13 * hop(t - 2.25, .42), 0, 0, 0, 0, 0], yaw: -.62 + .1 * Math.sin(c * .7) + .2 * step(2.6, 3.6, t) * (1 - off) };
    } }
  };
  function this_(t, at) { return t > at ? Math.exp(-(t - at) * 5) * Math.sin((t - at) * 26) : 0; } // a knock, dying away
  const ORDER = ['fit', 'answer', 'lock'];

  function start(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram();
    const parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let u = null, bad = false, q = 1, slow = 0, quick = 0, prev = 0, W = 0, H = 0;
    return {
      get bad() { return bad; }, get quality() { return q; },
      ready() {
        if (u) return true; if (bad) return false;
        if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; console.warn('Values:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p)); return false; }
        u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return true;
      },
      size(w, h) { W = w; H = h; },
      pace(now) { // slower chip, fewer pixels
        const d = now - prev; prev = now; if (d > 250 || d <= 0) return;
        if (d > 23) { slow += d > 45 ? 3 : 1; quick = 0; } else { quick++; slow = Math.max(0, slow - .34); }
        if (slow > 12 && q > .4) { slow = 0; q *= .82; } else if (quick > 500 && q < 1) { q = Math.min(1, q * 1.1); quick = 0; }
      },
      draw(stages) { // name, t, clock: which act and how far. x, y, w, h: its part of the canvas. cx, cy: its middle, k: pixels to a unit. run: pixels the spark covers in GAP
        const r = Math.min(devicePixelRatio || 1, 1.6) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), f = w / W;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.useProgram(p); gl.enable(gl.SCISSOR_TEST);
        for (const s of stages) {
          const act = ACTS[s.name], a = act.play(s.t, s.clock), x = Math.round(s.x * f), y = Math.round(h - (s.y + s.h) * f), sw = Math.round((s.x + s.w) * f) - x, sh = Math.round(h - s.y * f) - y, since = Math.min(...act.clicks.map(at => s.t >= at ? s.t - at : 99));
          gl.viewport(x, y, sw, sh); gl.scissor(x, y, sw, sh); gl.uniform2f(u.uOff, x, y); gl.uniform2f(u.uRes, sw, sh); gl.uniform2f(u.uMid, s.cx * f - x, h - s.cy * f - y); gl.uniform1f(u.uK, s.k * f);
          act.lin = act.lin || act.gem.map(gem); gl.uniform3fv(u.uA, act.lin[0]); gl.uniform3fv(u.uC, act.lin[1]);
          gl.uniform1i(u.uS, ORDER.indexOf(s.name)); gl.uniform1i(u.uN, q < .6 ? 1 : r > 1.3 ? 2 : 4); gl.uniform1fv(u.uP, a.p); gl.uniform1f(u.uT, s.clock % 1000); gl.uniform1f(u.uYaw, a.yaw + s.yaw);
          gl.uniform1f(u.uSince, since); gl.uniform1f(u.uFlash, since < 9 ? Math.exp(-since * 2.2) : 0); gl.uniform1f(u.uLight, s.light); gl.uniform1f(u.uSpark, s.run ? (s.t - HIT) / GAP * s.run / s.k : 99); gl.uniform2f(u.uEye, s.ex, 1 + s.ey); gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }
    };
  }
  window.Values = Object.assign(canvas => { try { return start(canvas); } catch (e) { console.warn('The value scenes are off:', e.message); return null; } }, { ACTS, ORDER });

  /* ================= On the page ================= */
  const canvas = document.querySelector('#stage'); if (!canvas || !document.documentElement.classList.contains('motion')) return;
  const box = canvas.parentNode, scene = window.Values(canvas); if (!scene) { canvas.remove(); return; }
  let lost = false, running = false, side = true, clock = 0, light = 0, last = 0, mx = 0, my = 0, ex = 0, ey = 0; const off = () => { lost = true; canvas.remove(); box.classList.remove('lit'); };
  canvas.addEventListener('webglcontextlost', off);
  const stages = [...box.querySelectorAll('.shot')].map((shot, i) => ({ shot, i, name: ORDER[i], near: false, own: -.4 }));
  function measure() { // side by side the three stages share one floor, and their borders lie in the middle of the gaps. On a phone each has the full width
    const c = box.getBoundingClientRect(), r = stages.map(s => s.shot.getBoundingClientRect()); scene.size(c.width, c.height); side = Math.abs(r[0].top - r[2].top) < 4;
    stages.forEach((s, i) => {
      const a = r[i], left = side && i ? (r[i - 1].right + a.left) / 2 : c.left, right = side && i < 2 ? (a.right + r[i + 1].left) / 2 : c.right;
      Object.assign(s, { x: left - c.left, y: a.top - c.top, w: right - left, h: a.height, cx: (a.left + a.right) / 2 - c.left, cy: a.top - c.top + a.height * .455, k: Math.min(a.width / 2.5, a.height / 2.6), run: side ? r[1].left - r[0].left : c.width });
    });
  }
  const wake = () => { if (!running && !lost && !scene.bad) { running = true; requestAnimationFrame(frame); } };
  function frame(now) {
    const on = stages.filter(s => s.near); if (!on.length || lost) { running = false; return; } if (scene.bad) { running = false; off(); return; }
    requestAnimationFrame(frame); if (!scene.ready()) return; scene.pace(now); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!box.classList.contains('lit')) { measure(); box.classList.add('lit'); }
    clock += dt; light = Math.min(1, light + dt * 1.6); ex = lerp(ex, mx * 1.1, .06); ey = lerp(ey, my * -.6, .06); on.forEach(s => { s.own += dt; });
    scene.draw(on.map(s => { let t = side ? clock - .4 - s.i * GAP : s.own; if (t > 0) t %= LONG; return { ...s, t, clock: clock + s.i * 2.3, light, ex, ey, yaw: mx * .5 }; }));
  }
  box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; }); box.addEventListener('pointerleave', () => { mx = my = 0; });
  const eye = new IntersectionObserver(es => { es.forEach(e => { stages.find(s => s.shot === e.target).near = e.isIntersecting; }); wake(); }, { threshold: .15 }); stages.forEach(s => eye.observe(s.shot));
  addEventListener('resize', measure); new ResizeObserver(measure).observe(box); document.fonts.ready.then(measure); measure();
})();
