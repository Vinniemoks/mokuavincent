/* My Services, each on a small stage of its own: amethyst, emerald, ruby and sapphire. Drawn live on the graphics chip, no libraries.
   One canvas lies behind all four; only the stages on screen are drawn. motion.js fetches this file when they are near. */
(function () {
  'use strict';

  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;out vec4 frag;
uniform vec2 uOff,uRes,uMid;uniform vec3 uA,uC,uD;uniform vec4 uB[8];uniform vec2 uEye;
uniform float uK,uT,uYaw,uParty,uFlash,uLight,uP[4];uniform int uS,uN;
const float CAM=5.,FLOOR=-.68;
float gM;vec3 gQ,gC; // what the nearest thing is made of: 0 steel, 1 enamel in colour gC, 2 light in colour gC, 3 picture, 4 the old site, 5 the new one
const vec3 WHITE=vec3(.86,.88,.95);
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float b3(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.))-r;}
float ex(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.))-r;}
float heart(vec2 p){p.x=abs(p.x);p.y+=.5;return p.y+p.x>1.?length(p-vec2(.25,.75))-.35355:sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
void add(inout float d,float e,float m,vec3 c,vec3 q){if(e<d){d=e;gM=m;gC=c;gQ=q;}}

// A page put together out of the air
float made(vec3 q){
  q.xz=rot(uYaw)*q.xz;float d=9.;add(d,b3(q,vec3(.83,.57,.03),.028),0.,WHITE,q);add(d,b3(q-vec3(0.,0.,.022),vec3(.8,.54,.014),.012),1.,uD*2.2,q);
  for(int i=0;i<8;i++){
    vec3 c=i==0?vec3(0.,.44,.06):i==1?vec3(-.36,.23,.06):i==2?vec3(-.47,.08,.06):i==3?vec3(-.54,-.1,.07):i==4?vec3(.4,.07,.06):vec3(float(i-6)*.51,-.36,.06);
    vec3 h=i==0?vec3(.74,.042,.02):i==1?vec3(.37,.062,.026):i==2?vec3(.26,.045,.022):i==3?vec3(.19,.068,.04):i==4?vec3(.33,.28,.03):vec3(.225,.12,.03);
    vec4 b=uB[i];vec3 a=q-c-b.xyz;if(abs(b.w)>.002){a.xy=rot(b.w)*a.xy;a.xz=rot(b.w*1.4)*a.xz;}
    float e=b3(a,h,i==3?.036:.02);
    add(d,e,i==0?0.:i==4?3.:i==3?2.:1.,i<3?WHITE:i==3?uC:i==5?uC:i==6?uA:mix(uA,uC,.5)+.12,a);
  }
  return d;
}
// The old site goes round, and comes back new
float renew(vec3 p){
  float d=9.;vec3 q=p;q.y-=.02;q.xz=rot(uYaw+uP[0])*q.xz;q.xy=rot(uP[2])*q.xy;
  add(d,b3(q,vec3(.83,.57,.04),.03),0.,WHITE,q);add(d,b3(q-vec3(0.,0.,.03),vec3(.79,.53,.015),.01),4.,WHITE,q);add(d,b3(q+vec3(0.,0.,.03),vec3(.79,.53,.015),.01),5.,WHITE,q);
  if(q.z<.05){
    add(d,max((length((q-vec3(-.4,.06,-.05))*vec3(1.,1.,1.5))-.24)*.66,q.z),1.,uC,q);add(d,max((length((q-vec3(-.17,-.1,-.06))*vec3(1.,1.,1.5))-.12)*.66,q.z),1.,WHITE,q);
    add(d,min(b3(q-vec3(.37,.27,-.06),vec3(.34,.065,.026),.02),b3(q-vec3(.47,.11,-.06),vec3(.24,.045,.022),.02)),1.,WHITE,q);
    add(d,b3(q-vec3(.54,-.07,-.07),vec3(.17,.062,.04),.034),2.,uA*1.2+.1,q);
    float k=clamp(floor(q.x/.5+.5),-1.,1.);add(d,b3(q-vec3(k*.5,-.36,-.06),vec3(.22,.1,.028),.02),1.,k<-.5?uA:k>.5?uC:mix(uA,uC,.5)+.1,q);
  }
  // Two arrows chase each other round it
  vec3 r=p-vec3(0.,.02,0.);r.xy=rot(-.2)*r.xy;r.yz=rot(-.3)*r.yz;float l=length(r.xz),a=mod(atan(r.z,r.x)-uP[1],3.14159)-1.5708,c=clamp(a,-1.12,1.);
  vec3 s=vec3(l*cos(a),r.y,l*sin(a));add(d,length(s-vec3(1.08*cos(c),0.,1.08*sin(c)))-.03,2.,uA*.9+.12,r);
  vec3 e=s-vec3(1.08*cos(1.),0.,1.08*sin(1.)),t=vec3(-.8415,0.,.5403);float al=dot(e,t),pe=length(e-t*al);add(d,max((pe-.105+al*.5)*.88,-al),2.,uA*.9+.12,r);
  return d;
}
// A bag too full of good things to stay shut
float shop(vec3 q){
  q.xz=rot(uYaw)*q.xz;float d=9.,k=uP[0];vec3 b=q-vec3(0.,-.68+.47*k,0.);b.y/=k;b.x*=1.+.12*b.y;b.z*=1.+.1*b.y;
  float body=max(b3(b,vec3(.45,.47,.22),.035),-b3(b-vec3(0.,.42,0.),vec3(.41,.42,.18),.02))*.86;add(d,body,1.,b.y>.0&&abs(b.x)<.415&&abs(b.z)<.185?uA*.3:uA,b);
  vec3 h=vec3(b.x,b.y-.52,abs(b.z)-.2);float u=h.y>0.?abs(length(h.xy)-.2):length(vec2(abs(h.x)-.2,min(h.y+.16,0.)));add(d,(length(vec2(u,h.z))-.022)*.86,0.,WHITE,b);
  add(d,ex(heart((b.xy-vec2(0.,-.06))/.34)*.34,b.z-.235,.03,.016)*.86,1.,WHITE,b);
  for(int i=0;i<5;i++){
    vec4 o=uB[i];if(o.w<.04)continue;vec3 a=(q-o.xyz)/o.w;float sp=uT*(.5+float(i)*.13)+float(i)*1.7;a.xz=rot(sp)*a.xz;a.xy=rot(.25*sin(uT*.8+float(i)))*a.xy;
    if(dot(a,a)>.16){float e=(length(a)-.32)*o.w;if(e<d){d=min(d,max(e,.02));gM=0.;gC=WHITE;gQ=a;}continue;}
    if(i==0){add(d,b3(a,vec3(.17),.024)*o.w,1.,vec3(.36,.12,.95),a);add(d,min(b3(a,vec3(.042,.178,.178),.01),b3(a,vec3(.178,.178,.042),.01))*o.w,1.,WHITE,a);float w=length(vec2(length(vec2(abs(a.x)-.07,a.y-.225))-.05,a.z))-.02;add(d,w*o.w,1.,WHITE,a);}
    else if(i==1){add(d,ex(heart(a.xy/.4)*.4,a.z,.07,.045)*o.w,1.,uC,a);}
    else if(i==2){float r=length(a.xz);add(d,(length(max(vec2(r-.09,abs(a.y+.05)-.11),0.))-.03)*o.w,1.,vec3(.05,.55,.9),a);add(d,min(max(r-.045,abs(a.y-.13)-.05),length(max(vec2(r-.05,abs(a.y-.2)-.03),0.))-.014)*o.w,0.,WHITE,a);}
    else if(i==3){add(d,(length(a)-.17)*o.w,1.,uA*1.05,a);add(d,(length(vec2(length(a.xz)-.172,a.y))-.02)*o.w,0.,WHITE,a);}
    else{add(d,(length(vec2(length(a.xy)-.125,a.z))-.058)*o.w,1.,vec3(.95,.3,.75),a);}
  }
  return d;
}
// One switch, and the whole business lights up
float tall(vec2 id){float n=(id.x+3.)/5.,m=(1.-id.y)/3.;return .09+uP[0]*(.1+.62*n*n+.16*hash(id+3.)+.12*(1.-m)*n)+uP[1]*.05*sin(uT*2.1+id.x*1.1+id.y*1.7);}
float app(vec3 q){
  q.xz=rot(uYaw-.42)*q.xz;float d=9.;add(d,b3(q-vec3(0.,-.6,.06),vec3(.86,.05,.68),.03),0.,WHITE,q);
  vec2 id=clamp(floor(q.xz/.26),vec2(-3.,-2.),vec2(2.,1.)),c=(id+.5)*.26;float h=tall(id),n=clamp((h-.09)/.85,0.,1.);
  float e=b3(q-vec3(c.x,-.56+h*.5,c.y),vec3(.102,h*.5,.102),.026);add(d,e,1.,mix(vec3(.05,.07,.12)+uD,mix(mix(uD*2.5,uA,smoothstep(0.,.35,n)),uC,smoothstep(.3,1.,n)),clamp(uP[0]*1.4,0.,1.)),q);
  if(abs(q.x)<.8&&abs(q.z)<.54){vec2 g=.13-abs(q.xz-c);d=min(d,max(min(g.x,g.y),0.)+.032);}
  vec3 s=q-vec3(-.5,-.47,.66);float on=uP[2];add(d,ex(length(vec2(max(abs(s.x)-.13,0.),s.y))-.105,s.z,.05,.03),mix(1.,2.,step(.5,on)),mix(vec3(.12,.15,.2),uC*.8,on),s);add(d,length((s-vec3(mix(-.13,.13,on),0.,.05))*vec3(1.,1.,1.3))-.085,0.,WHITE,s);
  // The line that goes up
  float L=uP[3]*4.;if(L>.01){vec3 a=vec3(-.72,-.1,-.62),v=a;float t=9.;for(int i=0;i<4;i++){vec3 w=i==0?vec3(-.36,.14,-.62):i==1?vec3(-.05,.04,-.62):i==2?vec3(.3,.4,-.62):vec3(.74,.72,-.62);float f=clamp(L-float(i),0.,1.);if(f<=0.)break;vec3 z=mix(v,w,f);t=min(t,cap(q,v,z,.026));if(i==3||L-float(i)<=1.)a=z;v=w;}t=min(t,length(q-a)-.062);add(d,t,2.,WHITE*1.1,q);}
  return d;
}
float map(vec3 p){gM=0.;gC=WHITE;return uS==0?made(p):uS==1?renew(p):uS==2?shop(p):app((p-vec3(0.,-.1,0.))/.82)*.82;}

float lamp(vec3 d,vec3 c,vec3 u,vec2 hs,float s){float k=dot(d,c);if(k<=.02)return 0.;vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k;vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;}
vec3 room(vec3 d){ // white light from above and the left, the colours of the stage from the sides
  vec3 c=mix(uD*.35,uA*.22+uD,smoothstep(-.6,.9,d.y))+vec3(.24,.27,.33)*smoothstep(-.3,.8,d.y+d.x*.2)*smoothstep(.1,.95,d.z);
  c+=vec3(.92,.95,1.)*3.4*lamp(d,normalize(vec3(-.7,.5,.5)),normalize(vec3(.58,0.,.81)),vec2(.3,.55),.14);
  c+=(uC*2.6+.35)*lamp(d,normalize(vec3(.94,.12,.3)),normalize(vec3(-.304,0.,.953)),vec2(.16,.9),.1);
  c+=vec3(.95,.97,1.)*2.6*lamp(d,normalize(vec3(.05,.96,.28)),vec3(1.,0.,0.),vec2(.9,.2),.14);
  return c+uA*1.7*lamp(d,normalize(vec3(-.9,-.2,.25)),normalize(vec3(.27,0.,.963)),vec2(.2,.6),.2);
}
vec3 show(vec3 c){vec3 k=max(c-.7,0.);c=min(c,.7)+.3*(1.-exp(-k/.3));return pow(max(c,0.),vec3(1./2.2));}
float box(vec2 p,vec2 c,vec2 b){return smoothstep(.006,-.006,bx(p-c,b,min(b.x,b.y)*.4));}
float seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}

vec3 shade(vec3 p,vec3 rd){
  map(p);float m=gM;vec3 q=gQ,b=gC,n=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+e*.0012);}n=normalize(n);
  float fr=pow(1.-clamp(-dot(n,rd),0.,1.),5.),key=max(dot(n,normalize(vec3(-.5,.65,.6))),0.),rim=max(dot(n,normalize(vec3(.85,.15,.2))),0.),up=.5+.5*n.y;vec3 r=room(reflect(rd,n));
  if(m<.5)return r*mix(vec3(.74,.78,.84),vec3(1.),fr)+uA*.05;
  if(m>1.5&&m<2.5)return b*(1.15+.35*key)+r*(.06+.5*fr);
  if(m>2.5&&m<3.5){vec2 u=q.xy;b=mix(uC*1.05,uA*1.1,smoothstep(.26,-.2,u.y+u.x*.25));float w=.05*sin(u.x*9.+uT*.7)+.03*sin(u.x*19.-uT);b=mix(b,mix(uA*.55,uD,.35),smoothstep(.006,-.006,u.y+.1-w));b=mix(b,uD*1.4,smoothstep(.006,-.006,u.y+.19+w*.7));b+=vec3(1.)*smoothstep(.075,.066,length(u-vec2(.13,.1)))*.9;return b*(.8+.35*key)+r*(.07+.6*fr);}
  if(m>3.5&&m<4.5){ // what it was: grey, cramped, a picture that never loads
    vec2 u=q.xy;float g=.3;g=mix(g,.17,box(u,vec2(0.,.45),vec2(.76,.055)));for(int i=0;i<6;i++)g=mix(g,.42,box(u,vec2(-.62+float(i)*.17,.45),vec2(.06,.016)));
    for(int i=0;i<7;i++)g=mix(g,.15,box(u,vec2(-.4-.05*hash(vec2(float(i),2.)),.3-float(i)*.095),vec2(.33-.09*hash(vec2(float(i),7.)),.013)));
    g=mix(g,.38,box(u,vec2(.38,.1),vec2(.32,.24)));g=mix(g,.18,smoothstep(.008,.0,abs(bx(u-vec2(.38,.1),vec2(.32,.24),.02)))*.9);g=mix(g,.2,smoothstep(.014,.006,min(seg(u,vec2(.31,.03),vec2(.45,.17)),seg(u,vec2(.45,.03),vec2(.31,.17)))));
    for(int i=0;i<3;i++)g=mix(g,.21,box(u,vec2(.16+float(i)*.22,-.3),vec2(.09,.055)));g=mix(g,.2,box(u,vec2(0.,-.47),vec2(.76,.025)));
    return vec3(g*.98,g,g*1.04)*(.4+.5*key)+r*.03;
  }
  if(m>4.5){vec2 u=vec2(-q.x,q.y);b=mix(uA*.75,uC*.8,smoothstep(-.7,.8,u.x+u.y*.7+.12*sin(u.y*5.+uT*.8)));b=mix(b,uD*1.6,smoothstep(-.17,-.21,u.y+.03*sin(u.x*5.+uT)));return b*(.75+.4*key)+r*(.06+.6*fr);}
  return b*(.16+.95*key+.22*up)+b*uC*rim*.6+b*uA*.12+r*(.055+.8*fr)+vec3(1.)*pow(max(dot(reflect(rd,n),normalize(vec3(-.5,.65,.6))),0.),60.)*.8;
}
vec3 behind(vec2 o){ // the back of the stage, with its beams
  float a=dot(o*vec2(.62,.8)-vec2(0.,.06),o*vec2(.62,.8)-vec2(0.,.06));vec3 c=mix(uD,uA*.42+uD*.6,exp(-a*2.2)*uLight);
  for(int i=0;i<4;i++){float f=float(i),x=(f-1.5)*.75,g=atan(o.x-x,2.1-o.y)-(1.5-f)*.2-sin(uT*(.45+f*.07)+f*2.1)*.24;c+=mix(uA,uC,mod(f,2.))*exp(-g*g*150.)*smoothstep(-1.1,1.5,o.y)*(.2+.2*uParty)*uLight;}
  return c;
}
vec3 look(vec2 o){
  vec3 ro=vec3(uEye.x,uEye.y,CAM),rd=normalize(vec3(o,0.)-ro),col=vec3(0.);float w=1.;
  for(int b=0;b<2;b++){
    float tf=rd.y<0.?(FLOOR-ro.y)/rd.y:1e3,iz=1./rd.z,z0=(1.35-ro.z)*iz,z1=(-1.3-ro.z)*iz,t=max(min(z0,z1),.001),e=min(max(z0,z1),tf);bool hit=false;
    int most=b==0?88:40;for(int i=0;i<88;i++){if(i>=most||t>e)break;float d=map(ro+rd*t);if(d<.001){hit=true;break;}t+=d*.9;}
    if(hit){vec3 p=ro+rd*t,c=shade(p,rd);if(b==1)c*=.8*exp(-(p.y-FLOOR)*1.7);return col+w*c*mix(.2,1.,uLight);}
    if(b==1||tf>30.)return col+w*(b==1?uD*.9+uA*.05:behind(o));
    vec3 p=ro+rd*tf;float r=length(p.xz*vec2(1.,1.15)),far=smoothstep(1.2,4.,-p.z);
    vec3 c=mix(uD*.55,uA*.3+uD*.5,exp(-r*r*.6)*uLight);c+=(uC*.7+.1)*smoothstep(.025,.0,abs(r-1.34))*.8*uLight; // the edge of the stage
    float s=(1.-uFlash)*3.;c+=(uC+.2)*uFlash*smoothstep(.22,0.,abs(r-s))*1.2;c*=1.-.5*exp(-r*r*3.2);
    col+=mix(c,behind(o),far);w=.34*(1.-far);ro=p+vec3(0.,.001,0.);rd.y=-rd.y;
  }
  return col;
}
vec4 paper(vec2 o,float L){ // one layer of falling confetti
  float s=2.6+L*1.5;vec2 p=o*s;p.y+=uT*(1.5+L*.35);p.x+=sin(uT*.8+floor(p.y)*1.3+L)*.16;vec2 id=floor(p),f=fract(p)-.5;float h=hash(id+L*17.3),g=hash(id+L*5.1+9.);
  if(g>uParty*.62)return vec4(0.);f-=(vec2(h,fract(h*7.7))-.5)*.5;f=rot(h*6.28+uT*(h-.5)*4.)*f;float turn=cos(uT*(2.+h*4.)+h*20.);
  float m=smoothstep(.02*s*.35,-.02*s*.35,max(abs(f.x)-.105,abs(f.y)-.07*max(abs(turn),.12)));float k=fract(h*13.1);vec3 c=k<.3?uC*1.15:k<.55?uA*1.25+.06:k<.78?vec3(.95):mix(uA,vec3(1.),.45);
  return vec4(c*(.55+.6*abs(turn)),m*smoothstep(0.,.25,uParty));
}
void main(){
  vec2 g=gl_FragCoord.xy-uOff,o=(g-uMid)/uK;vec3 c=vec3(0.);vec4 z=paper(o,2.);
  for(int i=0;i<4;i++){if(i>=uN)break;vec2 j=uN==1?vec2(0.):uN==2?(i==0?vec2(.25,.25):vec2(-.25,-.25)):i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(-.375,.125):vec2(.375,-.125);c+=show(look(o+j/uK)+uA*uFlash*uFlash*exp(-dot(o,o)*1.4)*.8);}
  c/=float(uN);c=mix(c,show(z.rgb*.7),z.a*.7);z=paper(o+.3,1.);c=mix(c,show(z.rgb),z.a);z=paper(o-.2,0.);c=mix(c,show(z.rgb*1.1),z.a);
  vec2 v=g/uRes;c=mix(show(uD),c,smoothstep(.0,.2,v.y));frag=vec4(c+(hash(gl_FragCoord.xy)-.5)*.007,1.);
}`;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), step = (a, b, t) => ease(clamp((t - a) / (b - a)));
  const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), spring = t => t <= 0 ? 0 : 1 - Math.exp(-5.2 * t) * Math.cos(9 * t);
  const gem = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

  // What happens on each stage, and when. t is seconds into the act; it is played over and over
  const from = [[0, 2.4, .5], [-2.6, .9, 1], [-2.7, -.3, .6], [-1.6, -2, 1], [2.7, .8, 1.1], [-2.2, -1.8, .4], [.2, -2.4, 1], [2.4, -1.6, .8]];
  const spot = [[-.74, .36, .12, 1], [.72, .52, .05, .95], [.8, -.12, .3, 1.02], [-.84, -.2, .32, .92], [.03, .84, -.1, .9]];
  const ACTS = {
    new: { gem: ['#a044ff', '#ff5fb4', '#1b0a3f'], long: 9, best: 5.2, eye: .35, play: t => {
      const out = clamp((t - 7.7) / 1.1);
      return { b: from.map((f, i) => { const u = 1 - (t < 7.7 ? back(clamp((t - .15 - i * .2) / 1.15)) : 1), w = Math.pow(clamp(out * 1.35 - i * .05), 2) * 1.6, k = u + w; return [f[0] * k, f[1] * k, f[2] * k * 1.2, k * (i % 2 ? 2.4 : -2.1)]; }), p: [0, 0, 0, 0], party: step(2.6, 3.1, t) * (1 - step(6, 7.4, t)), flash: t > 2.65 ? Math.exp(-(t - 2.65) * 1.7) : 0, yaw: .32 * Math.sin(t * .75) };
    } },
    revamp: { gem: ['#0fc98a', '#4fe0ff', '#03231f'], long: 9.5, best: 5.4, eye: .35, play: t => {
      const a = step(1.7, 3.5, t) * 3 + step(8, 9.4, t);
      return { b: [], p: [a * Math.PI, -(t * .5 + a * 2.6), (1 - step(1.8, 2.6, t)) * .055 + step(8.6, 9.5, t) * .055, 0], party: step(2.9, 3.4, t) * (1 - step(6.4, 7.8, t)), flash: t > 2.95 ? Math.exp(-(t - 2.95) * 1.6) : 0, yaw: .3 * Math.sin(t * .8 + .4) };
    } },
    shop: { gem: ['#ff2f55', '#ff8ac2', '#33050f'], long: 9, best: 5.6, eye: .5, play: t => {
      let hop = 0; const b = spot.map((s, i) => { const u = clamp((t - .7 - i * .42) / 1.05), v = step(7.6 + i * .1, 8.4 + i * .1, t), k = back(u) * (1 - v), up = Math.sin(clamp(u) * Math.PI) * .5 * (1 - v) + Math.sin(v * Math.PI) * .3; hop += Math.exp(-Math.pow((t - .72 - i * .42) * 9, 2)); return [s[0] * k, lerp(-.1, s[1], k) + up + Math.sin(t * 1.6 + i * 2) * .035 * k, s[2] * k, s[3] * clamp(u * 3) * (1 - step(.6, 1, v))]; });
      return { b, p: [1 + hop * .09 - .07 * Math.exp(-Math.pow((t - .5) * 6, 2)), 0, 0, 0], party: step(2.4, 3, t) * (1 - step(6.2, 7.4, t)), flash: t > 2.55 ? Math.exp(-(t - 2.55) * 1.7) : 0, yaw: .34 * Math.sin(t * .7) };
    } },
    app: { gem: ['#2470ff', '#4fe4ff', '#04133d'], long: 9, best: 5.4, eye: 2.5, play: t => {
      const off = step(8, 8.6, t); return { b: [], p: [spring((t - 1.15) * .75) * (1 - off), step(2, 3, t) * (1 - off), step(.8, 1.05, t) * (1 - step(7.8, 8, t)), step(1.9, 3.3, t) * (1 - off)], party: step(3, 3.6, t) * (1 - step(6.3, 7.6, t)), flash: t > 1.05 ? Math.exp(-(t - 1.05) * 1.5) : 0, yaw: .3 * Math.sin(t * .7) };
    } }
  };
  const ORDER = ['new', 'revamp', 'shop', 'app'];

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
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; console.warn('Services:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p)); return false; }
        u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return true;
      },
      size(w, h) { W = w; H = h; },
      pace(now) { // slower chip, fewer pixels
        const d = now - prev; prev = now; if (d > 250 || d <= 0) return;
        if (d > 23) { slow += d > 45 ? 3 : 1; quick = 0; } else { quick++; slow = Math.max(0, slow - .34); }
        if (slow > 12 && q > .4) { slow = 0; q *= .82; } else if (quick > 500 && q < 1) { q = Math.min(1, q * 1.1); quick = 0; }
      },
      draw(stages) { // name, t: which act and how far into it. x, y, w, h: where on the canvas. yaw, ex, ey: how it is looked at
        const r = Math.min(devicePixelRatio || 1, 1.6) * q, w = Math.max(2, Math.round(W * r)), h = Math.max(2, Math.round(H * r)), k = w / W;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.useProgram(p); gl.enable(gl.SCISSOR_TEST);
        for (const s of stages) {
          const act = ACTS[s.name], a = act.play(s.t % act.long), x = Math.round(s.x * k), y = Math.round(h - (s.y + s.h) * k), sw = Math.round((s.x + s.w) * k) - x, sh = Math.round(h - s.y * k) - y, b = new Float32Array(32); a.b.forEach((v, i) => b.set(v, i * 4));
          gl.viewport(x, y, sw, sh); gl.scissor(x, y, sw, sh); gl.uniform2f(u.uOff, x, y); gl.uniform2f(u.uRes, sw, sh); gl.uniform2f(u.uMid, sw / 2, sh * .53); gl.uniform1f(u.uK, Math.min(sw / 2.65, sh / 2.05));
          act.lin = act.lin || act.gem.map(gem); gl.uniform3fv(u.uA, act.lin[0]); gl.uniform3fv(u.uC, act.lin[1]); gl.uniform3fv(u.uD, act.lin[2]);
          gl.uniform1i(u.uS, ORDER.indexOf(s.name)); gl.uniform1i(u.uN, q < .6 ? 1 : r > 1.3 ? 2 : 4); gl.uniform4fv(u.uB, b); gl.uniform1fv(u.uP, a.p); gl.uniform1f(u.uT, s.clock % 1000);
          gl.uniform1f(u.uParty, a.party); gl.uniform1f(u.uFlash, a.flash); gl.uniform1f(u.uLight, s.light); gl.uniform1f(u.uYaw, a.yaw + s.yaw); gl.uniform2f(u.uEye, s.ex, act.eye + s.ey); gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }
    };
  }
  window.Gems = Object.assign(canvas => { try { return start(canvas); } catch (e) { console.warn('The service scenes are off:', e.message); return null; } }, { ACTS, ORDER });

  /* ================= On the page ================= */
  const canvas = document.querySelector('#gems'); if (!canvas || !document.documentElement.classList.contains('motion')) return;
  const box = canvas.parentNode, gems = window.Gems(canvas); if (!gems) { canvas.remove(); return; }
  let lost = false, running = false; const off = () => { lost = true; canvas.remove(); box.classList.remove('lit'); };
  canvas.addEventListener('webglcontextlost', off);
  const stages = [...box.querySelectorAll('.tile')].map((tile, i) => ({ tile, shot: tile.querySelector('.shot'), name: ORDER[i], near: false, t: -.35 * i, light: 0, yaw: 0, ex: 0, ey: 0, mx: 0, my: 0, x: 0, y: 0, w: 0, h: 0, clock: i * 7.3 }));
  function measure() { const c = box.getBoundingClientRect(); gems.size(c.width, c.height); stages.forEach(s => { const r = s.shot.getBoundingClientRect(); s.x = r.left - c.left; s.y = r.top - c.top; s.w = r.width; s.h = r.height; }); }
  const wake = () => { if (!running && !lost && !gems.bad) { running = true; requestAnimationFrame(frame); } }; let last = 0;
  function frame(now) {
    const on = stages.filter(s => s.near); if (!on.length || lost) { running = false; return; } if (gems.bad) { running = false; off(); return; }
    requestAnimationFrame(frame); if (!gems.ready()) return; gems.pace(now); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!box.classList.contains('lit')) { measure(); box.classList.add('lit'); }
    on.forEach(s => { s.t += dt; s.clock += dt; s.light = Math.min(1, s.light + dt * 1.6); s.yaw = lerp(s.yaw, s.mx * .8, .07); s.ex = lerp(s.ex, s.mx * .8, .07); s.ey = lerp(s.ey, s.my * -.5, .07); });
    gems.draw(on.map(s => ({ ...s, t: Math.max(0, s.t), light: ease(s.light) })));
  }
  stages.forEach(s => { s.tile.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = s.tile.getBoundingClientRect(); s.mx = (e.clientX - r.left) / r.width - .5; s.my = (e.clientY - r.top) / r.height - .5; }); s.tile.addEventListener('pointerleave', () => { s.mx = s.my = 0; }); });
  const eye = new IntersectionObserver(es => { es.forEach(e => { stages.find(s => s.shot === e.target).near = e.isIntersecting; }); wake(); }, { threshold: .12 }); stages.forEach(s => eye.observe(s.shot));
  addEventListener('resize', measure); new ResizeObserver(measure).observe(box); document.fonts.ready.then(measure); measure();
})();
