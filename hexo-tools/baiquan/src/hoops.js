const basketball=new T.Group()
scene.add(basketball)
basketball.visible=false
let orange=repeatTex(fine,3,2)
basketball.add(new T.Mesh(new T.SphereGeometry(.124,28,22),mat(orange,{color:'#ea6a21'})))
let seam=new T.MeshLambertMaterial({color:0x392322})
for(let i=0;i<4;i++){
 let pts=[]
 for(let j=0;j<48;j++){
 let a=j*TAU/48,f=i<2?0:(i===2?1:-1)*(.62-.27*cos(2*a))
 pts.push(new V(sin(a)*cos(f)*.1238,cos(a)*cos(f)*.1238,sin(f)*.1238))
 }
 let strip=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),52,.003,5,true),seam)
 if(i===1)strip.rotation.x=PI/2
 basketball.add(strip)
}
function beginHoops(){
 stopMatch();stopGuide();setFly(false);closePage()
 match={hoops:true,shot:0,goals:0,air:0,elapsed:0,time:0,best:readStore('baskets',0),before:{...pose},wasZoom:zoom}
 pose.x=119.24;pose.z=5.2;pose.yaw=-PI/2;pose.pitch=.227
 basketball.visible=ballShadow.visible=true;$('shoot').textContent='投篮'
 layout();$('reticle').hidden=true;hoopStats();hoopUpdate(0)
}
function hoopStats(){
 let m=match
 $('stats').innerHTML='<b>'+(m.done?'投篮结束':'定点投篮　'+Math.min(m.shot+1,5)+' / 5')+'</b><p>'+(m.done?'投中 '+m.goals+' 球　最佳 '+m.best+' 球':'指针进入绿区时，点击投篮或按空格。')+'</p>'+(m.done?'':'<div id="meter"><i></i></div>')
}
function throwHoop(){
 let m=match
 if(m.done){beginHoops();return}
 if(m.air)return
 m.air=1;m.elapsed=0;m.off=m.phase*1.38;m.hit=Math.abs(m.phase)<=.075
 $('shoot').textContent='飞行中';tone(180,.15,.045,225)
}
function hoopUpdate(dt){
 let m=match
 cam.position.set(pose.x,1.6,pose.z);cam.rotation.set(.21,-PI/2,0,'YXZ')
 cam.fov=cam.aspect<.82?66:51;cam.updateProjectionMatrix()
 if(m.done||modal)return
 let x=121.14,y=1.6,z=5.2
 if(!m.air){
 m.time+=dt;m.phase=.46*sin(m.time*(1.68+m.shot*.19)-1.4+m.shot*.75)
 $('meter').firstElementChild.style.left=(50+100*m.phase)+'%'
 y+=.012*sin(m.time*2.84)
 }else{
 m.elapsed+=dt
 let t=clamp(m.elapsed/1.24)
 let after=Math.max(0,m.elapsed-1.24)
 x=mix(121.14,126.46,t)
 z+=t*m.off
 y=mix(1.6,3.11,t)+7.15*t*(1-t)
 basketball.rotation.z+=dt*11
 if(after>0){

 x+=m.hit?after*.23:Math.min(.16,after*3.1)-Math.max(0,after-.05)*2.7
 z+=after*(m.hit?.09:1.52)*Math.sign(m.off)
 let rise=m.hit?-4.45:Math.abs(m.off)<.31?1.8:-2.62
 y=3.11+rise*after-4.9*after*after
 if(y<=.18)y=.18+.41*Math.abs(sin((.18-y)*.81))
 if(m.air===1){
 m.air=2;m.shot++
 if(m.hit){m.goals++;chime()}else tone(178,.1,.07,83)
 $('goal').textContent=m.hit?'空心入网！':'再试一球'
 $('goal').hidden=false
 }
 }
 if(m.elapsed>=2.27){
 $('goal').hidden=true
 if(m.shot>=5){
 m.done=true;m.best=Math.max(m.best,m.goals);persist('baskets',m.best)
 basketball.visible=ballShadow.visible=false;$('shoot').textContent='再来一轮';$('goal').hidden=false;$('goal').textContent='投中 '+m.goals+' / 5'
 }else{m.air=0;$('shoot').textContent='投篮'}
 hoopStats()
 }
 }
 basketball.position.set(x,y,z);ballShadow.position.set(x,.086,z);ballShadow.scale.set(.59,.48,1)
}
function challenge(){if(nearest===6||nearest===7)beginHoops();else beginMatch()}
$('hoopgame').onclick=beginHoops
$('play').onclick=challenge
