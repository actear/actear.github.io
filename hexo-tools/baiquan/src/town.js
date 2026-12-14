function clumpArtwork(conifer){
 return canvasTex(384,384,(c,w,h)=>{
 function branch(x,y,len,a,k,wide){
 let dx=sin(a)*len,dy=-cos(a)*len
 c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.lineWidth=Math.max(k*1.05,.95);c.strokeStyle=k>1?'#614d30':'#769345';c.stroke()
 if(k>0){
 for(let j=0;j<5;j++){
 let t=.19+.17*j,turn=(j%2===0?-1:1)*rn(.39,1.09)*wide
 branch(x+t*dx,y+t*dy,len*rn(.36,.61)*(conifer?(1.25-t*.6):1),a+turn,k-1,.97)
 }
 branch(x+dx,y+dy,len*.53,a+rn(-.34,.34),k-1,wide)
 }
 else{
 c.fillStyle=pick(['#d0e081','#7cae50','#558136','#8db749','#91b65b','#b0d567'])
 for(let i=0;i<6;i++){
 c.beginPath();c.ellipse(x+rn(-12,12),y+rn(-10,10),rn(2.05,5.3),rn(5,10),rn(0,PI),0,TAU);c.fill()
 }
 }
 }
 if(!conifer)for(let i=0;i<8;i++)branch(192,204,82,i*.787,3,1.26)
 else{
 function limb(x,y,l,a,n){
 let xx=x+sin(a)*l,yy=y-cos(a)*l
 c.strokeStyle=n>1?'#524530':'#568366';c.lineWidth=n*1.66+.85;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()
 let k=n===2?23:n===1?14:12
 for(let i=0;i<k;i++){
 let t=i/k
 for(let s of [-1,1]){
 let d=a+s*rn(.45,1.29)
 let ll=l*(n===2?.355:.257)*(1-t*.69)*rn(.72,1.19)
 if(n>0)limb(mix(x,xx,t),mix(y,yy,t),ll,d,n-1)
 else{c.strokeStyle=pick(['#80a06c','#3c6e51','#6c9767','#b4bc80']);c.lineWidth=1.65
 let u=mix(x,xx,t),v=mix(y,yy,t);c.beginPath();c.moveTo(u,v);c.lineTo(u+sin(d)*ll*1.45,v-cos(d)*ll*1.45);c.stroke()}
 }
 }
 }
 limb(192,362,320,0,2)
 }
 })
}
const leafMat=mat(clumpArtwork(false),{alphaTest:.39,side:T.DoubleSide,emissive:0x111b06})
const pineMat=mat(clumpArtwork(true),{alphaTest:.29,side:T.DoubleSide,emissive:0x07150d})
const trunk=new T.CylinderGeometry(.58,1,1,8)
function tree(x,z,h,pine=false,detail=1){
 let y=floorY(x,z),bark=pick(['#665348','#675244','#5c5044','#57493a']),radius=h*(pine?.013:.024)
 function pt(a,b,c){return [x+a*h,y+b*h,z+c*h]}
 shade(x,y+.044,z,h*.8,h*.79)
 if(detail>0){
 solid(x,z,radius*1.9,radius*1.9,h*.55)
 plantCenters.push([x,z,pine])
 if(detail===2){
 box(x,y+.035,z,1.25,.069,1.25,'#c0bdb1',0,false)
 box(x,y+.075,z,1.1,.026,1.1,'#665345',0,false)
 }
 }
 put(trunk,flat,x,y+h*.435,z,radius,h*.87,radius,bark)
 if(pine){
 let n=detail?64:27
 for(let j=0;j<n;j++){
 let t=j/n,ang=j*2.39,w=mix(.32,.041,t)*rn(.83,1.17),u=.239+t*.751
 let color=new T.Color(pick(['#a3bd87','#8ea569','#abc894','#819e7c'])).multiplyScalar(.72+.39*t)
 put(quad,pineMat,...pt(sin(ang)*w*.26,u,cos(ang)*w*.26),h*w*1.28,h*w*1.11,1,color,[-1.16-t*.8,ang,0,'YXZ'],true,true)
 }
 for(let k=0;k<4;k++)put(quad,pineMat,...pt(0,.91,0),h*.127,h*.23,1,'#98b37a',k*.78)
 }else{
 let n=detail?7:4
 for(let j=0;j<n;j++){
 let a=j*TAU/n+rn(-.22,.22),r=rn(.16,.278),u=rn(.63,.91)
 let A=pt(0,rn(.19,.45),0),B=pt(r*.54*sin(a),u*.68,r*.54*cos(a)),C=pt(r*sin(a),u,r*cos(a))
 rod(A,B,radius*.61,bark);rod(B,C,radius*.33,bark)
 if(detail)for(let k=0;k<3;k++){
 let b=a+(k-1)*.94,l=rn(.11,.21),end=pt(sin(b)*(r+l*.72),u+rn(-.09,.16),cos(b)*(r+l*.72))
 rod(B,end,radius*.14,bark,false)
 if(detail===2)for(let v=0;v<(software?2:3);v++)rod(end,[end[0]+rn(-.72,.72),end[1]+rn(.33,1.7),end[2]+rn(-.57,.69)],radius*.053,bark,false,false,flat,2)
 }
 for(let k=0;k<(detail?6:4);k++){
 let ang=rn(0,TAU),size=rn(.29,.52)
 put(quad,leafMat,C[0]+rn(-.075,.075)*h,C[1]+rn(-.085,.095)*h,C[2]+rn(-.076,.076)*h,h*size,h*size,1,new T.Color(pick(['#a4af5e','#c6b961','#8ea151','#c5ce87','#89a751','#8ea777'])).multiplyScalar(.68+1.48*(u-.63)),[rn(-1.4,1.4),ang,rn(-1,1),'YXZ'],true,true,1)
 }
 }
 }
 if(detail){
 put(blob,flat,x,y+.104,z,rn(.77,1.3),.22,rn(.62,.97),'#edf4fb',0,false,true,2)
 }
}
function landscape(){
 for(let j=0;j<18;j++){
 let z=-46+j*5.54
 tree(89.1,z,rn(6,9),true,2)
 tree(96,z+.29,rn(8.3,12.2),false,2)
 }
 for(let j=0;j<6;j++)tree(64.5+j*5.27,-39.7,rn(6.8,10.3),true,2)
 for(let j=0;j<4;j++)tree(62.9+j*5.3,-47,rn(9.6,12),false,2)
 for(let j=0;j<7;j++)tree(105+j*7.57,-34.2,rn(8,13),j%3===0,1)
 flush()
 for(let i=0;i<18;i++){
 let x=-57+6.19*i
 tree(x,-71.13,rn(9,13),i%4===0,2)
 if(Math.abs(x+24)>5&&Math.abs(x+10)>4)tree(x,-60.2,rn(7.6,10.7),i%3!==1,1)
 }
 for(let x=-150;x<-77;x+=5.4)tree(x,-68,rn(8,13),rand()>.4,1)
 tree(-57.6,-65.45,11,true,2);tree(-77.6,-62.4,10.6,true,2)
 for(let j=0;j<7;j++)tree(-146+j*4.79,33.4,rn(8,10),j%3===0)
 for(let j=0;j<8;j++)tree(110+j*7.34,63,rn(8.2,11.1),j%2===0)
 flush()
 for(let i=0;i<40;i++){
 let x=-152+8.1*i
 if(x<-112||x>78||i%2===1)tree(x,69,rn(6.3,9.4),i%4===1,0)
 if(Math.abs(x+68)>14)tree(x,-96,rn(8,12),false,0)
 }
 for(let i=0;i<18;i++){
 tree(-161,-72+i*8.25,rn(7,12),false,0)
 if(i%2===0)tree(164,-72+i*8.25,rn(6,10),false,0)
 }
 flush()
}
function city(){
 let blkTex=canvasTex(512,512,(c,w,h)=>{
 c.fillStyle='#faf7f4';c.fillRect(0,0,w,h)
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){
 let x=k*128,y=j*128
 c.fillStyle='#e6dfdb';c.fillRect(x+2,y,6,128);c.fillStyle='#d6c9be';c.fillRect(x,y+125,128,3)
 c.fillStyle='#786963';c.fillRect(x+21,y+22,87,76)
 c.fillStyle='#fff7e1';c.fillRect(x+22,y+24,87,77)
 for(let t=0;t<3;t++){
 c.fillStyle=pick(['#688495','#7c8b98','#536171','#878a89','#a1a2a1'])
 c.fillRect(x+25+t*28,y+26,25,19);c.fillRect(x+25+t*28,y+48,25,50)
 }
 c.fillStyle='#ccbba8';c.fillRect(x+17,y+101,97,4)
 if(rand()>.54){c.fillStyle='#b8ada6';c.fillRect(x+83,y+79,30,25);c.fillStyle='#eeeae2';c.fillRect(x+83,y+78,29,23)}
 }
 },true)
 let cache={}
 function high(x,z,w,d,n,c){
 let h=n*3.03,base=-1.5
 box(x,h*.5+base,z,w,h,d,c,0,false)
 for(let i=0;i<4;i++){
 let a=PI*i/2,l=i%2?d:w,q=i%2?w:d
 let key=Math.round(l/3.2)+'_'+n
 let m=cache[key]??=mat(repeatTex(blkTex,Math.round(l/3.2)/4,n/4))
 facade(x+sin(a)*(q/2+.04),base+h/2,z+cos(a)*(q/2+.04),l-.6,h-.16,a,m,c)
 let count=Math.round(l/10)
 for(let k=1;k<count;k++){
 let u=(k/count-.5)*l
 box(x+u*cos(a)+(q/2+.12)*sin(a),base+h/2,z-u*sin(a)+(q/2+.12)*cos(a),.52,h,.46,c,a,false)
 }
 }
 for(let y of [h-.61,h*.64,h*.21])box(x,base+y,z,w+.69,.32,d+.69,'#9c816e',0,false)
 box(x,base+h,z,w+.65,.23,d+.65,'#645953',0,false)
 for(let i of [-1,1]){
 box(x+i*w*.319,h+.06,z,w*.19,3.39,d*.67,c,0,false)
 box(x+i*w*.319,h+1.71,z,w*.19+.33,.21,d*.67+.31,'#876e5e',0,false)
 }
 }
 for(let z of [-51,6,63])for(let i=0;i<3;i++)high(-199-i*62,z,53,18,16,'#edc49e')
 for(let x of [4,78,150])high(x,102,61,17,17,'#ebe5d9')
 for(let i=0;i<7;i++)high(-175+i*60,-119,53,18,i===5?7:6,'#dfc9a4')
 for(let i=0;i<6;i++)high(-140+54*i,157,46,16,6,'#c9b8a0')
 for(let i=0;i<6;i++)high(212,-153+56*i,16,42,6,'#ddc9ae')
 high(-78,106,60,18,6,'#ccbda9')
 // Slender lattice tower and the small dome beyond the tree line.
 let X=-30,Z=-122
 const pt=(a,i)=>[X+cos(a*TAU/3)*(2.48-i*.165),18+3.55*i,Z+sin(a*TAU/3)*(2.48-i*.165)]
 for(let i=0;i<13;i++)for(let a=0;a<3;a++){
 rod(pt(a,i),pt(a,i+1),.074,'#949398',false);rod(pt(a,i),pt(a+1,i+1),.043,'#99999e',false)
 rod(pt(a,i),pt(a+1,i),.051,'#868893',false)
 }
 post(X,66,Z,.108,6,'#959398',false)
 for(let i=0;i<3;i++)ball(X+1.25,42+5.85*i,Z,.61,.67,.34,'#ededde',0,false)
 ball(118,19.6,-119,3.18,3.04,3.18,'#a64030',0,false)
 post(118,22.96,-119,.14,1.9,'#3e3e37')
 flush()
}
