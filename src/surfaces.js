const decorGL=`
// Per-mesh surface selection. Legacy obstacles keep their gameplay colors,
// with physically lit metals, painted edges and emissive signals.
vec3 scenery(vec3 n,vec3 v,float shadow,vec2 q){
 vec3 a=C;
 Finish m=Finish(linearize(a),.027,.691,.95,.034,0.,vec3(0));
 vec2 b=UV;
 vec2 p=abs(n.y)>.677?q:abs(n.x)>.653?vec2(q.y,P.y):vec2(q.x,P.y);
 if(M==98){
  vec2 sea=(O.xy+O.z*vec2(.391,.216))*.41;
  float flow=nse(.426*sea+vec2(.015,-.153)*uMotion.w);
  vec3 crest=relief(5,sea+.137*flow);
  n=detail(n,sea,crest,.428);
  float foam=smoothstep(.393,.813,flow*.472+.553*nse(sea*.887+flow*.163)+.132*abs(n.y));
  m.al=mix(vec3(.008,.147,.217),vec3(.636,.884,.925),foam)*(.716+.24*C.b);
  m.rough=.154+.213*foam;m.gloss=.124;m.scatter=.466;
 }else if(M==97){
  // Fine mullions and variable interior blinds on all four facades.
  vec2 st=vec2((O.x+O.z)*.772,O.y/2.798);
  vec2 id=floor(st),f=fract(st);
  vec2 width=clamp(fwidth(st)*.49,vec2(.021),vec2(.24));
  vec2 rect=smoothstep(.033-width,.033+width,min(f,1.-f));
  float lit=nse((id+vec2(.41,1.32))*.136);
  float a=texture(uNoise,(floor(id*vec2(.25,1.))+.45)*.0136).g;
  float side=smoothstep(.424,.756,lit*.81+a*.33);
  vec2 glass=rect*(1.-smoothstep(.371-width.y,.371+width.y,abs(f.y-.49)))*vec2(1.,.936);
  vec3 interior=mix(vec3(.168,.371,.626),vec3(.839,.521,.258),smoothstep(.429,.61,a));
  float blinds=.342+.657*smoothstep(.271,.279,f.y+.091*lit);
  float tubes=exp(-sq((f.y-.788)*26.));
  float lum=glass.x*glass.y*side*blinds;
  m.al*=.33+.312*glass.y;m.metal=.317;m.gloss=.049;m.rough=.248;
  m.glow=interior*lum*(.006+lit*.734+tubes*.61)*(.618+.384*glass.x);
  m.ao=.63+.37*rect.x*rect.y;
 }else if(M==0||M==2||M==3||M==4){
  float k=nse((O.xy+.271*O.yz)*.53);
  n=detail(n,p*.678,relief(6,p*.678),M==2?.087:.127);
  m.al*=.81+.31*k;
  if(M==2){m.metal=.56;m.rough=.303+.148*k;m.gloss=.067;}
  if(M==3){m.rough=.129;m.gloss=.209;m.al=m.al*.621+.062;m.metal=.29;}
  if(M==4)m.glow=m.al*.62;
  m.ao=.67+.33*smoothstep(0.,.67,L.y);
 }else if(M==14||M==15||M==16){
  float shade=.92+.19*nse(p*.183);
  vec2 st=p*(M==15?.317:.186);
  int layer=M==15?6:uWorld==2?4:uWorld==0?5:7;
  m.al=linearize(tile(layer,st))*shade*m.al;
  vec3 tex=relief(layer,st);
  n=detail(n,st,tex,.821);
  if(M==14&&uWorld==0){
   float damp=1.-smoothstep(-1.479,-.179,L.y);
   vec2 stretch=p*vec2(.176,.387)+vec2(nse(p*.177),nse(p*.137))*.34;
   float streak=nse(stretch*.277)*.67+.33*nse(stretch*1.412);
   m.al*=vec3(1.058,.988,.871)*(.763+.384*streak)*(1.-.41*damp);
   m.rough=.828-damp*.436;
  }
  if(M==14&&uWorld==1){
   float moss=smoothstep(.36,.617,nse(st*.227)+.29*(nse(st*.741)-.5));
   m.al=mix(m.al*vec3(.453,.371,.329),m.al*vec3(.24,.469,.104),moss);
  }
  if(M==15){m.al*=.82;m.rough=.531;}
  if(M==16){m.ao=.82;m.al*=vec3(1.134,1.194,1.243);m.rough=.673;m.scatter=.156;}
 }else if(M==80||M==81||M==82){
  int ix=M==80?1:M==81?8:9;
  vec3 col=tile(ix,b),r=relief(ix,b);
  m.al=linearize(col)*m.al;
  n=detail(n,b,r,.628);
  m.ao=clamp(.686+.421*r.b,.339,1.);
  if(M==80){
   float snow=smoothstep(.19,.791,n.y+.71*(nse(q*.25)-.5));
   if(uWorld==2)m.al=mix(m.al,vec3(.786,.838,.963),snow);
   if(uWorld==1)m.al=mix(m.al,m.al*vec3(.676,1.141,.231),snow);
   if(uWorld==0){
    float salt=1.-smoothstep(-1.54,.22,L.y+.156*(nse(q*.891)-.5));
    m.al*=.77+.29*smoothstep(-1.08,.621,L.y);
    vec2 uv=vec2(q.x+.238*q.y,L.y+q.y*.39)*.36;
    vec3 grit=relief(1,uv);
    m.al*=.763+.416*tile(1,uv)+.21*(nse(q*.79)-.5);
    n=safe(n+(grit-.5)*.37);
    m.al*=mix(vec3(1),vec3(.405,.563,.406),salt);
    m.rough=.746-.377*salt;
   }
  }else{m.scatter=.664;m.rough=.62;m.al*=1.19;}
 }else if(M==95){
  vec3 leaf=texture(uMaple,b).rgb;
  m.al*=.261+1.255*leaf.rrg;
  m.scatter=.817;m.rough=.618;m.gloss=.026;
 }else if(M==83){
  vec2 s=2.*b-1.;float a=atan(s.x,-s.y);
  float veins=pow(.5+.5*cos(7.*a+sin(2.*a)*.31),31.);
  float bands=.5+.5*cos(length(s)*52.+sin(7.*a)*2.17);
  m.al*=(.827+.141*bands+.255*veins+.25*nse(b*1.213));
  m.scatter=.992;m.rough=.43;m.gloss=.041;
 }else if(M==84||M==31||M==42||M==20){
  vec2 st=p*.176;
  m.al*=.304+1.28*tile(6,st);
  n=detail(n,st,relief(6,st),.496);
  m.rough=.782;
 }else if(M==25||M==21||M==22||M==23||M==32||M==39||M==62){
  m.scatter=M==39?.81:.643;m.rough=.609;
  m.al*=.727+.293*UV.y+.341*nse(b*2.176);
  if(M==39)m.al*=1.11+.17*cos(61.*b.y);
 }else if(M==26||M==30||M==43||M==56||M==89){
  int layer=M==26||M==43||M==56?2:3;
  vec2 st=layer==2?UV*(M==56?.77:1.):M==89?p*.38:UV;
  vec3 tex=relief(layer,st);
  vec3 tone=tile(layer,st);
  m.al*=.208+1.662*tone;
  if(M==43)m.al+=vec3(.152);
  m.ao=.68+.33*tex.b;
  m.rough=M==30?.413:.67;
  n=detail(n,st,tex,.62);
 }else if(M==27||M==28||M==53||M==91||M==94){
  m.rough=M==91?.301:.325;m.metal=.684;m.gloss=.08;
  m.al*=.951+.121*nse(p*.344);
  if(M==94)m.metal=.165;
 }else if(M==40){
  m.al*=.674+.586*tile(4,p*.463);
  m.scatter=.11;
  n=detail(n,p*.463,relief(4,p*.463),.42);
 }else if(M==41){
  m.al*=.482+texture(uPine,b).ggg*1.437;m.scatter=.16;m.rough=.572;
 }else if(M==44||M==46||M==52){
  m.rough=.661;m.scatter=.474;
 }else if(M==29||M==34||M==55||M==54||M==88){
  float k=M==54?.718:M==34?1.572:3.46;
  m.glow=vec3(1.,.456,.114)*(k+.241*UV.y);
  m.rough=.352;
 }else if(M==58||M==64||M==65||M==86){
  m.metal=.312;m.rough=.112;m.gloss=.268;
  if(uWorld==3)m.glow=m.al*.535;
 }else if(M==46||M==37||M==36||M==66||M==71||M==72||M==75||M==92){
  m.glow=m.al*(M==71?1.758:3.744);
  m.rough=.311;
 }else if(M==50||M==51||M==59){
  m.rough=.508;m.gloss=.139;
 }else if(M==61||M==85||M==96){
  m.al=linearize(M==96?texture(uAirport,UV).rgb:texture(uSigns,UV).rgb);
  m.glow=m.al*1.851;
 }else if(M==87){
  m.rough=.271;m.al*=.578;
  m.glow=m.al*.84;
 }
 if(uWorld==3&&M<20)m.al*=1.257;
 if(M==17||M==18||M==19)m.glow=m.al*2.08;
 if(M==93){m.metal=.459;m.rough=.388;m.al*=.471+tile(3,p*.237);}
 return lightSurface(m,n,v,shadow);
}`;

