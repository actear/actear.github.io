import * as T from 'three'
const $=id=>document.getElementById(id), el=(tag,cl)=>{let a=document.createElement(tag); if(cl)a.className=cl;return a}
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, V=T.Vector3, clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),radian=PI/180
let seed=1946
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rn=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.16,770),view=$('view')
const mobile=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
const stage=$('stage')
let turned=false
// Some in-app browsers keep a portrait viewport even when the phone is sideways.
// Keep one landscape coordinate system for the camera, HUD and touch input.
function fitStage(){
 const width=innerWidth,height=innerHeight
 turned=mobile&&height>width
 const w=turned?height:width,h=turned?width:height
 stage.classList.toggle('turned',turned)
 stage.classList.toggle('compact',w>=h&&h<=530&&w>=480)
 stage.style.width=w+'px'
 stage.style.setProperty('--play-height',h+'px')
 return {w,h}
}
function playPoint(e,rect){
 const x=e.clientX,y=e.clientY
 return turned?{x:y-rect.top,y:rect.right-x}:{x:x-rect.left,y:y-rect.top}
}
fitStage()
let renderer
try{renderer=new T.WebGLRenderer({canvas:view,antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){$('boot').innerHTML='<b>浏览器未能开启 WebGL 2</b><p>如果在微信里，请点右上角「…」，选择在浏览器打开。也可以用新版 Chrome、Edge 或 Safari 打开此链接。</p>';throw e}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const hemi=new T.HemisphereLight(0xe1eeff,0xffdcc7,1.58),sun=new T.DirectionalLight(0xfff0d9,2.34)
scene.add(hemi,sun,sun.target);sun.castShadow=true
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),software=!!(dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)))
let shadowRes=Math.min(renderer.capabilities.maxTextureSize,software?2048:mobile?2048:4096)
sun.shadow.mapSize.set(shadowRes,shadowRes)
Object.assign(sun.shadow.camera,{left:-186,right:186,bottom:-148,top:148,near:10,far:610})
sun.shadow.normalBias=.028;sun.shadow.bias=-.000048;sun.shadow.camera.updateProjectionMatrix()
scene.fog=new T.FogExp2(0xd8e7ee,.0037)
const flat=new T.MeshLambertMaterial(),white='#fff9eb',warm='#ede4d5',ink='#30323a',red='#cc584b',black='#36343a'
const stickRod=new T.CylinderGeometry(1,1,1,4,1,true)
const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),cyl=new T.CylinderGeometry(1,1,1,12),orb=new T.SphereGeometry(1,12,9),blob=new T.IcosahedronGeometry(1,1),unit=new V(0,1,0)
let batch=new Map(),solids=[],mapBlocks=[],plantCenters=[],snowOnly=[],summerOnly=[],lampGlows=[]
const temp=new T.Object3D()
function put(g,m,x,y,z,w,h,d,col,rot=0,cast=true,rec=true,season=0){
 let bkey=g.id+'_'+m.id+'_'+(+cast)+'_'+(+rec)+'_'+season+'_'+Math.floor(x/68)+'_'+Math.floor(z/65)
 let b=batch.get(bkey)
 if(!b){b={g,m,cast,rec,season,mats:[],colors:[]};batch.set(bkey,b)}
 temp.position.set(x,y,z);temp.scale.set(w,h,d)
 if(typeof rot==='number')temp.rotation.set(0,rot,0)
 else if(rot.isQuaternion)temp.quaternion.copy(rot)
 else temp.rotation.set(...rot)
 temp.updateMatrix();b.mats.push(temp.matrix.clone());b.colors.push(col)
}
function flush(){
 for(const b of batch.values()){
 const mesh=new T.InstancedMesh(b.g,b.m,b.mats.length)
 for(let i=0;i<b.mats.length;i++){mesh.setMatrixAt(i,b.mats[i]);mesh.setColorAt(i,new T.Color(b.colors[i]))}
 mesh.castShadow=b.cast;mesh.receiveShadow=b.rec
 mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;scene.add(mesh)
 if(b.season===1)summerOnly.push(mesh);if(b.season===2)snowOnly.push(mesh)
 }
 batch.clear()
}
function obj(g,m,x=0,y=0,z=0,rot=0,cast=false,rec=true){
 let a=new T.Mesh(g,m);a.position.set(x,y,z);if(Array.isArray(rot))a.rotation.set(...rot);else a.rotation.y=rot
 a.castShadow=cast;a.receiveShadow=rec;scene.add(a);return a
}
function box(x,y,z,w,h,d,c,rot=0,cast=true,m=flat,season=0){put(cube,m,x,y,z,w,h,d,c,rot,cast,true,season)}
function ball(x,y,z,a,b,c,col,rot=0,shade=true,m=flat,season=0){put(orb,m,x,y,z,a,b,c,col,rot,shade,true,season)}
function post(x,y,z,r,h,c,cast=true,m=flat){put(cyl,m,x,y,z,r,h,r,c,0,cast)}
function rod(a,b,r,c,cast=true,square=false,m=flat,season=0){
 let v=new V(...b).sub(new V(...a)),len=v.length(),q=new T.Quaternion().setFromUnitVectors(unit,v.normalize())
 put(square?cube:r<=.085?stickRod:cyl,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,c,q,cast,true,season)
}
function tube(pts,r,col,segs=12){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V(...p))),segs,r,7,false)
 put(g,flat,0,0,0,1,1,1,col,0,false)
}
function solid(x,z,w,d,h=20){solids.push([x-w/2,z-d/2,x+w/2,z+d/2,h])}
function mat(map,options={}){return new T.MeshLambertMaterial({map,...options})}
function canvasTex(w,h,paint,rep=false){
 let a=el('canvas');a.width=w;a.height=h;paint(a.getContext('2d',{willReadFrequently:true}),w,h)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace
 t.anisotropy=Math.min(software?2:8,renderer.capabilities.getMaxAnisotropy())
 if(rep)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
function terrainTex(amount=45,coarse=10){
 return canvasTex(512,512,(c,w,h)=>{
 const img=c.createImageData(w,h)
 let layers=[4,16,46,110].map(N=>[N,Array.from({length:N*N},()=>rand()-.5)])
 for(let j=0,u=0;j<h;j++)for(let i=0;i<w;i++,u+=4){
 let value=232+amount*(rand()-.5)
 for(let s=0;s<layers.length;s++){
 let [n,field]=layers[s],x=i*n/w,y=j*n/h,xx=x|0,yy=y|0
 let f=(dx,dy)=>field[(xx+dx)%n+((yy+dy)%n)*n]
 value+=mix(mix(f(0,0),f(1,0),x-xx),mix(f(0,1),f(1,1),x-xx),y-yy)*coarse
 }
 img.data[u]=img.data[u+1]=img.data[u+2]=value;img.data[u+3]=255
 }
 c.putImageData(img,0,0)
 },true)
}
const rough=terrainTex(63,13),fine=terrainTex(22,5)
function repeatTex(t,w,h){const a=t.clone();a.repeat.set(w,h);a.needsUpdate=true;return a}
function ground(x,z,w,d,y,c,m=flat,season=0){put(quad,m,x,y,z,w,d,1,c,[-PI/2,0,0],false,true,season)}
function patch(x,z,w,d,y,color,texture=rough,size=8,season=0){
 let m=mat(repeatTex(texture,w/size,d/size));ground(x,z,w,d,y,color,m,season);return m
}
let shadeTex=canvasTex(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#14142699');g.addColorStop(.5,'#15142544');g.addColorStop(1,'#14112100');c.fillStyle=g;c.fillRect(0,0,w,h)})
const shadeMat=new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false})
function shade(x,y,z,w,d){put(quad,shadeMat,x,y,z,w,d,1,'white',[-PI/2,0,0],false,false)}
function facade(x,y,z,w,h,angle,m,c='#ffffff',cast=false,rec=true){
 put(quad,m,x,y,z,w,h,1,c,angle,cast,rec)
}
