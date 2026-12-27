/* From first call to launch: seven steel things on one polished floor, and a line of light that runs past them all.
   The camera travels along it by itself, or to the step you choose. Worked out live on the graphics chip: no models, no video, no libraries.
   motion.js fetches this file when the section is near. */
(function () {
  'use strict';

  const S = 3, VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;out vec4 frag;
uniform vec2 uRes,uMid,uPen,uCur,uEar;uniform vec3 uEye,uPage,uPool;
uniform float uK,uX,uT,uYaw,uSweep,uGo,uFire,uRing,uSnap,uGlow,uLow,uP[7],uL[5];uniform int uN;
const float S=${S.toFixed(1)},CAM=5.,FLOOR=-.62;
float gM; // what the nearest thing is made of. 0 steel, 1 blue steel, 2 paper, 3 light, 4 dark glass, 5 picture, 6 monitor, 7 phone
vec3 gQ;  // and where on it we are
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float b3(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.))-r;}
float ex(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
void add(inout float d,float e,float m,vec3 q){if(e<d){d=e;gM=m;gQ=q;}}

float phone(vec3 q){
  q.y-=.02;q.xy=rot(.78+uRing*.045*sin(uT*52.))*q.xy;
  vec2 a=vec2(abs(q.x),q.y+.4);const vec2 sc=vec2(.783,.622);const float R=.6;
  float d=sc.y*a.x>sc.x*a.y?length(a-sc*R):abs(length(a)-R),h=length(vec2(d,q.z*.85))-.09;
  vec2 e=a-sc*R,n=vec2(-.301,-.954);float al=dot(e,n),pe=dot(e,vec2(-n.y,n.x));
  vec2 w=vec2(length(vec2(pe,q.z))-.15,abs(al-.06)-.08);
  gM=al>.118?1.:0.;gQ=q;return smin(h,min(max(w.x,w.y),0.)+length(max(w,0.))-.032,.08);
}
float bubble(vec2 p,vec2 b,float r,float s,float k){ // a speech bubble, its tail on the left or the right
  p.x*=s;vec2 c=(p-vec2(-b.x*.72,-b.y))/k;float t=max(max(-c.x,dot(c-vec2(.24,.02),vec2(.693,-.721))),c.y-.12)*k;return min(bx(p,b,r),t);
}
float talk(vec3 q,float A){
  float d=9.;vec3 a=q-vec3(-.14,.25+.02*sin(uT*1.3),-.1);
  add(d,ex(bubble(a.xy,vec2(.52,.31),.13,1.,1.),a.z,.07,.022),0.,a);
  float k=clamp(floor(a.x/.21+.5),-1.,1.);add(d,length(a-vec3(k*.21,0.,.072))-.056,3.,vec3(k,0.,0.));
  float g=smoothstep(.25,.75,A);if(g>.03){
    vec3 b=(q-vec3(.3,-.2+.02*sin(uT*1.3+1.7),.2))/g;add(d,ex(bubble(b.xy,vec2(.38,.2),.1,-1.,.62),b.z,.06,.02)*g,1.,b);
    float r=min(b3(b-vec3(-.03,.055,.06),vec3(.25,.02,.012),.01),b3(b-vec3(-.1,-.055,.06),vec3(.18,.02,.012),.01));add(d,r*g,0.,b);}
  return d;
}
float piece(vec2 p){
  float d=bx(p,vec2(.34),.03);d=smin(d,min(length(p-vec2(.405,0.)),length(p-vec2(0.,.405)))-.112,.07);
  return max(d,.119-min(length(p+vec2(.272,0.)),length(p+vec2(0.,.272))));
}
float agree(vec3 q,float A){
  float d=9.,g=1.-A;g=g*g*.36;vec3 a=q+vec3(.341+g,.03,0.),b=q-vec3(.341+g,-.03+g*.5,0.);b.xy=rot(-g*.9)*b.xy;
  add(d,ex(piece(a.xy),a.z,.085,.02),0.,a);add(d,ex(piece(b.xy),b.z,.085,.02),1.,b);return d;
}
float deal(vec3 q){
  float d=9.;q.yz=rot(.2)*q.yz;add(d,b3(q,vec3(.43,.56,.012),.01),2.,q);
  vec3 c=q-vec3(uPen,.016),n=normalize(vec3(.46,.66,.6));float l=dot(c,n);vec3 v=c-n*clamp(l,0.,.82);
  add(d,(length(v)-clamp(l*.3+.004,.004,.05)+(l>.56&&l<.6?.006:0.))*.9,l>.6?1.:0.,c);return d;
}
float shape(vec3 q){
  float d=9.;add(d,b3(q,vec3(.68,.46,.018),.016),4.,q);
  add(d,b3(q-vec3(0.,.395,uL[0]),vec3(.64,.034,.012),.01),0.,q);
  add(d,min(b3(q-vec3(-.34,.235,uL[1]),vec3(.28,.045,.012),.01),b3(q-vec3(-.42,.115,uL[1]),vec3(.2,.045,.012),.01)),0.,q);
  add(d,b3(q-vec3(-.48,-.035,uL[2]),vec3(.14,.052,.018),.014),1.,q);
  add(d,b3(q-vec3(.33,.12,uL[3]),vec3(.29,.205,.012),.01),5.,q-vec3(.33,.12,0.));
  float k=clamp(floor(q.x/.44+.5),-1.,1.)*.44;add(d,b3(q-vec3(k,-.3,uL[4]),vec3(.2,.12,.012),.01),0.,q);
  vec3 c=(q-vec3(uCur,.17))/1.25;float t=max(-c.x,max(dot(c.xy,vec2(.707,.707)),dot(c.xy+vec2(0.,.24),vec2(.381,-.925))));
  add(d,ex(min(t,bx(rot(.4)*(c.xy-vec2(.092,-.25)),vec2(.026,.075),.008)),c.z,.024,.008)*1.25,1.,c);return d;
}
float ship(vec3 q){
  float d=9.;vec3 m=q-vec3(-.12,.17,-.08);
  add(d,b3(m,vec3(.6,.385,.03),.024),0.,m);add(d,b3(m-vec3(0.,0.,.028),vec3(.567,.352,.006),.004),6.,m);
  add(d,min(b3(m-vec3(0.,-.55,-.06),vec3(.075,.2,.016),.01),b3(m-vec3(0.,-.768,.02),vec3(.31,.02,.19),.016)),0.,m);
  vec3 c=q-vec3(.56,-.27,.3);c.xz=rot(.3)*c.xz;add(d,b3(c,vec3(.158,.322,.022),.02),0.,c);add(d,b3(c-vec3(0.,0.,.02),vec3(.142,.302,.006),.004),7.,c);
  return d;
}
float rocket(vec3 q){
  q.y-=uGo;float d=9.;vec2 r=vec2(length(q.xz),q.y-.06);float b=max(length(vec2(r.x+.9,r.y))-1.11,-(r.y+.46));
  add(d,b,r.y>.34?1.:0.,q);add(d,max(max(-(r.y+.56),r.y+.44),r.x-.085+(r.y+.5)*.5)*.85,0.,q);
  vec3 f=q;f.xz=abs(rot(.62)*q.xz);if(f.z>f.x)f=f.zyx;vec2 g=f.xy;
  float t=max(max(.07-g.x,g.x-.38),max(dot(g-vec2(.15,-.04),vec2(.819,.573)),dot(g-vec2(.1,-.42),vec2(-.61,-.79))));add(d,ex(t,f.z,.018,.008)*.9,1.,f);
  vec3 c=q-vec3(0.,.2,.178);add(d,length(vec2(length(c.xy)-.082,c.z))-.02,0.,c);add(d,(length(c*vec3(1.,1.,2.4))-.074)*.5,5.,c*3.);
  return d;
}
float map(vec3 p){
  float k=clamp(floor(p.x/S+.5),0.,6.);vec3 q=p-vec3(k*S,0.,0.);float w=abs(q.x),e=S*.5-w+.5;
  if((k<.5&&q.x<0.)||(k>5.5&&q.x>0.))e=9.;gM=0.;gQ=q;
  if(w>1.1)return min(e,w-.92);
  int i=int(k);float d,A=uP[i];q.xz=rot(uYaw+(i==4?.42:i==5?.2:i==6?0.:i==3?-.22:i==2?-.3:-.2))*q.xz;
  if(i==0)d=phone(q);else if(i==1)d=talk(q,A);else if(i==2)d=agree(q,A);else if(i==3)d=deal(q);else if(i==4)d=shape(q);else if(i==5)d=ship(q);else d=rocket(q);
  return min(d,e);
}

float lamp(vec3 d,vec3 c,vec3 u,vec2 hs,float s){float k=dot(d,c);if(k<=.02)return 0.;vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k;vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;}
vec3 room(vec3 d){ // the same studio the VM stands in
  vec3 c=mix(vec3(.006,.014,.03),vec3(.045,.095,.17),smoothstep(-.7,.9,d.y));
  c+=vec3(.31,.385,.47)*smoothstep(-.35,.75,d.y+d.x*.25)*smoothstep(.1,.95,d.z);
  c+=vec3(.78,.89,1.)*3.1*lamp(d,normalize(vec3(-.74,.42,.52)),normalize(vec3(.575,0.,.818)),vec2(.3,.6),.16);
  c+=vec3(.55,.77,1.)*2.2*lamp(d,normalize(vec3(.94,.1,.3)),normalize(vec3(-.304,0.,.953)),vec2(.1,.9),.09);
  c+=vec3(.85,.93,1.)*2.6*lamp(d,normalize(vec3(.05,.96,.28)),vec3(1.,0.,0.),vec2(.9,.22),.16);
  float a=atan(d.x,d.z)+d.y*.35-uSweep;return c+vec3(.86,.94,1.)*1.5*exp(-a*a*42.)*smoothstep(-.9,.2,d.y);
}
vec3 show(vec3 c){vec3 k=max(c-.72,0.);c=min(c,.72)+.28*(1.-exp(-k/.28));return pow(max(c,0.),vec3(1./2.2));}
float bar(vec2 p,vec2 c,vec2 b){return smoothstep(.006,-.006,bx(p-c,b,min(b.x,b.y)));}
float seg(vec2 p,vec2 a,vec2 b,float t){vec2 v=b-a;return length(p-a-v*min(clamp(dot(p-a,v)/dot(v,v),0.,1.),t));}
vec2 sig(int i){return i==0?vec2(-.27,.075):i==1?vec2(-.19,-.07):i==2?vec2(-.1,.09):i==3?vec2(-.07,-.06):i==4?vec2(-.01,.075):i==5?vec2(.04,-.045):i==6?vec2(.1,.08):i==7?vec2(.14,-.05):vec2(.3,.01);}

vec3 shade(vec3 p,vec3 rd){
  map(p);float m=gM;vec3 q=gQ,n=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+e*.0012);}n=normalize(n);
  int st=int(clamp(floor(p.x/S+.5),0.,6.));float A=uP[st],fr=pow(1.-clamp(-dot(n,rd),0.,1.),5.);
  float w=grain(vec2(q.x*4.,q.y*300.))*.6+grain(vec2(q.x*11.+7.,q.y*640.))*.4-.5;vec3 c=vec3(0.);
  if(m<1.5){
    for(int i=0;i<3;i++)c+=room(reflect(rd,normalize(n+vec3(0.,(float(i)-1.)*.075+w*.07,0.))));c*=.333*(1.+w*.16);
    c*=m<.5?mix(vec3(.66,.72,.78),vec3(1.),fr):mix(vec3(.13,.36,.74),vec3(.8,.9,1.),fr)*1.15;if(m>.5)c=min(c,vec3(.34,.66,1.05));if(st==3)c+=vec3(.16,.2,.25)*pow(.5+.5*dot(n,normalize(vec3(-.5,.6,.6))),2.);return c;
  }
  vec3 r=room(reflect(rd,n));float key=.5+.5*dot(n,normalize(vec3(-.4,.6,.7)));
  if(m<2.5){ // the agreement
    c=vec3(.8,.86,.92)*key*.95;float t=0.;
    if(n.z>.3||dot(n,-rd)>.3){t=bar(q.xy,vec2(-.16,.42),vec2(.2,.02))*.9;for(int i=0;i<6;i++)t=max(t,bar(q.xy,vec2(-.02-(i==2||i==5?.09:0.),.3-float(i)*.068),vec2(.31-(i==2||i==5?.09:0.),.007))*.42);t=max(t,bar(q.xy,vec2(0.,-.43),vec2(.32,.0035))*.5);
      c=mix(c,vec3(.06,.12,.2),t);float s=9.,u=A*8.;for(int i=0;i<8;i++){if(u<float(i))break;s=min(s,seg(q.xy-vec2(0.,-.33),sig(i),sig(i+1),clamp(u-float(i),0.,1.)));}
      c=mix(c,vec3(.02,.13,.5),smoothstep(.0135,.0075,s));}
    return c+r*.03;
  }
  if(m<3.5){float on=.35+.65*smoothstep(.2,1.,sin(uT*4.2-q.x*1.1));return mix(vec3(.05,.12,.24),vec3(.62,.84,1.)*1.25,on)+r*.12;}
  if(m<4.5)return vec3(.012,.03,.06)+r*.16;
  if(m<5.5){vec2 u=q.xy;c=mix(vec3(.05,.17,.42),vec3(.32,.62,.95),smoothstep(-.22,.24,u.y));float hill=.02+.07*sin(u.x*9.+.6)+.05*sin(u.x*17.);c=mix(c,vec3(.03,.09,.22),smoothstep(.006,-.006,u.y+.1-hill));c+=vec3(.9,.96,1.)*smoothstep(.038,.03,length(u-vec2(.15,.09)));return c*.95+r*.1;}
  // What is on the two screens: the build runs to the end, then a tick
  vec2 u=m<6.5?q.xy/.352:q.xy/vec2(.21);float done=smoothstep(.62,.8,A),fill=clamp(A/.62,0.,1.);
  c=mix(vec3(.008,.024,.055),vec3(.02,.085,.2),smoothstep(-1.,1.,u.y));
  float x=m<6.5?1.35:.52,l=0.;for(int i=0;i<6;i++){float f=float(i),h=.35+.6*hash(vec2(f,m));l=max(l,bar(u,vec2(-x+x*h*step(f/6.,fill+.05),.74-f*.19),vec2(x*h*.98,.03))*step(f/6.,fill));}
  c+=vec3(.3,.52,.8)*l*(1.-done)*.75;c+=vec3(.25,.4,.6)*bar(u,vec2(0.,-.62),vec2(x,.045))*(1.-done)*.5+vec3(.5,.8,1.)*bar(u,vec2(-x+x*fill,-.62),vec2(max(x*fill,.045),.045))*(1.-done);
  float k=m<6.5?1.:.62,ti=min(seg(u,vec2(-.34,.02)*k,vec2(-.09,-.25)*k,done*2.),done>.5?seg(u,vec2(-.09,-.25)*k,vec2(.4,.32)*k,done*2.-1.):9.);
  c+=vec3(.12,.36,.72)*smoothstep(.72*k,.7*k,length(u))*done+vec3(.95,.98,1.)*smoothstep(.075*k,.05*k,ti)*step(.01,done);
  return c+r*.07;
}
vec3 air(vec3 ro,vec3 rd){ // far wall: one pool of light that keeps up with you, and tall slots of light you travel past
  vec3 p=ro+rd*((-6.-ro.z)/min(rd.z,-.05));vec2 w=vec2((p.x-uX)*.26,(p.y-.35)*.42);
  vec3 c=pow(mix(uPage,uPool,exp(-dot(w,w))*uGlow),vec3(2.2));
  float s=(fract(p.x/3.4)-.5)*3.4;return c+vec3(.16,.33,.55)*.2*uGlow*exp(-s*s*9.)*smoothstep(-1.6,.6,p.y)*smoothstep(5.,1.8,p.y);
}
float path(float x){return 1.02+.2*sin(x*6.2832/S+1.);}
vec3 look(vec2 o){
  vec3 ro=vec3(uX+uEye.x,uEye.y,CAM+uEye.z),rd=normalize(vec3(uX+o.x,o.y,0.)-ro),col=vec3(0.);float w=1.;
  for(int b=0;b<2;b++){
    vec3 back=air(ro,rd);float tf=rd.y<0.?(FLOOR-ro.y)/rd.y:1e3,iz=1./rd.z,z0=(.95-ro.z)*iz,z1=(-.7-ro.z)*iz,t=max(min(z0,z1),.001),e=min(max(z0,z1),tf);
    float top=rd.y>0.?(.95+uGo-ro.y)/rd.y:1e3;e=min(e,top);bool hit=false;
    int most=b==0?76:44;for(int i=0;i<76;i++){if(i>=most||t>e)break;float d=map(ro+rd*t);if(d<.0008){hit=abs(ro.x+rd.x*t-uX)<1.6;break;}t+=d*.93;}
    if(hit){
      vec3 p=ro+rd*t,c=shade(p,rd);if(b==1)c*=.85*exp(-(p.y-FLOOR)*2.);
      c+=vec3(.3,.55,.9)*uFire*.12*step(5.5,p.x/S);c=mix(c,back,smoothstep(.85,1.6,abs(p.x-uX)));return col+w*c*mix(.25,1.,uGlow);
    }
    if(b==1||tf>60.)return col+w*back;
    vec3 p=ro+rd*tf;float g=pow(1.-min(abs(rd.y)*1.6,1.),3.),far=smoothstep(3.,14.,tf-4.);
    // The line: bright as far as you have come, faint beyond, with a mark at every stop
    float ft=tf/(uK*CAM),dz=abs(p.z-path(p.x))*.93,wd=.011+ft,gone=smoothstep(.04,-.04,p.x-uX-.02),in0=step(-S*.7,p.x)*step(p.x,S*6.);
    float ln=smoothstep(wd+ft,wd-ft,dz),halo=exp(-dz*dz*70.);vec3 c=vec3(0.);
    c+=(vec3(.55,.82,1.)*(ln*1.5+halo*.16)*gone+vec3(.25,.42,.62)*ln*.32*(1.-gone))*in0;
    vec2 bd=vec2(p.x-uX,p.z-path(uX));c+=vec3(.6,.85,1.)*(exp(-dot(bd,bd)*30.)*.5+exp(-dot(bd,bd)*900.)*3.);
    float k=clamp(floor(p.x/S+.5),0.,6.)*S;vec2 sp=vec2(p.x-k,p.z-path(k));float rg=abs(length(sp)-.115);c+=mix(vec3(.25,.42,.62)*.45,vec3(.55,.82,1.)*1.3,smoothstep(k-.3,k,uX))*smoothstep(.009+ft*2.,.0,rg);
    vec2 f=vec2(p.x-6.*S,p.z);c+=vec3(.36,.62,1.)*uFire*exp(-dot(f,f)*mix(2.2,.5,clamp(uGo,0.,1.)))*(.9/(1.+uGo*1.4));
    vec2 sh=vec2(p.x-k,p.z)*vec2(1.3,2.2);float dark=1.-.62*exp(-dot(sh,sh)*2.);
    c*=1.-smoothstep(1.9,3.6,abs(p.x-uX));col+=c*uGlow+back*mix(.36*dark,1.,far);w=mix(.2,.62,g)*(1.-far);ro=p+vec3(0.,.001,0.);rd.y=-rd.y;
  }
  return col;
}
void main(){
  vec2 o=(gl_FragCoord.xy-uMid)/uK;vec3 c=vec3(0.);int n=abs(o.x)<1.&&abs(o.y)<.95?uN:1;
  for(int i=0;i<4;i++){if(i>=n)break;vec2 j=n==1?vec2(0.):n==2?(i==0?vec2(.25,.25):vec2(-.25,-.25)):i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(-.375,.125):vec2(.375,-.125);
    vec3 h=look(o+j/uK);
    vec2 a=vec2(uX+o.x,o.y),e=a-uEar;float r=length(e); // light that is not a thing: the ringing, the join, the flame
    if(uRing>.01)for(int k=0;k<3;k++){float R=.17+float(k)*.12,on=smoothstep(.1,.9,sin(uT*9.-float(k)*1.25));h+=vec3(.5,.8,1.)*uRing*on*smoothstep(.74,.9,dot(e,vec2(.707,-.707))/max(r,.001))*(smoothstep(.013,.006,abs(r-R))*.9+exp(-pow((r-R)*26.,2.))*.12);}
    if(uSnap>.01){vec2 s=a-vec2(2.*S,-.06);h+=vec3(.6,.86,1.)*uSnap*exp(-s.x*s.x*60.)*exp(-pow(max(abs(s.y)-.3,0.)*7.,2.))*.8;}
    if(uFire>.01){float x=a.x-6.*S,y=uGo-.5-a.y;if(y>-.02){float len=.1+uGo*.5+.34*smoothstep(0.,.25,uGo),v=.055+y*.1,g=exp(-x*x/(v*v))*smoothstep(-.02,.03,y)*exp(-y/len*1.6);h+=(vec3(.34,.64,1.)*2.2*g+vec3(1.)*2.4*exp(-x*x/(v*v*.22))*smoothstep(-.02,.03,y)*exp(-y/len*3.2))*uFire*smoothstep(FLOOR-.12,FLOOR+.3,a.y);}}
    c+=show(h);}
  c/=float(n);vec2 v=gl_FragCoord.xy/uRes;
  c=mix(uPage,c,smoothstep(0.,uLow,v.y)*smoothstep(1.,.86,v.y));frag=vec4(c+(hash(gl_FragCoord.xy)-.5)*.007,1.);
}`;

  const SIG = [[-.27, .075], [-.19, -.07], [-.1, .09], [-.07, -.06], [-.01, .075], [.04, -.045], [.1, .08], [.14, -.05], [.3, .01]];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

  function start(canvas) {
    if (window.Pace.weak) return null;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram();
    const parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let u = null, bad = false, W = 0, H = 0; const pace = window.Pace(innerWidth <= 820 ? .85 : 1);
    return {
      get bad() { return bad; }, get quality() { return pace.q; },
      ready() {
        if (u) return true; if (bad) return false;
        if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; console.warn('Journey:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p)); return false; }
        u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return true;
      },
      size() { W = canvas.clientWidth; H = canvas.clientHeight; },
      pace(now) { pace.step(now); }, // slower chip, fewer pixels
      draw(s) { // at: how far along, 0 is the first stop and 6 the last. x, y, k: where the thing stands, and how many pixels one unit is
        const q = pace.q;
        const r = Math.min(devicePixelRatio || 1, 1.6) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), k = w / W;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const i = Math.min(6, Math.floor(s.at)), f = s.at - i, go = i < 6 ? ease(clamp((f - .44) / .56)) : 0, X = S * (i + go), on = Array.from({ length: 7 }, (_, n) => n ? clamp((s.at - n + .22) / .58) : 1), t = s.t % 1000;
        const pen = on[3] * 8, a = Math.min(7, Math.floor(pen)), m = clamp(pen - a), lift = on[4], fly = clamp((s.at - 6.24) / .56), snap = clamp((on[2] - .82) / .18);
        gl.viewport(0, 0, w, h); gl.useProgram(p);
        gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uMid, s.x * k, h - s.y * k); gl.uniform1f(u.uK, s.k * k); gl.uniform1f(u.uX, X); gl.uniform1f(u.uT, t);
        gl.uniform3f(u.uEye, s.ex + Math.sin(go * Math.PI) * -.5, .5 - s.ey + fly * -.25, Math.sin(go * Math.PI) * 1.1); gl.uniform3fv(u.uPage, s.page); gl.uniform3fv(u.uPool, s.pool);
        gl.uniform1f(u.uYaw, s.yaw + (X - S * Math.round(X / S)) * -.55); gl.uniform1f(u.uSweep, s.sweep); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uLow, s.low || .2); // calm ground for the words, where they are under the picture
       
        gl.uniform1fv(u.uP, on.map(ease)); gl.uniform1f(u.uRing, clamp(1 - s.at * 2.6) * s.ring); gl.uniform2f(u.uEar, .1, -.08);
        gl.uniform1f(u.uSnap, Math.sin(snap * Math.PI) + snap * .22);
        gl.uniform2f(u.uPen, lerp(SIG[a][0], SIG[a + 1][0], m), -.33 + lerp(SIG[a][1], SIG[a + 1][1], m));
        gl.uniform1fv(u.uL, [0, 1, 2, 3, 4].map(n => { const v = 1 - clamp(lift * 1.75 - n * .18); return .034 + v * v * (.24 + n * .13); }));
        const c = ease(clamp(lift * 2 - .9)); gl.uniform2f(u.uCur, lerp(.42, -.44, c), lerp(.16, -.03, c));
        gl.uniform1f(u.uGo, fly * fly * 3.6); gl.uniform1f(u.uFire, clamp((s.at - 6.04) / .18) * (.9 + .1 * Math.sin(t * 61) * Math.sin(t * 37)));
        gl.uniform1i(u.uN, q < .6 ? 1 : r > 1.3 || w * h > 1.4e6 ? 2 : 4); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  window.Trip = canvas => { try { return start(canvas); } catch (e) { console.warn('The journey is off:', e.message); return null; } };

  /* ================= On the page ================= */
  const $ = s => document.querySelector(s), box = $('#process'), stage = $('.trip-stage'), canvas = $('#trip'); if (!box || !box.classList.contains('ride')) return;
  const trip = window.Trip(canvas), li = [...document.querySelectorAll('.steps li')], END = 6.8;
  const off = () => { canvas.remove(); if (rail) rail.remove(); if (key) key.remove(); box.classList.remove('ride'); stage.classList.remove('lit'); li.forEach(l => l.classList.remove('now', 'gone')); };
  let rail = null, key = null, lost = false; if (!trip) { off(); return; }
  canvas.addEventListener('webglcontextlost', () => { lost = true; off(); });
  const css = getComputedStyle(document.documentElement), colour = k => { const h = css.getPropertyValue(k).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
  const LOOK = { page: colour('--deep'), pool: colour('--pool') }, mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; } }, { passive: true });

  // The seven stops, to go to, and a button to stop and start it
  const make = (tag, o) => Object.assign(document.createElement(tag), o), name = i => li[i].querySelector('h3').textContent.replace('.', '');
  rail = make('nav', { className: 'stops' }); rail.setAttribute('aria-label', 'Steps');
  const stops = li.map((l, i) => { const b = make('button', { type: 'button' }); b.setAttribute('aria-label', `Step ${i + 1}: ${name(i)}`); b.addEventListener('click', () => { chosen = i; play(false); wake(); }); rail.append(b); return b; });
  key = make('button', { type: 'button', className: 'play' }); stage.append(rail, key);
  const STAY = [.04, 1.4, 2.4, 3.4, 4.4, 5.4, END]; // where the camera rests when a step is chosen
  let place = {}, near = false, seen = false, running = false, going = true, chosen = -1, at = 0, last = 0, now = -1, yaw = 0, ex = 0, ey = 0, born = 0, skipped = 0;
  function play(on) { going = on; if (on) { chosen = -1; if (at >= END) at = 0; } key.textContent = on ? 'Pause' : chosen < 0 && at >= END ? 'Play again' : 'Play'; }
  key.addEventListener('click', () => { play(!going); wake(); }); play(true);
  function measure() {
    trip.size(); const box = stage.getBoundingClientRect(), w = box.width, h = box.height, head = stage.querySelector('h2').getBoundingClientRect().bottom - box.top;
    const steps = stage.querySelector('.steps').getBoundingClientRect(), text = steps.top - box.top, room = text - head;
    place = { x: w / 2, y: head + room * .42, k: Math.min(w * .5, room * .53), // the line of light stays above the words
      low: (h - text) / h * 1.3 }; rail.style.setProperty('--tall', steps.height + 'px');
  }
  const wake = () => { if (!running && !lost && !trip.bad) { running = true; last = 0; requestAnimationFrame(frame); } };
  function frame(ms) {
    if (!near || lost) { running = false; return; } if (trip.bad) { running = false; off(); return; }
    requestAnimationFrame(frame); const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms;
    if (chosen >= 0) { const far = STAY[chosen] - at; at = Math.abs(far) < .002 ? STAY[chosen] : at + far * Math.min(1, dt * 2.4); }
    else if (going && seen && born) { at = Math.min(END, at + dt * .3); if (at >= END) play(false); } // about three seconds for each step
    const i = Math.min(6, Math.floor(at)), here = chosen >= 0 ? chosen : i < 6 && at - i > .62 ? i + 1 : i;
    if (here !== now) { now = here; li.forEach((l, k) => { l.classList.toggle('now', k === now); l.classList.toggle('gone', k < now); if (k === now) stops[k].setAttribute('aria-current', 'step'); else stops[k].removeAttribute('aria-current'); }); }
    stops.forEach((b, k) => b.style.setProperty('--p', chosen >= 0 ? +(k <= now) : clamp(at - k + .38).toFixed(3)));
    if (!trip.ready()) return; trip.pace(ms); /* too slow: fewer pictures. Taking it away in the middle would move the page */ if (window.Pace.weak && ++skipped % 3) return; if (!born) { born = ms; measure(); stage.classList.add('lit'); }
    const t = ms / 1000, age = (ms - born) / 1000, idle = Math.sin(t * .5) * .1;
    yaw = lerp(yaw, mouse.x * .7, .05); ex = lerp(ex, mouse.x * .7, .05); ey = lerp(ey, mouse.y * .35, .05);
    trip.draw({ ...LOOK, ...place, at, t, yaw: yaw + idle, sweep: .1 + yaw * 1.7 + Math.sin(t * .4) * .6, ex, ey, glow: ease(clamp(age / 1.1)), ring: Math.max(0, Math.sin(t * 1.9)) > .25 ? 1 : 0 });
  }
  addEventListener('resize', measure); measure(); document.fonts.ready.then(measure);
  new IntersectionObserver(es => { const e = es.pop(); near = e.isIntersecting; seen = e.intersectionRatio > .45; if (near) wake(); }, { threshold: [0, .45, .5] }).observe(stage);
})();
