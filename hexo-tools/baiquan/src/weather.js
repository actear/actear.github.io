// Sky light, lit surfaces and precipitation. All motions use world metres.
let weather=0
const ambients=[
 ['#1b66ab','#dfedfa','#fffefa','#ffedc9',[-.77,.63,.57],3.17,1.10,'#d3e4ef',.00304,-.026],
 ['#354e88','#ffcd96','#ffc889','#ffab66',[-1,.204,.077],3.40,1.05,'#ffc99c',.00416,.007],
 ['#718aaf','#e7ecff','#e8f2ff','#fff0df',[-.9,.58,.3],1.28,1.85,'#c4d9f5',.00773,.085],
 ['#243553','#8da4b7','#8491a2','#c2d1e3',[-.4,.46,-.7],.43,1.18,'#8398aa',.00765,.226]
]
function noiseAtlas(){
 const size=512,lum=new Float32Array(size*size)
 let seed=21543
 const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967295)
 for(let [n,a] of [[8,.50],[16,.26],[32,.136],[64,.079],[128,.044],[256,.024],[512,.018]]){
  const f=Float32Array.from({length:n*n},random)
  for(let j=0;j<size;j++){
   const y=j/size*n,iy=y|0,fy=smooth(y-iy)
   for(let i=0;i<size;i++){
    const x=i/size*n,ix=x|0,fx=smooth(x-ix),right=(ix+1)%n,b=(iy+1)%n*n
    lum[j*size+i]+=a*(mix(mix(f[iy*n+ix],f[iy*n+right],fx),mix(f[b+ix],f[b+right],fx),fy)-.5)
   }
  }
 }
 let data=new Uint8Array(size*size*4)
 for(let i=0;i<lum.length;i++){
  data[4*i]=clamp(.5+lum[i]*1.38)*255; data[4*i+1]=random()*255
  data[4*i+2]=clamp(.5+lum[(i+33142)%lum.length])*255;data[4*i+3]=255
 }
 const atlas=new T.DataTexture(data,size,size)
 atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.magFilter=T.LinearFilter
 atlas.minFilter=T.LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true
 return atlas
}
const textureNoise=noiseAtlas()
const skyUniforms={zen:{value:new T.Color()},hor:{value:new T.Color()},cloud:{value:new T.Color()},dir:{value:new V()},time:{value:0},cover:{value:0},glow:{value:new T.Color()},climate:{value:0},atlas:{value:textureNoise}}
const sky=obj(new T.SphereGeometry(660,44,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:skyUniforms,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;uniform vec3 zen,hor,cloud,dir,glow;uniform float time,cover,climate;uniform sampler2D atlas;
 float vapor(vec2 p){
  return .71*texture2D(atlas,p).r+.22*texture2D(atlas,p.yx*2.67+.31).r+.07*texture2D(atlas,p*7.82).b;
 }
 void main(){
  vec3 v=normalize(ray);float y=max(.001,v.y);float s=max(dot(dir,v),0.);
  float d=length(v-dir);bool dusk=climate==1.;
  vec3 horizon=hor,middle=cloud;
  vec3 color=mix(horizon,zen,pow(1.-exp(-3.58*y),.98));
  if(dusk){
   vec3 band=mix(vec3(1.,.285,.117),vec3(1.08,.522,.186),pow(s,5.));
   color=mix(mix(horizon,band,smoothstep(.01,.22,y)),zen,smoothstep(.134,.685,y));
   color+=vec3(.59,.15,.036)*exp(-pow(abs(y-.21)/.179,2.))*pow(s,6.);
  }
  if(v.y>0.){
   vec2 u=vec2(v.x,v.z)/(y+.09);
   vec2 p=u*vec2(.107,.089)+vec2(.3+time*.00089,.79+time*.00021);
   vec2 w=normalize(dir.xz);
   float q=vapor(p)+cover;
   float shade=vapor(p+.016*w)+cover;
   float soft=smoothstep(.489,.662,q)*smoothstep(.03,.21,y);
   float rim=clamp((q-shade)*3.4+.48,0.,1.);
   vec3 top=cloud*1.24,base=cloud*vec3(.51,.652,.85);
   if(dusk){
    top=mix(vec3(1.,.43,.25),vec3(2.1,1.02,.334),pow(s,8.));
    base=mix(vec3(.237,.139,.25),vec3(.449,.189,.173),s*s);
    soft*=1.-.87*exp(-d*d*57.);
   }
   if(climate==3.){top=vec3(.355,.428,.50);base=vec3(.056,.079,.119);soft=smoothstep(.37,.58,q)*smoothstep(.013,.34,y);}
   float dark=smoothstep(.42,.831,q+.05*(1.-rim));
   vec3 mist=mix(top,base,dark)+mix(base,top,rim)*.19;
   float high=texture2D(atlas,u*vec2(.024,.071)+.003*time).r;
   color=mix(color,mix(top,color,.66),smoothstep(.47,.76,high)*smoothstep(.1,.55,y));
   color=mix(color,mist,soft*.97);
   if(climate<2.){
    float r=dusk?.031:.019;
    float disk=1.-smoothstep(r-.001,r+.0015,d);
    color+=glow*(.33*pow(s,13.)+.54*exp(-10.*d)+1.34*exp(-35.*d));
    color+=vec3(1.,.89,.60)*disk*5.3;
   }else if(climate==2.)color+=glow*pow(s,18.)*.30;
  }
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
}),0,0,0,0,false,false)
sky.renderOrder=9
// Airborne streaks and flakes in a wrapping 3D volume. Camera movement gives parallax.
function precipitation(isRain){
 const g=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(1,1)
 g.index=plane.index;g.attributes.position=plane.attributes.position;g.attributes.uv=plane.attributes.uv
 const count=isRain?11200:14200
 let state=1995
 let data=Float32Array.from({length:count*4},()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296))
 g.setAttribute('aSeed',new T.InstancedBufferAttribute(data,4));g.instanceCount=count
 const m=new T.ShaderMaterial({
  depthWrite:false,transparent:true,side:T.DoubleSide,uniforms:{t:skyUniforms.time,downpour:{value:isRain}},
  vertexShader:`uniform float t;uniform bool downpour;attribute vec4 aSeed;varying vec2 v;varying float opacity;
  void main(){
   v=uv*2.-1.;
   float k=aSeed.w,fall=downpour?mix(11.,17.,k):mix(.88,1.88,k);
   vec3 bounds=vec3(51.,26.,51.);
   vec3 p=aSeed.xyz*bounds;
   if(downpour){p+=vec3(1.79*t,-fall*t,.684*t);}
   else p+=vec3(.46*t+.52*sin(t*1.61+21.*k),-fall*t,.27*t+.75*sin(t*.92+aSeed.y*63.));
   p=mod(p-cameraPosition+.5*bounds,bounds)-.5*bounds+cameraPosition;
   float ht=p.y-((p.x< -60.&&p.z< -23.)?-1.44:0.);
   vec4 mv=viewMatrix*vec4(p,1.);float z=-mv.z;
   opacity=smoothstep(.55,2.,z)*(1.-smoothstep(16.,25.,z))*smoothstep(.035,.35,ht);
   if(abs(p.x+24.)<2.38&&abs(p.z+64.)<2.38&&ht<3.67)opacity=0.;
   if(downpour){
    opacity*=.14+.45*k;
    mv.xy+=vec2(position.x*(.011+.00137*z),0.);
    mv.xyz+=(mat3(viewMatrix)*vec3(-1.79,fall,-.684))*(position.y*.024);
   }else{
    float scale=.035+.119*k*k+.008*clamp(3.-z,0.,3.);
    mv.xy+=position.xy*scale;
    opacity*=.54+.46*k;
   }
   if(opacity<.002)mv.z=1.;
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`uniform bool downpour;varying vec2 v;varying float opacity;void main(){
   float a=downpour?(1.-min(1.,abs(v.x)))*max(0.,1.-v.y*v.y):(1.-smoothstep(.18,1.,dot(v,v)));
   gl_FragColor=vec4(downpour?vec3(.55,.75,.99):vec3(1.21,1.26,1.36),opacity*clamp(a,0.,1.));
   #include <colorspace_fragment>
  }`
 })
 let o=obj(g,m);o.frustumCulled=false;o.renderOrder=24;o.visible=false;return o
}
const flake=precipitation(false),drizzle=precipitation(true)
const pools=[]
function radialMap(stops){
 return canvasTex(192,192,(c,w,h)=>{
  let g=c.createRadialGradient(96,96,0,96,96,96)
  stops.forEach(([k,a])=>g.addColorStop(k,'rgba(255,255,255,'+a+')'))
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}
function addLightPools(){
 // Add snow to projecting surfaces in world space, leaving the vertical faces bare.
 for(let m of [flat,plaster,stone,pineMat]){
  m.onBeforeCompile=s=>{
   s.uniforms.winterMode=skyUniforms.climate
   s.fragmentShader='uniform float winterMode;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(winterMode==2.){
     float up=(vec4(normal,0.)*viewMatrix).y;
     float snowCap=smoothstep(${m===pineMat?'0.17,0.85':'0.53,0.925'},up);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.85,.96),snowCap*${m===pineMat?'.82':'.98'});
    }`)
   if(m===plaster){
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     // The plaster texture repeats four times vertically on each block.
     float elevation=vMapUv.y*.25;
     float atFoot=1.-smoothstep(.0,.23,elevation);
     float atCornice=smoothstep(.96,1.,elevation);
     diffuseColor.rgb*=1.-vec3(.3,.26,.19)*atFoot-.18*atCornice;
    `)
   }
  }
  m.customProgramCacheKey=()=>m===plaster?'schoolWall':m===pineMat?'pineCap':'whiteCap'
 }
 let lantern=radialMap([[0,1],[.065,.85],[.18,.33],[.47,.088],[1,0]])
 let beam=radialMap([[0,.7],[.29,.59],[.67,.26],[1,0]])
 const halo=new T.SpriteMaterial({map:lantern,color:'#ffca77',transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const pool=new T.MeshBasicMaterial({map:beam,color:'#ffbf6e',transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(let [p,b] of lightPosts){
  let o=new T.Sprite(halo);o.scale.set(3.44,3.44,1);o.position.set(...p);o.position.y-=.06;scene.add(o)
  let m=obj(quad,pool,p[0],b[1]+.075,p[2],[-PI/2,0,0]);m.scale.set(8.6,9.6,1)
  pools.push(o,m)
 }
 // Window light is strongest near the ceiling and attenuated by the drapes.
 for(let m of [...windowMats,blueglass]){
  m.onBeforeCompile=s=>{
   s.uniforms.localSun=skyUniforms.dir;s.uniforms.phaseSky=skyUniforms.climate
   s.uniforms.cloudMap=skyUniforms.atlas;s.uniforms.cloudTime=skyUniforms.time
   s.fragmentShader='uniform vec3 localSun;uniform float phaseSky,cloudTime;uniform sampler2D cloudMap;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    float paneLight=.42+.74*smoothstep(.04,.78,vMapUv.y);
    float curtain=smoothstep(.11,.38,diffuseColor.r);
    totalEmissiveRadiance*=paneLight*(1.-.48*curtain);
    totalEmissiveRadiance*=1.+.32*exp(-abs(vMapUv.y-.72)*28.);
   `).replace('#include <opaque_fragment>',`
    vec3 look=normalize(vViewPosition);
    vec3 sunlight=normalize(mat3(viewMatrix)*localSun);
    vec3 bounce=reflect(-look,normal);
    float glint=pow(max(0.,dot(bounce,sunlight)),64.);
    vec3 outside=(vec4(bounce,0.)*viewMatrix).xyz;
    float horizon=smoothstep(-.11,.31,outside.y);
    vec2 coord=outside.xz/(max(outside.y,0.)+.09)*vec2(.107,.089);
    float clouds=texture2D(cloudMap,coord+vec2(.3,.79)+cloudTime*vec2(.00089,.00021)).r;
    float grazing=pow(max(0.,1.-abs(dot(look,normal))),3.);
    vec3 skyBounce=phaseSky==1.?vec3(1.,.46,.145):phaseSky==3.?vec3(.27,.4,.54):vec3(.43,.69,.99);
    vec2 edge=min(vMapUv,1.-vMapUv);
    outgoingLight*=.74+.26*smoothstep(.0,.088,min(edge.x,edge.y));
    vec3 reflection=mix(skyBounce,vec3(.92,.94,1.),.54*smoothstep(.46,.67,clouds));
    outgoingLight+=reflection*(.156*horizon+.31*grazing+glint*1.28)*(.46+.54*vMapUv.y);
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>'schoolGlass'
 }
}
function updateFlurries(t){
 if(skyUniforms.time.value!==t)skyUniforms.time.value=t
}
function light(mode){
 weather=mode
 const [zen,hor,cloud,sunC,d,int,h,fog,density,cover]=ambients[mode],u=skyUniforms
 u.zen.value.set(zen);u.hor.value.set(hor);u.cloud.value.set(cloud);u.glow.value.set(sunC);u.cover.value=cover
 u.climate.value=mode;u.dir.value.set(...d).normalize();sun.position.copy(u.dir.value).multiplyScalar(290)
 sun.color.set(sunC);sun.intensity=int;hemi.intensity=h
 hemi.color.set(['#d6ecff','#beb9ff','#d1e2ff','#b2cde8'][mode])
 hemi.groundColor.set(['#eed2bf','#e89974','#deeaff','#7b95b0'][mode])
 scene.fog.color.set(fog);scene.fog.density=density
 flake.visible=mode===2;drizzle.visible=mode===3
 snowOnly.forEach(o=>o.visible=flake.visible);summerOnly.forEach(o=>o.visible=!flake.visible)
 pools.forEach(o=>{o.visible=mode!==0;o.material.opacity=(o.isSprite?1.08:.24)*[0,.58,.72,1][mode]})
 lampGlows.forEach((m,i)=>{
  const w=m===bulb?[.09,3.2,4.,4.6][mode]:[0,.88,.86,1.17][mode]*(1-.16*(i%3))
  m.emissive.set('#ffb05d').multiplyScalar(w)
 })
 pineMat.emissive.set(mode===2?'#39485a':'#07150d')
 renderer.shadowMap.needsUpdate=true
}
