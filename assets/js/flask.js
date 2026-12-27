/* The flask: glass, liquid and light, worked out live on the graphics chip.
   It is a formula, not a model or a video. Plain WebGL 2, no libraries. */
(function () {
  'use strict';

  const small = () => innerWidth <= 820;

  /* ================= The camera, and a photographer's studio for the glass to reflect ================= */
  const HEAD = `#version 300 es
precision highp float;out vec4 frag;
uniform vec2 uReg,uRes,uPos;uniform float uDens,uScale,uT,uAlpha;uniform mat3 uM;uniform vec3 uPage,uPool;
const float CAM=6.;const float WALL=1.15;
const vec3 KEY=vec3(-.5207,.6942,.4967);
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float soft(vec3 d,vec3 c,vec3 u,vec2 hs,float s){
  float k=dot(d,c);if(k<=.02)return 0.;
  vec3 v=cross(c,u);vec2 q=vec2(dot(d,u),dot(d,v))/k;
  vec2 e=smoothstep(hs+s,hs-s,abs(q));return e.x*e.y;
}
// r widens the lights, the way a rougher surface blurs what it reflects
vec3 studio(vec3 d,float r){
  vec3 page=pow(uPage,vec3(2.2));
  float up=d.y*.5+.5,s=.05+r*1.1,g=1./(1.+r*2.4);
  vec3 c=page*mix(.5,1.6,smoothstep(.1,.95,up));
  c+=page*.6*smoothstep(-.1,-.95,d.y);
  c*=1.-.62*(1.-r)*smoothstep(.55,.95,abs(d.x))*smoothstep(.75,.2,abs(d.y));
  c+=vec3(.74,.87,1.)*5.2*g*soft(d,normalize(vec3(-.72,.5,.55)),normalize(vec3(.607,0.,.795)),vec2(.27,.62),s);
  c+=vec3(.66,.83,1.)*3.4*g*soft(d,normalize(vec3(.93,.16,.2)),normalize(vec3(-.21,0.,.977)),vec2(.09,.85),s);
  c+=vec3(.8,.9,1.)*2.3*g*soft(d,normalize(vec3(.1,.97,.18)),normalize(vec3(1.,-.1,0.)),vec2(.85,.3),s+.1);
  return c;
}
vec3 show(vec3 c){ // roll the highlights off like film, leave the page colour alone
  vec3 k=max(c-.72,0.);c=min(c,.72)+.28*(1.-exp(-k/.28));
  return pow(max(c,0.),vec3(1./2.2));
}
vec2 where(){return uReg+vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDens;}
`;

  /* ================= The flask ================= */
  const FLASK_FS = HEAD + `
uniform sampler2D uCode,uMark;
uniform vec3 uUp;uniform float uLv[5];uniform vec3 uCol[4];uniform vec4 uTint;
uniform float uTop,uStir,uRip,uFizz,uYaw;uniform vec3 uCodeC[4];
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
// Light crossing a stretch of liquid. The page behind is dark, so nothing much shines through:
// each layer has to scatter its own colour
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
    if(sum<.01)continue;c/=sum;k/=sum;
    vec3 ab=exp(log(max(c,.004))*k*ds);float dn=1.-exp(-k*ds*1.5);
    acc+=tr*dn*c*(.74+.5*smoothstep(-.9,.4,h)+.4*smoothstep(.25,-.7,p.x));tr*=mix(vec3(1.-dn),ab,.35);
  }
}
float pr;
// The page is a dark wall with one pool of light on it, behind the flask. The same pool is drawn in site.css
vec3 wall(vec2 w){return pow(mix(uPage,uPool,exp(-dot(w,w)/2.25)),vec3(2.2));}
vec3 backdrop(vec3 p,vec3 d){ // d in the flask's own frame
  vec3 wp=p*uM,wd=d*uM;
  float k=smoothstep(.2,.8,-wd.z);vec3 e=min(studio(wd,.3),vec3(.7))*.6;
  if(k<=0.)return e;
  vec2 w=wp.xy+wd.xy/max(-wd.z,.1)*(wp.z+WALL);w*=CAM/(CAM+WALL);
  vec3 c=wall(w);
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
    float d=bodyO(vec2(abs(g.x),g.y));dark=.42*smoothstep(.2,-.42,d);
    float R=max(.66-g.y*.52,.12),h=dot(vec3(g,0.),uUp);
    float in1=smoothstep(uTop+.12,uTop-.16,h)*smoothstep(-1.,-.74,g.y);
    vec3 cc=uCol[0];for(int k=1;k<4;k++)cc=mix(cc,uCol[k],smoothstep(uLv[k]-.07,uLv[k]+.07,h)*step(.004,uLv[k+1]-uLv[k]));
    float core=in1*(exp(-pow(g.x/R,2.)*5.)*.75+.8*exp(-pow((g.x-R*.55)/(R*.13),2.)));
    light=mix(cc,vec3(1.),.2)*core*.09;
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
          acc+=vec3(.93,.95,.97)*(.5+.55*max(dot(wn,KEY),0.)+.2*wn.y)*m*.95;tr*=1.-m*.95;
        }
      }
      if(F>.995){rd=rf;if(ev>5)break;}
      else{
        vec3 e=studio(rf*uM,first?0.:.3);if(!first)e=min(e,vec3(.55)); // dim inner reflections, or they sparkle on a dark page
        if(first)acc+=vec3(.5,.7,.95)*(.05*pow(1.-ci,1.5)+.55*pow(1.-ci,5.)); // light along the edge, the way glass is lit against black
        acc+=tr*F*e*(first?1.:med<.5||nx<.5?.62:.3);
        tr*=1.-F;rd=normalize(refract(rd,n,eta));med=nx;
        if(nx>1.5&&!wet){wet=true;float h=dot(p,uUp);
          if(p.z>0.){float clear=smoothstep(-.26,-.42,atan(p.x,p.z)-uYaw); // the source code of each layer, seen through the glass
            int j=layerAt(h);float R=max(length(p.xz),.05),x=asin(clamp(p.x/R,-.98,.98))*R*.86;
            vec2 uv=vec2(x*.6+.5,-p.y*.6+.5+uT*.011);
            float a=uv.x<.01||uv.x>.99?0.:texture(uCode,vec2((float(j)+uv.x)*.25,uv.y)).r;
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
  vec3 bg=med>.5?wall(vec2(0.))*1.5:backdrop(p,rd);
  vec3 c=acc+tr*bg;
  vec3 oC=show(c)+(hash(gl_FragCoord.xy+fract(uT))-.5)*.006;
  frag=vec4(oC*cov+light*(1.-cov),cov+dark*(1.-cov))*uAlpha;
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

  /* ================= Pictures drawn once, used by the shader ================= */
  const CODE = [
    ['<!DOCTYPE html>', '<html lang="en">', '<main>', '  <section id="top">', '    <h1>Vincent Mokua</h1>', '    <p>Websites, online', '      shops and web', '      apps</p>', '    <a href="#work">', '      See the work', '    </a>', '  </section>', '  <section id="work">', '    <h2>Four sites.', '      All live.</h2>', '    <article>', '      <h3>Elite Tours', '      </h3>', '    </article>', '  </section>', '  <form id="form">', '  </form>', '</main>'],
    [':root {', '  --deep: #0F2238;', '  --paper: #F4F6F8;', '  --steel: #E3E9EE;', '}', '.hero {', '  display: grid;', '  min-height: 100svh;', '}', 'h1 {', '  font-size: 8.3vw;', '  line-height: .98;', '}', '.case {', '  display: grid;', '  column-gap: 72px;', '}', '@media (max-width:', '  820px) {', '  .case { grid-template-', '    columns: 1fr; }', '}'],
    ['const flask = Flask(', '  canvas);', 'addEventListener(', "  'pointermove', e => {", '    mouse.x = e.clientX;', '    lean(mouse.x);', '});', '', 'function frame(now) {', '  const t = now / 1000;', '  yaw = lerp(yaw,', '    mouse.x, .05);', '  flask.draw({ t, yaw,', '    levels });', '  requestAnimationFrame(', '    frame);', '}', '', "form.onsubmit = send;", '', 'frame(0);'],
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
      const y = Y(tops[i + 1]), big = [215, 232, 262, 330][i], fs = [46, 50, 55, 54][i];
      g.fillRect(512 - big / 2, y - 3, big, 6);
      const lo = Y(tops[i]); for (let k = i === 3 ? 2 : 1; k < 4; k++) g.fillRect(512 - big / 2, y + (lo - y) * k / 4 - 2, big * .3, 4);
      g.save(); g.translate(512 + big / 2, y + fs * .8); g.scale([.72, .84, 1.06, 1.3][i], 1); g.textAlign = 'right'; g.font = `700 ${fs}px "Atkinson Next", sans-serif`; g.fillText(w, 0, 0); g.restore();
    });
    return c;
  }

  /* ================= GL ================= */
  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const LEVELS = [-.9, -.52, -.2, .09, .34]; // where each layer ends, in flask units

  function start(canvas) {
    if (window.Pace.weak) return null;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile');
    function build(fs) { // start compiling now, ask later, so the page never stutters
      const p = gl.createProgram();
      const parts = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      return {
        p, u: null, bad: false,
        ready() {
          if (this.u) return true; if (this.bad) return false;
          if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.bad = true; console.warn('Flask:', parts.map(s => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p)); return false; }
          this.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
          for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); this.u[nm] = gl.getUniformLocation(p, nm); }
          return true;
        }
      };
    }
    const glass = build(FLASK_FS), copy = build(COPY_FS);

    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    function picture(img, flip, loop) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, loop ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic'); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    }
    const code = picture(codeSheet(), false, true); let marks = picture(markSheet(LEVELS), true, false);
    document.fonts.load('700 50px "Atkinson Next"').then(() => { if (!gl.isContextLost()) marks = picture(markSheet(LEVELS), true, false); }).catch(() => {});

    // The flask is drawn here first, at a resolution the chip can hold, then placed on the page
    const shot = gl.createTexture(), frame = gl.createFramebuffer(); let sw = 0, sh = 0;
    gl.bindTexture(gl.TEXTURE_2D, shot); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    function fit(w, h) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame); if (w === sw && h === sh) return; sw = w; sh = h;
      gl.bindTexture(gl.TEXTURE_2D, shot); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shot, 0);
    }

    let W = 1, H = 1, dpr = 1, off = false; const pace = window.Pace(small() ? .8 : 1, .36);
    const lin = c => c.map(v => Math.pow(v, 2.2));
    const turn = (tilt, roll) => { // object to world, row by row
      const cx = Math.cos(tilt), sx = Math.sin(tilt), cz = Math.cos(roll), sz = Math.sin(roll);
      return [cz, -sz, 0, cx * sz, cx * cz, -sx, sx * sz, sx * cz, cx];
    };
    const bind = (u, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };

    return {
      LEVELS,
      get off() { return off; },
      ready: () => glass.ready() && copy.ready(),
      size() {
        const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      },
      pace(now) { // slower chip, fewer pixels; if even that is too much, leave the flask out
        if (pace.step(now)) off = true;
      },
      clear() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      draw(s) { // x, y, px: where and how big. levels, top: how full. lean: which way the liquid tips
        const k = s.px, x0 = Math.max(0, Math.floor(s.x - k * 1.25)), y0 = Math.max(0, Math.floor(s.y - k * 1.3)), x1 = Math.min(W, Math.ceil(s.x + k * 1.7)), y1 = Math.min(H, Math.ceil(s.y + k * 1.6));
        this.clear(); if (x1 - x0 < 4 || y1 - y0 < 4) return;
        const dens = Math.min(dpr, 1.7) * pace.q, w = Math.round((x1 - x0) * dens), h = Math.round((y1 - y0) * dens);
        fit(w, h); gl.viewport(0, 0, w, h); gl.useProgram(glass.p);
        const u = glass.u, m = turn(s.tilt, s.roll), a = [m[3] + s.lean, m[4], m[5] + s.lean * .3], n = Math.hypot(...a);
        gl.uniform2f(u.uReg, x0, y0); gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uDens, w / (x1 - x0)); gl.uniform2f(u.uPos, s.x, s.y); gl.uniform1f(u.uScale, k);
        gl.uniform1f(u.uT, s.t % 1000); gl.uniform1f(u.uAlpha, s.alpha); gl.uniform3fv(u.uPage, s.page); gl.uniform3fv(u.uPool, s.pool);
        gl.uniformMatrix3fv(u.uM, false, m); gl.uniform3f(u.uUp, a[0] / n, a[1] / n, a[2] / n); // uploaded by columns, which makes it world to object
        gl.uniform1fv(u.uLv, s.levels); gl.uniform1f(u.uTop, s.levels[4]); gl.uniform3fv(u.uCol, s.colours.flatMap(lin)); gl.uniform4fv(u.uTint, s.tint); gl.uniform3fv(u.uCodeC, s.ink.flatMap(lin));
        gl.uniform1f(u.uStir, s.stir); gl.uniform1f(u.uRip, s.ripple); gl.uniform1f(u.uFizz, s.fizz); gl.uniform1f(u.uYaw, s.yaw);
        bind(u.uCode, code, 0); bind(u.uMark, marks, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const vx = Math.round(x0 * dpr), vy = Math.round((H - y1) * dpr), vw = Math.round((x1 - x0) * dpr), vh = Math.round((y1 - y0) * dpr);
        gl.viewport(vx, vy, vw, vh); gl.useProgram(copy.p); bind(copy.u.uTex, shot, 0); gl.uniform4f(copy.u.uBox, vx, vy, vw, vh); gl.uniform2f(copy.u.uPx, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  window.Flask = canvas => { try { return start(canvas); } catch (e) { console.warn('The flask is off:', e.message); return null; } };
})();

/* Where it stands: beside the story it comes from, in a pool of light. motion.js fetches this file when About is near. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), about = $('.about'), lab = $('.lab'), canvas = $('#flask'), flask = window.Flask(canvas);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const gone = () => { canvas.remove(); about.classList.add('nolab'); };
  if (!flask) { gone(); return; }
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; gone(); });

  const css = getComputedStyle(document.documentElement), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), colour = k => rgb(css.getPropertyValue(k).trim());
  // From the bottom: HTML is clear water, then CSS, JavaScript and the server settle on top of it
  const LOOK = {
    page: colour('--deep'), pool: colour('--pool'), colours: ['#5C7C9B', '#1F4FA3', '#2F74D6', '#5FA0F0'].map(rgb),
    tint: [.32, 2.4, 2.4, 2.4], ink: ['#D5E0EA', '#FFFFFF', '#FFFFFF', '#FFFFFF'].map(rgb), alpha: 1, roll: 0
  };
  function filled(n) { // the first n layers poured on top of the HTML
    const L = flask.LEVELS, out = [L[0], L[1]]; for (let i = 1; i < 4; i++) out.push(out[i] + (L[i + 1] - L[i]) * clamp(n - i + 1)); return out;
  }
  let at = {};
  function place() {
    flask.size(); const w = lab.clientWidth, h = lab.clientHeight, px = Math.min(w * .37, h * .415); at = { px, x: w / 2, y: h / 2 - px * .035 };
    const a = about.getBoundingClientRect(), b = lab.getBoundingClientRect(); // the page draws the same pool of light, so the glass can bend it
    about.style.setProperty('--x', b.left - a.left + at.x + 'px'); about.style.setProperty('--y', b.top - a.top + at.y + 'px'); about.style.setProperty('--r', px + 'px');
  }
  if (!document.documentElement.classList.contains('motion')) { // no movement: one picture of the full flask
    const draw = () => { if (lost) return; if (flask.off) { gone(); return; } if (!flask.ready()) { requestAnimationFrame(draw); return; } place(); flask.draw({ ...LOOK, ...at, t: 3, levels: flask.LEVELS, lean: 0, stir: 0, ripple: 0, fizz: 0, yaw: .3, tilt: .15 }); };
    addEventListener('resize', draw); draw(); setTimeout(draw, 500); return;
  }

  const mouse = { x: 0, y: 0, dx: 0 };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const x = e.clientX / innerWidth - .5; mouse.dx += x - mouse.x; mouse.x = x; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });
  let near = false, running = false, born = 0, yaw = 0, tilt = 0, lean = 0, speed = 0, push = 0, stirred = 0, count = 0, y0 = scrollY;
  function wake() { if (!running && !lost && !flask.off) { running = true; requestAnimationFrame(frame); } }
  function frame(now) {
    if (!near || lost) { running = false; return; }
    if (flask.off) { running = false; gone(); return; }
    requestAnimationFrame(frame);
    if (!flask.ready()) return;
    const t = now / 1000; if (!born) { born = t; place(); }
    const age = t - born, pour = clamp((age - .5) / 4.6), fill = ease(pour);
    flask.pace(now);
    // The liquid leans against whatever moves the glass, the mouse or the page, then settles
    const dy = (scrollY - y0) / innerHeight; y0 = scrollY;
    push = lerp(push, clamp(mouse.dx + dy * .3, -.05, .05) * 2.4, .3); mouse.dx = 0;
    speed += (-lean * 70 - speed * 3.4) * .0166 - push * .5; lean = clamp(lean + speed * .0166, -.16, .16);
    yaw = lerp(yaw, mouse.x, .05); tilt = lerp(tilt, mouse.y, .05);
    if (age < 6 || Math.abs(speed) > .004 || Math.abs(yaw - mouse.x) > .002) stirred = now;
    if (now - stirred > 1500 && !window.Pace.saving() && ++count & 1) return; // when nobody is moving anything, half the frames are enough
    flask.draw({
      ...LOOK, ...at, t, levels: filled(fill * 3), lean, alpha: ease(clamp(age / .9)), stir: .1 * Math.sin(pour * Math.PI),
      ripple: Math.max(.7 * Math.sin(pour * Math.PI), Math.min(.6, Math.abs(speed) * .4)), fizz: .55 * fill,
      yaw: .32 + yaw * .5 + Math.sin(t * .3) * .05, tilt: .15 + tilt * .1
    });
  }
  // Until someone scrolls, a filled one stands there; then it is poured as it comes into view
  const wait = shown => { if (born || lost || flask.off) return; if (!flask.ready()) { if (shown) setTimeout(() => wait(!scrollY), 200); return; } place(); flask.draw({ ...LOOK, ...at, t: 3, levels: filled(3), lean: 0, alpha: +shown, stir: 0, ripple: 0, fizz: .55, yaw: .32, tilt: .15 }); };
  if (!scrollY) { wait(true); addEventListener('scroll', () => wait(false), { passive: true, once: true }); }
  let timer; const later = () => { clearTimeout(timer); timer = setTimeout(place, 100); };
  addEventListener('resize', later); $('.background').addEventListener('toggle', later); place(); document.fonts.ready.then(place);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); }, { threshold: .15 }).observe(lab);
})();
