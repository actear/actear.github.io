// A short five-shot challenge on the existing east goal.
const football=new T.Group();scene.add(football)
const leather=new T.MeshStandardMaterial({color:0xf9f5e8,roughness:.66})
football.add(new T.Mesh(new T.SphereGeometry(.186,28,24),leather))
let ico=new T.IcosahedronGeometry(1).getAttribute('position'),unique=[]
for(let i=0;i<ico.count;i++){
 let v=new V().fromBufferAttribute(ico,i)
 if(unique.some(a=>a.distanceTo(v)<.01))continue
 unique.push(v)
 let patch=new T.Mesh(new T.CircleGeometry(.070,5),new T.MeshLambertMaterial({color:0x293745,side:T.DoubleSide}))
 patch.position.copy(v).multiplyScalar(.187);patch.quaternion.setFromUnitVectors(new V(0,0,1),v);football.add(patch)
}
const ring=new T.Mesh(new T.TorusGeometry(.476,.027,8,50),new T.MeshBasicMaterial({color:'#ffd443'}))
ring.rotation.y=PI/2;scene.add(ring)
const ballShadow=obj(quad,shadeMat,0,.066,0,[-PI/2,0,0]);ballShadow.scale.set(.79,.65,1)
football.visible=ring.visible=ballShadow.visible=false
function beginMatch(){
 stopMatch();stopGuide();setFly(false);closePage();zoom=1;quiet()
 match={shot:0,goals:0,bonus:0,elapsed:0,air:0,time:0,z:FZ,y:1.03,best:readStore('score',0),before:{...pose},wasZoom:zoom}
 pose.x=42;pose.z=FZ;pose.yaw=-PI/2;pose.pitch=-.093
 ballShadow.scale.set(.79,.65,1);football.visible=ring.visible=ballShadow.visible=true;$('shoot').textContent='射门'
 layout();stats();matchUpdate(0)
}
function stats(){
 let m=match
 const hint=mobile?'轻点球门瞄准，再点「射门」。':'移动指针瞄准，空格射门。'
 $('stats').innerHTML='<b>'+(m.done?'挑战结束':'点球挑战　'+Math.min(m.shot+1,5)+' / 5')+'</b><p>'+(m.done?'进球 '+m.goals+'　命中金环 '+m.bonus+'　最佳 '+m.best+' 分':hint+'命中金环加 1 分。')+'</p>'
}
function stopMatch(){
 if(!match)return
 Object.assign(pose,match.before);zoom=match.wasZoom
 match=null;basketball.visible=football.visible=ring.visible=ballShadow.visible=false
 $('goal').hidden=true;layout();quiet()
}
function aim(e){
 if(!match||match.hoops||match.air||match.done)return
 const p=playPoint(e,view.getBoundingClientRect())
 let a=new V(p.x/view.clientWidth*2-1,1-p.y/view.clientHeight*2,.5).unproject(cam).sub(cam.position).normalize()
 let b=cam.position.clone().addScaledVector(a,(57-cam.position.x)/a.x)
 match.z=clamp(b.z,FZ-5,FZ+5);match.y=clamp(b.y,.23,3.38)
}
function kick(){
 if(!match)return
 if(match.hoops){throwHoop();return}
 if(match.done){beginMatch();return}
 if(match.air)return
 match.air=1;match.elapsed=0;$('shoot').textContent='飞行中';$('reticle').hidden=true
 tone(124,.11,.09,45)
}
function matchUpdate(dt){
 const m=match
 if(m.hoops){hoopUpdate(dt);return}
 cam.position.set(42,1.64,FZ);cam.rotation.set(-.135,-PI/2,0,'YXZ')
 cam.fov=cam.aspect<.8?59:32;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 if(m.done||modal)return
 if(ring.visible){
 m.time+=dt;ring.position.set(56.92,1.16+.477*sin(m.time*1.9),FZ+2.28*sin(m.time*1.23))
 }
 if(!m.air){
 const pos=new V(57,m.y,m.z).project(cam)
 $('reticle').style.left=50*(1+pos.x)+'%';$('reticle').style.top=50*(1-pos.y)+'%'
 football.position.set(46.85,.24,FZ)
 }else{
 m.elapsed+=dt
 let t=clamp(m.elapsed/.72),b=Math.max(0,m.elapsed-.72)
 football.position.set(mix(46.85,57,t)+Math.min(.34,b*2),Math.max(.24,mix(.24,m.y,t)+1.91*t*(1-t)-5.1*b*b),mix(FZ,m.z,t))
 football.rotation.z-=dt*12
 if(t===1&&m.air===1){
 let goal=m.y<=2.064&&Math.abs(m.z-FZ)<2.98
 let hit=goal&&Math.hypot(m.z-ring.position.z,m.y-ring.position.y)<.5
 m.air=2;m.shot++;m.goals+=+goal;m.bonus+=+hit
 ring.visible=false
 $('goal').textContent=hit?'命中金环！ +2':goal?'好球！ +1':'偏出球门'
 $('goal').hidden=false
 if(goal)chime();else tone(146,.18,.062,99)
 }
 if(m.elapsed>1.72){
 $('goal').hidden=true
 if(m.shot===5){
 m.done=true;football.visible=ballShadow.visible=false
 m.best=Math.max(m.best,m.goals+m.bonus);persist('score',m.best)
 $('goal').textContent='本轮 '+(m.goals+m.bonus)+' 分';$('goal').hidden=false
 $('shoot').textContent='再来一轮'
 }else{
 m.air=0;ring.visible=true;$('reticle').hidden=false;$('shoot').textContent='射门'
 }
 stats()
 }
 }
 ballShadow.position.set(football.position.x,.066,football.position.z)
}
$('shoot').onclick=kick;$('quit').onclick=stopMatch;$('ballgame').onclick=$('play').onclick=beginMatch
let ac,soundOn=false,noise
function tone(freq,duration,vol=.065,to=freq,offset=0){
 if(!ac||!soundOn)return
 const o=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+offset
 o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(to,now+duration)
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(vol,now+.013);gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
 o.connect(gain);gain.connect(ac.destination);o.start(now);o.stop(now+duration+.02)
}
function chime(){[523.25,659.25,783.99].forEach((f,i)=>tone(f,.52,.055,f,i*.097))}
function footstep(){
 if(!soundOn)return
 let src=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter()
 src.buffer=noise;f.type='lowpass';f.frequency.value=weather===2?1100:550
 g.gain.setValueAtTime(.21,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.13)
 src.connect(f);f.connect(g);g.connect(ac.destination);src.start(0,rn(0,3),.14)
}
let rainVolume
function adjustRainSound(){
 if(!ac||!rainVolume)return
 rainVolume.gain.setTargetAtTime(weather===3?.062:0,ac.currentTime,.16)
}
function enableAudio(){
 try{
 if(!ac){
 ac=new (window.AudioContext||window.webkitAudioContext)()
 noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate)
 let channel=noise.getChannelData(0)
 for(let j=0;j<channel.length;j++)channel[j]=rn(-1,1)
 let src=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain()
 f.type='lowpass';f.frequency.value=720;src.buffer=noise;src.loop=true;gain.gain.value=.038
 src.connect(f);f.connect(gain);gain.connect(ac.destination);src.start()
 const rainSource=ac.createBufferSource(),hiss=ac.createBiquadFilter()
 rainSource.buffer=noise;rainSource.loop=true;rainVolume=ac.createGain();rainVolume.gain.value=0
 hiss.type='bandpass';hiss.Q.value=.51;hiss.frequency.value=2750
 rainSource.connect(hiss);hiss.connect(rainVolume);rainVolume.connect(ac.destination);rainSource.start();adjustRainSound()
 setInterval(()=>{if(soundOn&&!document.hidden&&weather!==2&&weather!==3&&rand()>.29){let base=rn(1890,2720);tone(base,.16,.014,base*1.5);tone(base*1.23,.21,.012,base*.85,.17)}},4800)
 }
 soundOn=!soundOn
 if(soundOn){ac.resume();chime()}else ac.suspend()
 $('sound').innerHTML=icon(soundOn?'sound':'mute');$('sound').setAttribute('aria-pressed',String(soundOn))
 }catch{tell('浏览器暂时无法播放环境声。')}
}
$('sound').onclick=enableAudio;$('sound').innerHTML=icon('mute')
