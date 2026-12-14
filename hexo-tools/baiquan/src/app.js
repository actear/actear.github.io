const skies=['晴天','夕阳','雪天','雨天'],skyKeys=['sun','moon','snow','rain']
function weatherTo(i){
 light(i)
 $('weather').style.setProperty('--weather-ink',['#d88d12','#d26030','#5880b6','#307b98'][i])
 adjustRainSound()
 $('weather').innerHTML=icon(skyKeys[i])+'<span>'+skies[i]+'</span>'+icon('down')
 Array.from($('weatherList').children).forEach((node,j)=>node.classList.toggle('sel',i===j))
 $('weatherList').hidden=true
}
$('weather').onclick=()=>{
 $('replayLights').hidden=!!(tour||match)
 $('weatherList').hidden=!$('weatherList').hidden
}
skies.forEach((s,i)=>{
 let b=el('button','option')
 b.innerHTML=icon(skyKeys[i])+s+'<small>'+['日光','暮色','飘雪','阵雨'][i]+'</small>'
 b.onclick=()=>weatherTo(i);$('weatherList').append(b)
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#weather,#weatherList'))$('weatherList').hidden=true})
$('full').onclick=async()=>{
 try{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
 else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
 else tell('浏览器当前不支持网页全屏')
 }catch{tell('浏览器当前不支持网页全屏')}
}
function snapshot(card=false){
 if(tour)pause(true)
 if(match)stopMatch()
 renderWorld()
 let a=el('canvas'),c=a.getContext('2d'),w=a.width=clamp(view.width,1200,2400),imageH=Math.round(view.height/view.width*w)
 let f=clamp(w/1500,.88,2),hh=card?258:119
 a.height=imageH+hh*f
 c.drawImage(view,0,0,w,imageH)
 c.fillStyle='#fffcf3';c.fillRect(0,imageH,w,hh*f)
 c.save();c.translate(0,imageH);c.scale(f,f)
 let width=w/f
 c.drawImage($('brand'),34,21,74,74)
 c.fillStyle='#183e50';c.font='bold 32px "Songti SC",serif'
 c.fillText('拜泉县第一中学',126,53)
 c.font='19px "PingFang SC",sans-serif';c.fillStyle='#526b75'
 c.fillText(card?'云逛校园   /   九站全程纪念':'云逛校园   /   '+areaName(pose.x,pose.z)+'   ·   '+skies[weather],126,86)
 let today=new Date()
 c.textAlign='right'
 c.font='bold 26px Georgia';c.fillStyle='#244658'
 c.fillText([today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join(' · '),width-38,57)
 c.fillStyle='#7a746a';c.font='18px "PingFang SC",sans-serif'
 c.fillText('忠诚　积极　立志　向上',width-38,86)
 if(card){
 c.strokeStyle='#d1c9b5';c.lineWidth=1;c.beginPath();c.moveTo(34,113);c.lineTo(width-34,113);c.stroke()
 places.forEach((p,i)=>{
 c.save();c.translate((i+.5)*(width-40)/9+20,179);c.rotate((i%3-1)*.12)
 c.strokeStyle=c.fillStyle=i%2?'#167566':'#b74a30';c.lineWidth=2.3
 for(let r of [48,43]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
 c.save();c.translate(-18,-28);c.scale(1.5,1.5);c.lineWidth=1.6;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(paths[p.key]));c.restore()
 c.font='bold 14px "PingFang SC",sans-serif';c.textAlign='center';c.fillText(p.title,0,24);c.restore()
 })
 }
 c.restore()
 let link=a.toDataURL('image/jpeg',.963)
 $('save').download='拜泉一中-'+(card?'九站纪念':areaName(pose.x,pose.z))+'-'+Date.now()+'.jpg'
 $('photoImg').src=$('save').href=link;$('photoTitle').textContent=card?'九站纪念卡':'校园留影'
 openPage('photoPage')
}
$('photo').onclick=()=>snapshot();$('card').onclick=()=>snapshot(true)
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
 const k=e.code
 if(screening){
   if(k==='Escape')endScreening()
   if(k==='Space'){e.preventDefault();if(!e.repeat)toggleScreening()}
   return
 }
 if(k==='Escape'){
 if(modal)closePage()
 else if(!$('weatherList').hidden)$('weatherList').hidden=true
 else if(tour)stopGuide()
 else if(match)stopMatch()
 else if(flying)setFly(false)
 return
 }
 if(modal){
 if((k==='KeyM'&&modal==='mapPage')||(k==='KeyB'&&modal==='bookPage')||(k==='KeyP'&&modal==='photoPage'))closePage()
 return
 }
 if(k.startsWith('Arrow')||k==='Space')e.preventDefault()
 if(match){if(k==='Space'&&!e.repeat)kick();if(k==='KeyK'&&!e.repeat)stopMatch();return}
 if(tour){
 if(e.repeat)return
 if(k==='Space')pause(!tour.paused)
 else if(k==='ArrowRight')$('next').click()
 else if(k==='ArrowLeft')$('prev').click()
 else if(k==='KeyP')snapshot()
 else if(['KeyW','KeyS','KeyA','KeyD'].includes(k)){stopGuide();keys.add(k)}
 return
 }
 keys.add(k)
 if(e.repeat)return
 if(k==='KeyF')setFly(!flying)
 else if(k==='KeyM')openPage('mapPage')
 else if(k==='KeyB')openPage('bookPage')
 else if(k==='KeyE')stamp()
 else if(k==='KeyK')challenge()
 else if(k==='KeyP')snapshot()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
let ceiling=software?.9:Math.min(devicePixelRatio,mobile?1.8:1.7)
let resolution=ceiling
function resize(){
 const {w,h}=fitStage()
 renderer.setPixelRatio(Math.min(resolution,Math.sqrt((mobile?2350000:3900000)/(w*h))))
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
}
window.addEventListener('resize',()=>{quiet();resize()})
window.addEventListener('pageshow',()=>{if(sceneReady)resize()})
let time=0,then=0,frames=0,slow=0,fast=0,restoring=false,ready=false
// Track sustained changes (especially the reflection pass in rain).
// A longer recovery window keeps marginal devices from oscillating.
function adaptQuality(dt){
 if(software||frames++<35||dt<=0)return
 slow=dt>.044?slow+1:Math.max(0,slow-2)
 fast=dt<.027?fast+1:Math.max(0,fast-6)
 let next=resolution
 if(slow>=30)next=Math.max(.76,resolution*.84)
 else if(fast>=210)next=Math.min(ceiling,resolution*1.1)
 if(next===resolution)return
 resolution=next;slow=fast=frames=0
 resize()
}
function hideBoot(){
 $('boot').style.opacity='0'
 setTimeout(()=>{if(!restoring)$('boot').hidden=true},550)
}
view.addEventListener('webglcontextlost',e=>{
 e.preventDefault();restoring=true;quiet();$('boot').hidden=false;$('boot').style.opacity='1';$('boot').innerHTML='<b>正在恢复校园画面</b><p>将自动调低渲染分辨率</p><i></i>'
})
view.addEventListener('webglcontextrestored',()=>{
 ceiling=resolution=Math.min(.82,resolution);resize();renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;restoring=false;ready=false;then=0
})
function render(t){
 requestAnimationFrame(render)
 if(restoring||document.hidden||!sceneReady){then=t;return}
 let dt=then?Math.min(software?.24:.1,(t-then)/1000):0
 then=t
 if(modal)return
 adaptQuality(dt)
 time+=dt
 if(screening)advanceScreening(dt)
 else{
  updateCam(dt);visibleState()
  if(t-lastPaint>65||lastPaint<0){paintMap();lastPaint=t}
 }
 wind(screening?screening.t+2.05:time)
 renderWorld()
 if(!ready){ready=true;hideBoot()}
}
let sceneReady=false
async function init(){
 terrain();mainSchool();southSchool();entry();sides();confucius();sports();courtyard();courts();gazebo();landscape();city()
 flush();addLightPools();resize();mapArt();weatherTo(0);updatePages();layout()
 movePose(places[3].view)
 updateCam(0);wind(0)
 if(software){
  const textures=new Set();scene.traverse(obj=>{let t=obj.material?.map;if(t)textures.add(t)})
  for(const t of textures){renderer.initTexture(t);if(t.image.width>=1024)await new Promise(r=>requestAnimationFrame(r))}
 }
 try{if(!software)await renderer.compileAsync(scene,cam)}catch{}
 sceneReady=true
 requestAnimationFrame(render)
}
requestAnimationFrame(()=>setTimeout(init,24))
