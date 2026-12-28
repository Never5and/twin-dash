// Seam-free longitudinal coordinates for three lane surfaces. The mirrored
// draw is reprojected before sampling it with two octaves of local relief.
const roadsGL=`
vec3 mirrored(vec3 v,vec3 n,float blur,float wet,vec2 shift){
 vec3 r=reflect(-v,n);vec3 fallback=probe(r,blur*.14);
 if(uMirror!=0||(uWorld!=3&&uTier==0)||uWorld==2||uBake==1)return fallback;
 vec3 q=projectScene(P);
 vec2 screen=q.xy/max(q.z,.01)*.5+.5;
 float f=1.-smoothstep(.431,.513,max(abs(screen.x-.5),abs(screen.y-.5)));
 vec2 uv=screen+shift*vec2(.061,.173)*(.39+.56*wet);
 vec3 tex=textureLod(uPlanar,clamp(uv,.001,.999),blur).rgb;
 return mix(fallback,decode(tex),f);
}
vec3 highway(vec3 n,vec3 v,vec2 coord,float shadow){
 float x=abs(coord.x),z=coord.y;
 vec2 uv=coord*.286;
 float w=max(.002,fwidth(coord.x)),dw=max(.005,fwidth(z));
 float dash=1.-smoothstep(1.24,1.24+dw,abs(mod(z,6.)-3.));
 float lane=1.-smoothstep(.078,.078+w,abs(x-1.825));
 float border=1.-smoothstep(.091,.091+w,abs(x-5.284));
 float trail=min(abs(x-.916),min(abs(x-2.738),abs(x-4.55)));
 float tire=1.-smoothstep(.076,.43,trail);
 float grain=nse(coord*1.377),oil=nse(coord*.0593),noise=nse(coord*.178);
 vec2 st=uv+vec2(oil,noise)*.028;
 float near=1.-smoothstep(6.,39.,length(P-uEye));
 vec3 paint=uWorld==2?vec3(.41,.541,.671):uWorld==1?vec3(.946,.613,.241):uWorld==3?vec3(.524,.887,.928):vec3(.87,.89,.86);
 float marking=sat(lane*dash+border);
 if(uWorld==2){
  vec3 a=tile(4,st*.8),s=relief(4,st*.8);
  vec3 second=tile(4,vec2(-uv.y,uv.x)*.426);
  vec2 go=vec2(L.x-uTires.x-.266*uTires.y*L.z,L.z);
  float dx=abs(abs(go.x)-.94);
  float track=(1.-smoothstep(.091,.173,dx))*smoothstep(.137,2.33,-go.y)*(1.-smoothstep(.1,.41,uTires.z));
  float groove=smoothstep(.006,.029,min(abs(dx-.088),abs(dx-.042)));
  float tread=(.779+.108*sin((z+dx*.43)*63.)+.109*groove)*track;
  float ribbon=tire*(.782+.377*(grain-.5))+.086*noise;
  vec3 base=linearize(mix(a,second,.318))*vec3(1.091,1.097,1.21);
  base*=1.-.21*ribbon-.238*tread+.044*grain;
  base*=mix(vec3(1),vec3(.563,.713,.831),marking*.85);
  vec3 b=detail(n,st,s,.583);
  b=safe(b+vec3(.21*sign(abs(go.x)-.94)*sign(go.x),0.,-.081)*track);
  Finish m=Finish(base,0.,.723-.234*ribbon,.963,.03,.074,vec3(0));
  vec3 outc=lightSurface(m,b,v,shadow);
  outc+=vec3(.53,.749,1.)*smoothstep(.813,.978,grain)*near*shadow;
  outc+=vec3(1.,.461,.155)*.092*exp(-sq((x-5.86)*.83)-sq((mod(z+6.,12.)-6.)*.63));
  return outc;
 }
 vec3 surface=tile(0,st);
 vec3 normal=relief(0,st);
 vec3 sub=relief(6,uv*.43);
 float dark=1.-smoothstep(.087,.4,abs(x-4.99));
 float offset=.11*normal.r+.081*sub.r+.033*grain;
 float puddle=smoothstep(.618,.746,.69*oil+.243*noise+offset-.074*tire);
 float wet=uWorld==3?.855+.136*puddle:uWorld==1?.361+.581*puddle:.211+.465*puddle;
 vec3 base=linearize(surface)*(.875+.25*noise+.269*oil);
 if(uWorld==1){
  vec2 block=vec2(coord.x*.717+floor(z*.683)*.5,z*.683);
  vec2 f=.5-abs(fract(block)-.5);
  float gaps=1.-smoothstep(.008,.025+dw*.425,min(f.x,f.y));
  vec3 stone=tile(6,uv*.63);
  base=mix(base,linearize(stone)*vec3(.67,.536,.425),.49);
  base*=.81+.27*seed(floor(block))-.337*gaps;
  paint=mix(paint,vec3(.933,.844,.648),.5);
 }
 base*=1.-.133*tire-.191*dark+.184*(grain-.5)*near;
 float fleck=smoothstep(.196,.395,normal.x*.292+grain*.237+noise*.426);
 float lum=marking*(.66+.331*fleck);
 base=mix(base,paint,lum);
 float gloss=sat(.501+wet*.47-.222*grain);
 base*=1.-.54*wet;
 vec2 sl=(normal.xy-.5)*(.441-.383*puddle)+(sub.xy-.5)*.146;
 float rain=0.;
 if(uWorld==3){
  vec2 dr=coord*1.84;vec2 cell=floor(dr);
  float lifetime=fract(seed(cell)+uMotion.w*1.669);
  vec2 dv=fract(dr)-.5;
  float e=length(dv)-.364*lifetime;
  rain=exp(-sq(e*43.))*(1.-lifetime)*smoothstep(.59,.99,seed(cell*.649));
  sl+=dv*rain*near*.197;
 }
 vec3 N0=detail(n,st,normal,(.097+.342*(1.-wet))*(1.-.553*puddle));
 vec3 N=safe(N0+vec3(sl.x,0.,sl.y)*.264);
 float rough=clamp(.667-.431*gloss-.053*puddle+.086*grain,.129,.727);
 Finish m=Finish(base,0.,rough,.92,.045,0.,vec3(0));
 vec3 road=lightSurface(m,N,v,shadow);
 float rim=fres(dot(v,N));
 float filmWet=wet*(.171+.495*rim+.058*puddle);
 vec3 ref=mirrored(v,N,1.114+.82*oil+1.47*(1.-gloss)-.588*puddle,wet,sl);
 if(uWorld==3){
  vec3 city=mix(vec3(.017,.517,1.),vec3(.887,.026,.194),smoothstep(-.71,.71,L.x));
  road+=city*exp(-sq((x-4.955+sl.x)*1.187))*(.193+.117*sin(z*.494));
  road+=vec3(.115,.982,1.)*.51*border;
  road+=vec3(.99,.339,.134)*.073*sat(1.-sq((x-1.13)*.639))*(1.+cos(z*.302));
  road+=.086*rain;filmWet*=1.248;
 }
 vec3 outColor=mix(road,ref,filmWet);
 float nx=L.x-uTires.x;
 float stop=exp(-abs(L.z+3.46)*.89-sq((abs(nx)-.776)*4.073));
 outColor+=vec3(.551,.014,.004)*stop*wet*(1.-sat(uTires.z));
 if(uWorld==0)outColor+=vec3(.033,.018,.005)*shadow;
 outColor+=vec3(.18,.151,.079)*lum*(1.-wet*.72);
 return outColor;
}
vec3 ocean(vec3 n,vec3 v,vec2 q,float vis){
 float t=uMotion.w;
 vec2 p=q*vec2(.126,.297);
 vec2 a=texture(uNoise,p*.377+t*vec2(.036,.014)).xy;
 vec2 b=texture(uNoise,p*vec2(.77,2.23)+.23*a-vec2(.018,.067)*t).xy;
 vec2 w=texture(uNoise,p*vec2(1.36,5.84)+vec2(-.091,.05)*t).xy;
 vec2 ripple=(a-.5)*.247+(b-.5)*.29+(w-.5)*.146;
 vec3 norm=safe(vec3(ripple.x,1.,ripple.y));
 vec3 ray=reflect(-v,norm);
 float f=.174+.667*fres(dot(norm,v));
 vec3 env=probe(ray,.23);
 // The boat and pier reflect on a plane 1.42 metres below the highway.
 // Modulate two spatial frequencies so posts stay connected at the waterline.
 if(uTier>0&&uMirror==0&&uBake==0){
  vec2 chop=(b-.5)*.152+(a-.5)*.069+(w-.5)*.065;
  float strength=1.-smoothstep(58.,104.,length(P-uEye));
  vec3 image=mirrored(v,norm,.46+1.16*w.y,.83,chop);
  env=mix(env,image,.838*strength);
 }
 vec3 glitter=pow(sat(dot(ray,uSun)),121.)*key()*.156+pow(sat(dot(ray,uSun)),814.)*key()*1.76;
 env=env*vec3(.711,.862,.946)/(1.+env*.19);
 vec3 water=mix(vec3(.007,.064,.097),vec3(.017,.245,.283),sat((17.-abs(q.x))*.075+.29*a.x));
 float lace=abs(q.x)-6.48+.291*cos(t*1.44+q.y*.92)+.41*(a.x-.5);
 float foam=(1.-smoothstep(.16,1.04,abs(lace)))*smoothstep(.34,.612,w.r*.46+b.y*.83);
 float waves=.07*smoothstep(.819,.973,w.y*.37+b.x*.91);
 return (.281*water+glitter+mix(water,env,f)+vec3(.56,.706,.734)*(foam+waves))*(.652+.348*vis);
}
`;

