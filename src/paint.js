// Multi-layer lacquer, privacy glass and chrome share the instant dome.
const paintGL=`
// The wheel has its own roughness range. Rest-space coordinates in C turn
// with the tyre. Fade lines before they shrink below a pixel on the road.
float wheelFlute(float phase,float width){
 float scale=max(.001,fwidth(phase));
 float stripe=1.-smoothstep(max(0.,width-.5*scale),width+.5*scale,abs(fract(phase+.5)-.5));
 return stripe*(1.-smoothstep(.21,.53,scale));
}
vec3 wheelSurface(vec3 n,vec3 v,float vis){
 float radius=length(C.yz),side=abs(C.x),height=O.y/uWheel.z;
 float occl=(.4+.6*smoothstep(.01,.48,height))*(1.-.57*smoothstep(1.42,1.99,height));
 float nv=sat(dot(v,n));
 vec3 refl=reflect(-v,n);
 if(M==150){
  float turn=atan(C.z,C.y)/(2.*pi);
  float tread=wheelFlute(C.x*2.48+.5,.048);
  float shoulder=wheelFlute(turn*59.+side*.92,.072)*smoothstep(.52,.89,side);
  float band=wheelFlute(radius*39.,.202)*smoothstep(.78,.815,radius)*(1.-smoothstep(.83,.866,radius));
  float lettering=wheelFlute(turn*96.,.155)*smoothstep(.833,.858,radius)*(1.-smoothstep(.882,.899,radius));
  float grooves=(tread*.9+shoulder*.75)*smoothstep(.919,.989,radius);
  float rubber=(1.-.77*sat(grooves))*(1.+.129*band+.16*lettering);
  vec3 color=lightSurface(Finish(vec3(.021,.023,.028)*rubber,.0,.74,1.,.032,0.,vec3(0.)),n,v,vis);
  vec3 fill=vec3(.016,.018,.023)*(.27+.73*sat(.34+n.y))*(.5+.5*nv);
  return (color+fill*rubber)*occl*(.61+.39*smoothstep(-.86,.82,C.x));
 }
 vec3 base;float rough,metal;
 if(M==151){base=vec3(.013,.016,.021);rough=.236;metal=.76;}
 else if(M==152){base=vec3(.264,.295,.336);rough=.32;metal=.87;}
 else if(M==153){base=vec3(.535,.57,.607);rough=.216;metal=.95;}
 else if(M==154){base=vec3(.59,.604,.615);rough=.364;metal=.28;}
 else if(M==155){base=vec3(.009,.013,.017);rough=.22;metal=.58;}
 else if(M==156){
  float rotor=wheelFlute(radius*52.,.193);
  base=vec3(.20,.193,.176)*(1.-.23*rotor);rough=.425;metal=.81;occl*=.66;
 }else if(M==157){base=vec3(.245,.19,.121);rough=.388;metal=.68;}
 else if(M==158){base=vec3(.041,.046,.056);rough=.39;metal=.71;occl*=.75;}
 else{base=vec3(.85,.89,.95);rough=.181;metal=.95;}
 vec3 result=lightSurface(Finish(base,metal,rough,1.,.048,0.,vec3(0.)),n,v,vis);
 if(uHome==1||uBake==1){
  // Long softboxes reflected by the spoke bevels and the machined lip.
  float strip=exp(-sq((refl.y-.42-.25*refl.x)*(.71/rough)));
  float edge=exp(-sq((refl.y+.36-.12*refl.z)*(1.82/rough)));
  float top=exp(-sq((refl.x+.18-.32*refl.y)*(1.32/rough)));
  vec3 panel=vec3(.81,.915,1.)*(.82*strip+.64*top)+vec3(1.,.92,.816)*.59*edge;
  // A satin face has a much broader, darker sky reflection than polished edges.
  float face=M==152?.58:M==153?.71:M==154?.89:.84;
  result*=face;
  result+=mix(vec3(.037),base,metal)*(.12+panel)*(.82-.24*rough);
  if(M==152||M==153){
   float center=smoothstep(.064,.31,radius);
   float lathe=wheelFlute(radius*66.,.17);
   result*=mix(.55,1.,center)*(1.-.07*lathe);
  }
  if(M==159)result+=.354*base;
 }
 return result*occl*(.21+.79*smoothstep(-.7,.77,C.x));
}
vec3 vehicle(vec3 n,vec3 v,float vis){
 if(M>=150&&M<160)return wheelSurface(n,v,vis);
 float nv=sat(dot(n,v)),edge=fres(nv),ao=M<120?sat(UV.x):1.;
 vec3 r=reflect(-v,n),h=safe(uSun+v);
 float sky=smoothstep(-.115,.088,r.y);
 vec3 env=glossEnv(r,.088);
 if(uHome==1){
  float side=abs(r.x)+.068*sin(O.z*2.095);
  env=mix(env,vec3(.047,.057,.081),.515*(1.-sky));
  float strip=exp(-sq((r.y-.481-.17*r.x)*22.))+.25*exp(-sq((r.y-.585-.17*r.x)*53.));
  float wall=exp(-sq((side-.711)*27.))*smoothstep(-.224,.15,r.y);
  env+=vec3(1.2,1.42,1.61)*(.54*strip+.3*wall);
  env+=vec3(1.,.906,.795)*exp(-sq((r.y+.26-.11*r.z)*31.))*.47;
 }
 if(M>=126&&M!=141){
  return .009+linearize(textureLod(uPlates,vec2(clamp(UV.x,.003,.997),(clamp(UV.y,.008,.992)+float(uCar))/3.),.85).rgb)*.976;
 }
 float low=smoothstep(.009,.264,O.y),Nv=sat(dot(n,v));
 vec3 paint=linearize(uPaint)*vec3(.914,.958,1.);
 if(uCar==1&&C.r>.35)paint=vec3(.017,.021,.031);
 float chip=seed(floor((O.xy+O.z*vec2(.321,.591))*503.))-.5;
 vec3 col=vec3(0);
 if(M==101){
  float flake=chip*(1.-smoothstep(5.,13.,length(P-uEye)));
  Finish base=Finish(paint*(.816+.07*flake),.30,.239,1.,.043,0.,vec3(0));
  float facing=sat(.5+.67*n.y);
  col=lightSurface(base,n,v,vis)*(.613+.393*facing);
  float highlight=pow(sat(dot(n,h)),475.);
  col=mix(col,env,.13+.57*edge+.072*sky);
  col+=key()*highlight*2.675*vis;
  col+=paint*vec3(.084,.069,.056)*smoothstep(.2,1.21,O.y);
 }else if(M==104||M==105||M==141){
  col=vec3(.0041,.0093,.0132)+env*(.195+.154*sky+.425*edge);
  col+=key()*pow(sat(dot(n,h)),580.)*1.731*vis;
  col*=.829+.171*smoothstep(1.16,1.399,O.y);
 }else if(M==108||M==109){
  bool front=C.g>.44;
  float led=sin(O.x*601.)*.074+sin(O.y*652.)*.029;
  col=front?vec3(3.85,4.1,4.47):vec3(4.378,.038,.009);
  col*=.88+led;
  if(!front)col.g+=.122*uMotion.z;
 }else{
  bool chrome=M==106||M==107,matte=M==103;
  vec3 raw=linearize(C);
  Finish trim=Finish(raw,chrome?.773:.073,chrome?.238:matte?.724:.321,1.,matte?.027:.062,0.,vec3(0));
  col=lightSurface(trim,n,v,vis);
  col+=env*(chrome?.293:matte?.011:.063);
 }
 if(M<120)col*=mix(.56,1.,low)*(.373+.627*ao);
 if(uHome==0){
  col+=linearize(uHue)*(.108+edge+.106*abs(n.x))*(uMotion.y*.829+uMotion.x*.311);
  if(uMotion.y>.036)col+=uMotion.y*vec3(.0,.128,.21)*smoothstep(.34,.68,fract(O.y*36.1+uMotion.w*4.));
  if(uWorld==3&&M!=109){
   float along=.389*(uRoad.w+P.z)+r.z*1.34;
   vec3 c=mix(vec3(.016,.629,1.),vec3(.892,.031,.301),.5+.5*tanh(n.x*5.));
   col+=c*(.036+edge*.63+.125*abs(n.x))*(.73+.24*sin(along))*(.15+.85*ao);
   col+=vec3(.38,.524,.811)*pow(sat(dot(r,safe(vec3(.19,.521,-.841)))),36.)*.283;
  }
  col=mix(col,col*vec3(1.45,.721,.588)+vec3(.441,.025,.017),.666*uMotion.z);
 }
 return col;
}`;

