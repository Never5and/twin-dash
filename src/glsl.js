// Radiance, visibility and per-seat projection. +Z is forward on this circuit.
const glHeader=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
precision highp sampler2DArray;
uniform vec3 uEye,uFog,uSun,uHue,uPaint;
uniform vec4 uProj,uRoad,uWheel,uMotion,uSkyInfo,uFocus,uCharge,uShell,uTires;
uniform vec2 uViewport,uPitch;
uniform int uWorld,uCar,uHome,uMirror,uTier,uBake;
uniform sampler2D uSky,uPlates,uEnv,uNoise,uPine,uSigns,uMaple,uAirport,uPlanar,uDome;
uniform sampler2DArray uAlbedo,uBumps;
const float pi=3.141592653589793;
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
vec3 linearize(vec3 rgb){return max(rgb*rgb,vec3(.000035));}
vec3 safe(vec3 a){return a*inversesqrt(max(.0000000001,dot(a,a)));}
float pow5(float x){float v=x*x;return v*v*x;}
float seed(vec2 p){vec3 a=fract(p.xyx*vec3(.11369,.13787,.1057));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
vec2 disk(vec3 d){return .509*d.xz/(.741+d.y);}
// Clip z = A * viewZ - B. Share the coefficients with depth reconstruction.
// The rotating cars, contact shadows and their reflections fit in 6..16 m.
// Sprite baking also uses studio lighting, but draws scenery at up to 100 m.
vec2 depthCurve(){
 return uHome==1&&uBake==0?vec2(2.2,19.2):vec2(1.0014,.435);
}
vec3 projectScene(vec3 p){
 vec3 d=p-uEye;float dep=dot(d.yz,vec2(-uPitch.x,uPitch.y));
 return vec3(d.x*uProj.x+uProj.z*dep,dot(d.yz,uPitch.yx)*uProj.y+uProj.w*dep,dep);
}
vec3 sunProj(vec3 p){
 vec2 d=p.xz-p.y*uSun.xz/max(.24,uSun.y);
 return vec3((d.x-.4)*.04545,(d.y-12.)*.0392157,-p.y*.01818);
}
`;
const vert3=glHeader+`
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 aColor;
layout(location=3) in float aMat;
layout(location=4) in vec2 aUV;
layout(location=5) in vec4 ax;
layout(location=6) in vec4 ay;
layout(location=7) in vec4 az;
layout(location=8) in vec4 tint;
out vec3 C,N,P,L,O;
out vec2 UV;
flat out int M;
out float E;
void main(){
 vec3 p=aPos,n=aNormal;
 M=int(aMat+.5);UV=aUV;E=tint.w;
 if(((M>=100&&M<120)||(M>=150&&M<160))&&aUV.y>.5){
  vec2 ctr=vec2(uWheel.z,p.z>0.?uWheel.x:uWheel.y);
  float a=uWheel.w;
  mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
  p.yz=spin*(p.yz-ctr)+ctr;n.yz=spin*n.yz;
 }
 mat3 r=mat3(ax.xyz,ay.xyz,az.xyz);
 vec3 q=r*p+vec3(ax.w,ay.w,az.w);
 if(M==95||M==39||M==21||M==32||M==83||M==81||M==82||M==41||M==38){
  float f=sin(.721*q.x+.408*(q.z+uRoad.w)+uMotion.w*1.46)+.421*sin(q.x*1.92+uMotion.w*3.06+.86*p.y);
  q.x+=f*(M==39||M==83?.061:M==41?.037:.022)*smoothstep(.12,1.2,p.y+UV.y);
  q.y+=.014*sin(f+uMotion.w+q.x);
 }
 if(M==201||M==227){
  q.y+=.013*sin(uMotion.w*4.33+8.72*p.x+3.08*p.y)*smoothstep(1.2,3.72,length(p));
 }

 O=p;L=q;
 float z=max(q.z,0.),d=z*z;
 q.x+=uRoad.x*d/(1.+.000068*d)+uRoad.y*d/(1.+.000199*d);
 q.y+=uRoad.z*d/(1.+.000085*d);
 vec3 rn=safe(r*(n/max(vec3(.0000003),vec3(dot(ax.xyz,ax.xyz),dot(ay.xyz,ay.xyz),dot(az.xyz,az.xyz)))));
 float cx=uRoad.x/sq(1.+.000068*d)+uRoad.y/sq(1.+.000199*d);
 N=safe(vec3(rn.xy,rn.z-2.*z*(rn.x*cx+rn.y*uRoad.z/sq(1.+.000085*d))));
 P=q;C=aColor*tint.rgb;
 #ifdef SUNPASS
 gl_Position=vec4(sunProj(q),1.);
 #else
 if(uMirror==2){
  vec3 ray=q-uFocus.xyz;float dis=length(ray);vec3 dir=ray/max(.0001,dis);
  gl_Position=vec4(.707*dir.xz,(.024*dis-.94)*(.741+dir.y),max(.0001,.741+dir.y));
 }else{
  // On the open side of the coast reflect entire instances about the sea
   // plane, leaving the lanes and the roadside barrier on the asphalt plane.
   if(uMirror==1)q.y-=2.*(L.y+(uWorld==0&&uHome==0&&ax.w>7.04?1.42:0.));
  vec3 o=projectScene(q);
  vec2 curve=depthCurve();
  gl_Position=vec4(o.xy,curve.x*o.z-curve.y,o.z);
 }
 #endif
}
`;
const depthVert=vert3.replace('precision highp float;','#define SUNPASS\nprecision highp float;');
const cutout=`
void leafMask(int m,vec2 q){
 if(m==41&&texture(uPine,q).a<.318)discard;
 if(m==81||m==82){if(texture(uAlbedo,vec3(q,m==81?8.:9.)).a<.436)discard;}
 if(m==95&&texture(uMaple,q).a<.341)discard;
 if(m==83){
  vec2 v=q*2.-1.;v.y*=-1.;
  float theta=atan(v.x,v.y),a=abs(theta);
  float shape=.772-.118*a-.115*smoothstep(2.1,3.,a)+.24*cos(7.*theta)+.026*sin(56.*theta);
  if(length(v)>shape)discard;
 }
}
`;
const depthFrag=glHeader+cutout+`
flat in int M;in vec2 UV;
void main(){leafMask(M,UV);}
`;
const skyVert=`#version 300 es
precision highp float;
out vec2 st;
void main(){vec2 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));st=vec2(v.x,1.-v.y);gl_Position=vec4(v*2.-1.,.99999,1.);}
`;
// Linear light, a gentle film shoulder and shared native photographic sky.
const incident=`
vec3 key(){
 if(uHome==1&&uBake==0)return vec3(2.26,2.31,2.37);
 if(uWorld==0)return vec3(2.92,2.24,1.57);
 if(uWorld==1)return vec3(2.53,1.58,.771);
 if(uWorld==2)return vec3(1.19,1.025,.996);
 return vec3(.30,.399,.714);
}
vec3 hemi(){
 if(uHome==1&&uBake==0)return vec3(.596,.705,.825);
 return uWorld==0?vec3(.507,.653,.827):uWorld==1?vec3(.451,.477,.563):uWorld==2?vec3(.454,.601,.906):vec3(.146,.184,.319);
}
vec3 film(vec3 x){
 x=max(vec3(0),x);
 x=(x*(1.553*x+.192))/(x*(1.592*x+.672)+.148);
 return sqrt(clamp(x,vec3(0),vec3(1)));
}
vec3 decode(vec3 c){vec3 l=c*c;return l*(.47+.41*l)/max(vec3(.071),vec3(1.181)-l);}
float horizon(){return uWorld==0?.726:uWorld==1?.742:uWorld==2?.78:.778;}
vec3 skySample(vec2 q,float mip){
 return textureLod(uSky,clamp(q,vec2(.0001),vec2(.9999)),mip).rgb;
}
vec2 plateUV(vec2 p){
 float zoom=clamp(min(.35+uSkyInfo.x*.25,uSkyInfo.x*.571),.157,.921);
 float span=clamp(zoom*2.91/uSkyInfo.x,1.01,1.755);
 return vec2(.5+(p.x-.5)*zoom+uSkyInfo.z,horizon()+(p.y-uSkyInfo.y)*span);
}
vec3 distant(vec2 screen){
 vec2 p=plateUV(screen);
 vec3 env=skySample(p,.04);
 if(uWorld==0){
  // Fade the distant real water into the same sun path as the bay. The
  // painted horizon no longer makes a second dark band above the plane.
  vec3 rim=skySample(vec2(p.x,.713),2.43);
  vec3 glint=skySample(vec2(p.x,.693-abs(p.y-.726)*.27),3.55);
  vec3 haze=mix(rim,glint*vec3(.697,.836,.967),smoothstep(.723,.836,p.y));
  env=mix(env,haze,smoothstep(.711,.731,p.y)*.812);
 }
 if(uWorld==1)env=mix(env,uFog,.156*smoothstep(.562,.9,p.y));
 if(uWorld==2)env=mix(env,uFog,.305*smoothstep(.521,.802,p.y));
 return env;
}
vec3 probe(vec3 D,float rough){
 float h=sat(D.y*.5+.5);
 vec2 q=vec2(fract(.5+atan(D.z,D.x)*.15915494),acos(clamp(D.y,-.9999,.9999))*.31830989);
 vec3 a=textureLod(uEnv,q,rough*6.14+.18).rgb;
 vec3 e=min(vec3(4.),.686*linearize(a)/max(vec3(.045),1.-linearize(a)))*hemi();
 float polar=atan(D.z,D.x);
 vec2 p=vec2(.5+.478*sin(2.*polar+.029*D.y),horizon()-.666*D.y);
 if(uWorld==3){
  p.y=.621-.633*D.y+.061*cos(polar*9.);
  e=decode(skySample(p,rough*6.+.38))*1.54+.049;
 }else e=mix(e,decode(skySample(p,rough*6.)),(.76-.58*smoothstep(0.,.62,D.y))*smoothstep(-.18,.065,D.y));
 e=mix((uWorld==2?vec3(.327,.463,.697):uWorld==3?vec3(.036,.055,.114):vec3(.091,.079,.082)),e,smoothstep(-.44,.011,D.y));
 return min(vec3(4.),e);
}
`;
const skyFrag=glHeader+incident+`
in vec2 st;
out vec4 color;
void main(){
 vec2 p=st;
 if(uMirror==1)p.y=uSkyInfo.y*2.-st.y;
 vec3 pixel;
 if(uHome==1){
  float side=uSkyInfo.w;
  float x=side<0.?p.x:(p.x+side)*.5;
  float aspect=uSkyInfo.x*(side<0.?1.:2.);
  float w=sat(aspect/3.43);
  vec2 uv=vec2(.5+(x-.5)*min(.71+.277*w,aspect*.49),horizon()+(p.y-.519)*(1.03+.15*w));
  pixel=skySample(uv,1.2);
  if(st.y>.487&&uMirror==0){
   float t=st.y-.487;
   vec2 gr=vec2((x-.5)*4.1,1.)/(t+.12);
   float wet=texture(uNoise,gr*.112).r;
   vec3 n=texture(uBumps,vec3(gr*.227,6.)).rgb;
   vec3 m=textureLod(uPlanar,vec2(st.x,1.-st.y)+.006*(n.rg-.5),.4+t*5.).rgb;
   vec3 al=texture(uAlbedo,vec3(gr*.22,6.)).rgb;
   float seam=1.-smoothstep(.001,.004+fwidth(gr.y),min(abs(fract(gr.y*.49)-.5),abs(fract(gr.x*.33)-.5)));
   vec3 ground=mix(vec3(.064,.086,.114),vec3(.279,.315,.372),al)*(.72+wet*.27);
   ground=mix(ground,m,.177+.225*wet+.54*exp(-22.*t))-.054*seam;
   ground+=.095*uHue*exp(-sq((t-.179)*7.81)-sq((st.x-.5)*4.32));
   ground+=.053*vec3(1.,.929,.822)*exp(-180.*abs(t-.036));
   pixel=mix(pixel,ground,smoothstep(0.,.099,t));
  }
 }else pixel=distant(p);
 color=vec4(pixel,1.);
}`;

const basisGL=glHeader+incident+cutout+`
uniform sampler2DShadow uDepth;
uniform float uShadow;
in vec3 C,N,P,L,O;
in vec2 UV;
flat in int M;
in float E;
out vec4 color;
struct Finish{vec3 al;float metal;float rough;float ao;float gloss;float scatter;vec3 glow;};
vec3 tile(int layer,vec2 q){return texture(uAlbedo,vec3(q,float(layer))).rgb;}
vec3 relief(int layer,vec2 q){return texture(uBumps,vec3(q,float(layer))).rgb;}
float nse(vec2 q){return texture(uNoise,q).r;}
float fres(float v){return pow5(1.-sat(v));}
vec3 detail(vec3 n,vec2 st,vec3 r,float strength){
 vec3 v1=dFdx(P),v2=dFdy(P);vec2 t1=dFdx(st),t2=dFdy(st);
 vec3 a=cross(v2,n),b=cross(n,v1);
 vec3 T=a*t1.s+b*t2.s,B=a*t1.t+b*t2.t;
 float m=max(dot(T,T),dot(B,B));
 vec2 slope=(r.xy-.5)*2.*strength;
 return safe(n+(T*slope.x+B*slope.y)*inversesqrt(max(m,.000000000000001)));
}
float visibility(vec3 p,float l){
 if(uShadow<.00001||p.z>42.||p.y>23.||uBake==1)return 1.;
 vec3 s=sunProj(p)*.5+.5;
 float fade=smoothstep(.407,.497,max(abs(s.x-.5),abs(s.y-.5)));
 if(fade>.999)return 1.;
 s.z-=.000139+.000221*(1.-abs(l));
 vec2 o=vec2(.829,.341)*uShadow*(1.05+.64*smoothstep(.1,8.,p.y));
 float t=.25*(texture(uDepth,s+vec3(o,0.))+texture(uDepth,s-vec3(o,0.))+texture(uDepth,s+vec3(-o.y,o.x,0.))+texture(uDepth,s-vec3(-o.y,o.x,0.)));
 return mix(t,1.,fade);
}
float brdf(float nh,float nl,float nv,float rough){
 float a2=max(.000117,sq(sq(rough)));
 float k=sq(rough+1.)*.125;
 float d=a2/max(.0000004,pi*sq(1.-nh*nh*(1.-a2)));
 return nl*d/max(.005,4.*mix(k,1.,nv)*mix(k,1.,nl));
}
vec3 glossEnv(vec3 r,float rough){
 vec3 env=probe(r,rough);
 if(uMirror==0&&uHome==0&&uTier>0&&r.y>-.32){
  vec2 off=.3535*r.xz/(.741+r.y);
  vec4 d=textureLod(uDome,.5+off,rough*5.72);
  float f=1.-smoothstep(.429,.499,max(abs(off.x),abs(off.y)));
  env=mix(env,decode(d.rgb/max(.023,d.a))*1.12,sat(d.a)*f);
 }
 return env;
}
vec3 lightSurface(Finish m,vec3 n,vec3 v,float vis){
 float nv=sat(dot(n,v)),l=dot(n,uSun),nl=sat(l);
 vec3 halfdir=safe(v+uSun);float nh=sat(dot(n,halfdir));
 float edge=fres(dot(v,halfdir));
 float ao=sat(m.ao),up=clamp(n.y*.5+.5,.01,1.);
 vec3 base=max(m.al,vec3(.00035));
 vec3 reflected=mix(vec3(m.gloss),base,m.metal);
 vec3 diffuse=base*(1.-m.metal*.89);
 vec3 direct=key()*vis*(diffuse*nl*.71+mix(reflected,vec3(1.),edge)*min(19.,brdf(nh,nl,nv,m.rough)));
 direct+=key()*diffuse*m.scatter*(.11+.56*sat(-l)+.57*pow(sat(dot(-v,uSun)),3.))*(.27+.73*vis);
 vec3 bounce=uWorld==0?vec3(.297,.212,.145):uWorld==1?vec3(.277,.137,.079):uWorld==2?vec3(.339,.407,.568):vec3(.158,.086,.176);
 vec3 fill=mix(bounce,hemi(),.093+.811*up)*(.776+.29*sat(l*.5+.5));
 vec3 result=(diffuse*fill+direct)*ao;
 float rim=fres(nv);
 if(m.rough<.611||m.metal>.19){
  vec3 env=glossEnv(reflect(-v,n),m.rough);
  result+=env*mix(reflected,vec3(max(1.-m.rough,.32)),rim)*(.965-.42*m.rough)*ao;
 }else result+=hemi()*(.019*rim*m.gloss+.107*base*rim)*ao;
 if(uWorld==3&&uHome==0){
  vec3 rimGlow=mix(vec3(.062,.467,.758),vec3(.876,.042,.224),sat(n.x*.63+.48));
  result+=rimGlow*(.045+.241*rim+.038*cos(.51*(uRoad.w+P.z)))*ao*(m.gloss*2.84+base*.7);
 }
 return result+m.glow;
}
vec3 mist(vec3 col,vec3 v){
 if(uHome==1||uBake==1)return col;
 float d=length(uEye-P);
 vec3 fog=uFog;
 float x=max(0.,d-6.);
 float density=uWorld==3?.0054:uWorld==1?.0113:uWorld==2?.0101:.0079;
 float scatter=1.-exp(-x*density);
 float lit=pow(sat(-dot(v,uSun)),5.)*scatter;
 fog+=vec3(.231,.107,.036)*lit;
 if(M>=200)scatter*=.31;
 col=mix(col,fog,scatter*.738);
 if(d>89.&&uMirror!=2){
  vec3 pos=projectScene(vec3(P.x,uMirror==1?P.y-2.*L.y:P.y,P.z));
  vec2 scr=.5+.5*vec2(pos.x,-pos.y)/max(.1,pos.z);
  if(uMirror==1)scr.y=uSkyInfo.y*2.-scr.y;
  col=mix(col,distant(scr),smoothstep(93.,163.,d)*.987);
 }
 return col;
}
`;

