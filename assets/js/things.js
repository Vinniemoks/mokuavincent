/* The objects in the story, each written as a distance formula plus how its surface behaves.
   lab.js lights them, casts their shadows and melts one into the next. */
(function () {
  'use strict';
  const T = window.LabThings, solid = window.LabSolid;
  if (!T) return;

  /* ---------- Bank counter: stacked coins, one still spinning ---------- */
  T.coins = solid(`
const float R=.34,H=.074;
float coin(vec3 r){
  float l=length(r.xz),d=cyl(r,R,H-.003,.014),a=atan(r.x,r.z);
  float f=smoothstep(R-.045,R-.062,l)*.011;
  vec2 v=vec2(abs(r.x),r.z);vec2 a0=vec2(0.,.12),b0=vec2(.115,-.13)-a0,q=v-a0;
  float seg=length(q-b0*clamp(dot(q,b0)/dot(b0,b0),0.,1.));
  f-=.01*smoothstep(.034,.022,seg)+.007*smoothstep(.011,.004,abs(l-R*.7));
  return d+f*step(H*.6,abs(r.y))+.0035*(.5+.5*cos(a*44.))*smoothstep(R-.012,R-.002,l);
}
float stack(vec3 p,vec2 c,float n,float s){
  vec3 q=p-vec3(c.x,-.74,c.y);float far=cyl(q-vec3(0.,n*H,0.),R+.05,n*H,0.);if(far>.1)return far+.01;
  float f=q.y/(2.*H),k=clamp(floor(f),0.,n-1.),d=1e3;
  for(float j=0.;j<2.;j++){float i=clamp(k+j*(fract(f)>.5?1.:-1.),0.,n-1.);vec2 o=(vec2(hash(vec2(i,s)),hash(vec2(s,i+3.)))-.5)*.045;
    vec3 r=q-vec3(o.x,(2.*i+1.)*H,o.y);r.xz*=rot(i*1.7+s);d=min(d,coin(r));}
  return d;
}
vec3 spin(vec3 p){vec3 r=p-vec3(-.3,-.74+R*.985,.66);r.xz*=rot(uT*2.6);r.xy*=rot(1.5708+.12*sin(uT*2.6));return r;}
vec2 map(vec3 p){
  float d=min(stack(p,vec2(-.66,-.02),4.,1.),min(stack(p,vec2(.08,-.2),8.,5.),stack(p,vec2(.74,.1),6.,9.)));
  return un(vec2(d*.8,1.),vec2(coin(spin(p))*.8,2.));
}`, `
Mat paint(vec3 p,vec3 n,float id){
  float w=hash(floor(p.xz*170.))*.05+hash(floor(p.xy*90.))*.04;
  return Mat(vec3(.80,.82,.85)-w,1.,.17+w*.6,0.,vec3(0.));
}`, 1.42);

  /* ---------- Chemistry lab: benzene, from a model kit ---------- */
  T.molecule = solid(`
vec2 map(vec3 p){
  float a=atan(p.x,p.y),k=floor(a/1.047198+.5);vec3 q=p;q.xy=rot(-k*1.047198)*q.xy;
  float side=q.x>0.?0.:-1.,odd=mod(k+side+12.,2.);
  vec2 d=vec2(length(q-vec3(0.,.56,0.))-.178,1.);
  d=un(d,vec2(length(q-vec3(0.,1.04,0.))-.12,2.));
  d=un(d,vec2(cap(q,vec3(0.,.6,0.),vec3(0.,1.,0.),.034),3.));
  q.x=abs(q.x);vec3 m=vec3(.2425,.42,0.)-q;vec2 u=vec2(.866,-.5),w=vec2(.5,.866);
  float al=dot(m.xy,u),v=dot(m.xy,w);if(odd>.5)v=abs(v)-.062;
  float b=max(length(vec2(v,m.z))-(odd>.5?.028:.034),abs(al)-.24);
  return un(d,vec2(b,3.));
}`, `
Mat paint(vec3 p,vec3 n,float id){
  if(id<1.5)return Mat(vec3(.018,.018,.024),0.,.3,1.,vec3(0.));
  if(id<2.5)return Mat(vec3(.86,.88,.9),0.,.3,1.,vec3(0.));
  return Mat(vec3(.86,.88,.9),1.,.08,0.,vec3(0.));
}`, 1.32);

  /* ---------- Writing desk: a steel nib with ink about to fall ---------- */
  T.nib = solid(`
float smax(float a,float b,float k){return -smin(-a,-b,k);}
vec4 leaf(vec3 q){ // across, along, off the plate, half width
  float r=length(vec2(q.x,q.z+.36)),x=atan(q.x,q.z+.36)*.5,y=q.y,t=clamp((y+.98)/.84,0.,1.);
  float w=y<-.14?.335*(1.-pow(1.-t,1.55)):mix(.335,.215,smoothstep(-.14,.34,y));
  return vec4(x,y,r-.5,w);
}
vec3 turn(vec3 p){p.xy=rot(-.6)*p.xy;return p-vec3(0.,.02,0.);}
vec2 map(vec3 p){
  vec3 q=turn(p);vec4 f=leaf(q);
  float d=smax(abs(f.z)-.015,max((abs(f.x)-f.w)*.72,max(-f.y-.985,f.y-.5)),.012);
  d=max(d,-max(abs(f.x)-.0058,max(f.y+.24,-f.y-1.1)));
  d=max(d,-(length(vec2(f.x,f.y+.22))-.05));
  vec2 o=vec2(d*.8,1.);
  float fin=.012*smoothstep(-.6,.6,sin(q.y*62.))*step(q.y,.2);
  o=un(o,vec2((cap(q*vec3(1.,1.,1.25),vec3(0.,-.6,-.02),vec3(0.,.4,-.13),.1+.05*smoothstep(-.6,.2,q.y))-fin)*.7,2.));
  vec3 s=q-vec3(0.,.86,-.1);
  o=un(o,vec2(cyl(s,.275+.022*cos(s.y*3.2),.44,.05),3.));
  o=un(o,vec2(length(vec2(length(s.xz)-.276,s.y+.41))-.03,4.));
  vec3 tip=vec3(0.,-.985,.135);float hang=.5+.5*sin(uT*1.1);
  vec3 dn=vec3(-.565,-.825,0.);dn.xy=rot(-.6)*vec2(0.,-1.);
  o=un(o,vec2(smin(length(q-tip-dn*(.02+.05*hang))-.036-.018*hang,length(q-tip)-.022,.05),5.));
  return o;
}`, `
Mat paint(vec3 p,vec3 n,float id){
  if(id<1.5){vec4 f=leaf(turn(p));
    float in1=smoothstep(.052,.06,f.w-abs(f.x))*step(f.y,.3),ln=smoothstep(.007,.003,abs(f.w-abs(f.x)-.056))*step(f.y,.3);
    float ch=smoothstep(.007,.003,abs(abs(f.x)+abs(f.y-.12)*.9-.12));
    vec3 c=mix(vec3(.88,.9,.93),vec3(.34,.37,.44),in1);c*=1.-.75*max(ln,ch*in1);
    return Mat(c,1.,mix(.07,.2,in1),0.,vec3(0.));}
  if(id<2.5)return Mat(vec3(.016),0.,.42,.25,vec3(0.));
  if(id<3.5)return Mat(vec3(.014,.014,.02),0.,.25,1.,vec3(0.));
  if(id<4.5)return Mat(vec3(.9,.92,.95),1.,.05,0.,vec3(0.));
  return Mat(vec3(.006,.045,.4),0.,.1,1.,vec3(0.));
}`, 1.42);

  /* ---------- Classroom: an open book, a page turning ---------- */
  T.book = solid(`
float hill(float x){return (.03+.1*(1.-x)+.135*exp(-pow((x-.3)/.33,2.)))*(.3+.7*smoothstep(0.,.17,x));}
vec3 lay(vec3 p){p.y+=.04;p.yz=rot(-.98)*p.yz;return p+vec3(0.,0.,.1);}
float turnP(){return fract(uT*.16);}
vec3 leafP(vec3 q){ // the turning page in its own polar frame: along, off, visible
  float k=smoothstep(.0,.55,turnP()),ph=mix(.17,2.97,k);vec2 v=vec2(q.x,q.z-.075);float r=length(v),th=atan(v.y,v.x);if(th<-1.6)th+=6.2832;
  float want=ph-.95*sin(ph)*(r/.92)*(r/.92)+.35*sin(ph)*(1.-r/.92);
  return vec3(r,(th-want)*r,sin(ph));
}
vec2 map(vec3 p){
  vec3 q=lay(p);float x=abs(q.x);
  float pg=max((q.z-hill(min(x,.95)))*.74,max(-q.z,max(x-.94,abs(q.y)-.665)));
  vec2 o=vec2(pg,1.);
  o=un(o,vec2(box3(q+vec3(0.,0.,.022),vec3(1.,.72,.022),.016),2.));
  vec3 l=leafP(q);
  o=un(o,vec2(max(abs(l.y)-.0035,max(l.x-.925,abs(q.y)-.66))*.55,3.));
  return o;
}`, `
float words(vec2 u,float s){ // u: 0 to 1 across, down
  float row=floor(u.y*17.),f=fract(u.y*17.);if(row<1.||row>15.)return 0.;
  float cut=hash(vec2(row,s))>.8?.55:.95,gap=step(.12,fract(u.x*7.+hash(vec2(row,s+2.))*5.+sin(u.x*19.+row)*.3));
  return step(.3,f)*step(f,.62)*step(.09,u.x)*step(u.x,.93*cut)*gap;
}
float edge(vec2 p,vec2 a,vec2 b){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.));}
Mat paint(vec3 p,vec3 n,float id){
  vec3 q=lay(p);
  if(id>1.5&&id<2.5)return Mat(vec3(.012,.07,.42)*(1.+.25*sin(q.x*260.)*sin(q.y*260.)),0.,.75,0.,vec3(0.));
  vec3 paper=vec3(.86,.86,.83);float ink=0.;vec3 tint=vec3(.02,.02,.035);
  if(id<1.5){float x=abs(q.x);
    if(q.z<hill(min(x,.94))-.012)return Mat(paper*(.62+.3*step(.4,fract(q.z*95.))),0.,.8,0.,vec3(0.));
    vec2 u=vec2(q.x>0.?x/.94:1.-x/.94,.5-q.y/1.32);
    if(q.x>0.){ // Pythagoras, as on the Royal Home School site
      vec2 a=vec2(.34,.44),b=vec2(.34,.2),c=vec2(.66,.44);
      float e=min(edge(u,a,b),min(edge(u,b,c),edge(u,c,a)));
      if(u.y<.52){ink=smoothstep(.0085,.005,e);tint=vec3(.02,.09,.62);}else ink=words(u,3.);
    }else ink=words(u,8.);
  }else{vec3 l=leafP(q);ink=words(vec2(l.x/.93,.5-q.y/1.32),5.);}
  return Mat(mix(paper,tint,ink*.86),0.,.72,0.,vec3(0.));
}`, 1.35);

  /* ---------- Back office: the scale at a meat counter ---------- */
  T.scale = solid(`
float swing(){return -.62+.5*exp(-fract(uT*.11)*9.)*sin(fract(uT*.11)*62.)+.03*sin(uT*1.3);}
vec2 map(vec3 p){
  vec3 q=p-vec3(0.,.2,0.);
  vec2 o=vec2(max(cyl(q.xzy,.6,.13,.04),-cyl((q-vec3(0.,0.,.12)).xzy,.535,.06,.01)),1.);
  o=un(o,vec2(length(vec2(length(q.xy)-.578,q.z-.125))-.036,2.));
  vec3 h=p-vec3(0.,1.0,0.);o=un(o,vec2(length(vec2(length(h.xy)-.1,h.z))-.026,2.));
  o=un(o,vec2(cyl(p-vec3(0.,.85,0.),.045,.07,.01),2.));
  vec3 r=q-vec3(0.,0.,.108);r.xy*=rot(swing());
  float w=mix(.026,.008,smoothstep(-.12,.44,r.y));
  o=un(o,vec2(max(abs(r.x)-w,max(abs(r.y-.16)-.28,abs(r.z)-.007))*.9,3.));
  o=un(o,vec2(cyl((q-vec3(0.,0.,.115)).xzy,.05,.022,.012),2.));
  vec3 b=p-vec3(0.,.2,0.);
  float bowl=max(abs(length(b)-.985)-.012,b.y+.8);
  bowl=min(bowl,length(vec2(length(b.xz)-.575,b.y+.8))-.022);o=un(o,vec2(bowl,2.));
  vec3 s=vec3(abs(p.x),p.yz);
  o=un(o,vec2(min(cap(s,vec3(0.,-.42,0.),vec3(.57,-.6,0.),.013),min(cap(p,vec3(0.,-.42,0.),vec3(0.,-.6,-.57),.013),cap(p,vec3(0.,-.36,0.),vec3(0.,-.44,0.),.03))),2.));
  return o;
}`, `
Mat paint(vec3 p,vec3 n,float id){
  if(id>2.5)return Mat(vec3(.008,.06,.5),0.,.25,1.,vec3(0.));
  if(id>1.5)return Mat(vec3(.84,.86,.89),1.,.09,0.,vec3(0.));
  vec3 q=p-vec3(0.,.2,0.);float r=length(q.xy);
  if(r<.54&&n.z>.6){
    float a=atan(q.x,q.y),t=a/6.28318*40.,k=abs(fract(t+.5)-.5)*6.28318/40.*r,five=step(abs(mod(floor(t+.5)+40.,5.)),.5);
    float m=smoothstep(five>.5?.0095:.0052,five>.5?.006:.0025,k)*step(five>.5?.4:.445,r)*step(r,.5);
    m=max(m,smoothstep(.006,.003,abs(r-.505)));
    float arc=step(.345,r)*step(r,.372)*step(-2.2,a)*step(a,-.62);
    vec3 c=mix(vec3(.9,.91,.92),vec3(.015),m);c=mix(c,vec3(.02,.14,.72),arc);
    return Mat(c,0.,.4,1.,vec3(0.));
  }
  return Mat(vec3(.78,.8,.82),0.,.3,.9,vec3(0.));
}`, 1.36);

  /* ---------- Code editor: a laptop, with a site he built on the screen ---------- */
  T.browser = solid(`
const vec3 HG=vec3(0.,-.455,-.52);
vec3 lid(vec3 p){vec3 r=p-HG;r.yz=rot(-(uOpen*1.87-1.5708))*r.yz;return r;}
vec2 map(vec3 p){
  vec3 q=p-vec3(0.,-.49,.1);
  float base=box3(q,vec3(1.,.03,.66),.028);
  vec2 kq=q.xz+vec2(0.,.2);
  if(q.y>-.02){float well=box3(q-vec3(0.,.034,-.2),vec3(.88,.014,.33),.01);base=max(base,-well);}
  vec2 o=vec2(base,1.);
  vec2 id=clamp(floor(kq/vec2(.1255,.106)+.5),vec2(-6.,-2.),vec2(6.,2.));vec2 c=kq-id*vec2(.1255,.106);
  float wide=1.;if(id.y>1.5&&abs(id.x)<2.5){c.x=kq.x;wide=5.7;}
  o=un(o,vec2(box3(vec3(c.x,q.y-.026,c.y),vec3(.0555*wide+(wide>1.?-.015:0.),.0095,.0455),.007),2.));
  vec3 r=lid(p);o=un(o,vec2(box3(r-vec3(0.,.64,.0),vec3(1.,.64,.016),.015),3.));
  o=un(o,vec2(max(length((p-HG-vec3(0.,-.004,0.)).yz)-.026,abs(p.x)-.8),4.));
  return o;
}`, `
Mat paint(vec3 p,vec3 n,float id){
  vec3 alu=vec3(.66,.68,.71);
  if(id<1.5){vec3 q=p-vec3(0.,-.49,.1);
    float pad=abs(max(abs(q.x)-.34,abs(q.z-.4)-.19));float e=smoothstep(.006,.002,pad)*step(.5,n.y);
    return Mat(alu*(1.-.5*e),1.,.36,0.,vec3(0.));}
  if(id<2.5)return Mat(vec3(.018,.018,.022),0.,.5,.12,vec3(.01,.014,.024)*uOpen);
  if(id>3.5)return Mat(vec3(.03),0.,.5,0.,vec3(0.));
  vec3 r=lid(p);
  if(r.z>.012&&r.y>.02&&r.y<1.26&&abs(r.x)<.985){
    vec2 u=vec2(r.x/.955*.5+.5,(r.y-.055)/1.17);
    if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){
      vec3 c;
      if(u.x<.36){vec2 v=vec2(u.x/.36*.92+.03,(1.-u.y)*.72+uT*.012);float a=texture(uCode,vec2((2.+clamp(v.x,.01,.99))*.25,v.y)).r;
        vec3 k=mix(vec3(.36,.72,1.),vec3(.5,.95,.72),step(.5,fract(floor(v.y*23.)*.37)));c=mix(vec3(.008,.01,.022),k,a);}
      else c=pow(texture(uShot,vec2((u.x-.36)/.64*.74+.0,u.y)).rgb,vec3(2.2));
      return Mat(vec3(.004),0.,.3,.16,c*1.2*smoothstep(.35,1.,uOpen));}
    return Mat(vec3(.006),0.,.3,.8,vec3(0.));
  }
  return Mat(alu,1.,.36,0.,vec3(0.));
}`, 1.62);

  /* ---------- Contact: a phone that wants picking up ---------- */
  T.handset = solid(`
vec2 map(vec3 p){
  vec3 q=p;q.y+=.62;float a=clamp(atan(q.x,q.y),-.74,.74);
  vec3 c=q-vec3(sin(a),cos(a),0.)*1.05;vec2 e=vec2(dot(c.xy,vec2(sin(a),cos(a))),c.z);
  float d=(length(vec3(e.x*1.25,e.y,length(c.xy-vec2(sin(a),cos(a))*e.x)))-.135)*.8;
  vec3 s=vec3(abs(p.x),p.yz)-vec3(.745,.02,0.);s.xy*=rot(-.36);
  float ear=cyl(s+vec3(0.,.09,0.),.255,.115,.06);
  d=smin(d,ear,.14);
  vec2 o=vec2(d,1.);
  return un(o,vec2(cyl(s+vec3(0.,.205,0.),.2,.018,.012),2.));
}`, `
Mat paint(vec3 p,vec3 n,float id){
  if(id>1.5)return Mat(vec3(.84,.86,.89),1.,.12,0.,vec3(0.));
  return Mat(vec3(.013,.013,.019),0.,.22,1.,vec3(0.));
}`, 1.3);
})();
