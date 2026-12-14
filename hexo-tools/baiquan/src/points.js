// Each shot stores an eye point, a framing target, and the end of a short dolly.
const places=[
 ['一中校门','gate',[-68,-89,-68,2.3,-73],[-68,-79,-68,1.68,-61],[-68,-74],13,'抬头看门梁上的七个金字。穿过校门，正对着台阶上的孔子像。'],
 ['孔子像','statue',[-68,-23.6,-68,1.96,-17.2],[-70.05,-22.08,-68,1.99,-17.2],[-68,-17],9,'石像拱手而立，底座刻着“万世师表”。身后是带有两座窄塔的红楼。'],
 ['北教学楼','flag',[-13,-11,-4,10.1,-34],[-1,-9,-4,10.4,-35],[-4,-32],15,'从升旗台望向北楼，能看见两条白色横带之间的金色校名。'],
 ['足球场','ball',[-48,21,-5,10,-31],[-45,28,10,5,-9],[13,4],26,'站在弯道看向操场。想试试脚法，可以退出导览，参加五球点球挑战。'],
 ['南侧楼群','school',[4,-15,2,8.2,43],[25,-13,20,9.4,43],[19,44],17,'两座红楼沿跑道排开，一座有白色挑檐，另一座有蓝色玻璃和屋顶空廊。'],
 ['林荫路','tree',[92.25,-20,92.3,2.51,7],[92.45,-6,92.6,2.03,20],[92,-8],14,'顺着黑色栏杆往前走，右手边是操场，透过左边的树干能看到篮球架。'],
 ['篮球场','hoop',[107.6,-12,118,3,29],[112,-5,126,2.68,7],[116,21],22,'绿色球架沿林荫路一字排开。退出导览，在这里试试定点投篮。'],
 ['体育馆','gym',[120.34,5.63,133,5.2,20],[121.8,14.5,133,5.4,26],[146,18],12,'从篮球场往东看，灰色建筑沿球场延伸。顺着台阶走，可以看清白色窗框和屋檐。'],
 ['木凉亭','pavilion',[-14.13,-64,-24,2.47,-64],[-17.68,-63.25,-24,2.27,-64],[-24,-64],10,'沿楼后的小路走到木凉亭。试着切换到雪天，看积雪落在翘起的屋檐上。']
].map(([title,key,view,end,pin,r,desc],i)=>({title,key,view,end,pin,r,desc,i}))
const readStore=(k,def)=>{try{return JSON.parse(localStorage.getItem('bq46-'+k))??def}catch{return def}}
function persist(k,v){try{localStorage.setItem('bq46-'+k,JSON.stringify(v))}catch{}}
let found=new Set(readStore('stamps',[]).filter(i=>places[i])),nearest=-1,player={x:0,z:0,yaw:0,pitch:0,step:0},flying=false,tour=null,match=null,modal='',flashTimer,lastPaint=-1
const pose=player,curtain=$('shade'),keys=new Set()
function nearestSpot(x,z){
 let best=-1,min=Infinity
 for(let p of places){
 let d=Math.hypot(x-p.view[0],z-p.view[1])
 if(p.i===0)d=Math.min(d,Math.hypot(x+68,z+73),Math.hypot(x+68,z+61))
 if(p.i===1)d=Math.min(d,Math.hypot(x+68,z+17.2))
 if(p.i===2)d=Math.min(d,Math.hypot(x+4,z+25))
 if(p.i===2 && x>-.1 && z>-20)d*=1.22
 if(p.i===3)d=Math.min(d,Math.hypot(x-13,z-4),Math.hypot(x-74,z-4.5))
 if(p.i===3&&(z>34||x>83||x< -58||z< -23))d=Infinity
 if(p.i===4)d=Math.min(d,Math.hypot(x-26,z-30),Math.hypot(x+62,z-33))
 if(p.i===4 && z<0 && Math.abs(x-4)<17)d*=1.5
 if(p.i===5)d=x>87&&x<97?Math.max(0,Math.abs(z-5)-30):Infinity
 if(p.i===6)d=x>=98&&x<120&&z>=-21&&z<48?Math.hypot(x-107,z+12)*.29:Infinity
 if(p.i===7)d=x>=120&&x<137&&z>=-2&&z<46?0:Infinity
 if(p.i===8)d=z<-56?Math.min(d,Math.hypot(x+24,z+64)):Infinity
 if(d<=p.r&&d<min){best=p.i;min=d}
 }
 return best
}
function areaName(x,z,spot=nearestSpot(x,z)){
 if(match)return match.hoops?'投篮挑战':'点球挑战'
 if(tour)return places[tour.i].title
 if(flying)return '空中俯瞰'
 // A viewpoint can stand on the playing field while facing a different landmark.
 if(spot>=0)return places[spot].title
 if(z<-56&&x>-60)return x<44?'楼后花园':'东侧步道'
 if(z<-39&&x>=-76&&x<=-60)return '一中校门'
 if(z<-23&&x< -76||x< -121)return '西侧生活区'
 if(x>=120&&x<160&&z>=-2&&z<46)return '体育馆'
 if(x>96)return x<133&&z<50?'篮球场':'东侧活动区'
 if(x>86)return '林荫路'
 if(x< -57&&z<0)return '孔子像'
 if(z< -23)return '北教学楼'
 if(z>33)return '南侧楼群'
 let d=Math.hypot(Math.max(Math.abs(x-FX)-40,0),z-FZ)
 return d<=20.55?'足球场':d<=30.4?'环形跑道':'操场'
}
const coord=(x,z)=>[(x+169)/354,(z+96)/177]
let mapBase=el('canvas')
function mapArt(){
 mapBase.width=1500;mapBase.height=750
 const c=mapBase.getContext('2d'),scale=1500/354
 c.scale(scale,scale);c.translate(169,96)
 function rect(x,z,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,z-h/2,w,h,r);c.fill()}
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
 rect(8,-7.5,354,177,'#c2d9bc')
 rect(7,0,323,149,'#ece8d9',2);rect(7,-85,360,12,'#c7d1ce')
 rect(177,0,11,194,'#c7d1ce')
 rect(-68,-55,16,78,'#fffcf2');rect(8,3,148,62,'#dbd9cd',30)
 rect(FX,FZ,136,56,'#d7755b',28)
 rect(FX,FZ,131,51,'#f6d1b1',26)
 rect(FX,FZ,129,49,'#dd8066',25)
 rect(FX,FZ,121,41,'#83b981',22)
 for(let j=-5;j<6;j+=2)rect(FX+j*7,FZ,7,40,'#99c48c')
 c.strokeStyle='#f8f8e9';c.lineWidth=.75;c.strokeRect(-31,-14,88,37)
 c.strokeRect(-31,-5,10,19);c.strokeRect(47,-5,10,19)
 rect(FX,FZ,.75,37,'#fff');c.beginPath();c.arc(FX,FZ,6,0,TAU);c.stroke()
 for(let i=0;i<4;i++){let z=-11.8+i*17;rect(114,z,30,15.65,'#599f95',.4);c.strokeRect(101,z-6,26,12);rect(114,z,.58,12,'#fff')}
 for(let [x,z,pine] of plantCenters)dot(x,z,pine?2:2.95,pine?'#709c75':'#9bbf79')
 for(let [x,z,w,d,color] of mapBlocks){rect(x+1,z+1,w,d,'#bfb6aa',1);rect(x,z,w,d,'#fff8ef',1);rect(x,z,w-1.65,d-1.65,color==='#a6b0b9'?'#85969e':'#bf826a',.6);rect(x,z-1,w-2,d-3,'#e1a68a',.6)}
 rect(gateX,-73,19,3,'#6b7d81');rect(-68,-17,3,3,'#8b7365');rect(-4,-28,86,2.5,'#acbf85',1)
 c.save();c.translate(168,-83);c.rotate(-.36);c.fillStyle='#37505a';c.beginPath();c.moveTo(0,-5);c.lineTo(3.4,5);c.lineTo(0,3);c.lineTo(-3.4,5);c.closePath();c.fill();c.font='bold 6px Arial';c.fillText('N',-2,11);c.restore()
}
function paintMap(big=false){
 let cv=$(big?'bigmap':'miniCanvas'),c=cv.getContext('2d'),w=cv.width,h=cv.height
 c.drawImage(mapBase,0,0,w,h)
 for(let p of places)if(!big){
 let [u,v]=coord(...p.pin)
 c.beginPath();c.arc(u*w,v*h,5,0,TAU);c.fillStyle=found.has(p.i)?'#ffcd54':'#fdfff9';c.fill();c.strokeStyle='#815337';c.lineWidth=1.75;c.stroke()
 }
 let [u,v]=coord(pose.x,pose.z),r=big?19:12
 c.save();c.translate(clamp(u,.023,.975)*w,clamp(v,.06,.945)*h);c.rotate(-pose.yaw)
 c.beginPath();c.moveTo(0,0);c.arc(0,0,r*3.6,-2.25,-.89);c.closePath();c.fillStyle='#1378da42';c.fill()
 c.beginPath();c.moveTo(0,-r*1.31);c.lineTo(.92*r,r);c.lineTo(0,r*.61);c.lineTo(-.92*r,r);c.closePath();c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=big?6:4
 c.shadowColor='#03213f66';c.shadowBlur=6;c.stroke();c.fillStyle='#116cd6';c.fill();c.restore()
}
function updatePages(){
 $('tally').textContent=found.size+' / 9'
 $('bookDesc').textContent=found.size===9?'已集齐九枚印章，记得保存你的纪念卡。':'已集齐 '+found.size+' / 9 枚。选择地点前往，到达后按下「盖章」。'
 $('card').hidden=found.size!==9
 $('points').replaceChildren();$('stamps').replaceChildren();document.querySelectorAll('.pin').forEach(p=>p.remove())
 for(let p of places){
 let ok=found.has(p.i),done=ok?' done':'',num=String(p.i+1).padStart(2,'0')
 let pin=el('button','pin'+done),[u,v]=coord(...p.pin)
 pin.textContent=p.i+1;pin.style.left=u*100+'%';pin.style.top=v*100+'%';pin.title=p.title;pin.onclick=()=>goTo(p.i)
 $('mapWrap').append(pin)
 let a=el('button','pt'+done)
 a.innerHTML='<span class="num">'+(p.i+1)+'</span>'+p.title;a.onclick=pin.onclick;$('points').append(a)
 let item=el('button','collect'+done)
 item.innerHTML='<div class="mark" data-num="'+num+'">'+icon(p.key)+'</div><b>'+p.title+'</b><small>'+(ok?'已盖章 · 再去看看':'前往打卡 →')+'</small>'
 item.onclick=pin.onclick;$('stamps').append(item)
 }
}
