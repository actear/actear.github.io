// Local axes follow the long and short sides of the campus.
const nameCN='拜泉县第一中学'
const plaster=mat(repeatTex(fine,8,4)), stone=mat(repeatTex(fine,4,2))
function typeplate(str,x,y,z,w,h,rot=0,gold=true){
 let txt=canvasTex(Math.ceil(w/h*215),240,(c,W,H)=>{
 c.font='bold 192px "STXingkai","Xingkai SC","Kaiti SC","KaiTi","STKaiti","Songti SC",serif'
 c.textAlign='center';c.textBaseline='middle'
 let g=c.createLinearGradient(0,14,0,H-20);g.addColorStop(0,'#fff7ca');g.addColorStop(.4,'#ffdb76');g.addColorStop(.6,'#ffe38c');g.addColorStop(1,'#cc862b')
 for(let i=0;i<str.length;i++){
 let px=(i+.5)*W/str.length
 for(let j=10;j>=0;j-=2){
 c.fillStyle=j>0?(gold?'#65371c':'#72523c'):gold?g:'#f2d9b0'
 c.fillText(str[i],px+j*.6,127+j,W/str.length*.99)
 }
 }
 })
 let m=mat(txt,{alphaTest:.29,side:T.DoubleSide,emissive:gold?0x422505:0x181410})
 facade(x,y,z,w,h,rot,m,'#ffffff',true)
}
function glassTexture(idx){
 return canvasTex(256,224,(c,w,h)=>{
 let g=c.createLinearGradient(10,0,35,h)
 let colors=[['#6990aa','#325064'],['#91afbd','#446578'],['#54809b','#213c53'],['#7091ad','#213141'],['#82a3b5','#304658'],['#7394a9','#365468'],['#7197bf','#456079'],['#638294','#1c3747']][idx]
 g.addColorStop(0,colors[0]);g.addColorStop(.6,colors[1]);g.addColorStop(1,'#233442');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<18;j++){let u=rn(-10,w),v=rn(110,180);c.fillStyle='rgba(5,28,43,0.14)';c.fillRect(u,v,24,130);for(let s=0;s<3;s++){c.fillStyle='rgba(223,232,224,0.10)';c.fillRect(u+4,v+9+s*16,10,6)}}
 c.fillStyle='rgba(210,235,255,.14)';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,ri(72,150));c.lineTo(0,158);c.fill()
 const drape=idx===1?104:idx===4?75:idx===3?0:idx===2?15:31
 for(let s of [-1,1]){
 let n=drape*(s===1?.72:1)
 for(let i=0;i<n;i++){
 const t=Math.floor(154+sin(i*.44)*27+20*rand())
 c.fillStyle='rgba('+t+','+(t+5)+','+(t+1)+',.8)'
 let x=s===1?w-i:i
 c.fillRect(x,45,1.3,180-rand()*5)
 }
 }
 c.fillStyle='rgba(18,30,41,.25)';c.fillRect(0,0,w,12);c.fillRect(0,0,7,h)
 c.fillStyle='rgba(234,245,249,.72)';c.fillRect(0,46,w,5);for(let j=1;j<4;j++)c.fillRect(w*j/4-1,0,3.5,46)
 if(idx!==3)for(let x of [0,w-43]){c.fillRect(x,h-73,43,2);for(let i=0;i<5;i++)c.fillRect(x+3+i*9,h-73,1.5,73)}
 const recess=c.createLinearGradient(0,0,0,39)
 recess.addColorStop(0,'#0c1e37a3');recess.addColorStop(1,'#0c1e3700')
 c.fillStyle=recess;c.fillRect(0,0,w,39)
 })
}
function ri(l,h){return Math.floor(rn(l,h))}
const glass=Array.from({length:8},(_,i)=>mat(glassTexture(i),{emissive:0x0a1319}))
const windowMats=glass.slice()
for(let k of [1,3,6]){let m=glass[k].clone();lampGlows.push(m);windowMats.push(m)}
let blueglass=mat(canvasTex(256,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,30,h);g.addColorStop(0,'#559bc7');g.addColorStop(.5,'#1c5277');g.addColorStop(1,'#21435b');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let k=0;k<4;k++)for(let j=0;j<4;j++){c.fillStyle='rgba(195,232,247,'+rn(.03,.27)+')';c.fillRect(k*64,j*64,62,62);c.strokeStyle='#21364e';c.strokeRect(k*64,j*64,64,64)}
}))
const darkFrame='#43393b'
function win(x,y,z,w,h,a=0,style=0){
 const dx=sin(a),dz=cos(a),ox=cos(a),oz=-sin(a)
 function panel(u,v,depth,W,H,D,C){box(x+dx*depth+ox*u,y+v,z+dz*depth+oz*u,W,H,D,C,a,false)}
 let c=style===1?'#b7a7a0':style===2?'#f8f3e2':'#ecebe1'
 panel(0,0,.018,w+.17,h+.18,.065,'#553b3c')
 // Keep glass and frame separated even at the far end of the pitch.
 panel(0,-.025,.055,w+.056,h+.04,.02,c)
 facade(x+dx*.087,y-.025,z+dz*.087,w-.07,h-.085,a,pick(windowMats))
 let n=w>2.9?4:w>1.55?3:2
 for(let j=1;j<n;j++)panel(w*(j/n-.5),-.025,.097,.047,h,.05,c)
 panel(0,h*.27-.025,.097,w,.045,.05,c)
 panel(0,-h/2-.055,.097,w+.16,.085,.22,style===1?'#a18a7e':'#d6d2c7')
}
function grid(x,z,angle,count,spacing,rows,ww,hh,base=0,storey=3.52,style=0,skip=null){
 for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
 let u=(i-(count-1)/2)*spacing
 if(skip&&skip(i,j,u))continue
 win(x+cos(angle)*u,base+j*storey+storey*.52,z-sin(angle)*u,ww,hh,angle,style)
 }
}
function stoop(x,z,w,a=0,base=0,height=2.82){
 let dx=sin(a),dz=cos(a)
 const panel=(u,y,t,W,H,D,col,cast=true)=>box(x+cos(a)*u+t*dx,base+y,z-sin(a)*u+t*dz,W,H,D,col,a,cast)
 panel(0,height/2,.096,w+.25,height,.26,'#51332e')
 let n=Math.max(2,Math.round(w/1.1)),pw=w/n
 for(let i=0;i<n;i++){
 let q=(i-(n-1)/2)*pw
 panel(q,height/2,.22,pw-.03,height-.1,.05,'#3b4246')
 panel(q,height*.6,.25,pw-.14,height*.68,.05,'#273644',false)
 panel(q,height*.79,.279,pw-.1,.045,.04,'#747c7c',false)
 panel(q+(i%2===0?1:-1)*pw*.37,height*.44,.315,.038,.54,.06,'#dcbf90',false)
 }
 panel(0,height+.14,.71,w+.84,.25,1.5,'#93413d')
 panel(0,.07,.52,w+.62,.14,1.04,'#b6afa2')
}
function building(x,z,w,d,h,color,y=0,base='#464046',reg=true){
 box(x,y+h/2,z,w,h,d,color,0,true,plaster)
 box(x,y+.405,z,w+.12,.81,d+.12,base)
 box(x,y+h+.025,z,w-.46,.06,d-.46,'#879397',0,false)
 if(reg)mapBlocks.push([x,z,w,d,color])
 solid(x,z,w+.35,d+.35,h+y)
 for(let s of [-1,1]){shade(x,y+.044,z+s*d/2,w*1.45,5);shade(x+s*w/2,y+.044,z,4,d*1.3)}
 box(x,y+h+.08,z,w-.55,.045,d-.55,'#eef4fb',0,false,flat,2)
}
function trim(x,z,w,d,y=0,hei=3.52){
 for(let i of [2,4])box(x,y+i*hei+.02,z,w+.09,1.16,d+.09,'#f7efdf',0,false)
}
function pipes(x,z,w,base,h,n){
 for(let k=0;k<=n;k++){
 let u=x+w*(k/n-.5)
 post(u,base+h*.5,z+.12,.047,h,'#d7b9a4',false)
 for(let j=1;j<h;j+=3.5)post(u,base+j,z+.12,.068,.09,'#765449',false)
 }
 box(x,base+3.18,z+.11,w,.045,.065,'#765147',0,false)
}
const M=-4
function mainSchool(){
 let c='#d05745'
 building(M,-46,110,18,21.9,c);trim(M,-46,110,18)
 for(let s of [-1,1]){
 let wx=M+49*s
 building(wx,-43,12,24,21.92,c);trim(wx,-43,12,24)
 grid(wx,-31,0,1,3,6,2.27,1.84)
 grid(M+s*55,-43,s*PI/2,5,4,6,1.82,1.84)
 grid(M+43*s,-34,-s*PI/2,1,3,6,1.85,1.8)
 grid(M+s*29.15,-37,0,9,3.06,6,1.73,1.85)
 pipes(M+s*29,-37,27,0,21.84,3)
 post(wx+s*5.7,10.92,-30.92,.06,21.84,'#e0c4ad')
 }
 building(M,-45.8,30,20,22.54,c);trim(M,-45.8,30,20)
 building(M,-44.6,21.8,20,23.12,'#d75843');trim(M,-44.6,21.8,20)
 grid(M,-34.6,0,5,4.27,6,2.89,1.91)
 for(let s of [-1,1]){
 grid(M+s*12.9,-35.8,0,1,3,6,2.12,1.9,0,3.52,0,(i,j)=>j===0)
 stoop(M+s*12.9,-35.8,2.45)
 post(M+s*10.58,10.98,-34.46,.055,21.95,'#dfb69a')
 box(M+s*9.05,22.24,-34.55,1.25,1.49,.15,'#5e3130')
 }
 box(M,3.19,-34.5,21.33,.07,.08,'#89463e')
 typeplate(nameCN,M,10.54,-34.4,18.6,1.69)
 for(let s of [-1,1])for(let a of [4.9,9.5]){
 let u=M+s*a;rod([u,3.35,-34.42],[u-s*.38,11.21,-34.41],.023,'#eacaaa',false)
 }
 // The shallow curved brow and the stepped, glazed rooftop room.
 for(let j=0;j<24;j++){
 let a=(j-11.5)*.033
 box(M+sin(a)*19,22.29,-52+cos(a)*19,.671,2.01,.69,c,a)
 box(M+sin(a)*19.36,22.23,-52+cos(a)*19.36,.655,.41,.055,white,a,false)
 }
 box(M,24.45,-43.6,12.4,4.3,9.6,'#ad493e')
 for(let a=0;a<4;a++){
 let r=a*PI/2
 facade(M+sin(r)*6.23,24.72,-43.6+cos(r)*4.83, a%2?8.6:11.2,2.54,r,blueglass)
 }
 for(let s of [-1,1])for(let k of [-1,1])box(M+s*5.8,24.64,-43.6+k*4.45,.74,4,.74,c)
 box(M,26.22,-43.6,12.65,.82,9.9,white)
 for(let j=0;j<6;j++)box(M,26.8+.27*j,-43.6,12.7-j*1.78,.32,10-j*1.36,'#993f34')
 post(M,30.2,-43.6,.045,4.6,'#838d94')
 grid(M,-55,PI,25,3.4,6,1.9,1.78,0,3.52,0,(i,j,u)=>Math.abs(u)<15)
 grid(M,-55.8,PI,9,3.23,6,1.96,1.8)
 for(let s of [-1,1])grid(M+s*49,-55,PI,3,3.36,6,1.9,1.8)
 flush()
}
function southSchool(){
 // West block with two glazed stair towers.
 const x=-68,z=43,c='#b7363d'
 building(x,53,82,20,22.3,c)
 box(x,21.89,53,82.24,1.12,20.26,'#f6ecde')
 for(let s of [-1,1]){
 let tx=x+s*25.5
 building(tx,52.2,5.5,22.7,25.18,'#ac3539')
 box(tx,24.54,52.2,5.8,1.21,22.96,white)
 facade(tx,12.43,40.8,1.9,20.78,PI,blueglass)
 for(let j=1;j<7;j++)box(tx,3.52*j,40.74,1.97,.25,.13,warm)
 for(let dx of [10.5,18.7,31.8,38.1]){
 let u=x+s*dx,width=dx<22?7:5
 grid(u,z,PI,3,width/3,6,width/3-.32,1.76,0,3.52,2)
 box(u,17.52,z-.13,width+.66,.81,.24,'#eee8dc')
 for(let j=1;j<5;j++)for(let off of [-1,1])box(u+off*width/6,3.52*j+1.62,z-.21,.31,2.24,.21,warm)
 }
 box(x+s*15,3.69,z-.46,17,.72,1.03,white)
 box(x+s*34.6,3.69,z-.46,12.6,.72,1.03,white)
 grid(x+s*41,54,s*PI/2,2,7,6,1.48,1.68)
 }
 building(x,52.4,12.1,21.1,25,c)
 box(x,24.43,52.4,12.42,1.27,21.54,white)
 for(let s of [-1,1]){
 let u=x+s*2.73
 grid(u,41.85,PI,2,1.85,6,1.52,1.93,0,3.52,2,(i,j)=>!j)
 for(let j=1;j<6;j++)box(u,3.52*j+1.67,41.7,.38,2.46,.24,white)
 box(u,20.86,41.67,4.43,.83,.34,white)
 }
 stoop(x,41.85,7.35,PI)
 box(x,3.6,40.77,12.5,.86,2.48,white)
 for(let s of [-1,1])box(x+s*5.8,1.64,39.87,.61,3.26,.6,white)
 grid(x,63,0,23,3.46,6,1.95,1.86)
 flush()
 // Deep red south building with open gallery at the western end.
 const cx=33,col='#8e393a'
 building(cx,52,86,19,18.12,col)
 trim(cx,52,86,19)
 building(cx+13.4,52,59.2,19.05,21.87,col)
 trim(cx+13.4,52,59.1,19.08)
 for(let j=0;j<12;j++){
 let u=20.2+j*4.64
 facade(u,19.54,42.41,4.15,1.95,PI,blueglass)
 }
 box(46.4,21.53,42.09,59.65,.52,1.38,'#763131')
 for(let j=0;j<=6;j++)box(-9.7+j*4.32,19.68,42.91,.58,3.71,.86,col)
 box(3.2,21.59,42.92,26.4,1.02,1.13,col)
 grid(cx,42.5,PI,27,3.11,5,1.94,1.85,0,3.52,1,(i,j,u)=>Math.abs(u)<6&&j<4||u>13&&u<24)
 for(let k=0;k<3;k++)facade(cx,3.08+k*4.13,42.27,11.37,3.83,PI,blueglass)
 stoop(cx,42.23,10.58,PI)
 box(cx,3.04,41.42,12.18,.25,2.29,'#48444b')
 for(let s of [-1,1]){box(cx+s*5.9,1.54,41.2,.41,3.08,.44,ink);grid(cx+s*43,52,s*PI/2,1,4,5,1,1.68,0,3.52,1)}
 building(14.5,51.1,10.3,18.96,23.87,'#863539')
 grid(14.5,41.62,PI,2,4.77,6,2.22,1.88,0,3.52,1)
 for(let h of [7.04,14.08])box(14.5,h,41.49,10.36,1.16,.22,white)
 facade(-6,9.51,42.3,2.08,16.84,PI,blueglass)
 grid(cx,61.56,0,25,3.36,5,2.02,1.85)
 flush()
}
