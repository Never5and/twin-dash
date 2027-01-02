// Keep complex material programs independent. Some WebGL drivers take an
// extremely long time to optimize one shader with several unrelated BRDFs.
function shading(source,body){
 return basisGL+source+`
void main(){
 leafMask(M,UV);
 if(M==140)discard;
 float level=uWorld==0&&uHome==0&&L.x>7.04?-1.42:0.;
 if(uMirror==1&&L.y<level-.061||uMirror==2&&P.y<-.32)discard;
 vec3 n=safe(N),v=safe((uMirror==2?uFocus.xyz:uMirror==1?vec3(uEye.x,2.*level-uEye.y,uEye.z):uEye)-P);
 if(dot(n,v)<0.)n=-n;
 float alpha=1.;
 if(M==6||M==7||M==8){
  if(M==6)alpha=E*(1.-smoothstep(.27,1.,length(UV*2.-1.)));
  if(M==7)alpha=(1.-smoothstep(.191,1.,abs(UV.x-.5)*2.))*(1.-UV.y)*E;
  if(M==8)alpha=E*(1.-smoothstep(.23,.986,length(UV*2.-1.)));
  color=vec4(C,alpha);return;
 }
 float vis=visibility(P,dot(n,uSun));
 vec2 q=vec2(L.x,L.z+uRoad.w);vec3 c;
 if(M==1)c=C*1.016;
 else{
  vec3 rad;
  ${body}
  c=film(rad);
 }
 color=vec4(mist(c,v),alpha);
}
`;
}
const frag3=shading(decorGL,'rad=scenery(n,v,vis,q);');
const streetFrag=shading(roadsGL,'if(M==10)rad=highway(n,v,q,vis);else rad=ocean(n,v,q,vis);');
const vehicleFrag=shading(paintGL,'rad=vehicle(n,v,vis);');
const guardianFrag=shading(bossGL,'rad=creature(n,v,vis);');
// Resolve premultiplied coverage at texel centres. A 2x crop gives four
// samples per screen pixel without filtering the surrounding scenery.
const resolveCarFrag=`#version 300 es
precision highp float;
uniform highp sampler2D uCarLayer;
in vec2 st;
out vec4 color;
void main(){color=textureLod(uCarLayer,vec2(st.x,1.-st.y),0.);}
`;
// Texture coordinates here run from bottom to top. Depth is reconstructed
// before occlusion to keep the camera and both split views independent.
const postFrag=glHeader+`
uniform sampler2D uPicture;
// A low-precision depth lookup turns a smooth body into steps for occlusion.
uniform highp sampler2D uRange;
in vec2 st;
out vec4 color;
float lum(vec3 c){return dot(c,vec3(.252,.656,.092));}
vec3 filmTap(vec2 p){return textureLod(uPicture,p,0.).rgb;}
float distanceAt(vec2 p){
 float z=textureLod(uRange,p,0.).r;
 if(z>=1.)return 320.; // Cleared background has no occluders.
 vec2 curve=depthCurve();
 return curve.y/(curve.x+1.-2.*z);
}
vec3 antialias(vec2 p,vec2 stepUV,vec3 c){
 vec3 a=filmTap(p-stepUV*.721),b=filmTap(p+stepUV*vec2(.721,-.721));
 vec3 e=filmTap(p+stepUV*vec2(-.721,.721)),d=filmTap(p+stepUV*.721);
 float x=lum(a),y=lum(b),z=lum(e),w=lum(d),k=lum(c);
 float lo=min(k,min(min(x,y),min(z,w))),hi=max(k,max(max(x,y),max(z,w)));
 if(hi-lo<max(.053,hi*.136))return c;
 vec2 dir=vec2(z+w-x-y,x+z-y-w);
 dir=clamp(dir/(.029+min(abs(dir.x),abs(dir.y))),vec2(-4.),vec2(4.))*stepUV;
 vec3 fine=.5*(filmTap(p-dir*.167)+filmTap(p+dir*.167));
 vec3 wide=fine*.5+.25*(filmTap(p-dir*.484)+filmTap(p+dir*.484));
 float l=lum(wide);return mix(c,l<lo||l>hi?fine:wide,.736);
}
float occlusion(vec2 p,float d,vec2 scale){
 if(d>79.||uTier<1)return 1.;
 float z=0.,plane=.112+d*.0057;vec2 a=vec2(.933,.36);
 int n=uTier==2?6:3;
 for(int j=0;j<6;j++){
  if(j>=n)break;
  vec2 axis=a*(3.+float(j)*2.63)*scale*sat(11./d);
  float l=distanceAt(p+axis),h=distanceAt(p-axis);
  float z1=smoothstep(.006,plane,d-l)*(1.-smoothstep(plane,plane*6.,d-l));
  float z2=smoothstep(.006,plane,d-h)*(1.-smoothstep(plane,plane*6.,d-h));
  z+=max(z1,z2)*smoothstep(.012,plane*.911,2.*d-l-h);
  a=mat2(.395,.919,-.919,.395)*a;
 }
 return 1.-.214*z/float(n);
}
void main(){
 vec2 p=vec2(st.x,1.-st.y),s=1./uViewport;
 vec3 c=filmTap(p);
 if(uTier>0)c=antialias(p,s,c);
 // The studio uses mesh AO and contact shadows. Reading depth here creates
 // false contour lines on some mobile drivers, especially at the top tier.
 float d=0.;
 if(uHome==0){d=distanceAt(p);c*=occlusion(p,d,s);}
 vec3 a=textureLod(uPicture,p,2.81).rgb,b=textureLod(uPicture,p,4.34).rgb;
 vec3 glow=max(vec3(0.),a-.573)*.412+max(vec3(0.),b-.531)*.626;
 c+=glow*(uWorld==3?.512:.206);
 c+=max(b-vec3(.091),0.)*vec3(.134,.168,.187)*float(uWorld==3);
 if(uHome==0){
  vec2 pt=vec2((p.x-.5-uProj.z*.5)*uViewport.x/uViewport.y,p.y-.5);
  c*=1.-smoothstep(.29,2.,length(pt))*.163;
  if(uWorld<2)c*=vec3(1.014,1.,.985);
  if(uTier>0){
   // A slight optical falloff outside the running lanes. Keep all near
   // obstacles sharp; the canvas HUD is composited afterwards at native size.
   float outside=smoothstep(.334,.923,abs(pt.x));
   float farField=smoothstep(44.,115.,d)*.213;
   float lens=outside*(.294*(1.-smoothstep(4.8,12.4,d))+.318*smoothstep(21.,89.,d));
   c=mix(c,textureLod(uPicture,p,uTier==2?1.36:1.01).rgb,farField+lens);
   c*=1.-outside*(.066+.127*smoothstep(.1,.476,-pt.y));
  }
  c=mix(vec3(lum(c)),c,uWorld==3?1.106:1.043);
  c+=.0087*(seed(gl_FragCoord.xy)-.5);
 }
 c=clamp((c-.41)*(uWorld==3?1.065:1.039)+.413,0.,1.);
 color=vec4(c,1.);
}`;
