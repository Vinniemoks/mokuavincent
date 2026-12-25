/* The lab: a colour that diffuses across the page, and glass, metal and liquid drawn
   live on the graphics chip. Every object is a formula, not a model or a video.
   Plain WebGL 2, no libraries. */
(function () {
  'use strict';

  const small = () => innerWidth <= 820;
  const TAU = Math.PI * 2;

  /* ================= The page colour ================= */
  const DYE_FS = `#version 300 es
precision highp float;out vec4 o4;
uniform vec2 uR,uO;uniform vec3 uA,uB;uniform float uP,uT;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.29+n(p*4.3+3.)*.16;}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;vec2 p=vec2(uv.x*asp,uv.y),o=vec2(uO.x*asp,uO.y);
  vec2 q=vec2(fb(p*1.5+uT*.02),fb(p*1.5+9.-uT*.017));
  float f=fb(p*1.3+q*1.7);
  float near=distance(p,o),d=near*.62+(f-.5)*1.15*smoothstep(0.,.55,near);
  float far=length(vec2(asp,1.))*.62+.6;
  float e=uP*(far+.7)-.45-d;
  float m=smoothstep(0.,.2,e);
  vec3 c=mix(uA,uB,m);
  float rim=smoothstep(-.02,.1,e)*(1.-smoothstep(.1,.42,e));
  c=mix(c,uB*.86,rim*.55*step(.001,uP)*(1.-step(.999,uP)));
  c*=1.+(f-.5)*.075;
  o4=vec4(c,1.);
}`;
  const QUAD_VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  /* ================= Shared by every object ================= */
  // Region of the page being drawn, the camera, and a photographer's studio for things to reflect
  const HEAD = (neutral = '0.') => `#version 300 es
precision highp float;out vec4 frag;
uniform vec2 uReg,uRes,uPos,uView;uniform float uDens,uScale,uT,uAlpha;uniform mat3 uM;uniform vec3 uPage;
const float CAM=6.;const float WALL=1.15;const float NEUT=${neutral};
const vec3 KEY=vec3(-.5207,.6942,.4967);
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float soft(vec3 d,vec3 c,vec3 u,vec2 hs,float s){
  float k=dot(d,c);if(k<=.02)return 0.;
  vec3 v=cross(c,u);vec2 q=vec2(dot(d,u),dot(d,v))/k;
  vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;
}
// r widens the lights, the way a rougher surface blurs what it reflects
vec3 studio(vec3 d,float r){
  vec3 uPageN=mix(uPage,vec3(.62,.66,.72),NEUT);float up=d.y*.5+.5,s=.05+r*1.1,g=1./(1.+r*2.4);
  vec3 c=uPageN*mix(.16,.95+NEUT*.4,smoothstep(.1,.95,up));
  c+=mix(uPage,uPageN,.4)*(.5+NEUT*.5)*smoothstep(-.1,-.95,d.y);
  c*=1.-.62*(1.-r)*smoothstep(.55,.95,abs(d.x))*smoothstep(.75,.2,abs(d.y));
  c+=vec3(.985,.99,1.)*5.2*g*soft(d,normalize(vec3(-.72,.5,.55)),normalize(vec3(.607,0.,.795)),vec2(.27,.62),s);
  c+=vec3(.93,.97,1.)*3.4*g*soft(d,normalize(vec3(.93,.16,.2)),normalize(vec3(-.21,0.,.977)),vec2(.09,.85),s);
  c+=vec3(1.)*2.3*g*soft(d,normalize(vec3(.1,.97,.18)),normalize(vec3(1.,-.1,0.)),vec2(.85,.3),s+.1);
  return c;
}
vec3 show(vec3 c){ // roll the highlights off like film, leave the page colour alone
  vec3 k=max(c-.72,0.);c=min(c,.72)+.28*(1.-exp(-k/.28));
  return pow(max(c,0.),vec3(1./2.2));
}
vec2 where(){return uReg+vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDens;}
`;

  /* ================= The flask ================= */
  const FLASK_FS = HEAD() + `
uniform sampler2D uDye,uCode,uMark;
uniform vec3 uUp;uniform float uLv[5];uniform vec3 uCol[4];uniform vec4 uTint;
uniform float uTop,uStir,uRip,uFizz,uYaw,uCodeA;uniform vec3 uPour;uniform int uPourI;uniform vec3 uCodeC[4];
float dot2(vec2 v){return dot(v,v);}
float cone(vec2 q){
  q.y+=.19;const float h=.65,r1=.755,r2=.13;vec2 k1=vec2(r2,h),k2=vec2(r2-r1,2.*h);
  vec2 ca=vec2(q.x-min(q.x,q.y<0.?r1:r2),abs(q.y)-h),cb=q-k1+k2*clamp(dot(k1-q,k2)/dot2(k2),0.,1.);
  return (cb.x<0.&&ca.y<0.?-1.:1.)*sqrt(min(dot2(ca),dot2(cb)));
}
float bodyO(vec2 q){
  vec2 n=abs(vec2(q.x,q.y-.3))-vec2(.2,.68);float neck=length(max(n,0.))+min(max(n.x,n.y),0.);
  float d=smin(cone(q)-.055,neck,.26);
  return smin(d,length(q-vec2(.206,.975))-.037,.045);
}
float bodyI(vec2 q){return smin(cone(q)-.012,max(q.x-.155,-.5-q.y),.26);}
float lift(vec3 p){
  float r=length(p.xz),w=0.;
  if(uRip>.001)w=uRip*.03*sin(r*26.-uT*13.)*exp(-r*2.2)+uRip*.012*sin(p.x*11.+uT*7.)*cos(p.z*9.-uT*6.);
  return w+.0035*sin(p.x*7.+uT*1.7)*cos(p.z*6.-uT*1.3);
}
// x: glass, y: liquid
vec2 scene(vec3 p){
  vec2 q=vec2(length(p.xz),p.y);float o=bodyO(q),i=bodyI(q);
  float l=max(i,(dot(p,uUp)-uTop-lift(p)-.03*exp(min(i,0.)*22.))*.8);
  if(uPour.z>0.&&p.y>uPour.y-.05&&p.y<uPour.x+.05){
    float rr=uPour.z*(1.+.22*sin(p.y*9.+uT*21.)+.1*sin(p.y*23.+uT*34.));
    vec2 o2=vec2(.012*sin(p.y*5.+uT*9.),.01*cos(p.y*6.-uT*8.));
    l=min(l,max(length(p.xz-o2)-rr,max(p.y-uPour.x,uPour.y-p.y))*.8);
  }
  return vec2(max(o,-i),l);
}
vec3 grad(vec3 p,bool liq){
  const vec2 e=vec2(1.,-1.)*.0012;
  vec2 a=scene(p+e.xyy),b=scene(p+e.yyx),c=scene(p+e.yxy),d=scene(p+e.xxx);
  vec4 v=liq?vec4(a.y,b.y,c.y,d.y):vec4(a.x,b.x,c.x,d.x);
  return normalize(e.xyy*v.x+e.yyx*v.y+e.yxy*v.z+e.xxx*v.w);
}
float medium(vec3 p){vec2 s=scene(p);return s.y<0.?2.:s.x<0.?1.:0.;}
float ior(float m){return m<.5?1.:m<1.5?1.5:1.345;}
float fresnel(float c,float eta){
  float g=1./(eta*eta)-1.+c*c;if(g<0.)return 1.;g=sqrt(g);
  float a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.);return min(1.,.5*a*a*(1.+b*b));
}
float n3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 z=i.xy+i.z*vec2(37.,17.);
  vec4 a=vec4(hash(z),hash(z+vec2(1,0)),hash(z+vec2(0,1)),hash(z+vec2(1,1)));z+=vec2(37.,17.);
  vec4 b=vec4(hash(z),hash(z+vec2(1,0)),hash(z+vec2(0,1)),hash(z+vec2(1,1)));
  vec4 m=mix(a,b,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);
}
int layerAt(float h){return h<uLv[1]?0:h<uLv[2]?1:h<uLv[3]?2:3;}
// Light crossing a stretch of liquid: each layer absorbs its own colour and glows a little
void soak(vec3 a,vec3 b,inout vec3 tr,inout vec3 acc){
  float len=distance(a,b);const int N=9;float ds=len/float(N);
  for(int i=0;i<N;i++){
    vec3 p=mix(a,b,(float(i)+.5)/float(N));float h=dot(p,uUp);
    if(uStir>.002){
      vec3 w=p*3.4+vec3(0.,uT*.9,uT*.3);float n=n3(w)*.6+n3(w*2.3+4.)*.4-.5;
      h+=uStir*(n*1.5+.25*n);
    }
    vec3 c=vec3(0.);float sum=0.,k=0.;
    for(int j=0;j<4;j++){
      float lo=j==0?-9.:uLv[j],hi=j==3?9.:uLv[j+1];if(uLv[j+1]-uLv[j]<.004&&j>0)continue;
      float s=smoothstep(lo-.014,lo+.014,h)*(1.-smoothstep(hi-.014,hi+.014,h));c+=uCol[j]*s;sum+=s;k+=(j==0?uTint.x:j==1?uTint.y:j==2?uTint.z:uTint.w)*s;
    }
    if(uPour.z>0.&&h>uTop+.02){c=uCol[uPourI];sum=1.;k=11.;}
    if(sum<.01)continue;c/=sum;k/=sum;
    vec3 ab=exp(log(max(c,.004))*k*ds);
    acc+=tr*(1.-ab)*(c*1.12+.006)*(.72+.5*smoothstep(-.9,.4,h)+.25*smoothstep(.2,-.6,p.x));tr*=ab;
  }
}
float pr;
vec3 backdrop(vec3 p,vec3 d){ // d in the flask's own frame
  vec3 wp=p*uM,wd=d*uM;
  float k=smoothstep(.2,.8,-wd.z);vec3 e=mix(uPage*.1,min(studio(wd,.12),vec3(1.8)),.55);
  if(k<=0.)return e;
  vec2 w=wp.xy+wd.xy/max(-wd.z,.1)*(wp.z+WALL);w*=CAM/(CAM+WALL);
  vec2 css=uPos+vec2(w.x,-w.y)*uScale;
  vec3 c=pow(texture(uDye,vec2(css.x/uView.x,1.-css.y/uView.y)).rgb,vec3(2.2));
  return mix(e,c,k);
}
void main(){
  vec2 css=where(),o=(css-uPos)/uScale;o.y=-o.y;pr=1./(uScale*uDens);
  vec3 wro=vec3(0.,0.,CAM),wrd=normalize(vec3(o,0.)-wro);
  vec3 ro=uM*wro,rd=uM*wrd;
  // Shadow and gathered light on the page behind
  vec3 light=vec3(0.);float dark=0.;
  {
    vec2 g=(uM*vec3(o-vec2(.3,-.3),0.)).xy;
    float d=bodyO(vec2(abs(g.x),g.y));dark=.3*smoothstep(.2,-.42,d);
    float R=max(.66-g.y*.52,.12),h=dot(vec3(g,0.),uUp);
    float in1=smoothstep(uTop+.12,uTop-.16,h)*smoothstep(-1.,-.74,g.y);
    vec3 cc=uCol[0];for(int k=1;k<4;k++)cc=mix(cc,uCol[k],smoothstep(uLv[k]-.07,uLv[k]+.07,h)*step(.004,uLv[k+1]-uLv[k]));
    float core=in1*(exp(-pow(g.x/R,2.)*5.)*.75+.8*exp(-pow((g.x-R*.55)/(R*.13),2.)));
    light=mix(cc,vec3(1.),.42)*core*.3;dark=mix(dark,.12,min(core,1.));
  }
  vec2 ed=min(gl_FragCoord.xy,uRes-gl_FragCoord.xy)/uDens/uScale;float fd=smoothstep(0.,.3,ed.x)*smoothstep(0.,.2,ed.y);dark*=fd;light*=fd;
  float t=CAM-1.75,near=1e3,tn=t;bool hit=false;
  if(length(o.x)<1.25)for(int i=0;i<80;i++){
    vec2 s=scene(ro+rd*t);float d=min(s.x,s.y);
    if(d<near){near=d;tn=t;}
    if(d<.0009){hit=true;break;}
    t+=d*.96;if(t>CAM+1.6)break;
  }
  float cov=1.;
  if(!hit){cov=1.-clamp(near/(pr*1.3),0.,1.);if(cov<=0.){frag=vec4(light*uAlpha,dark*uAlpha);return;}t=tn;}
  vec3 p=ro+rd*t,tr=vec3(1.),acc=vec3(0.),in0=p;float med=0.;bool first=true,wet=false;vec3 last=p;
  for(int ev=0;ev<11;ev++){
    vec2 s=scene(p);bool liq=abs(s.y)<abs(s.x);
    float nx=medium(p+rd*.0055);
    if(first&&!hit)nx=1.;
    if(nx!=med){
      vec3 n=grad(p,liq);if(dot(n,rd)>0.)n=-n;
      float ci=min(1.,-dot(n,rd)),eta=ior(med)/ior(nx),F=fresnel(ci,eta);
      vec3 rf=reflect(rd,n);
      if(first){
        // White enamel print on the outside of the glass
        float a=atan(p.x,p.z)-uYaw;vec2 uv=vec2(a/1.9+.5,(p.y+.95)/1.5);
        if(nx>.5&&all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))&&p.z>-.1){
          float m=texture(uMark,uv).r;vec3 wn=n*uM;
          acc+=mix(vec3(.93,.95,.97)*(.45+.62*max(dot(wn,KEY),0.)+.2*wn.y),vec3(.03,.03,.05),smoothstep(.55,.8,dot(uPage,vec3(.333))))*m*.95;tr*=1.-m*.95;
        }
      }
      if(F>.995){rd=rf;if(ev>5)break;}
      else{
        vec3 e=studio(rf*uM,first?0.:.12);if(!first)e=min(e,vec3(1.6));
        acc+=tr*F*e*(first?1.:med<.5||nx<.5?.62:.3);
        tr*=1.-F;rd=normalize(refract(rd,n,eta));med=nx;
        if(nx>1.5&&!wet){wet=true;float h=dot(p,uUp);
          if(uCodeA>0.&&p.z>0.){float clear=smoothstep(-.26,-.42,atan(p.x,p.z)-uYaw); // the source code of each layer, seen through the glass
            int j=layerAt(h);float R=max(length(p.xz),.05),x=asin(clamp(p.x/R,-.98,.98))*R*.86;
            vec2 uv=vec2(x*.6+.5,-p.y*.6+.5+uT*.011);
            float a=uv.x<.01||uv.x>.99?0.:texture(uCode,vec2((float(j)+uv.x)*.25,uv.y)).r*uCodeA;
            a*=smoothstep(uTop-.005,uTop-.05,h)*smoothstep(1.,.35,uStir*9.)*smoothstep(1.,.75,abs(p.x)/R)*smoothstep(.0,.02,abs(h-uLv[1]))*smoothstep(.0,.02,abs(h-uLv[2]))*smoothstep(.0,.02,abs(h-uLv[3]));
            a*=.5*clear;acc+=tr*uCodeC[j]*a;tr*=1.-a;
          }
        }
      }
      first=false;
    }
    last=p;p+=rd*.0062;
    // On to the next surface
    bool out1=false;
    for(int i=0;i<52;i++){
      vec2 q=scene(p);float d=min(abs(q.x),abs(q.y));
      if(d<.0009)break;
      p+=rd*max(d,.0013);
      if(med<.5&&(length(p.xz)>1.05||abs(p.y)>1.3)){out1=true;break;}
    }
    if(med>1.5){
      vec3 a=last,b=p;
      if(uFizz>.01){ // bubbles
        float bt=1e3;vec3 bc=vec3(0.);float br=0.,L=distance(a,b);
        for(int i=0;i<18;i++){
          float f=float(i),h1=hash(vec2(f,1.7)),h2=hash(vec2(f,8.3)),ph=fract(uT*(.16+.2*h1)+h2);
          float y=mix(-.84,uTop-.012,ph),R=max(.05,.7*(1.-(y+.9)/1.42));
          float an=h2*40.+uT*(.4+h1)+ph*3.;vec3 c=vec3(cos(an)*R*h1,y,sin(an)*R*h1);
          float r=(.009+.02*h2*h2)*(.55+.7*ph)*uFizz;vec3 oc=a-c;float bb=dot(oc,rd),cc=dot(oc,oc)-r*r,D=bb*bb-cc;
          if(D>0.){float tt=-bb-sqrt(D);if(tt>0.&&tt<L&&tt<bt){bt=tt;bc=c;br=r;}}
        }
        if(bt<1e2){
          vec3 bp=a+rd*bt,bn=(bp-bc)/br;float c1=-dot(bn,rd),k=pow(1.-c1,2.2);
          soak(a,bp,tr,acc);
          acc+=tr*(studio(reflect(rd,bn)*uM,.05)*(.07+.75*k)+vec3(1.)*.9*smoothstep(.9,.98,dot(bn*uM,normalize(vec3(-.45,.6,.65)))));
          tr*=1.-.6*k;a=bp;
        }
      }
      soak(a,b,tr,acc);last=b;
    }
    if(out1||dot(tr,vec3(1.))<.02)break;
  }
  vec3 bg=med>.5?uPage*.6:backdrop(p,rd);
  vec3 c=acc+tr*bg;
  c+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.004;
  vec3 oC=show(c);
  frag=vec4(oC*cov+light*(1.-cov),cov+dark*(1.-cov))*uAlpha;
}`;

  /* ================= Solid things ================= */
  // Each object supplies map() (distance, material) and paint(). The rest is shared:
  // soft shadows, reflections, and a melt into mercury on the way to the next object.
  const SOLID = (map, paint, bound = 1.35) => HEAD('.62') + `
uniform float uMelt,uOpen;uniform sampler2D uCode,uShot;
struct Mat{vec3 c;float metal,rough,coat;vec3 glow;};
float box3(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
${map}
${paint}
float blob(vec3 p,float r){return (length(p)-r-.05*(sin(p.x*4.2+uT*2.1)+sin(p.y*4.9-uT*1.8)+sin(p.z*4.4+uT*1.5)))*.8;}
float body(vec3 p){
  if(uMelt>.998)return blob(p,.6);
  float d=map(p).x;if(uMelt>.001)d=smin(d+.5*uMelt*uMelt,blob(p,.6*sqrt(uMelt)),.02+.34*smoothstep(0.,.35,uMelt));return d;
}
vec3 nrm(vec3 p){const vec2 e=vec2(1.,-1.)*.0011;
  return normalize(e.xyy*body(p+e.xyy)+e.yyx*body(p+e.yyx)+e.yxy*body(p+e.yxy)+e.xxx*body(p+e.xxx));}
float shade(vec3 p,vec3 l,float k,float t0,float far){
  float s=1.,t=t0;for(int i=0;i<20;i++){float h=body(p+l*t);s=min(s,.5+.5*h/(k*t));if(s<.01||t>far)break;t+=clamp(h,.02,.25);}
  s=clamp(s,0.,1.);return s*s*(3.-2.*s);
}
float hide(vec3 p,vec3 n){float o=0.,k=1.;for(int i=0;i<5;i++){float h=.012+.075*float(i);o+=(h-body(p+n*h))*k;k*=.72;}return clamp(1.-2.1*o,0.,1.);}
Mat skin(vec3 p,vec3 n){
  Mat m;
  if(uMelt>.998)m=Mat(vec3(.9,.92,.95),1.,.03,0.,vec3(0.));
  else{m=paint(p,n,map(p).y);
    float k=smoothstep(.0,.35,uMelt+.25*(uMelt>0.?1.-smoothstep(0.,.5,length(p)-.6*sqrt(uMelt)):0.));m.c=mix(m.c,vec3(.9,.92,.95),k);m.metal=mix(m.metal,1.,k);m.rough=mix(m.rough,.03,k);m.glow*=1.-k;m.coat*=1.-k;}
  return m;
}
vec3 lit(vec3 p,vec3 rd,bool deep){
  vec3 n=nrm(p);Mat m=skin(p,n);vec3 v=-rd,wn=n*uM,l=uM*KEY;
  float nv=max(dot(n,v),0.),ndl=max(dot(n,l),0.),ao=deep?hide(p,n):.8,sh=deep&&ndl>0.?shade(p+n*.006,l,.13,.02,1.7):1.;
  vec3 sky=mix(uPage*.42,vec3(.95,.97,1.)*.62+uPage*.18,wn.y*.5+.5);
  vec3 c=m.c*(1.-m.metal)*(sky*ao+vec3(1.,.97,.92)*1.15*ndl*sh);
  vec3 f0=mix(vec3(.045),m.c,m.metal),r=reflect(rd,n);
  vec3 F=f0+(max(vec3(1.-m.rough),f0)-f0)*pow(1.-nv,5.);
  vec3 e=studio(r*uM,m.rough);float so=mix(1.,ao,.75);
  if(deep&&m.rough<.32&&(m.metal>.4||m.coat>.4)){ // what this thing sees of itself
    float t=.03;for(int i=0;i<18;i++){float h=body(p+n*.01+r*t);if(h<.004){
      vec3 q=p+r*t;vec3 qn=nrm(q);Mat k=skin(q,qn);
      vec3 qe=studio(reflect(r,qn)*uM,k.rough)*mix(vec3(.05),k.c,k.metal)+k.c*(1.-k.metal)*(sky*.7+max(dot(qn,l),0.)*.8);e=qe*.8;so=1.;break;}
      t+=max(h,.015);if(t>1.8)break;}
  }
  c+=e*F*so;
  if(m.coat>0.){float f=.04+.96*pow(1.-nv,5.);c=c*(1.-f*m.coat)+studio(r*uM,.02)*f*m.coat*so;}
  return c+m.glow;
}
void main(){
  vec2 css=where(),o=(css-uPos)/uScale;o.y=-o.y;float pr=1./(uScale*uDens);
  vec3 wro=vec3(0.,0.,CAM),wrd=normalize(vec3(o,0.)-wro),ro=uM*wro,rd=uM*wrd;
  const float B=${bound.toFixed(2)};
  float b=dot(ro,rd),q=b*b-dot(ro,ro)+B*B,near=1e3,t=0.,tn=0.;bool hit=false;
  if(q>0.){
    t=-b-sqrt(q);float far=-b+sqrt(q);tn=t;
    for(int i=0;i<90;i++){float d=body(ro+rd*t);if(d<near){near=d;tn=t;}if(d<.0007+pr*.15){hit=true;break;}t+=d*.94;if(t>far)break;}
  }
  float cov=1.;
  if(!hit)cov=1.-clamp(near/(pr*1.2),0.,1.);
  float dark=0.;
  if(cov<1.){ // the shadow it throws on the page
    vec3 w=uM*vec3(o*(CAM+WALL)/CAM,-WALL),l=uM*normalize(vec3(-.34,.44,.83));float bb=dot(w,l),qq=bb*bb-dot(w,w)+B*B;
    if(qq>0.){float s=1.,tt=max(-bb-sqrt(qq),.05),fr=-bb+sqrt(qq);
      for(int i=0;i<18;i++){float h=body(w+l*tt);s=min(s,.5+.5*h/(.17*(tt*.7+.1)));if(s<.01||tt>fr)break;tt+=clamp(h*.9,.05,.4);}
      s=clamp(s,0.,1.);dark=.36*(1.-s*s*(3.-2.*s))*smoothstep(0.,.5,sqrt(qq));}
    vec2 ed=min(gl_FragCoord.xy,uRes-gl_FragCoord.xy)/uDens/uScale;dark*=smoothstep(0.,.45,ed.x)*smoothstep(0.,.3,ed.y);
  }
  if(cov<=0.){frag=vec4(0.,0.,0.,dark*uAlpha);return;}
  vec3 c=lit(ro+rd*(hit?t:tn),rd,true);
  c+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.004;
  frag=vec4(show(c)*cov,cov+dark*(1.-cov))*uAlpha;
}`;

  const THINGS = {};

  /* ================= Drops ================= */
  const BEAD_VS = `#version 300 es
in vec2 p;in vec4 aA,aB;in vec4 aR;
uniform vec2 uView,uC;uniform float uS,uMode,uT,uGather,uAl,uDrift;uniform vec2 uTo,uMouse;uniform vec3 uPage;
out vec2 vQ;out vec4 vR;out float vA,vSoft;
void main(){
  vec3 c=mix(aA.xyz,aB.xyz,uMode);
  c.xy+=.03*vec2(sin(uT*(.3+aR.x*.4)+aR.y*6.3),cos(uT*(.25+aR.z*.4)+aR.x*6.3));
  float z=1./(1.-c.z*.42);
  vec2 s=uC+vec2(c.x,-c.y)*uS*z;s.y-=uDrift*(z-.72)*.5;
  vec2 dm=s-uMouse;float d=dot(dm,dm);s+=dm*exp(-d/9000.)*.7;
  float g=smoothstep(aR.x*.45,aR.x*.45+.55,uGather);s=mix(s,uTo,g);
  float r=mix(aA.w,aB.w,uMode)*uS*z*(1.-g*.7);
  vSoft=clamp(abs(z-1.05)*1.5,.0,.6);
  vA=uAl*(1.-smoothstep(.8,1.,g))*(1.-vSoft*.5);vR=aR;vQ=p*(1.+vSoft*.5+2./max(r,1.));
  vec2 q=s+p*r*(1.+vSoft*.5+2./max(r,1.));
  gl_Position=vec4(q.x/uView.x*2.-1.,1.-q.y/uView.y*2.,0.,1.);
}`;
  const BEAD_FS = HEAD('.3') + `
in vec2 vQ;in vec4 vR;in float vA,vSoft;uniform vec3 uTintB;
void main(){
  float r2=dot(vQ,vQ),r=sqrt(r2),w=max(fwidth(r),vSoft*.55);
  float a=1.-smoothstep(1.-w,1.+w*.3,r);if(a<.004)discard;
  vec3 n=vec3(vQ.x,-vQ.y,sqrt(max(1.-min(r2,.995),.005)));vec3 v=vec3(0.,0.,1.);
  float f=.04+.96*pow(1.-n.z,5.);vec3 e=studio(reflect(-v,n),vSoft*.6);vec3 c;
  if(vR.w<.42){ // mercury
    c=e*mix(vec3(.88,.91,.95),vec3(1.),f);
  }else{ // water, tinted by what was in the flask
    vec3 tint=vR.w<.72?vec3(1.):uTintB;
    float glow=smoothstep(-.1,1.,dot(n,normalize(vec3(.45,-.72,.35))));
    c=uPage*mix(vec3(1.),tint,.85)*(.62+.35*n.z)*(1.-.55*smoothstep(.55,1.,r))+mix(vec3(1.),tint,.5)*glow*glow*.75+e*f*1.2;
    c+=vec3(1.)*smoothstep(.965,.985,dot(n,normalize(vec3(-.42,.52,.74))));
  }
  frag=vec4(show(c),1.)*a*vA;
}`;

  const COPY_FS = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D uTex;uniform vec4 uBox;uniform vec2 uPx;
float lu(vec4 c){return dot(c.rgb,vec3(.3,.59,.11))+c.a*.35;}
void main(){ // edge smoothing along whichever way the edge runs
  vec2 uv=(gl_FragCoord.xy-uBox.xy)/uBox.zw;vec4 c=texture(uTex,uv);
  vec4 A=texture(uTex,uv+vec2(-.5,-.5)*uPx),B=texture(uTex,uv+vec2(.5,-.5)*uPx),C=texture(uTex,uv+vec2(-.5,.5)*uPx),D=texture(uTex,uv+vec2(.5,.5)*uPx);
  float a=lu(A),b=lu(B),e=lu(C),d=lu(D),m=lu(c),lo=min(m,min(min(a,b),min(e,d))),hi=max(m,max(max(a,b),max(e,d)));
  if(hi-lo<.035){o=c;return;}
  vec2 g=vec2(-((a+b)-(e+d)),(a+e)-(b+d));float r=1./(min(abs(g.x),abs(g.y))+max((a+b+e+d)*.03,.008));g=clamp(g*r,-6.,6.)*uPx;
  vec4 x=.5*(texture(uTex,uv+g*(1./3.-.5))+texture(uTex,uv+g*(2./3.-.5))),y=x*.5+.25*(texture(uTex,uv-g*.5)+texture(uTex,uv+g*.5));
  float l=lu(y);o=l<lo||l>hi?x:y;
}`;

  /* ================= Pictures drawn once, used by the shaders ================= */
  const CODE = [
    ['<!DOCTYPE html>', '<html lang="en">', '<main>', '  <section id="top">', '    <h1>Vincent Mokua</h1>', '    <p>I studied how', '       things react.</p>', '    <a href="#work">', '      See the work', '    </a>', '    <a href="#contact">', '      Hire me</a>', '  </section>', '  <section id="story">', '    <h2>What each room', '        taught me</h2>', '    <ol class="rooms">', '      <li>Bank counter</li>', '      <li>Chemistry lab</li>', '      <li>Code editor</li>', '    </ol>', '  </section>', '</main>'],
    [':root {', '  --blue: #4794F4;', '  --green: #4DBA8B;', '  --violet: #B39AEE;', '}', '.hero {', '  display: grid;', '  min-height: 100svh;', '  column-gap: 32px;', '}', '.name {', '  font: 800 10.8vw/.86', '    var(--disp);', '  font-stretch: 100%;', '}', '.btn:hover {', '  font-stretch: 112%;', '}', '@media (max-width:', '  820px) {', '  .hero { grid-template-', '    columns: 1fr; }', '}'],
    ['const mouse = { x, y };', 'addEventListener(', "  'pointermove', e => {", '    mouse.x = e.clientX;', '    mouse.y = e.clientY;', '});', '', 'function frame(now) {', '  const t = now / 1000;', '  sm = lerp(sm, scrollY,', '    .15);', '  animateName(t, sm);', '  drawFlask(t, layers);', '  requestAnimationFrame(', '    frame);', '}', '', "button.onclick = () => {", '  layers.push(next());', '  pour(layers.at(-1));', '};', '', 'frame(0);'],
    ["app.post('/orders',", '  async (req, res) => {', '  const { cut, kilos } =', '    req.body;', '  const { rows } =', '    await db.query(`', '    INSERT INTO orders', '      (cut, kilos)', '    VALUES ($1, $2)', '    RETURNING id`,', '    [cut, kilos]);', '  res.status(201)', '    .json(rows[0]);', '});', '', 'SELECT cut,', '  SUM(kilos) AS sold', 'FROM orders', 'GROUP BY cut', 'ORDER BY sold DESC;', '', 'app.listen(3000);', '']
  ];
  function codeSheet() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024); g.fillStyle = '#fff'; g.font = '600 32px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'; g.textBaseline = 'middle';
    CODE.forEach((ls, k) => { g.save(); g.beginPath(); g.rect(k * 512, 0, 512, 1024); g.clip(); ls.forEach((l, i) => g.fillText(l, k * 512 + 26, (i + .5) * 1024 / ls.length)); g.restore(); });
    return c;
  }
  function markSheet(tops) { // the printed scale: each line is where a layer ends
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textBaseline = 'middle';
    const Y = y => 1024 - (y + .95) / 1.5 * 1024;
    ['HTML', 'CSS', 'JS', 'SERVER'].forEach((w, i) => {
      const y = Y(tops[i + 1]), big = [215, 232, 262, 330][i], fs = [52, 56, 62, 66][i];
      g.fillRect(512 - big / 2, y - 4, big, 8);
      const lo = Y(tops[i]); for (let k = 1; k < 4; k++) g.fillRect(512 - big / 2, y + (lo - y) * k / 4 - 2.5, big * .3, 5);
      g.save(); g.translate(512 + big / 2, y + fs * .72); g.scale([.72, .84, 1.06, 1.3][i], 1); g.textAlign = 'right'; g.font = `800 ${fs}px Anybody, sans-serif`; g.fillText(w, 0, 0); g.restore();
    });
    return c;
  }

  /* ================= GL ================= */
  function Lab() {
    const cd = document.getElementById('dye'), cs = document.getElementById('solid');
    const g1 = cd.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    const gl = cs.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!g1 || !gl) return null;

    const par = gl.getExtension('KHR_parallel_shader_compile');
    function build(g, vs, fs) { // start compiling, ask later
      const p = g.createProgram();
      const ss = [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].map(([t, src]) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); return s; });
      g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p);
      return {
        p, u: null, bad: false,
        ready(wait) {
          if (this.u) return true; if (this.bad) return false;
          if (!wait && g === gl && par && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
          if (!g.getProgramParameter(p, g.LINK_STATUS)) { this.bad = true; console.warn('Shader:', ss.map(s => g.getShaderInfoLog(s)).join(' ') || g.getProgramInfoLog(p)); return false; }
          this.u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS);
          for (let i = 0; i < n; i++) { const nm = g.getActiveUniform(p, i).name.replace('[0]', ''); this.u[nm] = g.getUniformLocation(p, nm); }
          return true;
        }
      };
    }
    const tri = g => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); return b; };

    const dye1 = build(g1, QUAD_VS, DYE_FS); if (!dye1.ready(true)) return null;
    tri(g1); g1.enableVertexAttribArray(0); g1.vertexAttribPointer(0, 2, g1.FLOAT, false, 0, 0);

    const dye2 = build(gl, QUAD_VS, DYE_FS), copy = build(gl, QUAD_VS, COPY_FS), flaskP = build(gl, QUAD_VS, FLASK_FS), beadP = build(gl, BEAD_VS, BEAD_FS);
    const solid = {};
    let queue = Object.keys(THINGS), wait = null;
    const more = () => { // one at a time, so the page never stutters while they compile
      if (wait && !wait.ready() && !wait.bad) return; wait = null;
      if (flaskP.u && queue.length) { const k = queue.shift(); wait = solid[k] = build(gl, QUAD_VS, THINGS[k]); }
    };

    const vaoTri = gl.createVertexArray(); gl.bindVertexArray(vaoTri); tri(gl); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function tex(src, mip) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!(src && src.flip));
      if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src.img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mip === 'loop' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      if (mip && src) { gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
      return t;
    }
    const target = () => { const t = tex(null), f = gl.createFramebuffer(); return { t, f, w: 0, h: 0, fit(w, h) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); } }; };
    const dyeT = target(), sceneT = target();
    const LV = [-.9, -.52, -.2, .09, .34];
    const codeT = tex({ img: codeSheet() }, 'loop'); let markT = tex({ img: markSheet(LV), flip: true }, true), shotT = tex({ img: new ImageData(2, 2) });
    document.fonts.load('800 60px Anybody').then(() => { if (gl.isContextLost()) return; markT = tex({ img: markSheet(LV), flip: true }, true); }).catch(() => {});

    // Drops: place them once as a ring, once as open space
    const tall = innerWidth < innerHeight, NB = small() ? 74 : 150, inst = new Float32Array(NB * 12);
    { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < NB; i++) {
        const a = r() * TAU, q = 1.04 + r() ** 1.6 * .8, z = r() * 1.5 - .9, big = r() ** 5;
        inst.set([Math.cos(a) * q * (tall ? .56 : 1.75), Math.sin(a) * q * (tall ? 1.06 : 1), z, .012 + big * .085 + r() * .014, (r() * 5 - 2.5) * (tall ? .3 : 1), r() * 2.7 - 1.35, z, .01 + big * .05 + r() * .012, r(), r(), r(), r()], i * 12);
      } }
    const vaoB = gl.createVertexArray(); gl.bindVertexArray(vaoB);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const instB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, instB); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.STATIC_DRAW);
    let beadBound = false;

    let W = 1, H = 1, dpr = 1, lastDye = '', q = small() ? .8 : 1, slow = 0, quick = 0, prev = 0, off = false;
    function size() {
      const r = cs.getBoundingClientRect(); W = r.width || innerWidth; H = r.height || innerHeight;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cs.width = Math.round(W * dpr); cs.height = Math.round(H * dpr);
      const k = small() ? .5 : .36; cd.width = Math.max(2, Math.round(W * k)); cd.height = Math.max(2, Math.round(H * k)); lastDye = '';
    }
    size();
    // Slower chip, fewer pixels; if even that is too much, leave the objects out
    function pace(now) {
      const d = now - prev; prev = now; if (d > 250 || d <= 0) return;
      if (d > 23) { slow += d > 45 ? 3 : 1; quick = 0; } else { quick++; slow = Math.max(0, slow - .34); }
      if (slow > 14) { slow = 0; if (q > .36) q *= .8; else if (d > 60) { off = true; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
      else if (quick > 400 && q < 1) { q = Math.min(1, q * 1.12); quick = 0; }
    }
    const lin = c => c.map(v => Math.pow(v, 2.2));
    const mat = (yaw, tilt, roll) => { // world to object
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(tilt), sx = Math.sin(tilt), cz = Math.cos(roll), sz = Math.sin(roll);
      const mul = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
      return mul(mul([cy, 0, sy, 0, 1, 0, -sy, 0, cy], [1, 0, 0, 0, cx, -sx, 0, sx, cx]), [cz, -sz, 0, sz, cz, 0, 0, 0, 1]); // row-major object to world
    };
    let page = [1, 1, 1];

    // Draw one object into its own buffer at a resolution the chip can hold, then place it
    function pass(P, box, dens, setup) {
      const x0 = Math.max(0, Math.floor(box[0])), y0 = Math.max(0, Math.floor(box[1])), x1 = Math.min(W, Math.ceil(box[2])), y1 = Math.min(H, Math.ceil(box[3]));
      if (x1 - x0 < 4 || y1 - y0 < 4) return;
      const w = Math.round((x1 - x0) * dens), h = Math.round((y1 - y0) * dens); sceneT.fit(w, h);
      gl.bindVertexArray(vaoTri); gl.bindFramebuffer(gl.FRAMEBUFFER, sceneT.f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(P.p);
      const u = P.u; gl.uniform2f(u.uReg, x0, y0); gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uDens, w / (x1 - x0)); gl.uniform2f(u.uView, W, H); gl.uniform3fv(u.uPage, page);
      setup(u); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const vx = Math.round(x0 * dpr), vy = Math.round((H - y1) * dpr), vw = Math.round((x1 - x0) * dpr), vh = Math.round((y1 - y0) * dpr);
      gl.viewport(vx, vy, vw, vh); gl.useProgram(copy.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneT.t); gl.uniform1i(copy.u.uTex, 0); gl.uniform4f(copy.u.uBox, vx, vy, vw, vh); gl.uniform2f(copy.u.uPx, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const bind = (u, t, i) => { if (!u) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };

    return {
      size, LV,
      get w() { return W; }, get h() { return H; }, get q() { return q; }, get off() { return off; }, set q(v) { q = v; },
      has: k => k === 'flask' ? flaskP.ready() : !!(solid[k] && solid[k].ready()),
      shot(img) { shotT = tex({ img, flip: true }, true); },
      drawDye(a, b, p, o, t) {
        // The dye only needs redrawing while it moves, plus a slow drift
        const mixd = a.map((v, i) => v + (b[i] - v) * p); page = lin(mixd);
        const key = [a, b, p.toFixed(4), Math.floor(t * 12)].join();
        if (key === lastDye) return; lastDye = key;
        const put = (g, D, w, h) => { g.viewport(0, 0, w, h); g.useProgram(D.p); g.uniform2f(D.u.uR, w, h); g.uniform2f(D.u.uO, o[0], 1 - o[1]); g.uniform3fv(D.u.uA, a); g.uniform3fv(D.u.uB, b); g.uniform1f(D.u.uP, p); g.uniform1f(D.u.uT, t); g.drawArrays(g.TRIANGLES, 0, 3); };
        put(g1, dye1, cd.width, cd.height);
        if (dye2.ready()) { dyeT.fit(Math.max(2, cd.width >> 1), Math.max(2, cd.height >> 1)); gl.bindVertexArray(vaoTri); gl.bindFramebuffer(gl.FRAMEBUFFER, dyeT.f); gl.disable(gl.BLEND); put(gl, dye2, dyeT.w, dyeT.h); gl.enable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      },
      pace,
      begin(now) {
        more(); if (off) return false;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cs.width, cs.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        return copy.ready() && dye2.ready();
      },
      flask(s) { // s: x, y, px, alpha, t, lv[5], top, cols, tint, stir, rip, fizz, pour, up, yaw, roll, codeC
        if (!flaskP.ready() || s.alpha < .01) return;
        const k = s.px, dens = Math.min(dpr, 1.7) * q, top = s.pour[2] > 0 ? 0 : s.y - k * 1.3;
        pass(flaskP, [s.x - k * 1.25, top, s.x + k * 1.7, s.y + k * 1.6], dens, u => {
          gl.uniform2f(u.uPos, s.x, s.y); gl.uniform1f(u.uScale, k); gl.uniform1f(u.uT, s.t % 1000); gl.uniform1f(u.uAlpha, s.alpha);
          const m = mat(0, s.tilt, s.roll); gl.uniformMatrix3fv(u.uM, false, m); // column-major upload of object-to-world is world-to-object
          const up = [m[3], m[4], m[5]], a = [up[0] + s.up[0], up[1], up[2] + s.up[1]], n = Math.hypot(...a); gl.uniform3f(u.uUp, a[0] / n, a[1] / n, a[2] / n);
          gl.uniform1fv(u.uLv, s.lv); gl.uniform1f(u.uTop, s.top); gl.uniform3fv(u.uCol, s.cols.flatMap(lin)); gl.uniform4fv(u.uTint, s.tint); gl.uniform3fv(u.uCodeC, s.codeC.flatMap(lin));
          gl.uniform1f(u.uStir, s.stir); gl.uniform1f(u.uRip, s.rip); gl.uniform1f(u.uFizz, s.fizz); gl.uniform1f(u.uYaw, s.yaw); gl.uniform1f(u.uCodeA, s.code); gl.uniform3fv(u.uPour, s.pour); gl.uniform1i(u.uPourI, s.pourI || 0);
          bind(u.uDye, dyeT.t, 0); bind(u.uCode, codeT, 1); bind(u.uMark, markT, 2);
        });
      },
      solid(k, s) { // s: x, y, px, alpha, t, melt, open, yaw, tilt, roll
        const P = solid[k]; if (!P || !P.ready() || s.alpha < .01 || s.px < 2) return;
        const r = s.px, dens = Math.min(dpr, 1.6) * q;
        pass(P, [s.x - r * 1.5, s.y - r * 1.45, s.x + r * 1.95, s.y + r * 1.95], dens, u => {
          gl.uniform2f(u.uPos, s.x, s.y); gl.uniform1f(u.uScale, r); gl.uniform1f(u.uT, s.t % 1000); gl.uniform1f(u.uAlpha, s.alpha);
          gl.uniformMatrix3fv(u.uM, false, mat(s.yaw, s.tilt, s.roll || 0)); gl.uniform1f(u.uMelt, s.melt); gl.uniform1f(u.uOpen, s.open);
          bind(u.uCode, codeT, 0); bind(u.uShot, shotT, 1);
        });
      },
      beads(s) { // s: x, y, px, mode, alpha, t, gather, tx, ty, mx, my, drift, tint
        if (!beadP.ready() || s.alpha < .01) return;
        gl.bindVertexArray(vaoB); gl.useProgram(beadP.p);
        if (!beadBound) { beadBound = true; gl.bindBuffer(gl.ARRAY_BUFFER, instB); ['aA', 'aB', 'aR'].forEach((n, i) => { const l = gl.getAttribLocation(beadP.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cs.width, cs.height); const u = beadP.u;
        gl.uniform2f(u.uView, W, H); gl.uniform2f(u.uC, s.x, s.y); gl.uniform1f(u.uS, s.px); gl.uniform1f(u.uMode, s.mode); gl.uniform1f(u.uT, s.t % 1000); gl.uniform1f(u.uGather, s.gather); gl.uniform2f(u.uTo, s.tx, s.ty); gl.uniform2f(u.uMouse, s.mx, s.my);
        gl.uniform1f(u.uAl, s.alpha); gl.uniform1f(u.uDrift, s.drift); gl.uniform3fv(u.uPage, page); gl.uniform3fv(u.uTintB, lin(s.tint));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NB);
      }
    };
  }

  window.LabThings = THINGS; window.LabSolid = SOLID;
  window.Lab = function () { try { return Lab(); } catch (e) { console.warn('Drawing is off:', e.message); return null; } };
})();
