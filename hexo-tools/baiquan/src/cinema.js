// Real-time playback of the camera moves from the film. The player's pose stays untouched.
let screening=null
const cuts=[
 [1.2,0,'晴天'],[1.2,3,'雨天'],[1.2,1,'夕阳'],[1.2,2,'雪天'],
 [2.4,2,'校门初雪',[-68.4,.58,-93,-68,3,-73,52],[-67.6,.43,-85.7,-68,2.46,-72,55]],
 [2.4,3,'雨中跑道',[-56.4,1.04,17.2,-4,5,-35,52],[-53.9,.61,12,-1,4,-35,52]],
 [2.4,0,'林间晴光',[92,1.24,-21,84,8,-13,66],[92.43,1.65,-14,84,9.67,-6,66]],
 [2.4,1,'夕阳下的操场',[72,1.7,23,-37,9,-21,57],[64,1.46,25,-44,10,-14,55]],
 [4.8,1,'暮色中的一中']
]
const screeningLength=cuts.reduce((s,c)=>s+c[0],0)
const cinemaButton=el('button','option')
cinemaButton.id='replayLights'
cinemaButton.innerHTML=icon('play')+'光影巡游<small>19 秒</small>'
$('weatherList').append(cinemaButton)
function toggleScreening(){
 if(!screening)return
 screening.paused=!screening.paused
 $('filmPause').innerHTML=icon(screening.paused?'play':'pause')
 $('filmPause').setAttribute('aria-label',screening.paused?'继续播放':'暂停')
}
function endScreening(){
 if(!screening)return
 const w=screening.saved
 screening=null;quiet();weatherTo(w)
 document.body.classList.remove('projecting');$('cinema').hidden=true
 lastPaint=-1;updateCam(0);visibleState()
 $('weather').focus({preventScroll:true})
}
function advanceScreening(dt){
 let m=screening
 if(!m.paused)m.t+=dt
 if(m.t>=screeningLength){endScreening();return}
 let t=m.t,i=0
 while(i<cuts.length-1&&t>=cuts[i][0]){t-=cuts[i][0];i++}
 let [d,w,title,a,b]=cuts[i]
 if(w!==weather)weatherTo(w)
 if(i!==m.i){$('filmShot').innerHTML=icon(skyKeys[w])+title;m.i=i}
 $('filmBar').style.transform='scaleX('+(m.t/screeningLength)+')'
 let u=t/d,k=smooth(u),r=.54*u+.46*k
 let state
 if(i<4){
  a=[82,1.44,.45,-54,12,7,61];b=[77.7,1.16,8.55,-54,13,1,58]
  r=m.t/4.8
 }
 if(i===8){
  const h=1-Math.pow(1-u,2.36),angle=1.064*(1-k),dist=69+12*sin(k*PI)
  state=[9+dist*sin(angle),mix(4,174,k*.72+h*.28),3+dist*cos(angle),mix(-31,8,k),mix(16.62,0,k),mix(21,1,k),mix(54,55,k)]
  scene.fog.density=mix(.0036,.00096,h)
 }else state=a.map((v,j)=>mix(v,b[j],r))
 cam.position.set(...state.slice(0,3));cam.lookAt(...state.slice(3,6))
 cam.fov=Math.min(101,state[6]+Math.max(0,1.38-cam.aspect)*(i===8?52:28))
 cam.updateProjectionMatrix()
}
cinemaButton.onclick=()=>{
 if(match||tour||modal||screening)return
 quiet();$('weatherList').hidden=true;$('toast').hidden=true
 screening={t:0,paused:false,saved:weather,i:-1}
 document.body.classList.add('projecting');$('cinema').hidden=false
 $('filmPause').innerHTML=icon('pause');$('filmPause').setAttribute('aria-label','暂停')
 $('filmPause').focus({preventScroll:true});advanceScreening(0)
}
$('filmEnd').onclick=e=>{e.stopPropagation();endScreening()}
$('filmPause').onclick=e=>{e.stopPropagation();toggleScreening()}
$('cinema').onclick=e=>{if(e.target===e.currentTarget)toggleScreening()}
