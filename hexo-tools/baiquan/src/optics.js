// Draw the campus, an oblique reflection when needed, then light shafts and lens response.
const hdr=renderer.extensions.has('EXT_color_buffer_float')
const rtType=hdr?T.HalfFloatType:T.UnsignedByteType
const frameTarget=new T.WebGLRenderTarget(1,1,{type:rtType,samples:mobile||software?0:4})
frameTarget.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const glowTarget=new T.WebGLRenderTarget(1,1,{type:rtType,depthBuffer:false})
const reflection=new T.WebGLRenderTarget(1,1,{type:rtType})
const mirrorEye=new T.PerspectiveCamera(),sunUV=new V()
const ffCam=new T.OrthographicCamera(-1,1,1,-1,.1,3)
const opticsUniforms={tex:{value:frameTarget.texture},zt:{value:frameTarget.depthTexture},radiance:{value:glowTarget.texture},mirrored:{value:reflection.texture},
 dim:{value:new T.Vector2()},orbUV:{value:sunUV},inversePV:{value:new T.Matrix4()},eye:{value:cam.position},level:{value:0.},...skyUniforms}
function filterPass(body){
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:opticsUniforms,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform vec2 dim;uniform float climate,time,level;uniform sampler2D tex,zt,mirrored,atlas,radiance;
 uniform vec3 orbUV,eye;uniform mat4 inversePV;
 float luma(vec3 x){return dot(x,vec3(.21,.72,.07));}
 float jitter(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 `+body})
 let o=new T.Mesh(quad,material);o.frustumCulled=false;return o
}
const scattered=filterPass(`
 void main(){
  vec2 stepXY=4.7/dim;
  vec3 sum=vec3(0.);
  float sunbeam=0.;
  for(int j=0;j<12;j++){
   float a=float(j)*2.39996;
   vec2 r=vec2(cos(a),sin(a))*sqrt(.1+float(j)*.82);
   vec3 s=texture2D(tex,v+stepXY*r).rgb;
   sum+=max(s-vec3(.46),vec3(0.))*.08333;
  }
  if(climate<2.&&orbUV.z>0.){
   vec2 b=orbUV.xy-v;
   float radial=length(b*vec2(dim.x/dim.y,1.));
   if(radial<1.6){
    float j=jitter(gl_FragCoord.xy);
    for(int i=0;i<32;i++){
     float t=(float(i)+j)/32.;
     vec2 p=v+b*t*.94;
     float skyPixel=step(.999997,texture2D(zt,p).r);
     sunbeam+=skyPixel*(1.-.68*t)/21.2;
    }
    sunbeam*=exp(-radial*3.2)*orbUV.z;
   }
  }
  gl_FragColor=vec4(sum,sunbeam);
 }`)
const develop=filterPass(`
 vec2 ripples(vec2 p){
  vec2 cell=floor(p); vec2 ij=mod(cell,512.)/512.;
  vec2 rng=texture2D(atlas,ij+vec2(.5/512.)).gb;
  vec2 h=fract(p)-.344-.31*rng;
  float radius=length(h),phase=fract(time*1.17+rng.x*21.4);
  float diff=radius-.349*phase;
  return h/(radius+.01)*cos(diff*96.)*exp(-abs(diff)*18.)*(1.-phase);
 }
 vec3 film(vec3 x){
  x=max(x,vec3(0.));
  vec3 lo=min(vec3(.666),x);
  vec3 hi=max(x-.666,vec3(0.));
  return lo+.334*(1.-exp(-hi*2.997));
 }
 void main(){
  vec3 sceneColor=texture2D(tex,v).rgb;
  // Without MSAA, soften only high-contrast edges along the gentler gradient.
  ${frameTarget.samples===0?`
  vec2 px=1./dim;
  vec3 l=texture2D(tex,v-vec2(px.x,0.)).rgb,r=texture2D(tex,v+vec2(px.x,0.)).rgb;
  vec3 u=texture2D(tex,v+vec2(0.,px.y)).rgb,b=texture2D(tex,v-vec2(0.,px.y)).rgb;
  float dx=abs(luma(l)-luma(r)),dy=abs(luma(u)-luma(b));
  vec3 along=mix(l+r,u+b,smoothstep(-.08,.08,dx-dy))*.5;
  sceneColor=mix(sceneColor,along,.34*smoothstep(.055,.25,max(dx,dy)));
  `:''}
  float depth=texture2D(zt,v).r;
  vec4 world=inversePV*vec4(v*2.-1.,depth*2.-1.,1.);
  vec3 P=world.xyz/world.w;
  vec3 V=normalize(eye-P);
  vec2 aspect=vec2(dim.x/dim.y,1.);
  float rain=climate==3.?1.:0., dusk=climate==1.?1.:0.;
  float span=length(P-eye);
  bool pavement=depth<.999998 && abs(P.y-level-.017)<(.094+.000002*span*span);
  vec2 uv=P.xz;
  if(climate==0.&&pavement){
   vec2 wind=vec2(.00089,.00021)*time;
   float shadow=smoothstep(.40,.72,texture2D(atlas,uv*.0047+wind+.28).r);
   sceneColor*=mix(vec3(1.),vec3(.78,.83,.92),shadow);
  }
  if(pavement && (climate==2.||climate==3.)){
   vec3 salt=texture2D(atlas,uv*.197).rgb;
   vec2 stadium=vec2(max(abs(uv.x-13.)-40.,0.),uv.y-4.5);
   float turf=1.-smoothstep(20.1,20.67,length(stadium));
   float low=texture2D(atlas,uv*.021).r;
   if(rain==1.){
    vec2 rings=ripples(uv*1.75)+ripples(uv*2.68+vec2(.24,1.45))*.6;
    float strength=smoothstep(.38,.628,low*.76+.24*salt.r);
    vec2 flow=(salt.rb-.5)*.024+(texture2D(atlas,uv*.43+vec2(0.,-.09*time)).rg-.5)*.007;
    vec2 pos=vec2(v.x,1.-v.y)+(flow+vec2(.019,.035)*rings)*min(1.,6./max(1.,span));
    vec2 blur=vec2(.0012,.012)*(1.12-strength*.79);
    vec3 reflected=texture2D(mirrored,pos).rgb*.41;
    reflected+=(texture2D(mirrored,pos+blur).rgb+texture2D(mirrored,pos-blur).rgb)*.215;
    reflected+=(texture2D(mirrored,pos-2.33*blur).rgb+texture2D(mirrored,pos+2.33*blur).rgb)*.08;
    float grazing=pow(max(0.,1.-abs(V.y)),3.55);
    float sheen=(.14+.39*grazing+.38*strength)*(1.-.87*turf);
    float damp=.54+.28*turf;
    sceneColor=mix(sceneColor*damp,reflected*.91,clamp(sheen,0.,.83))+.065*length(rings)*vec3(.67,.84,1.);
   }else{
    float brightness=luma(sceneColor);
    vec3 cover=vec3(.664,.773,.92)*(.84+.17*salt.r+.10*low+.14*brightness);
    float fresh=clamp(.37+.41*low+.22*salt.r-.16*turf,0.,.88);
    // Preserve cast shadows and avoid a luminous white ring under trees.
    cover*=mix(.57,1.,smoothstep(.04,.65,brightness));
    if(P.y>.039&&brightness>.41)fresh*=.37;
    sceneColor=mix(sceneColor,cover,fresh);
   }
  }
  vec2 offset=vec2(7.)/dim;
  vec4 halo=texture2D(radiance,v)*.38;
  halo+=(texture2D(radiance,v+offset)+texture2D(radiance,v-offset)+texture2D(radiance,v+vec2(offset.x,-offset.y))+texture2D(radiance,v+vec2(-offset.x,offset.y)))*.155;
  vec2 sunRel=(v-orbUV.xy)*aspect;
  float d=length(sunRel);
  vec3 hot=mix(vec3(1.,.863,.56),vec3(1.12,.424,.107),dusk);
  vec3 c=sceneColor;
  c+=halo.rgb*(climate==0.?.115:climate==2.?.21:.36);
  c+=hot*halo.a*(.347+.396*dusk);
  if(orbUV.z>.001&&climate<2.){
   float live=0.;
   for(int i=0;i<5;i++){
    vec2 p=orbUV.xy+.011*vec2(sin(float(i)*1.26),cos(float(i)*1.26));
    live+=step(.999996,texture2D(zt,p).r)*.2;
   }
   live*=orbUV.z;
   c+=hot*live*(.093*exp(-d*4.9)+.15*exp(-d*19.)+.095*exp(-d*6.-abs(sunRel.y)*72.));
   vec2 axis=(orbUV.xy-.5)*aspect;
   vec2 a=(v-.5)*aspect;
   c+=vec3(.12,.17,.09)*live*.21*exp(-50.*length(a+axis*.74));
  }
  if(climate==0.)c=(c*vec3(1.025,1.024,1.012)-.004)*1.035;
  if(dusk==1.)c=c*vec3(1.08,1.017,.95)+vec3(.004,.003,.011);
  if(climate==2.)c*=vec3(.982,1.011,1.049);
  if(rain==1.)c=c*vec3(.95,1.008,1.07)+vec3(.001,.005,.008);
  if(dusk==1.&&pavement&&V.y>0.&&V.y<.46){
   vec2 wp=P.xz;float r=length(vec2(max(0.,abs(wp.x-13.)-40.),wp.y-4.5));
   float shine=pow(max(0.,dot(normalize(V.xz),normalize(vec2(1.,-.077)))),56.);
   float rough=texture2D(atlas,wp*.446).g;
   c+=hot*.147*shine*(.37+rough*.62)*mix(.17,1.,smoothstep(20.3,21.,r))*exp(-abs(V.y-.187)*5.);
  }
  float vignette=dot(v-.5,v-.5);
  c*=1.-.26*vignette;
  c=film(mix(vec3(luma(c)),c,1.015));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`)
function mirrorPass(y){
 const v=mirrorEye,d=cam.getWorldDirection(new V())
 v.copy(cam,false);v.position.y=2*y-cam.position.y
 v.lookAt(v.position.x+d.x,v.position.y-d.y,v.position.z+d.z);v.updateMatrixWorld()
 // Oblique near plane excludes ground and geometry on the underside of the mirror.
 const clip=new T.Plane(new V(0,1,0),-y-.106).applyMatrix4(v.matrixWorldInverse)
 let p=new T.Vector4(...clip.normal.toArray(),clip.constant),e=v.projectionMatrix.elements
 const far=new T.Vector4(Math.sign(p.x)/e[0],Math.sign(p.y)/e[5],-1,(1+e[10])/e[14])
 let s=p.dot(far)
 if(s>0){p.multiplyScalar(2/s);e[2]=p.x;e[6]=p.y;e[10]=1+p.z;e[14]=p.w}
 drizzle.visible=false;sky.position.copy(v.position)
 renderer.setRenderTarget(reflection);renderer.render(scene,v)
 sky.position.copy(cam.position);drizzle.visible=true
}
function renderWorld(){
 const w=view.width,h=view.height
 cam.updateMatrixWorld()
 if(frameTarget.width!==w||frameTarget.height!==h){
  frameTarget.setSize(w,h);glowTarget.setSize(Math.ceil(w/4),Math.ceil(h/4))
  const q=mobile||software?.4:.62
  reflection.setSize(Math.ceil(w*q),Math.ceil(h*q))
  opticsUniforms.dim.value.set(w,h)
 }
 const level=cam.position.y<7&&floorY(cam.position.x,cam.position.z)<-.85?-1.44:0
 opticsUniforms.level.value=level
 if(weather===3)mirrorPass(level)
 opticsUniforms.inversePV.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
 const dir=skyUniforms.dir.value
 let dp=cam.getWorldDirection(new V()).dot(dir)
 sunUV.copy(cam.position).addScaledVector(dir,50).project(cam)
 sunUV.set(.5*sunUV.x+.5,.5*sunUV.y+.5,0)
 sunUV.z=clamp(dp*4)*smooth(clamp(Math.min(sunUV.x,sunUV.y,1-sunUV.x,1-sunUV.y)*10))
 renderer.setRenderTarget(frameTarget);renderer.render(scene,cam)
 renderer.setRenderTarget(glowTarget);renderer.render(scattered,ffCam)
 renderer.setRenderTarget(null);renderer.render(develop,ffCam)
}
