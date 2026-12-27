/* The VM mark in polished steel, worked out live on the graphics chip. No model, no video, no libraries.
   Steel(canvas) draws it alone. Steel(canvas, true) stands it in front of a wave of plain web pages
   that turn over, one after another, into sites that stand out; the steel and the floor reflect them. */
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

  /* ================= Among the pages =================
     Hundreds of plain grey web pages lie on the floor and sweep up behind the mark like a wave. One after another they turn over,
     and the other side is a finished site in full colour that rises out of the crowd. */
  const CW = .43, CH = .29, Z0 = -1.25, R1 = 1.9, A1 = 1.36, R2 = 4.4, FRONT = 16, ROWS = 40, FLOOR = -.503, BEND = .045;
  const PAIRS = [['7c3aed', 'ff4fa3'], ['0fa97a', '38d3ff'], ['f0305a', 'ff7ab8'], ['2f7bff', '38d3ff'], ['c026d3', '7c3aed'], ['1d4ed8', '8fd2ff']].map(q => q.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)));
  const vec = c => `vec3(${c.map(v => v.toFixed(3)).join()})`;
  const AMONG = HEAD + `
uniform vec2 uMid,uGrid;uniform vec3 uEye,uPage,uPool;uniform float uGlow,uBack,uSide;uniform sampler2D uT;
const float FLOOR=${FLOOR},Z0=${Z0},R1=${R1};
vec3 around(vec3 p,vec3 d,float blur){ // the wave as the steel sees it: the part behind it, and as much again behind whoever is looking
  if(d.z>0.){d.z=-d.z;p.z=-p.z;}float t=(Z0-R1-p.z)/min(d.z,-.06),y=p.y+d.y*t,s;
  if(y<FLOOR){t=(FLOOR-p.y)/d.y;s=Z0-p.z-d.z*t;}else s=y<FLOOR+R1?R1*acos(1.-(y-FLOOR)/R1):R1*1.5708+y-FLOOR-R1;
  vec2 q=vec2((p.x+d.x*t)/${CW.toFixed(3)}/uGrid.x+.5,(s/${CH.toFixed(4)}+${FRONT.toFixed(1)})/uGrid.y),e=smoothstep(vec2(-.04),vec2(.08),q)*smoothstep(vec2(1.04),vec2(.92),q);
  vec3 k=textureLod(uT,q,blur).rgb;return (k*mix(k,vec3(1.),min(blur*.4,1.))*2.6+vec3(.008,.02,.045))*e.x*e.y*uGlow;
}
float pool(vec2 o){vec2 w=vec2((o.x-uAt.x*.6)*.5,(o.y-.18)*.72);return exp(-dot(w,w)*.95);}
vec3 done(vec3 c){ // calm ground for the words, and for the header
  vec2 v=gl_FragCoord.xy/uRes;float low=v.y;c=mix(uPage*.9,show(c),smoothstep(-.02,.44,low)*mix(1.,mix(.2,1.,smoothstep(.26,.7,v.x+(low-.5)*.22)),uSide));
  return c*mix(1.,.42,smoothstep(.86,1.,low))+(hash(gl_FragCoord.xy)-.5)*.007;
}
`;
  const NEAR = .4, FAR = 24, DEPTH = `(${((FAR + NEAR) / (FAR - NEAR)).toFixed(6)}-${(2 * FAR * NEAR / (FAR - NEAR)).toFixed(6)}/w)`;

  const TILE_VS = `#version 300 es
precision highp float;
in vec3 v,n;in vec4 iA,iB,iS;uniform vec2 uRes,uMid;uniform vec3 uEye;uniform float uK;
out vec3 vP,vN;out vec2 vUv;flat out vec4 vI;flat out vec4 vS;
void main(){
  vec3 l=v*vec3(.2,.13,.014);float g=3.14159265*iS.y,c=cos(g),s=sin(g),f=iA.w*(1.-.7*iS.w),a=mix(iB.x,1.5,iS.w);
  l=vec3(l.x,l.y*c-l.z*s,l.y*s+l.z*c);vec3 m=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);
  vec3 X=vec3(cos(f),0.,sin(f)),Z=vec3(-sin(f),0.,cos(f)),N=vec3(0.,cos(a),0.)+Z*sin(a),U=vec3(0.,sin(a),0.)-Z*cos(a),B=vec3(0.,cos(iB.x),0.)+Z*sin(iB.x);
  vP=iA.xyz+X*l.x+U*l.y+N*l.z+B*iS.x;vN=X*m.x+U*m.y+N*m.z;vUv=vec2(v.x*1.538,n.z<0.?-v.y:v.y);vI=vec4(n.z,iB.yzw);vS=vec4(iS.xyz,iB.x);
  vec3 ro=vec3(uEye.xy,5.+uEye.z);float w=ro.z-vP.z;vec2 o=ro.xy*w+(vP.xy-ro.xy)*ro.z;
  gl_Position=vec4((o*uK+uMid*w)/(uRes*.5)-w,${DEPTH}*w,w);
}`;
  const TILE_FS = AMONG + `
in vec3 vP,vN;in vec2 vUv;flat in vec4 vI,vS;float aa;
float bar(vec2 p,vec2 c,vec2 h,float r){vec2 d=abs(p-c)-h+r;return smoothstep(aa,-aa,length(max(d,0.))+min(max(d.x,d.y),0.)-r);}
float disc(vec2 p,vec2 c,float r){return smoothstep(aa,-aa,length(p-c)-r);}
vec3 tone(int i,int k){
${PAIRS.map((q, i) => `  if(i==${i})return k==0?${vec(q[0])}:${vec(q[1])};`).join('\n')}
  return vec3(1.);
}
float plain(vec2 p,float k){ // the same layout as everybody else
  float g=.5;g=mix(g,.78,bar(p,vec2(-1.12,.74),vec2(.26,.055),.05));g=mix(g,.68,max(bar(p,vec2(.72,.74),vec2(.13,.035),.03),bar(p,vec2(1.13,.74),vec2(.13,.035),.03)));
  float b=bar(p,vec2(k<.5?.7:-.7,-.12),vec2(.62,.52),.04);vec2 q=p-vec2(k<.5?.7:-.7,-.12);g=mix(g,.36,b);g=mix(g,.56,b*smoothstep(aa+.022,.022-aa,abs(abs(q.x)*.84-abs(q.y))));
  float x=k<.5?-.76:.76;for(int i=0;i<4;i++){float w=i==3?.3:.56;g=mix(g,.7,bar(p,vec2(x-(.56-w),.3-float(i)*.27),vec2(w,.05),.045));}
  return g;
}
vec3 site(vec2 p,int i,float k){ // one that was designed
  vec3 a=tone(i,0),b=tone(i,1),c=mix(a,b*.92,clamp(.5+p.x*.22-p.y*.3,0.,1.)),w=vec3(1.);
  c=mix(c,w,bar(p,vec2(-1.2,.76),vec2(.16,.07),.06));c=mix(c,w,.75*max(bar(p,vec2(.55,.76),vec2(.12,.035),.03),bar(p,vec2(.95,.76),vec2(.12,.035),.03)));
  if(k<.34){ // a picture across it, words below
    float m=bar(p,vec2(0.,.12),vec2(1.32,.44),.1);vec2 q=p-vec2(0.,.12);vec3 s=mix(b,w,.32+q.y*.3);s=mix(s,w,disc(q,vec2(.72,.12),.17));
    s=mix(s,a*.75,smoothstep(aa,-aa,q.y+.12-.16*sin(q.x*2.6+1.)));s=mix(s,a*.42,smoothstep(aa,-aa,q.y+.26-.12*sin(q.x*3.4+3.6)));c=mix(c,s,m);
    c=mix(c,w,bar(p,vec2(-.72,-.56),vec2(.6,.085),.08));c=mix(c,w,.9*bar(p,vec2(1.,-.58),vec2(.32,.13),.13));
  }else if(k<.67){ // big words on the left, something round on the right
    c=mix(c,w,bar(p,vec2(-.66,.3),vec2(.74,.11),.1));c=mix(c,w,bar(p,vec2(-.86,.02),vec2(.54,.11),.1));c=mix(c,a*.35,bar(p,vec2(-1.02,-.46),vec2(.38,.15),.15));
    float d=length(p-vec2(.86,-.1));c=mix(c,mix(b,w,.55),disc(p,vec2(.86,-.1),.56));c=mix(c,mix(a,b,.5+(p.y+.1)),disc(p,vec2(.86,-.1),.38));c=mix(c,w,disc(p,vec2(.74,.04),.1));
  }else{ // three cards
    c=mix(c,w,bar(p,vec2(-.5,.38),vec2(.88,.1),.1));for(int j=0;j<3;j++){float x=(float(j)-1.)*.92;c=mix(c,j==1?w:mix(b,w,.5),bar(p,vec2(x,-.34),vec2(.4,.44),.09));c=mix(c,j==1?b:a,bar(p,vec2(x,-.2),vec2(.3,.2),.06));c=mix(c,a*.5,bar(p,vec2(x-.08,-.58),vec2(.2,.04),.04));}
  }
  return c;
}
void main(){
  vec2 o=(gl_FragCoord.xy-uMid)/uK;vec3 ro=vec3(uEye.xy,CAM+uEye.z),rd=normalize(vP-ro),n=normalize(vN);aa=max(length(vec2(dFdx(vUv.x),dFdy(vUv.x))),length(vec2(dFdx(vUv.y),dFdy(vUv.y))))*.75;
  int i=int(vI.w*6.);float k=fract(vI.w*37.),far=smoothstep(.05,.3,aa),lit=0.;vec3 c;
  if(vI.x>.5){float g=mix(plain(vUv,k),.52,far);c=vec3(.022,.072,.18)*g*(.6+.8*fract(vI.w*91.));}
  else if(vI.x<-.5){c=site(vUv,i,k);c=c*c*1.05;lit=1.;}
  else c=mix(vec3(.05,.095,.17),pow(tone(i,1),vec3(2.2))*.7,vS.z);
  // Bevelled edges catch the light
  vec2 e=vec2(1.538,1.)-abs(vUv);if(abs(vI.x)>.5){float w=1.-smoothstep(.0,.055,min(e.x,e.y));n=normalize(n+w*.55*(e.x<e.y?vec3(sign(vUv.x),0.,0.):vec3(0.,sign(vUv.y),0.)));}
  // Pages that stand out throw a shadow on the ones below, and some of their colour on the ones around
  vec2 cell=vec2(vI.y,vI.z)+.5+vec2(vUv.x/1.538,vUv.y)*.46;float shade=1.;
  for(int j=1;j<6;j++){float d=float(j)*.24,h=textureLod(uT,(cell+vec2(-.6,1.)*d)/uGrid,0.).a;shade=min(shade,1.-.8*smoothstep(.02,.2,h-vS.x-d*.2));}
  vec3 glow=textureLod(uT,cell/uGrid,1.3).rgb,wide=textureLod(uT,cell/uGrid,2.6).rgb;glow=glow*.3+wide*.55;
  float up=max(dot(n,normalize(vec3(-.38,.72,.58))),0.),face=pow(1.-clamp(-dot(n,rd),0.,1.),4.);
  vec3 r=reflect(rd,n);c*=mix(.34+1.15*up*shade,.62+.62*up*mix(1.,shade,.6),lit);
  c+=(c*5.+vec3(.05))*glow*(1.-lit)+room(r)*vec3(.6,.8,1.)*(.007+.14*face)*mix(1.,shade,.5);
  if(vS.w<.02&&n.y>.7){ // the floor: the mark stands on it and shows in it
    vec3 l=to(vP);vec2 b=max(abs(l.xz)-vec2(.88,H),0.);float near=dot(b,b);
    if(near<2.2){vec3 q=normalize(vec3(r.x,abs(r.y),r.z)),qo=l,qd=uM*q;float v=meet(qo,qd,36);if(v>0.){float h=vP.y+q.y*v*uAt.w-FLOOR;c=mix(c,steel(qo+qd*v,qd)*.75,.42*uAlpha*exp(-h*1.9));}}
    c*=1.-uAlpha*(.66*exp(-near*46.)+.3*exp(-near*5.));
  }
  if(n.y>.45)c+=around(vP,r,.4)*(.07+.6*face)*(1.-lit); // colour lying on the floor
  float p=pool(o);c*=mix(mix(.2,.62,lit),mix(1.75,1.2,lit),p)*uGlow;
  vec3 haze=pow(mix(uPage,uPool,p),vec3(2.2));c=mix(c,haze*uGlow,(1.-exp(-max(ro.z-vP.z-6.2,0.)*.16))*mix(.5,.16,lit)); // the far ones sink into the air
  c=mix(c,pow(mix(uPage*.55,uPool*.8,p*p),vec3(2.2))*uGlow,smoothstep(1.7,3.,vP.z)); // and the nearest fade out under the words
  frag=vec4(done(c),1.);
}`;
  const MARK_FS = AMONG + `
vec4 look(vec2 o,out float z){
  vec3 ro=vec3(uEye.xy,CAM+uEye.z),rd=normalize(vec3(o,0.)-ro);vec3 qo=to(ro),qd=uM*rd;float t=meet(qo,qd,64);if(t<0.){z=1.;return vec4(0.);}
  float w=-rd.z*t*uAt.w;z=${DEPTH}*.5+.5;return vec4(show(steel(qo+qd*t,qd)),1.);
}
void main(){
  vec2 o=(gl_FragCoord.xy-uMid)/uK;vec4 c=vec4(0.);float z=1.,q;
  for(int i=0;i<4;i++){if(i>=uN)break;c+=look(o+(uN==1?vec2(0.):spot(i))/uK,q);z=min(z,q);}
  c/=float(uN);if(c.a<.004)discard;c.rgb*=mix(.55,1.,uGlow);c.rgb=mix(c.rgb,done(pow(uPool,vec3(2.2))*.55)*c.a,uBack);c.rgb*=mix(1.,.42,smoothstep(.86,1.,gl_FragCoord.y/uRes.y));gl_FragDepth=z;frag=c*uAlpha;
}`;
  const AIR_FS = AMONG + `void main(){float p=pool((gl_FragCoord.xy-uMid)/uK);frag=vec4(done(pow(mix(uPage*.55,uPool*.8,p*p),vec3(2.2))*uGlow),1.);gl_FragDepth=1.;}`;

  // Where every page lies, and what each is doing. seen(tile) tells whether it is worth lighting up
  function pages(cols, at) {
    let seed = 7; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const n = cols * ROWS, fixed = new Float32Array(n * 8), live = new Float32Array(n * 4), map = new Uint8Array(n * 4), list = [], s1 = R1 * A1, y1 = FLOOR + R1 * (1 - Math.cos(A1)), z1 = Z0 - R1 * Math.sin(A1);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < cols; i++) {
      const s = (j + .5 - FRONT) * CH, x = (i + .5 - cols / 2) * CW; let a = 0, y = FLOOR, z = Z0 - s;
      if (s > s1) { a = A1 + (s - s1) / R2; y = y1 + R2 * (Math.cos(A1) - Math.cos(a)); z = z1 - R2 * (Math.sin(a) - Math.sin(A1)); } else if (s > 0) { a = s / R1; y = FLOOR + R1 * (1 - Math.cos(a)); z = Z0 - R1 * Math.sin(a); }
      const bow = BEND * Math.sin(Math.min(a, 1.5708)); z += bow * x * x; const look = rnd(), k = list.length;
      fixed.set([x, y, z, Math.atan(2 * bow * x), a, i, j, look], k * 8);
      list.push({ x, y, z, i, j, two: PAIRS[Math.floor(look * 6)], still: a === 0 && (z > 1.05 || (Math.abs(x - at[0]) < 1.45 * at[1] && z > -.45)), join: rnd() < .93, lag: rnd() * .2, far: .26 + rnd() ** 2 * .75, turn: 0, tv: 0, lift: 0, lv: 0, hold: 0, star: 0, up: 0, uv: 0, px: 0, py: 0 });
    }
    const waves = []; let clock = 0, next = 0, stars = 0;
    return {
      cols, n, fixed, live, map,
      burst(x, y, z, speed = 3.1) { waves.push({ x, y, z, at: clock, speed }); if (waves.length > 4) waves.shift(); },
      touch(px, py) { let best = null, far = 1e9; list.forEach(t => { const d = (t.px - px) ** 2 + (t.py - py) ** 2; if (d < far) { far = d; best = t; } }); if (best) this.burst(best.x, best.y, best.z); },
      step(dt, view) { // view: the camera in pixels, and where the pointer is
        clock += dt; const roz = 5 + view.eye[2], near = view.reach * view.reach;
        if (clock > next) { // now and then another page decides to stand out
          next = clock + .03; for (let go = 0; go < 5; go++) { const t = list[Math.floor(rnd() * n)], open = t.px > 0 && t.px < view.w && t.py > view.top + view.k * .09 && t.py < view.foot && !(t.px < view.words[0] && t.py > view.words[1]) && (Math.abs(t.px - view.mx) > view.k * view.size * .98 || Math.abs(t.py - view.my) > view.k * view.size * .57);
          if (open && !t.still && !t.star && stars < view.stars && !list.some(o => o.star && (t.j < FRONT + 8 ? Math.abs(o.i - t.i) < 2 && Math.abs(o.j - t.j) < 4 : Math.abs(o.i - t.i) + Math.abs(o.j - t.j) < 2))) { t.star = clock + 4 + rnd() * 9; stars++; } }
        }
        list.forEach((t, k) => {
          const w = Math.max(.3, roz - t.z); t.px = view.x + (view.eye[0] + (t.x - view.eye[0]) * roz / w) * view.k; t.py = view.y - (view.eye[1] + (t.y - view.eye[1]) * roz / w) * view.k;
          if (t.star && clock > t.star) { t.star = 0; stars--; }
          if (view.on && (t.px - view.px) ** 2 + (t.py - view.py) ** 2 < near) t.hold = clock + .75;
          let want = t.star || t.hold > clock ? 1 : 0;
          for (const q of waves) { const gone = (clock - q.at - t.lag) * q.speed - Math.hypot(t.x - q.x, t.y - q.y, t.z - q.z); if (gone > 0 && gone < 2.4 && t.join) want = 1; }
          if (t.still || t.py < view.top * .8) want = 0; // the header stays easy to read
          const rise = want * (t.star ? t.far + .03 * Math.sin(clock * 1.2 + k) : .2) + .02 * Math.sin(clock * .9 + t.x * 1.3 + t.j * .45), face = t.star ? 1 : want * .35;
          t.tv += ((want - t.turn) * 62 - t.tv * 11.5) * dt; t.turn += t.tv * dt; t.lv += ((rise - t.lift) * 48 - t.lv * 10) * dt; t.lift += t.lv * dt; t.uv += ((face - t.up) * 40 - t.uv * 10) * dt; t.up += t.uv * dt;
          const up = Math.max(0, t.lift) + .155 * Math.abs(Math.sin(Math.PI * t.turn)), c = Math.min(1, Math.max(0, t.turn * 1.6 - .5));
          live[k * 4] = t.still ? 0 : up; live[k * 4 + 1] = t.turn; live[k * 4 + 2] = c; live[k * 4 + 3] = t.still ? 0 : t.up;
          for (let q = 0; q < 3; q++) map[k * 4 + q] = 255 * c * (t.two[0][q] * .55 + t.two[1][q] * .45); map[k * 4 + 3] = 255 * Math.min(1, up);
        });
        while (waves.length && (clock - waves[0].at) * waves[0].speed > 13) waves.shift();
      }
    };
  }

  function start(canvas, hall) {
    const gl = canvas.getContext('webgl2', { alpha: !hall, premultipliedAlpha: true, antialias: !!hall, depth: !!hall, powerPreference: hall ? 'high-performance' : 'default', failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), make = (vs, fs, names) => {
      const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
      names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return { p, parts, u: {} };
    };
    const all = hall ? [make(VS, AIR_FS, ['p']), make(TILE_VS, TILE_FS, ['v', 'n', 'iA', 'iB', 'iS']), make(VS, MARK_FS, ['p'])] : [make(VS, ALONE, ['p'])];
    const flat = gl.createVertexArray(); gl.bindVertexArray(flat); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tame = (t, min) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TW, TH, 0, gl.RED, gl.FLOAT, field()); tame(gl.TEXTURE_2D, gl.LINEAR);
    let crowd = null, tiles = null, liveBuf = null, fixedBuf = null, map = null;
    if (hall) { // one page: a thin box
      const cube = []; [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].forEach(n => { const a = n[0] ? [0, 1, 0] : [1, 0, 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([i, j]) => cube.push(...n.map((v, k) => v + a[k] * i + b[k] * j), ...n)); });
      tiles = gl.createVertexArray(); gl.bindVertexArray(tiles); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
      [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
      fixedBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fixedBuf); [2, 3].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(l, 1); });
      liveBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(4, 1);
      map = gl.createTexture();
    }
    function gather(cols, at) { // as many columns as this screen is wide
      crowd = Object.assign(pages(cols, at), { at: at.join() }); gl.bindBuffer(gl.ARRAY_BUFFER, fixedBuf); gl.bufferData(gl.ARRAY_BUFFER, crowd.fixed, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferData(gl.ARRAY_BUFFER, crowd.live, gl.DYNAMIC_DRAW);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, crowd.map); gl.generateMipmap(gl.TEXTURE_2D); tame(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR);
    }
    let known = false, bad = false, W = 0, H = 0; const pace = window.Pace();
    return {
      get bad() { return bad; }, get quality() { return pace.q; }, get crowd() { return crowd; },
      ready() {
        if (known) return true; if (bad) return false;
        if (par && !all.every(a => gl.getProgramParameter(a.p, par.COMPLETION_STATUS_KHR))) return false;
        const no = all.find(a => !gl.getProgramParameter(a.p, gl.LINK_STATUS)); if (no) { bad = true; console.warn('Mark:', no.parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(no.p)); return false; }
        all.forEach(a => { const n = gl.getProgramParameter(a.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(a.p, i).name; a.u[nm] = gl.getUniformLocation(a.p, nm); } }); return known = true;
      },
      size() { W = canvas.clientWidth; H = canvas.clientHeight; },
      gather(k, at) { const cols = Math.min(37, Math.ceil(W / k * 1.72 / CW / 2) * 2 + 3); if (!crowd || crowd.cols !== cols || crowd.at !== at.join()) gather(cols, at); },
      pace(now) { if (pace.step(now) || window.Pace.weak) bad = true; }, // slower chip, fewer pixels; if even that is too much, the still picture
      draw(s) { // yaw, tilt: how it is turned. sweep: where the travelling light is
        const q = pace.q;
        const r = Math.min(devicePixelRatio || 1, hall ? 1.6 : 2) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), k = w / W;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cx = Math.cos(s.tilt), sx = Math.sin(s.tilt), K = hall ? s.k * k : w / (s.wide || 2.5), mx = hall ? s.x * k : 0, my = hall ? h - s.y * k : 0;
        gl.viewport(0, 0, w, h);
        const use = a => { const u = a.u; gl.useProgram(a.p); gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uK, K); gl.uniform1f(u.uSweep, s.sweep); gl.uniform1f(u.uCard, s.card || 1); gl.uniform1f(u.uLean, s.lean || 0); gl.uniform1f(u.uAlpha, s.alpha); gl.uniform4f(u.uAt, s.dx || 0, FLOOR, 0, s.size || 1);
          gl.uniformMatrix3fv(u.uM, false, [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]); // world to object
          gl.uniform1i(u.uD, 0); gl.uniform1i(u.uN, q < .6 ? 1 : w * h < 1.1e6 ? 4 : r > 1.5 || (hall && q < .8) ? 2 : 4);
          if (hall) { gl.uniform2f(u.uMid, mx, my); gl.uniform2f(u.uGrid, crowd.cols, ROWS); gl.uniform3fv(u.uEye, s.eye); gl.uniform3fv(u.uPage, s.page); gl.uniform3fv(u.uPool, s.pool); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uBack, s.back || 0); gl.uniform1f(u.uSide, s.side ? 1 : 0); gl.uniform1i(u.uT, 1); }
          else gl.uniform1f(u.uShade, s.shade === undefined ? .5 : s.shade); };
        if (!hall) { use(all[0]); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
        gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, crowd.live); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, map); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, crowd.cols, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, crowd.map); gl.generateMipmap(gl.TEXTURE_2D);
        gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        gl.bindVertexArray(flat); use(all[0]); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.CULL_FACE); gl.bindVertexArray(tiles); use(all[1]); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, crowd.n); gl.disable(gl.CULL_FACE);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); const z = s.size || 1, cx0 = mx + (s.dx || 0) * K, cy0 = my + (FLOOR + .503 * z) * K; gl.scissor(Math.max(0, Math.floor(cx0 - 1.3 * z * K)), Math.max(0, Math.floor(cy0 - .8 * z * K)), Math.ceil(2.6 * z * K), Math.ceil(1.6 * z * K)); // only where the mark is
        gl.bindVertexArray(flat); use(all[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
      }
    };
  }
  window.Steel = (canvas, hall) => { try { return start(canvas, hall); } catch (e) { console.warn('The steel mark is off:', e.message); return null; } };
})();
