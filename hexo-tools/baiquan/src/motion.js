let zoom=1,flyHeight=56,joy=[0,0],look=null,stickID=null,screenTimer,looked=false
function quiet(){keys.clear();joy=[0,0];stickID=null;look=null;$('stick').firstElementChild.style.transform='none'}
function tell(message,duration=2700){
 clearTimeout(flashTimer);$('toast').textContent=message;$('toast').hidden=false
 flashTimer=setTimeout(()=>$('toast').hidden=true,duration)
}
function change(fn){
 clearTimeout(screenTimer);$('veil').style.opacity='1'
 screenTimer=setTimeout(()=>{fn();$('veil').style.opacity='0'},252)
}
function openPage(id){
 if(match)stopMatch()
 if(tour)pause(true)
 quiet();modal=id;curtain.hidden=false
 for(let sheet of document.querySelectorAll('.sheet'))sheet.hidden=sheet.id!==id
 $(id).scrollTop=0
 if(id==='mapPage')paintMap(true)
 $('weatherList').hidden=true;$('toast').hidden=true
}
function closePage(){modal='';curtain.hidden=true;quiet();view.focus({preventScroll:true})}
curtain.onclick=e=>{if(e.target===curtain)closePage()}
document.querySelectorAll('.close').forEach(b=>b.onclick=closePage)
$('mini').onclick=$('allmap').onclick=()=>openPage('mapPage')
$('book').onclick=()=>openPage('bookPage')
$('help').onclick=()=>openPage('helpPage')
$('backgate').onclick=()=>goTo(0)
function movePose([x,z,tx,ty,tz]){
 pose.x=x;pose.z=z;pose.yaw=Math.atan2(x-tx,z-tz);pose.pitch=Math.atan2(ty-floorY(x,z)-1.7,Math.hypot(tx-x,tz-z))
}
function goTo(i){
 stopGuide();stopMatch();setFly(false);closePage();zoom=1;movePose(places[i].view)
 $('toast').hidden=true;lastPaint=-1;visibleState()
}
function layout(){
 let free=!match&&!tour
 $('guide').hidden=!tour;$('match').hidden=$('reticle').hidden=!match
 $('touchbar').hidden=$('base').hidden=!free
 $('flynote').hidden=!flying
 $('prompt').hidden=true;nearest=-1
 if(flying)$('flynote').textContent=mobile?'俯瞰模式 · 拖动画面环顾，轻点右下角落地':'俯瞰模式 · 拖动环顾，滚轮升降，再按 F 落地'
 $('fly').innerHTML=icon(flying?'walk':'fly')
}
function visibleState(){
 const p=flying||tour||match?-1:nearestSpot(pose.x,pose.z)
 let current=areaName(pose.x,pose.z,p)
 if($('location').dataset.text!==current){$('location').dataset.text=current;$('location').innerHTML=icon('pin')+current}
 if(flying||tour||match)return
 if(nearest!==p||lastPaint<0){
 nearest=p
 let atHoop=p===6||p===7
 let canShoot=current==='足球场'||current==='环形跑道'||p===3||atHoop
 $('play').innerHTML=icon(atHoop?'hoop':'ball')+(atHoop?'投篮挑战':'点球挑战')+'<kbd>K</kbd>'
 $('prompt').hidden=(p<0||found.has(p))&&!canShoot
 $('play').hidden=!canShoot;$('stamp').hidden=p<0||found.has(p)
 if(p>=0&&!found.has(p))$('stamp').innerHTML=icon('pin')+places[p].title+' · 盖章 <kbd>E</kbd>'
 }
 if(current==='足球场'||current==='环形跑道'){$('play').hidden=false;$('prompt').hidden=false}
 else if(p!==3&&p!==6&&p!==7){$('play').hidden=true;$('prompt').hidden=$('stamp').hidden}
}
function stamp(){
 if(nearest<0||found.has(nearest)||tour||match||flying)return
 found.add(nearest);persist('stamps',Array.from(found));updatePages();lastPaint=-1;visibleState();chime()
 tell(found.size===9?'九枚印章已集齐！打开集章册可保存纪念卡。':'已盖章  ·  '+places[nearest].title+'　'+found.size+' / 9')
}
$('stamp').onclick=stamp
function startGuide(){clearTimeout(screenTimer);$('veil').style.opacity='0';closePage();stopMatch();setFly(false);zoom=1;setStop(0);layout();$('toast').hidden=true}
function setStop(i){clearTimeout(screenTimer);$('veil').style.opacity='0';
 let s=places[i]
 tour={i,t:0,paused:false}
 $('guideText').innerHTML='<div>校园导览　0'+(i+1)+' / 09</div><b>'+s.title+'</b><p>'+s.desc+'</p>'
 $('pause').innerHTML=icon('pause');$('band').style.width='0';movePose(s.view)
}
function stopGuide(){if(!tour)return;clearTimeout(screenTimer);$('veil').style.opacity='0';tour=null;layout();quiet()}
function pause(value){if(!tour)return;tour.paused=value;$('pause').innerHTML=icon(value?'play':'pause')}
function tourUpdate(dt){
 if(tour.paused)return
 tour.t+=dt
 let p=places[tour.i],len=8.3,rate=clamp(tour.t/len)
 let shift=smooth(rate)
 movePose(p.view.map((a,i)=>mix(a,p.end[i],shift)))
 $('band').style.width=rate*100+'%'
 if(rate>=1){
 let j=tour.i+1;tour.paused=true
 if(j>=9){stopGuide();tell('导览结束，试试在凉亭旁盖章吧。');return}
 change(()=>{if(tour)setStop(j)})
 }
}
$('start').onclick=startGuide;$('pause').onclick=()=>pause(!tour.paused);$('end').onclick=stopGuide
$('prev').onclick=()=>setStop((tour.i+8)%9);$('next').onclick=()=>setStop((tour.i+1)%9)
function legal(x,z){
 if(z< -73.08&&!(z>=-95.1&&x>-79&&x< -56&&(z< -74.6||Math.abs(x+68)<5.51)))return false
 if(z>72.15||x< -152.88||x>167.3)return false
 for(let [l,t,r,b,h] of solids)if(x>l-.32&&x<r+.32&&z>t-.32&&z<b+.32)return false
 return true
}
let oldPitch
function setFly(enable){
 if(enable===flying)return
 if(enable){oldPitch=pose.pitch;pose.pitch=-.82;flyHeight=67;zoom=1}
 else{
 pose.pitch=oldPitch??0
 if(!legal(pose.x,pose.z)){
 let ok=false
 for(let r=.5;r<=30&&!ok;r+=.65)for(let a=0;a<TAU;a+=.25){
 let x=pose.x+sin(a)*r,z=pose.z+cos(a)*r
 if(legal(x,z)){pose.x=x;pose.z=z;ok=true;break}
 }
 if(!ok)movePose(places[3].view)
 }
 }
 flying=enable;quiet();layout()
}
$('fly').onclick=()=>setFly(!flying)
$('aerial').onclick=()=>{closePage();stopGuide();stopMatch();setFly(true);pose.x=8;pose.z=71;pose.yaw=0;pose.pitch=-1.205;flyHeight=168}
function updateCam(dt){
 let stepHeight=0
 if(tour)tourUpdate(dt)
 else if(!modal&&!match){
 const on=k=>keys.has(k)?1:0
 pose.yaw+=(on('ArrowLeft')-on('ArrowRight'))*dt*1.71
 pose.pitch=clamp(pose.pitch+dt*(on('PageUp')-on('PageDown')),-1.49,flying?-.16:1.41)
 let right=on('KeyD')-on('KeyA')+joy[0],forward=on('KeyW')-on('KeyS')+on('ArrowUp')-on('ArrowDown')-joy[1]
 let len=Math.hypot(right,forward),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(...joy)>.85
 let v=(flying?24:run?8.24:4.32)*dt/Math.max(1,len)
 let dx=(right*cos(pose.yaw)-forward*sin(pose.yaw))*v,dz=(-right*sin(pose.yaw)-forward*cos(pose.yaw))*v
 if(flying){
 pose.x=clamp(pose.x+dx,-147,155);pose.z=clamp(pose.z+dz,-77,86)
 flyHeight=clamp(flyHeight+(on('KeyR')-on('KeyV'))*dt*32,36,185)
 }else if(len>.04){
 const n=Math.ceil(Math.hypot(dx,dz)/.18)
 let startX=pose.x,startZ=pose.z
 for(let j=0;j<n;j++){
 if(legal(pose.x+dx/n,pose.z))pose.x+=dx/n
 if(legal(pose.x,pose.z+dz/n))pose.z+=dz/n
 }
 let prev=pose.step;pose.step+=Math.hypot(pose.x-startX,pose.z-startZ)*(run?2.32:3.07)
 if(Math.floor(prev/PI)!==Math.floor(pose.step/PI))footstep()
 stepHeight=.024*sin(pose.step*2)
 }
 }
 if(match){matchUpdate(dt);return}
 cam.position.set(pose.x,flying?flyHeight:floorY(pose.x,pose.z)+1.7+stepHeight,pose.z)
 cam.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
 let fov=(flying?62:cam.aspect<.83?78:cam.aspect<1.25?65:57)*zoom
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}
function adjustStick(e){
 const r=$('stick').getBoundingClientRect(),p=playPoint(e,r)
 const dx=p.x-r.width/2,dy=p.y-r.height/2,k=Math.max(r.width*.311,Math.hypot(dx,dy))
 joy=[dx/k,dy/k];$('stick').firstElementChild.style.transform='translate('+joy[0]*33+'px,'+joy[1]*33+'px)'
}
$('stick').onpointerdown=e=>{stickID=e.pointerId;e.currentTarget.setPointerCapture(stickID);adjustStick(e)}
$('stick').onpointermove=e=>{if(e.pointerId===stickID)adjustStick(e)}
$('stick').onlostpointercapture=e=>{stickID=null;joy=[0,0];$('stick').firstElementChild.style.transform='none'}
view.onpointerdown=e=>{
 if(modal||tour)return
 if(match){aim(e);view.setPointerCapture(e.pointerId);return}
 if(e.button!==0)return
 look={id:e.pointerId,...playPoint(e,view.getBoundingClientRect())};view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
 if(match){if(!modal)aim(e);return}
 if(!look||look.id!==e.pointerId||modal||tour)return
 let f=(e.pointerType==='touch'?.0053:.00375)*zoom
 const p=playPoint(e,view.getBoundingClientRect())
 pose.yaw-=(p.x-look.x)*f;pose.pitch=clamp(pose.pitch-(p.y-look.y)*f,-1.49,flying?-.16:1.41)
 look.x=p.x;look.y=p.y
}
view.onlostpointercapture=()=>look=null
view.addEventListener('wheel',e=>{if(!modal&&!match&&!tour){e.preventDefault();if(flying)flyHeight=clamp(flyHeight+e.deltaY*.066,36,185);else zoom=clamp(zoom+e.deltaY*.00078,.66,1.17)}},{passive:false})
window.addEventListener('blur',quiet)
document.addEventListener('visibilitychange',quiet)
