/* The parcel beside "Start Your Project". It packs itself as the questions are answered: each choice pops out of it,
   the message writes itself on the page inside, the name goes on the label, and sending closes it and lets it go.
   Drawn live on the graphics chip, no libraries. motion.js fetches this file when the form is near; site.js tells it what happened. */
(function () {
  'use strict';

  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;out vec4 frag;
uniform vec2 uRes,uMid,uEye;uniform float uK,uT,uYaw,uSince,uLight,uFlap,uPage,uLines,uParty;uniform vec4 uB[7],uBox,uTick;uniform int uN;uniform sampler2D uW;
const float CAM=6.,FLOOR=-.95,PI=3.14159265;
const vec3 PAPER=vec3(244.,246.,248.)/255.,SUN=vec3(-.415,.783,.463),WHITE=vec3(.86,.88,.94);
const vec3 BLUE=vec3(.014,.125,1.),VIOLET=vec3(.254,.045,.913),PINK=vec3(1.,.114,.456),GREEN=vec3(.005,.485,.216),RUBY=vec3(.871,.021,.078),CYAN=vec3(.05,.60,1.),MAGENTA=vec3(.745,.031,.323),CORAL=vec3(1.,.102,.045),NAVY=vec3(.012,.05,.133);
float gM;bool gFar=true;vec3 gQ,gC; // what the nearest thing is made of: 0 steel, 1 enamel in colour gC, 3 the front with its label, 4 the written page
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float b3(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.))-r;}
float ex(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}
float star(vec2 p){const vec2 a=vec2(.809016994,-.587785252),b=vec2(-a.x,a.y);p.x=abs(p.x);p-=2.*max(dot(a,p),0.)*a;p-=2.*max(dot(b,p),0.)*b;p.x=abs(p.x);p.y-=.54;vec2 e=.52*vec2(-a.y,a.x)-vec2(0.,1.);float h=clamp(dot(p,e)/dot(e,e),0.,.54);return length(p-e*h)*sign(p.y*e.x-p.x*e.y)-.055;}
float cursor(vec2 p){vec2 v[7]=vec2[7](vec2(-.13,.24),vec2(-.13,-.15),vec2(-.035,-.065),vec2(.025,-.215),vec2(.095,-.185),vec2(.035,-.04),vec2(.16,-.035));float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=6;i<7;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d)-.018;}
void add(inout float d,float e,float m,vec3 c,vec3 q){if(e<d){d=e;gM=m;gC=c;gQ=q;}}

void thing(inout float d,int i,vec3 a,float w){ // what can be asked for, in the order of the answers
  if(i==0){add(d,b3(a,vec3(.29,.21,.022),.02)*w,0.,WHITE,a);add(d,b3(a-vec3(0.,0.,.02),vec3(.272,.192,.012),.01)*w,1.,VIOLET,a);add(d,min(b3(a-vec3(0.,.145,.036),vec3(.235,.02,.012),.01),min(b3(a-vec3(-.13,.05,.036),vec3(.105,.026,.012),.01),b3(a-vec3(-.155,-.03,.036),vec3(.08,.018,.012),.01)))*w,1.,WHITE,a);add(d,b3(a-vec3(.12,-.02,.04),vec3(.115,.1,.016),.014)*w,1.,PINK,a);add(d,b3(a-vec3(-.155,-.12,.04),vec3(.08,.034,.016),.016)*w,1.,CYAN,a);}
  else if(i==1){float l=length(a.xy),g=mod(atan(a.y,a.x)-uT*1.5,PI)-PI*.5,c=clamp(g,-1.12,.78);vec3 s=vec3(l*cos(g),l*sin(g),a.z);add(d,(length(s-.235*vec3(cos(c),sin(c),0.))-.05)*w,1.,GREEN,a);vec3 e=s-.235*vec3(cos(.78),sin(.78),0.),t=vec3(-sin(.78),cos(.78),0.);float al=dot(e,t);add(d,max((length(e-t*al)-.125+al*.62)*.85,-al)*w,1.,GREEN,a);}
  else if(i==2){vec3 b=a-vec3(0.,-.06,0.);b.xz*=1.+.35*b.y;add(d,b3(b,vec3(.2,.19,.1),.026)*.88*w,1.,RUBY,a);vec3 h=a-vec3(0.,.14,0.);float u=h.y>0.?abs(length(h.xy)-.095):length(vec2(abs(h.x)-.095,min(h.y+.05,0.)));add(d,(length(vec2(u,a.z))-.017)*w,0.,WHITE,a);add(d,ex(star((a.xy-vec2(0.,-.07))/.19)*.19,b.z-.1,.016,.008)*.8*w,1.,WHITE,a);}
  else if(i==3){add(d,b3(a-vec3(0.,-.24,0.),vec3(.29,.028,.14),.02)*w,0.,WHITE,a);for(int k=0;k<3;k++){float f=float(k),h=.09+.085*f;add(d,b3(a-vec3((f-1.)*.18,-.212+h,0.),vec3(.068,h,.068),.022)*w,1.,mix(BLUE,CYAN,f*.5),a);}}
  else if(i==4){add(d,ex(cursor(a.xy*.86),a.z,.055,.026)*.95*w,1.,MAGENTA,a);}
  else if(i==5){add(d,ex(star(a.xy/.56)*.56,a.z,.075,.04)*.9*w,1.,CORAL,a);}
  else{add(d,b3(a-vec3(0.,-.04,0.),vec3(.26,.17,.08),.035)*w,1.,NAVY*1.6,a);add(d,b3(a-vec3(0.,-.02,0.),vec3(.264,.011,.084),.01)*w,0.,WHITE,a);add(d,b3(a-vec3(0.,-.03,.08),vec3(.035,.035,.016),.01)*w,0.,WHITE,a);vec3 h=a-vec3(0.,.12,0.);float u=h.y>.03?abs(length(vec2(h.x,h.y-.03))-.08):abs(abs(h.x)-.08);add(d,max(length(vec2(u,a.z))-.02,-h.y)*w,0.,WHITE,a);}
}
float map(vec3 p){
  gM=0.;gC=WHITE;gQ=p;float d=9.;
  if(uBox.w>.5){
    float sq=uBox.z,w=1./sqrt(sq),g=.92*min(sq,w);vec3 q=p-vec3(uBox.x,FLOOR+uBox.y,0.);q.xz=rot(uYaw)*q.xz;q.y/=sq;q.xz/=w;vec3 b=q-vec3(0.,.4,0.);
    add(d,max(b3(b,vec3(.64,.4,.46),.05),-b3(b-vec3(0.,.1,0.),vec3(.59,.45,.41),.03))*g,3.,BLUE,b);
    vec3 f=vec3(abs(b.x)-.615,b.y-.405,b.z);f.xy=rot(-uFlap)*f.xy;add(d,b3(f-vec3(-.305,0.,0.),vec3(.305,.02,.45),.018)*g,1.,mix(BLUE,CORAL,step(abs(b.x),.075)*smoothstep(.12,0.,uFlap)),f);
    if(uPage>.01||uBox.y<.01){vec3 s=q-vec3(-.03,.26+uPage*.86,-.25);s.yz=rot(.1)*s.yz;add(d,max(b3(s,vec3(.44,.5,.014),.012),.07-q.y)*g,4.,WHITE,s);}
  }
  for(int i=0;i<7;i++){
    vec4 o=uB[i];if(o.w<.04)continue;vec3 a=(p-o.xyz)/o.w;float f=dot(a,a);if(f>.24){if(!gFar)continue;float e=(sqrt(f)-.42)*o.w;if(e<d){d=min(d,max(e,.02));gM=0.;}continue;}
    float t=uT*.95+float(i)*1.7;a.xz=rot(.5*sin(t)-.2)*a.xz;a.xy=rot(.1*sin(t*1.3+1.))*a.xy;thing(d,i,a,o.w);
  }
  if(uTick.w>.03){vec3 a=(p-vec3(uTick.xy,0.))/uTick.w;a.xz=rot(uTick.z)*a.xz;add(d,ex(min(seg(a.xy,vec2(-.46,.0),vec2(-.14,-.34)),seg(a.xy,vec2(-.14,-.34),vec2(.52,.44)))-.135,a.z,.13,.06)*uTick.w,1.,GREEN*1.15,a);}
  return d;
}

float lamp(vec3 d,vec3 c,vec3 u,vec2 hs,float s){float k=dot(d,c);if(k<=.02)return 0.;vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k;vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;}
vec3 room(vec3 d){ // the white studio of My Values
  vec3 c=mix(vec3(.30,.33,.39),vec3(.74,.79,.87),smoothstep(-.55,.75,d.y));
  c*=1.-.9*lamp(d,normalize(vec3(.75,.12,.65)),normalize(vec3(.65,0.,-.75)),vec2(.13,1.6),.1);c*=1.-.86*lamp(d,normalize(vec3(-.25,.1,.97)),normalize(vec3(.97,0.,.25)),vec2(.1,1.4),.12);
  c+=vec3(.9,.95,1.)*.9*lamp(d,normalize(vec3(.45,.5,.75)),normalize(vec3(.86,0.,-.52)),vec2(.42,.3),.34);c+=vec3(.96,.98,1.)*2.8*lamp(d,normalize(vec3(-.68,.52,.52)),normalize(vec3(.6,0.,.8)),vec2(.26,.5),.08);
  return c+vec3(1.)*2.*lamp(d,normalize(vec3(.1,.97,.2)),vec3(1.,0.,0.),vec2(.8,.24),.1);
}
vec3 show(vec3 c){vec3 k=max(c-.7,0.);c=min(c,.7)+.3*(1.-exp(-k/.3));return pow(max(c,0.),vec3(1./2.2));}
vec3 shade(vec3 p,vec3 rd){
  map(p);float m=gM;vec3 q=gQ,b=gC,n=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+e*.0012);}n=normalize(n);
  float fr=pow(1.-clamp(-dot(n,rd),0.,1.),5.),key=max(dot(n,SUN),0.),up=.5+.5*n.y,ao;gFar=false;ao=clamp(map(p+n*.14)/.14,0.,1.)*.5+.5;gFar=true;vec3 r=room(reflect(rd,n));
  if(m<.5)return r*mix(vec3(.80,.84,.90),vec3(1.),fr)*ao;
  float gloss=1.;
  if(m>2.5&&m<3.5){vec2 u=vec2(q.x/.86+.5,(q.y+.01)/.5+.5);if(q.z>.452&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 t=textureLod(uW,u,max(0.,log2(1024./(.86*uK))+.1));b=mix(b,pow(t.rgb,vec3(2.2)),t.a);gloss=1.-.8*t.a;}}
  if(m>3.5){ // the page: pale lines waiting, dark ones as the message is written
    b=vec3(.88,.90,.94);gloss=.15;if(q.z>0.){float l=floor((.36-q.y)/.105+.5),y=(.36-q.y)-l*.105,x=q.x+.35,len=.7-.22*hash(vec2(l,4.));if(l>=0.&&l<7.&&x>0.&&x<len){float o=smoothstep(.021,.015,abs(y));b=mix(b,vec3(.60,.66,.76),o*.7);b=mix(b,mix(NAVY,BLUE,step(l,.5)),o*step(x,len*clamp(uLines-l,0.,1.)));}}
  }
  return b*(.42+1.05*key+.42*up)*ao+max(r-.42,0.)*(.09+.8*fr)*gloss+vec3(1.)*pow(max(dot(reflect(rd,n),SUN),0.),70.)*.7*gloss;
}
float ray(vec2 p,float a,float b){return length(vec2(p.x-clamp(p.x,a,b),p.y));}
vec3 cheer(vec2 o,vec3 c,float win){ // one ring and a burst of strokes, when it leaves and when the tick lands
  float u=uSince,e=1.-exp(-u*4.2),r=length(o),f=smoothstep(1.15,.25,u)*win;if(f<=0.)return c;vec3 a=show(BLUE),b=show(PINK);
  c=mix(c,mix(a,c,.35),f*smoothstep(.02+.05*e,0.,abs(r-mix(.3,1.36,e)))*.55);
  float g=atan(o.y,o.x)/(2.*PI)*22.,id=floor(g+.5),h=(g-id)/22.*2.*PI,odd=mod(id,2.);vec2 q=r*vec2(cos(h),sin(h));float s=mix(.55,.98,e)+odd*.12,l=.26*smoothstep(.95,.2,u);
  return mix(c,odd<.5?b:a,f*smoothstep(.026,.014,ray(q,s,s+l)));
}
vec4 paper(vec2 o,float L){ // one layer of falling confetti
  float s=2.4+L*1.4;vec2 p=o*s;p.y+=uT*(1.6+L*.35);p.x+=sin(uT*.8+floor(p.y)*1.3+L)*.16;vec2 id=floor(p),f=fract(p)-.5;float h=hash(id+L*17.3),g=hash(id+L*5.1+9.);if(g>uParty*.6)return vec4(0.);
  f-=(vec2(h,fract(h*7.7))-.5)*.5;f=rot(h*6.28+uT*(h-.5)*4.)*f;float turn=cos(uT*(2.+h*4.)+h*20.),m=smoothstep(.02,-.02,max(abs(f.x)-.105,abs(f.y)-.07*max(abs(turn),.12))),k=fract(h*13.1);
  vec3 c=k<.2?BLUE:k<.4?PINK:k<.58?GREEN:k<.75?VIOLET:k<.9?CORAL:CYAN;return vec4(c*(.75+.5*abs(turn)),m*smoothstep(0.,.25,uParty));
}
vec3 look(vec2 o,float win){
  vec3 ro=vec3(uEye,CAM),rd=normalize(vec3(o,0.)-ro);float tf=rd.y<0.?(FLOOR-ro.y)/rd.y:1e3,iz=1./rd.z,t=max((1.5-ro.z)*iz,0.),e=min((-1.4-ro.z)*iz,tf);
  for(int i=0;i<72;i++){if(t>e)break;float d=map(ro+rd*t);if(d<.0012)return show(shade(ro+rd*t,rd));t+=d*.92;}
  float glow=exp(-dot(o*vec2(.8,.95),o*vec2(.8,.95))*1.5);vec3 c=mix(PAPER,mix(show(BLUE),show(PINK),smoothstep(-.9,1.,o.x+o.y*.6)),glow*win*.13*uLight);c=cheer(o,c,win);
  if(tf<40.){
    vec3 p=ro+rd*tf;float r=length(p.xz);
    if(r<3.){
      gFar=false;float s=1.,k=.03;if(p.x>-1.9)for(int i=0;i<18;i++){float h=map(p+SUN*k);s=min(s,7.*h/k);if(s<.01||k>2.5)break;k+=clamp(h,.06,.34);}s=clamp(s,0.,1.);
      float near=clamp(map(p+vec3(0.,.16,0.))/.16,0.,1.);c*=mix(vec3(1.),vec3(.70,.755,.86),(1.-s*s*(3.-2.*s))*win*smoothstep(3.,1.6,r));c*=1.-(1.-near)*.3*win;gFar=true;
      vec3 up=vec3(rd.x,-rd.y,rd.z),a=p+vec3(0.,.002,0.);k=.01;if(r<2.1)for(int i=0;i<26;i++){float h=map(a+up*k);if(h<.003){vec3 z=a+up*k;c=mix(c,show(shade(z,up)),.24*exp(-(z.y-FLOOR)*1.9)*win);break;}k+=h;if(k>2.6||up.y*k>1.3)break;}
    }
  }
  return c;
}
void main(){
  vec2 o=(gl_FragCoord.xy-uMid)/uK,v=gl_FragCoord.xy/uRes;float win=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*smoothstep(0.,.07,v.y)*smoothstep(1.,.9,v.y);vec3 c=vec3(0.);
  for(int i=0;i<4;i++){if(i>=uN)break;vec2 j=uN==1?vec2(0.):uN==2?(i==0?vec2(.25,.25):vec2(-.25,-.25)):i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(-.375,.125):vec2(.375,-.125);c+=look(o+j/uK,win);}
  c/=float(uN);if(uParty>.01)for(int i=0;i<3;i++){vec4 z=paper(o+float(i)*.27,float(2-i));c=mix(c,show(z.rgb),z.a*win);}
  frag=vec4(c,1.);
}`;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), step = (a, b, t) => ease(clamp((t - a) / (b - a)));
  const FLOOR = -.95, hop = (t, long) => t > 0 && t < long ? Math.sin(t / long * Math.PI) : 0;
  const fall = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }; // 0 to 1, with a bounce

  function start(canvas) {
    if (window.Pace.weak) return null;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram();
    const parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // The label is written on a sheet of its own and stuck to the front
    const sheet = document.createElement('canvas'), g = sheet.getContext('2d'), tex = gl.createTexture(), face = (n, bold) => `${bold ? 600 : 400} ${n}px ${bold ? '"Atkinson Next", Verdana, sans-serif' : '"Hedvig Letters Serif", Georgia, serif'}`; sheet.width = 1024; sheet.height = 596;
    let u = null, bad = false, W = 0, H = 0; const pace = window.Pace();
    return {
      get bad() { return bad; }, get quality() { return pace.q; },
      label(from) {
        if (gl.isContextLost()) return; g.clearRect(0, 0, 1024, 596); g.fillStyle = '#fff'; g.beginPath(); if (g.roundRect) g.roundRect(6, 6, 1012, 584, 34); else g.rect(6, 6, 1012, 584); g.fill();
        g.fillStyle = '#5d6b79'; g.font = face(48, true); g.textBaseline = 'alphabetic'; g.fillText('To', 70, 108); g.fillText('From', 70, 372);
        g.fillStyle = '#12202f'; g.font = face(112); g.fillText('Vincent Mokua', 66, 222); g.fillStyle = '#c3ccd6'; g.fillRect(70, 276, 884, 4); g.fillRect(70, 536, 884, 4);
        g.strokeStyle = '#1f63ff'; g.lineWidth = 6; g.strokeRect(830, 52, 124, 78); g.fillStyle = '#1f63ff'; g.font = face(58); g.textAlign = 'center'; g.fillText('VM', 892, 112); g.textAlign = 'left';
        if (from) { let n = 124; g.font = face(n); n = Math.min(n, n * 880 / Math.max(1, g.measureText(from).width)); g.font = face(n); g.fillStyle = '#1f4f8f'; g.fillText(from, 68, 504); }
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      },
      ready() {
        if (u) return true; if (bad) return false;
        if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; console.warn('Parcel:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p)); return false; }
        u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return true;
      },
      size(w, h) { W = w; H = h; },
      pace(now) { if (pace.step(now) || window.Pace.weak) bad = true; }, // slower chip, fewer pixels; if even that is too much, the still picture
      draw(s) {
        const q = pace.q;
        const r = Math.min(devicePixelRatio || 1, W < 480 ? 2.2 : 1.6) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.useProgram(p); gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uMid, w / 2, h * .53); gl.uniform1f(u.uK, Math.min(w / 2.75, h / 2.45)); gl.uniform1i(u.uW, 0); gl.uniform1i(u.uN, q < .6 ? 1 : r > 1.3 ? 2 : 4);
        gl.uniform2f(u.uEye, s.ex, 1.25 + s.ey); gl.uniform1f(u.uT, s.clock % 1000); gl.uniform1f(u.uYaw, s.yaw); gl.uniform1f(u.uSince, s.since); gl.uniform1f(u.uLight, s.light); gl.uniform1f(u.uFlap, s.flap); gl.uniform1f(u.uPage, s.page); gl.uniform1f(u.uLines, s.lines); gl.uniform1f(u.uParty, s.party);
        gl.uniform4fv(u.uB, s.things); gl.uniform4f(u.uBox, ...s.box); gl.uniform4f(u.uTick, ...s.tick); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  // Where everything is. told: what the form says. move(dt) brings it a moment closer to that
  function parcel() {
    const at = Array.from({ length: 7 }, () => ({ x: 0, y: FLOOR + .3, z: 0, s: 0, vx: 0, vy: 0, vz: 0, vs: 0 }));
    const s = { clock: 0, yaw: -.42, flap: 2.45, page: 0, lines: 0, since: 99, party: 0, light: 0, ex: 0, ey: 0, box: [0, 0, 1, 1], tick: [0, 0, 0, 0], things: new Float32Array(28) };
    const told = { picks: [], peek: -1, step: 0, text: 0, mode: 'open', since: 0, asked: '' }; let mode = 'open', t = 0;
    const set = (m, now) => { mode = m; t = 0; if (now) now(); };
    function move(dt, turn = 0) {
      s.clock += dt; t += dt; s.since += dt; s.light = Math.min(1, s.light + dt * 1.6); const near = f => 1 - Math.exp(-dt * f);
      if (told.asked === 'sending' && mode === 'open') { set('packing'); told.asked = ''; }
      if (told.asked === 'sent' && (mode === 'packing' && t > 1.7 || mode === 'open')) { set('leaving'); told.asked = ''; }
      if (told.asked === 'failed' && mode === 'packing' && t > 1.2) { set('open'); told.asked = ''; }
      if (told.asked === 'again' && mode !== 'open') { if (mode === 'gone') set('back'); else set('open'); told.asked = ''; }
      // Which things are out. Nobody has chosen yet: they take turns
      let out = mode === 'open' ? told.picks.slice() : []; if (mode === 'open' && told.peek >= 0 && !out.includes(told.peek)) out.push(told.peek); out.sort((a, b) => a - b);
      if (mode === 'open' && !out.length && !told.step) { const k = Math.floor(s.clock / 1.5) % 6; out = [k, (k + 1) % 6, (k + 2) % 6]; }
      const n = out.length, low = told.step > 0, gap = Math.min(.66, 1.72 / Math.max(1, n - 1)) * (low ? .72 : 1), big = (n > 5 ? .78 : n > 3 ? .92 : 1.12) * (low ? .74 : 1);
      at.forEach((a, i) => {
        const j = out.indexOf(i), on = j >= 0, c = j - (n - 1) / 2, far = Math.abs(c * gap), to = on ? [c * gap, (low ? .1 : .62) - far * far * (low ? .1 : .13) + (n > 4 && j % 2 ? -.17 : 0) + .035 * Math.sin(s.clock * 1.7 + i * 2), low ? .1 : .2, big] : [mode === 'packing' ? a.x * .5 : 0, FLOOR + .34, 0, 0];
        const pull = on ? 72 : 60, calm = on ? 10.5 : 13; ['x', 'y', 'z', 's'].forEach((k, m) => { const v = 'v' + k; a[v] += ((to[m] - a[k]) * pull - a[v] * calm) * dt; a[k] += a[v] * dt; }); s.things.set([a.x, a.y, a.z, Math.max(0, a.s)], i * 4);
      });
      const shut = mode === 'packing' && t > .55 || mode === 'leaving' || mode === 'gone';
      s.page += ((mode === 'open' && (low || told.text) ? 1 : 0) - s.page) * near(mode === 'packing' ? 9 : 5); s.lines += (Math.min(7, told.text / 24) - s.lines) * near(6);
      s.flap += ((shut ? 0 : 2.45 + .05 * Math.sin(s.clock * 1.3)) - s.flap) * near(shut ? 11 : 6);
      s.yaw += ((mode === 'open' ? [-.46, -.3, -.12][told.step] + .07 * Math.sin(s.clock * .7) : -.22) + turn - s.yaw) * near(4);
      // The parcel itself: it hops while it waits, crouches, and goes
      let y = 0, sq = 1, seen = 1; s.tick[3] = 0; s.party += ((mode === 'gone' && t > .4 && t < 5 ? 1 : 0) - s.party) * near(3);
      if (mode === 'packing' && t > 1.05) { const k = (t - 1.05) % .95; y = .13 * hop(k, .42); sq = 1 - .1 * hop(k - .42, .16); }
      if (mode === 'leaving') { sq = 1 - .26 * step(0, .24, t) + .5 * step(.24, .36, t); const k = Math.max(0, t - .28); y = 9 * k * k; if (k > 0 && s.since > 1) s.since = 0; if (y > 3.4) set('gone'); }
      if (mode === 'gone') { seen = 0; const k = clamp((t - .25) / .85); s.tick = [0, lerp(2.4, -.27, fall(k)), -.35 + .4 * Math.sin(s.clock * .9), t > .25 ? 1 : 0]; if (t > .56 && t - dt <= .56) s.since = 0; }
      if (mode === 'back') { const k = clamp(t / .95); y = 2.8 * (1 - fall(k)); if (k === 1) set('open'); }
      s.box = [0, y, sq, seen]; return s;
    }
    return { told, move, get mode() { return mode; } };
  }
  window.Brief = Object.assign(canvas => { try { return start(canvas); } catch (e) { console.warn('The parcel is off:', e.message); return null; } }, { parcel });

  /* ================= On the page ================= */
  const canvas = document.querySelector('#brief'), form = document.querySelector('#form'); if (!canvas || !document.documentElement.classList.contains('motion')) return;
  const box = canvas.parentNode, scene = window.Brief(canvas); if (!scene) { canvas.remove(); return; }
  let lost = false, running = false, near = false, last = 0, mx = 0, my = 0, turn = 0; const off = () => { lost = true; canvas.remove(); box.classList.remove('lit'); };
  canvas.addEventListener('webglcontextlost', off);
  const it = parcel(), { told } = it, boxes = [...form.querySelectorAll('input[name=about]')], name = form.querySelector('#f-name'), text = form.querySelector('#f-msg');
  let from = null; const read = () => { told.picks = boxes.flatMap((b, i) => b.checked ? [i] : []); told.text = text.value.trim().length; told.step = +form.dataset.at || 0; const who = name.value.trim(); if (who !== from) { from = who; scene.label(who); } };
  form.addEventListener('input', read); form.addEventListener('change', read);
  form.addEventListener('brief', e => { if (e.detail === 'step') read(); else { told.asked = e.detail; if (e.detail === 'again') setTimeout(read); } });
  boxes.forEach((b, i) => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') told.peek = i; }); b.addEventListener('pointerleave', () => { told.peek = -1; }); });
  read(); document.fonts.ready.then(() => scene.label(from));
  const measure = () => { const r = box.getBoundingClientRect(); scene.size(r.width, r.height); }, wake = () => { if (!running && !lost && !scene.bad) { running = true; requestAnimationFrame(frame); } };
  function frame(now) {
    if (!near || lost) { running = false; return; } if (scene.bad) { running = false; off(); return; }
    requestAnimationFrame(frame); if (!scene.ready()) return; scene.pace(now); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!box.classList.contains('lit')) { measure(); box.classList.add('lit'); }
    turn = lerp(turn, mx * .5, .06); const s = it.move(dt, turn); s.ex = lerp(s.ex, mx * 1, .06); s.ey = lerp(s.ey, my * -.5, .06); scene.draw(s);
  }
  const part = form.parentNode; part.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = part.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; }); part.addEventListener('pointerleave', () => { mx = my = 0; });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); }, { threshold: .05 }).observe(box);
  addEventListener('resize', measure); new ResizeObserver(measure).observe(box); measure();
})();
