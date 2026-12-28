// Multi-layer lacquer, privacy glass and chrome share the instant dome.
const paintGL=`
vec3 vehicle(vec3 n,vec3 v,float vis){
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

