// All micrographs are evaluated in each component's own coordinate space.
// This keeps the old paint, salt, fur and crystal boundaries pinned to the rig.
const bossGL=`
float cleavage(vec2 xy){
 vec2 cell=floor(xy),t=fract(xy);vec2 near2=vec2(5.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 k=vec2(float(i),float(j)),p=k+cell;
  vec3 u=fract(vec3(p.xyx)*vec3(.13787,.238,.197));
  u+=dot(u,u.yzx+39.038);
  vec2 pt=fract((u.xx+u.yz)*u.zy);
  vec2 dis=k+.183+.679*pt-t;
  float d=dot(dis,dis);
  near2=vec2(min(near2.x,d),min(near2.y,max(near2.x,d)));
 }
 return sqrt(near2.y)-sqrt(near2.x);
}
vec3 creature(vec3 n,vec3 v,float shadow){
 float t=uMotion.w;
 float wind=smoothstep(.12,1.,uShell.x),flash=uShell.y,smite=uShell.z;
 vec3 al=linearize(C);
 Finish m=Finish(al,.018,.374,.956,.049,.08,vec3(0));
 vec2 plane=O.xy+O.z*vec2(.587,-.371);
 vec2 reliefUV=plane*.602+.307;
 float nv=sat(dot(n,v)),edge=fres(nv);
 float fine=nse(plane*.871+.016),dark=nse(plane*.117+.43);
 vec3 chargeColor=vec3(1.,.209,.051);
 float translucency=0.;
 if(M<=209){
  float age=smoothstep(.443,.627,dark*.71+fine*.29);
  vec2 st=reliefUV*1.133;
  vec3 dotty=tile(5,st);
  vec3 bump=relief(5,st);
  float pigment=dotty.r*.721+dotty.g*.279;
  float salt=smoothstep(.697,.823,pigment*.714+.286*fine);
  m.al*=.489+.368*pigment+.253*fine;
  m.rough=.231+.146*age;
  m.scatter=.21;
  m.gloss=.057;
  m.ao*=.84+.16*bump.b;
  if(M<=202){
   n=detail(n,st,bump,.396);
   m.al*=mix(vec3(.697,.224,.107),vec3(1.225,1.624,1.061),smoothstep(.35,.764,dark+.172*(fine-.511)));
   m.al=mix(m.al,vec3(.872,.614,.324),salt*(.171+.247*age));
   m.al*=1.-.23*smoothstep(.6,.756,fine);
   m.rough=.158+.135*age;
   m.scatter=M==201?.344:.162;
   m.gloss=.089;
   translucency=.101;
  }else if(M==203){
   m.al*=.786+.447*fine;
   m.rough=.226;m.gloss=.089;
   n=detail(n,st,bump,.221);
  }else if(M==204){
   // Dark cornea with blue edge and orange reflected lower lid.
   m.al=vec3(.003,.004,.005);
   m.gloss=.147;m.metal=.009;m.rough=.072;
   m.glow=vec3(.104,.161,.196)*edge*.917;
  }else if(M==205||M==209){
   m.rough=.249;m.scatter=.276;
   m.al*=.911+.153*dark;
   n=detail(n,st,bump,.346);
  }else if(M==206){
   m.al*=.81+fine*.329;m.metal=.652;m.rough=.193;m.gloss=.072;
  }else if(M==207){
   m.glow=al*(.824+1.256*wind+.901*smite);
   m.rough=.16;
  }else if(M==208){
   m.glow=al*2.33;m.rough=.105;
  }
 }
 if(M>=210&&M<230){
  chargeColor=vec3(1.,.261,.031);
  if(M==210||M==211||M==212||M==213||M==214||M==227){
   // Split highlight lobes over the undercoat and the outer tapered locks.
   // Their longitudinal coordinate follows the path of each lock.
   vec2 st=UV;
   float tufts=nse(st*vec2(.31,1.4)+.271*plane);
   float scale=M==211?2.19:M==210?12.4:4.17;
   vec2 p=vec2(st.x*scale+tufts*.018,st.y*.432);
   float strands=nse(p+.003*dark),thick=nse(vec2(p.x*.371,p.y*1.151));
   m.al*=.504+.507*strands+.296*thick+.193*fine;
   m.rough=.827;m.gloss=.018;m.scatter=.284;m.metal=.0;
   float tuft=M==211?.593:M==214?.41:.931;
   m.ao*=.811+.217*tufts;
   if(M==211){
    m.al*=.511+.651*smoothstep(.058,.979,st.y);
    m.scatter=.559;
   }
   vec3 feather=vec3(.967,.709,.451);
   float fringe=pow(sat(1.-nv),2.47)*tuft;
   m.glow=al*sat(dot(v,-uSun))*.61*fringe+feather*fringe*(.096+.36*wind);
   translucency=.18;
   if(M==227)m.glow+=al*(.103+wind*.323);
  }else if(M==215){
   m.al*=.261+.476*dark;
   m.rough=.61;m.gloss=.036;m.ao=.874;
  }else if(M==216){
   m.rough=.113;m.gloss=.081;
   m.al*=.077;
  }else if(M==217){
   float iris=.638+.262*cos(32.*atan(UV.x-.5,UV.y-.5))+.191*fine;
   m.al*=iris;
   m.rough=.131;m.gloss=.031;m.ao=.92;
   m.glow=al*iris*(1.142+wind*1.35);
  }else if(M==218){
   m.rough=.263;m.al*=.49+.51*fine;m.gloss=.086;
   n=detail(n,reliefUV,relief(5,reliefUV*2.64),.331);
  }else if(M==219){
   m.metal=.793;m.rough=.224;m.gloss=.096;
   m.al*=.628+.663*fine;
   m.glow=al*.118;
  }else if(M==220){
   m.metal=.211;m.rough=.118;m.gloss=.131;
   m.glow=al*(.501+.603*wind+.34*edge+.317*pow(sat(dot(n,uSun)),3.));
  }else if(M==221){
   m.rough=.217;m.glow=al*3.34;
  }else if(M==222){
   m.rough=.284;m.scatter=.372;m.gloss=.05;
   m.glow=al*(1.624+1.302*wind+.44*sin(4.774*t+O.x));
  }
 }
 if(M>=230&&M<240){
  chargeColor=vec3(.086,.741,1.);
  vec2 st=plane*.294;
  vec3 b=relief(1,st),mineral=tile(1,st);
  float grain=mineral.r*.421+mineral.g*.579;
  float snow=smoothstep(.243,.786,n.y+.913*(grain-.46)+.449*(fine-.391));
  if(M==230||M==233||M==238){
   // Slate and fractured moraine with slight internal blue bounce.
   n=detail(n,st,b,M==233?.611:1.263);
   m.al*=(.287+2.263*grain*grain+.928*mineral)*vec3(.831,1.,1.362);
   m.al*=.591+.823*fine;
   m.rough=M==233?.316:.508;
   m.metal=M==233?.412:.057;
   m.ao=.721+.217*b.b;m.scatter=.103;
   if(M==230||M==238)m.al=mix(m.al,vec3(.727,.812,.92)*(.681+.45*fine),snow*(M==238?.397:.923));
   if(M==230)m.glow=vec3(.001,.131,.204)*(1.-snow)*(.26+.73*sat(1.-nv))*(1.-smoothstep(.012,.047,cleavage(st*5.2+b.rg*.099)));
  }else if(M==231||M==232||M==235||M==239){
   float cut=cleavage(plane*1.764+.186*b.rg+.091*fine);
   float streak=(1.-smoothstep(.0,.046+.044*fwidth(cut),cut))*(.284+.71*dark)*smoothstep(.122,.743,grain);
   float misty=smoothstep(.34,.779,.481*grain+.318*fine+.249*dark+.134*nse(st*2.18));
   m.al*=vec3(.33,.549,.765)*(.392+.642*fine);
   m.al=mix(m.al,vec3(.641,.881,.986),.327*misty+.688*streak);
   m.rough=.061+.218*misty+.101*streak;m.metal=.054;m.gloss=.141;
   vec3 tunnel=refract(-v,n,.758);
   vec3 refracted=min(vec3(1.35),probe(tunnel,.187)*vec3(.31,.772,.99));
   float veins=.28+.697*smoothstep(.262,.848,dark+.248*fine+.192*grain);
   m.al=mix(m.al,m.al*.411+refracted*.546,veins*.642);
   m.al*=.672+.318*smoothstep(.263,.943,n.y)+.294*streak;
   m.ao=.906;m.scatter=.213;
   n=detail(n,st,b,.076+.19*misty);
   vec3 ice=mix(vec3(.002,.106,.294),vec3(.042,.921,1.),sat(1.-nv));
   float q=pow(sat(dot(n,safe(vec3(.23,-.17,-1.)))),2.53);
   m.glow=(ice*(.036+streak*.742+.257*edge)+m.al*.142)*(M==231?.621:M==239?.496:.873+1.149*wind);
   if(M==235)m.glow+=vec3(.023,.447,.811)*(.618+.721*q+.827*wind);
   translucency=.27;
  }else if(M==234){
   m.glow=al*(1.236+1.73*wind+.274*sin(t*3.13+O.y));m.rough=.168;
  }else if(M==236){
   m.al*=tile(4,st)*1.537+.137;m.scatter=.19;
   m.rough=.534;
   n=detail(n,st,relief(4,st),.521);
  }else if(M==237){
   n=detail(n,st,b,.59);m.al*=.178+.333*fine;
   m.rough=.392;m.gloss=.031;m.metal=.171;
  }
 }
 if(M>=240){
  chargeColor=vec3(.841,.051,.666);
  vec2 st=plane*.423;
  vec2 scratches=vec2(st.x*.64+st.y*.11,st.y*7.31);
  float grain=nse(st*.69),hair=nse(scratches);
  float rust=smoothstep(.544,.711,grain*.688+fine*.312);
  float clean=.921-.416*rust+.148*hair;
  m.al*=clean;
  m.ao=.843+.146*grain;
  m.rough=.234+.176*rust;
  m.metal=.769;m.gloss=.088;m.scatter=.0;
  n=detail(n,st,relief(6,st*1.44),.048+.116*rust);
  if(M==240){
   float weave=.075*sin(163.*plane.x)*sin(161.*plane.y+.43);
   m.al*=.543+weave+.392*fine;m.rough=.36+.263*grain;
   m.metal=.35;m.gloss=.04;
  }else if(M==241||M==243){
   m.al*=.774+.447*hair;
   m.rough=.174+.274*rust+.032*hair;
   m.metal=.891;m.gloss=.113;
   if(M==243)m.glow=al*.057;
  }else if(M==242||M==249){
   float chip=smoothstep(.732,.88,grain*.54+.351*hair+.19*fine);
   m.al=mix(m.al,vec3(.019,.03,.048),chip);
   m.metal=.429+.352*chip;m.gloss=.081;
   m.rough=.191+.257*chip+.053*hair+.1*rust;
   if(M==249)m.glow=al*.207;
  }else if(M==244){
   m.metal=.538;
   m.rough=.137+.129*rust;
   m.gloss=.139;
   m.al*=mix(vec3(.421,1.,1.26),vec3(.961,.221,1.11),1.-nv);
  }else if(M==245){
   m.metal=.433;m.gloss=.076;m.rough=.273;m.glow=al*.441;
  }else if(M==246||M==248){
   float pulse=.42+.51*sin(8.31*t+O.x*4.5+O.y*2.24);
   m.metal=.116;m.gloss=.061;m.rough=.237;
   m.glow=al*(1.741+.439*pulse+1.183*wind+.761*smite);
  }else if(M==247){
   // Anti-reflection coating and concentric optical interference.
   m.rough=.064;m.metal=.081;m.gloss=.264;
   float bend=sin(24.*nv+.051*t);
   m.al*=.724;
   m.glow=(vec3(.247,.053,.297)+vec3(.033,.268,.37)*bend)*(edge+.036);
   m.glow+=.013*al*sin(nv*195.);
  }else if(M==250){
   m.glow=al*(3.414+1.612*wind+.214*sin(t*4.388+O.z*231.));
   m.metal=.157;m.rough=.127;
  }
 }
 vec3 col=lightSurface(m,n,v,shadow);
 // Focused front softbox plus narrow cool and warm edge sources.
 vec3 Lk=safe(vec3(-.437,.757,-.657)),Lt=safe(vec3(.937,.386,.137));
 vec3 hk=safe(v+Lk),ht=safe(v+Lt);
 float l=sat(dot(n,Lk)),r=sat(dot(n,Lt));
 float a=brdf(sat(dot(hk,n)),l,nv,max(m.rough,.183));
 float b=brdf(sat(dot(ht,n)),r,nv,max(m.rough,.142));
 vec3 rgb=mix(vec3(m.gloss),m.al,m.metal);
 vec3 warm=vec3(1.,.823,.663),cool=vec3(.592,.781,1.);
 if(uWorld==2){warm=vec3(.751,.879,1.);cool=vec3(.234,.816,1.);}
 if(uWorld==3){warm=vec3(.937,.793,1.);cool=vec3(.163,.706,1.);}
 col+=m.ao*((.302*l*warm+.089*r*cool)*m.al+rgb*(min(5.,a)*.533*warm+min(6.,b)*.631*cool));
 col+=translucency*m.al*(1.69*edge+.714*sat(dot(-n,Lk)));
 col+=chargeColor*(.008+.304*edge+.282*r*r)*(wind+.731*smite);
 col=mix(col,vec3(1.886,.647,.226)+col*.67,.326*flash);
 return col;
}`;
