// One renderer with two independent scissor rectangles. Distances remain local to the eye.
const glHeader=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
uniform vec3 uEye,uFog,uSun,uHue,uPaint;
uniform vec4 uProj,uRoad,uWheel,uMotion,uSkyInfo;
uniform vec2 uViewport;
uniform vec2 uPitch;
uniform int uWorld,uCar,uHome,uMirror;
uniform sampler2D uSky,uPlates;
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
out vec3 C,N,P,L;
out vec2 UV;
flat out int M;
out float E;
vec3 lightSpace(vec3 p){
 vec2 flatPos=p.xz-p.y*uSun.xz/uSun.y;
 return vec3(flatPos.x/23.,(flatPos.y-15.)/26.,-p.y/55.);
}
void main(){
 vec3 p=aPos,n=aNormal;
 if(aMat>99.&&aMat<120.&&aUV.y>.5){
   vec2 ctr=vec2(uWheel.z,p.z>0.?uWheel.x:uWheel.y);
   mat2 spin=mat2(cos(uWheel.w),sin(uWheel.w),-sin(uWheel.w),cos(uWheel.w));
   p.yz=spin*(p.yz-ctr)+ctr;n.yz=spin*n.yz;
 }
 mat3 r=mat3(ax.xyz,ay.xyz,az.xyz);
 vec3 q=r*p+vec3(ax.w,ay.w,az.w);
 L=q;UV=aUV;M=int(aMat+.5);E=tint.w;
 float z=max(q.z,0.),sq=z*z;
 q.x+=uRoad.x*sq/(1.+.000068*sq)+uRoad.y*sq/(1.+.000199*sq);
 q.y+=uRoad.z*sq;
 vec3 norm=r*(n/vec3(dot(ax.xyz,ax.xyz),dot(ay.xyz,ay.xyz),dot(az.xyz,az.xyz)));
 N=norm/max(.00001,length(norm));P=q;C=aColor*tint.xyz;
 if(M>=100)L=p;
 if(uMirror==1)q.y=-q.y;
 #ifdef SUNPASS
 gl_Position=vec4(lightSpace(q),1.);
 #else
 vec3 o=q-uEye;
 float d=dot(o.yz,vec2(-uPitch.x,uPitch.y));
 gl_Position=vec4(o.x*uProj.x+uProj.z*d,dot(o.yz,uPitch.yx)*uProj.y+uProj.w*d,1.00165*d-.452,d);
 #endif
}
`;
const depthVert=vert3.replace('precision highp float;','#define SUNPASS\nprecision highp float;');
const depthFrag=`#version 300 es
precision highp float;
void main(){}
`;
const frag3=glHeader+`
uniform sampler2DShadow uDepth;
uniform float uShadow;
in vec3 C,N,P,L;
in vec2 UV;
flat in int M;
in float E;
out vec4 color;
float cover(vec3 v,float nd){
 if(uShadow<.00001||v.z>41.||v.y>16.)return 0.;
 vec2 q=v.xz-v.y*uSun.xz/uSun.y;
 vec3 uv=vec3(q.x/46.+.5,(q.y-15.)/52.+.5,.5-(v.y+.025+.045*(1.-abs(nd)))/110.);
 float border=smoothstep(.46,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
 vec2 b=vec2(uShadow*.73,uShadow*.29);
 float ret=texture(uDepth,uv+vec3(b,0.))+texture(uDepth,uv-vec3(b,0.))+
 texture(uDepth,uv+vec3(b.y,-b.x,0.))+texture(uDepth,uv+vec3(-b.y,b.x,0.));
 return (1.-ret*.25)*(1.-border);
}
float spec(vec3 a,vec3 b,float n){return pow(max(0.,dot(a,b)),n);}
float ribbon(float x,float a,float d){return 1.-smoothstep(d*.8,d,abs(x-a));}
vec3 coat(vec3 n,vec3 view,float nd){
 vec3 r=reflect(-view,n);
 float fres=pow(1.-clamp(dot(n,view),0.,1.),3.);
 float sky=smoothstep(-.09,.05,r.y);
 vec2 skyuv=vec2(.5+.47*r.x,clamp(.71-.51*r.y-.062*L.z,.05,.96));
 vec3 skyCol=textureLod(uSky,skyuv,5.15).rgb;
 vec3 env=mix(vec3(.064,.079,.136)+uFog*.067,skyCol,sky);
 float stripe=r.y-.12*r.x+.022*L.z;
 float streak=ribbon(stripe,.38,.043)+.39*ribbon(stripe,.47,.023);
 float spot=spec(r,uSun,36.);
 float d=clamp(nd,0.,1.);
 float glint=spec(r,normalize(vec3(.7,.5,-.3)),46.)*.54;
 float ao=.57+.43*UV.x;
 vec3 col=C;
 if(M==101){
  vec3 base=uPaint;
  if(uCar==1&&C.r>.35)base=mix(uPaint,vec3(.065,.080,.107),.91);
  float band=.73+.24*smoothstep(-.09,-.06,nd)+.12*smoothstep(.57,.6,nd)+.12*d;
  float side=.2*ribbon(stripe,-.23,.045)*abs(n.x);
  col=base*band*mix(vec3(.87,.93,1.),vec3(1.,.99,.97),d);
  col=mix(col,env,.08+.12*sky+.11*fres);
  col+=vec3(.22,.25,.27)*(streak+side)+vec3(1.,.95,.81)*spot*.52+glint*.39;
  col+=mix(vec3(.5,.85,1.),skyCol,.3)*fres*.56;
  col*=.74+.26*smoothstep(.24,.83,L.y);
 }else if(M==104||M==105||M==141){
  float skyEdge=.6*smoothstep(.12,.14,r.y)+.4*smoothstep(.37,.40,r.y);
  float gloss=.09*ribbon(stripe,.43,.105)+.05*ribbon(stripe,.25,.030);
  col=mix(vec3(.017,.038,.068),env,.10+.23*skyEdge+.24*fres)+vec3(.08,.12,.16)*skyEdge+gloss+spot*.36+.24*glint;
  col*=.90+.10*smoothstep(1.,1.55,L.y);
 }else if(M==108||M==109){
  col=C.g>.44?vec3(.90,1.,1.):vec3(1.,.085,.127)+vec3(.0,.18,.14)*uMotion.z;
  ao=1.;
 }else if(M>=126){
  col=textureLod(uPlates,vec2(clamp(UV.x,.01,.99),(clamp(UV.y,.012,.988)+float(uCar))/3.),2.).rgb;
  ao=1.;
 }else if(M==106||M==107){
  col=C*(.44+.53*sky+.32*d)+env*.26+streak*.56+fres*.28;
 }else{
  col=C*(.66+.55*d)+mix(env,vec3(.14,.18,.24),.15)*(.058+.12*fres)+.18*glint;
  if(M==102||M==114)col+=skyCol*(.068+fres*.19)+streak*.14;
  if(M==103)col*=.71+.38*smoothstep(.04,.75,L.y);
 }
 if(M<120)col*=ao*(.66+.34*smoothstep(-.005,.23,L.y));
 if(uHome==0){
  col*=uWorld==1?vec3(1.,.955,.87):uWorld==2?vec3(.83,.93,1.):uWorld==3?vec3(.94,.83,1.):vec3(1.);
  col+=uHue*(uMotion.y*.4+uMotion.x*.22)*(.1+fres);
  if(uMotion.y>.03)col+=uMotion.y*vec3(.0,.21,.3)*step(.5,fract(gl_FragCoord.y*.19));
  col=mix(col,vec3(1.,.29,.13),uMotion.z*.55);
 }
 return col;
}
float noise2(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec3 track(vec3 base){
 vec2 q=vec2(L.x,L.z+uRoad.w);
 float x=abs(q.x),z=q.y;
 float xw=max(.006,fwidth(q.x)),zw=max(.01,fwidth(q.y));
 float edges=1.-smoothstep(.013,.013+xw,abs(x-5.));
 float breaks=1.-smoothstep(.014,.014+zw,abs(mod(z+3.,6.)-3.));
 float side=(1.-smoothstep(.004,.21,abs(x-4.97)));
 float center=1.-smoothstep(.025,.025+xw,abs(x-1.825));
 float dash=1.-smoothstep(1.23,1.23+zw,abs(mod(z,6.)-3.));
 float tread=min(abs(x-.82),min(abs(x-2.83),abs(x-4.47)));
 float strip=1.-smoothstep(.018,.35,tread);
 float line=(1.-smoothstep(.073,.073+xw,abs(x-1.825)))*dash;
 float outer=1.-smoothstep(.076,.076+xw,abs(x-5.30));
 base+=.033*(1.-smoothstep(0.,4.,x))+.009*sin(x*66.);
 base*=1.-strip*.081-.11*side;
 vec2 grain=vec2(floor(q.x*46.),floor(q.y*29.));
 base+=(noise2(grain)-.5)*.066*(1.-smoothstep(4.,34.,L.z));
 base+=.008*(noise2(floor(q*vec2(8.,.54)))-.5);
 vec3 paint=vec3(.95,.97,.97);
 if(uWorld==1){
  base*=1.-.105*breaks-.088*edges;
  base+=.014*sin(11.*q.x+.13*q.y)+.013*noise2(floor(q*vec2(1.1,.35)));
  paint=vec3(1.,.87,.54);
 }else if(uWorld==2){
  base+=.055*sin(.87*x+z*.06)+.027*cos(.7*z-1.48*q.x);
  base+=.20*vec3(.18,.82,1.)*smoothstep(4.,5.6,x);
  paint=vec3(.88,.98,1.);
 }else if(uWorld==3){
  base+=.115*vec3(1.,.25,.77)*(1.-smoothstep(.0,1.56,abs(q.x-.84)))*(.61+.44*sin(z*.96));
  base+=.116*vec3(.13,.62,1.)*(1.-smoothstep(.0,1.83,abs(q.x+3.0)))*(.61+.44*sin(z*.733));
  base+=.065*vec3(.95,.3,1.)*(.6+.4*sin(z*.18+x*.8))-.032*breaks-.04*center;
  base+=vec3(.15,.75,1.)*.20*ribbon(x,5.23,.42);
  paint=vec3(.31,.95,1.);
 }
 base*=1.-.13*smoothstep(4.99,5.8,x);
 base=mix(base,paint,max(outer,line)*.92);
 return base;
}
void main(){
 vec3 n=normalize(N),view=normalize(uEye-P);
 if(dot(n,view)<0.)n=-n;
 float nd=dot(n,uSun),sky=.5+.5*n.y;
 vec3 col=C;
 float alpha=1.;
 if(M==140)discard;
 if(M>=100){
  col=coat(n,view,nd);
  if(uMirror==1){alpha=.22*(1.-smoothstep(.0,1.95,P.y));col=mix(col,uFog,.26);}
 }else if(M==6){
  float rad=length(UV*2.-1.);
  alpha=(1.-smoothstep(.48,1.,rad))*E;
 }else if(M==7){
  float d=abs(UV.x-.5)*2.;
  alpha=(1.-smoothstep(.19,1.,d))*(1.-UV.y)*E;
 }else if(M==8){
  alpha=E;
 }else if(M==1||M==4){
  col=C*(M==1?1.12:.99);
 }else if(M==10){
  col=track(C);
 }else{
  float toon=.42*smoothstep(-.08,-.02,nd)+.39*smoothstep(.37,.45,nd)+.19*smoothstep(.74,.8,nd);
  vec3 shadow=uWorld==1?vec3(.745,.54,.60):uWorld==2?vec3(.50,.63,.88):uWorld==3?vec3(.65,.56,.89):vec3(.60,.73,.86);
  vec3 lit=uWorld==1?vec3(1.2,1.02,.80):uWorld==2?vec3(.89,1.03,1.18):uWorld==3?vec3(1.12,.90,1.18):vec3(1.135,1.12,1.08);
  col=C*mix(shadow,lit,clamp(.78*toon+.25*sky,.0,1.05));
  col+=uFog*.043*(1.-toon);
  if(M==2||M==3){
   vec3 r=reflect(-view,n);
   float stripe=smoothstep(.46,.5,r.y)-smoothstep(.61,.65,r.y);
   col+=.22*stripe+.32*spec(r,uSun,19.);
   if(M==3)col+=uFog*.146+vec3(.2,.54,.68)*pow(1.-max(0.,dot(n,view)),3.);
  }
  if(M==11){
    vec2 q=L.xz*vec2(.41,1.22)+vec2(uMotion.w*.29,uRoad.w*1.22);
    float t=sin(q.x*.74+q.y*.7)+sin(q.y*1.42+.13*q.x)+.54*cos(q.x-q.y*.8+uMotion.w*.9)+.32*sin(.64*q.x+3.*q.y);
    col=mix(C,vec3(.049,.591,.83),.22+.17*sin(q.x*.38+.3*q.y))
     +vec3(.18,.22,.14)*smoothstep(1.2,1.29,t)+vec3(.58,.61,.57)*smoothstep(2.03,2.24,t);
  }
  if(M==13){
    float wave=sin(4.*(L.x+.55*L.z))*.5+sin(9.*(L.x+L.z*.36));
    col=mix(vec3(.65,.83,.97),vec3(.99,.934,.85),.5+.3*wave+.12*sin(2.*L.y+uMotion.w*10.));
   }
   if(M==12){
   float win=step(.23,fract(L.x*1.8+L.z*1.8+uRoad.w*1.8))*step(.37,fract(L.y*1.54));
   vec2 cell=floor(vec2((L.x+L.z+uRoad.w)*1.8,L.y*1.54));
   col+=.137*vec3(.96,.15,.88)*smoothstep(-2.,11.,L.y);
   col+=.23*win*step(.66,noise2(cell))*pow(max(0.,sin(.4*L.y+uMotion.w*.39)),3.);
   col+=win*step(.47,noise2(cell))*(.18+.63*noise2(cell+3.))*mix(vec3(.98,.51,.86),vec3(.37,.8,1.),step(.5,noise2(cell+6.)));
  }
 }
 if(uHome==0){
  if(M==10||M==0||M==2||M==3||M==12||M==101||M==106)col*=1.-cover(P,nd)*vec3(.27,.235,.16);
  float fog=smoothstep(15.,158.,P.z)*.82+.18*smoothstep(0.,160.,P.z);
  col=mix(col,uFog,clamp(fog,0.,1.));
  if(P.z>72.){
    vec2 pixel=vec2(gl_FragCoord.x/uViewport.x-uSkyInfo.w,1.-gl_FragCoord.y/uViewport.y);
    float horizon=uWorld==1?.842:uWorld==3?.702:.738;
    float zoom=clamp(.37+uSkyInfo.x*.30,.45,.936);
    vec2 q=vec2(.5+(pixel.x-.5)*zoom+uSkyInfo.z,horizon+(pixel.y-uSkyInfo.y)*min(1.65,zoom*2.45/uSkyInfo.x));
    vec3 skycol=textureLod(uSky,q,1.).rgb;
    col=mix(col,skycol,smoothstep(76.,124.,P.z));
   }
   if(M==11)col=mix(col,vec3(.056,.612,.81),.24*smoothstep(5.,57.,P.z));
 }
 color=vec4(col,alpha);
}`;


const skyVert=`#version 300 es
precision highp float;
out vec2 st;
void main(){
 vec2 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 st=vec2(v.x,1.-v.y);gl_Position=vec4(v*2.-1.,.99999,1.);
}`;
const skyFrag=glHeader+`
in vec2 st;
out vec4 color;
float mask(float x,float y,float d){return 1.-smoothstep(d-.001,d,abs(x-y));}
void main(){
 float t=uMotion.w,aspect=uSkyInfo.x,h=uSkyInfo.y,pan=uSkyInfo.z,side=uSkyInfo.w;
 float horizon=uWorld==1?.842:uWorld==3?.702:.738;
 vec3 pixel;
 if(uHome==1){
  float x=side<0.?st.x:(st.x+side)*.5,y=st.y;
  float span=clamp(aspect*(side<0.?1.:2.)/3.5,.77,1.);
  vec2 q=vec2(.5+(x-.5)*span,y*horizon/.506);
  q.y=min(.99,q.y);
  pixel=texture(uSky,q).rgb;
  pixel=mix(pixel,uFog,.25*smoothstep(.43,.59,y));
  if(y>.538){
   float v=(y-.538)/.462;
   float sx=st.x-.5;
   vec3 lo=uWorld==1?vec3(.24,.162,.236):uWorld==3?vec3(.067,.064,.19):vec3(.095,.161,.274);
   vec3 hi=uWorld==0?vec3(.70,.857,.95):uWorld==1?vec3(1.,.67,.42):uWorld==2?vec3(.56,.81,.93):vec3(.61,.39,.77);
   float d=1./(.18+v);
   float rings=length(vec2(sx*1.72,v-.24));
   vec3 gloss=texture(uSky,vec2(q.x,.85-.7*v)).rgb;
   vec3 floorCol=mix(lo,hi,exp(-v*7.))*mix(.84,1.,smoothstep(.04,.41,v));
   floorCol+=gloss*.15+.064*(1.-smoothstep(.0,.3,v));
   float row=fract(d*1.33),col=fract((x-.5)*7.*d);
   floorCol*=1.-.11*float(row<.016||col<.004);
   floorCol+=uHue*.13*(1.-smoothstep(.06,.44,v));
   float slab=abs(st.x-.5)/(.36+.27*v);
   floorCol+=mix(uHue,vec3(.98),.56)*.47*(mask(slab,.923,.008)+mask(slab,.97,.021))*(1.-smoothstep(.23,.56,v));
   floorCol+=vec3(.6,.8,1.)*mask(y,.540,.002);
   floorCol*=.99+.018*fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.54);
   pixel=floorCol;
  }
 }else{
  float zoom=clamp(.37+aspect*.30,.45,.936);
  float x=.5+(st.x-.5)*zoom+pan;
  float y=horizon+(st.y-h)*min(1.65,zoom*2.45/aspect);
  y=clamp(y,0.,.995);
  pixel=texture(uSky,vec2(x,y)).rgb;
  pixel=mix(pixel,uFog,smoothstep(h+.02,h+.40,st.y)*.65);
 }
 color=vec4(pixel,1.);
}`;
