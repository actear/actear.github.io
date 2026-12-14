function rail(x,z,x2,z2,base=0,h=1.16,metal='#272834',dense=true){
 let len=Math.hypot(x2-x,z2-z),a=Math.atan2(-(z2-z),x2-x),n=Math.round(len/(dense?2.5:3.4))
 let part=(u,y,w,H,d=.053)=>box(mix(x,x2,u),base+y,mix(z,z2,u),w,H,d,metal,a,false)
 for(let y of [.12,h-.04,h-.295])part(.5,y,len,.046)
 for(let i=0;i<=n;i++){
 part(i/n,h/2,.096,h,.096)
 if(i<n)for(let k=1;k<(dense?12:10);k++)part((i+k/(dense?12:10))/n,h/2+.018,.028,k%3===0?h-.38:h-.16,.035)
 }
}
function sealArt(c,W,H){
 c.translate(W/2,H/2);c.scale(W/512,H/512)
 function circle(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
 circle(254,'#b49a65');circle(247,'#1a2240');circle(188,'#faf9fa')
 c.save();c.beginPath();c.arc(0,0,186,0,TAU);c.clip()
 for(let i=0;i<5;i++){
 c.fillStyle='#18669c';c.fillRect(-210,51+i*24,231,13)
 c.lineWidth=16;c.strokeStyle='#1f5c99';c.beginPath();c.moveTo(-137+i*41,190);c.bezierCurveTo(-2+i*40,131,-53+i*34,52+i*18,192,54+i*18);c.stroke()
 }
 c.fillStyle='#b53532';c.beginPath();c.moveTo(-99,-13);c.bezierCurveTo(-143,-110,53,-155,132,-123);c.bezierCurveTo(103,-121,109,-87,76,-85);c.bezierCurveTo(-28,-84,-111,-32,-76,-8);c.fill()
 c.fillStyle='#b6843c';c.beginPath();c.ellipse(0,-27,87,30,-.25,0,TAU);c.fill();c.fillStyle='white';c.beginPath();c.ellipse(-1,-20,73,18,-.25,0,TAU);c.fill()
 c.fillStyle='#ba7538';c.fillRect(-7,-34,14,123);c.restore()
 c.fillStyle='#f6f1dc';c.textAlign='center';c.font='bold 36px "Kaiti SC","Songti SC",serif'
 for(let i=0;i<7;i++){c.save();c.rotate((i-3)*.387);c.fillText(nameCN[i],0,-204);c.restore()}
 c.font='bold 29px Georgia';c.fillText('1 9 4 6',0,229)
}
function entry(){
 const x=gateX,z=-73.1,c='#897c71',g='#c68c63',b=low
 let panel=canvasTex(256,256,(ctx,W,H)=>{ctx.fillStyle='#dfddda';ctx.fillRect(0,0,W,H);for(let j=0;j<9000;j++){ctx.fillStyle=rand()<.5?'#645d5c26':'#fff9ee38';ctx.fillRect(ri(0,W),ri(0,H),1.65,1.08)}ctx.strokeStyle='#8c8885';for(let j=0;j<=8;j++)ctx.strokeRect(0,32*j,256,32)},true)
 let pillar=mat(repeatTex(panel,2,2)),beam=mat(repeatTex(panel,5,.6))
 box(x+6.47,b+3.47,z,1.48,6.94,1.23,c,0,true,pillar)
 box(x+6.47,b+3.48,z-.625,.29,5.74,.06,'#574643')
 box(x+6.47,b+3.48,z-.667,.11,5.74,.035,g)
 box(x,b+5.11,z,15.86,1.15,1.39,c,0,true,beam)
 box(x,b+4.22,z,15.86,.37,1.34,'#837368',0,true,beam)
 box(x,b+4.47,z,15.81,.21,1.12,'#bd7553')
 box(x,b+4.67,z-.715,15.73,.045,.05,'#d7b391')
 for(let i=0;i<7;i++)for(let s of [-1,1]){
 let xx=x+(i-3)*1.51+s*.235
 post(xx,b+6.04,z,.017,.87,'#5a594d',false)
 rod([xx,b+6.56,z],[xx,b+5.67,z+.56],.015,'#56564d',false)
 }
 typeplate(nameCN,x,b+6.67,z-.099,10.62,1.55,PI)
 let right=x-7.73
 box(right,b+4,z-.12,3.96,8,3.77,c,0,true,pillar)
 box(right,b+7.34,z-.12,4.18,1.26,3.94,'#93857b',0,true,pillar)
 box(right,b+6.61,z-.12,4.04,.13,3.82,'#5e544f')
 box(right,b+.17,z-.12,4.03,.34,3.88,'#544943')
 win(right,b+1.98,z-2.02,1.87,1.69,PI)
 win(right,b+1.98,z+1.78,1.87,1.69)
 win(right+1.98,b+1.91,z-.19,2.1,1.58,PI/2)
 let badge=mat(canvasTex(512,512,sealArt),{alphaTest:.34,emissive:0x100e08})
 facade(right,b+5.02,z-2.057,2.22,2.22,PI,badge,'#fff',true)
 solid(x+6.47,z,1.66,1.41,6)
 solid(right,z-.14,4.12,4.1,7)
 for(let s of [-1,1]){
 let xx=x+s*5
 for(let j=0;j<6;j++){
 let u=xx-s*.18*j
 box(u,b+.84,z,.07,1.41,.12,'#b2b5b3')
 for(let r of [-1,1])rod([u-.155,b+.13,z+r*.08],[u+.155,b+1.45,z+r*.08],.034,'#bdc4c8',false)
 post(u,b+1.54,z,.057,.097,'#d8dadd',false)
 }
 box(xx-s*1.24,b+.8,z,.45,1.53,.63,'#787b80')
 box(xx-s*1.24,b+1.1,z-.33,.3,.46,.02,'#28313e')
 solid(xx-s*.42,z,2.41,.72,1.4)
 }
 box(-60.68,-.51,-45.5,2.68,2.15,22,'#aa1c28')
 box(-62.055,-.436,-45.5,.09,1.94,22.3,'#be192a')
 typeplate('为党育人  为国育才',-62.14,-.402,-45.5,17.83,1.16,-PI/2)
 rail(-62,-56.5,-62,-34.5,.575,1.05,'#b0a7a0')
 solid(-60.68,-45.5,3.02,22,1.61)
 for(let i=0;i<11;i++)box(-60.68,b+(i+1)*.183-.115,-60.21+i*.35,2.65,.23,.36,'#a9a099')
 solid(-60.68,-58.42,2.68,3.88,.65)
 rod([-76,4.56,-41],[-59,4.48,-41],.025,'#252634',false)
 for(let [l,r,y] of [[-155,-77.49,low],[-60.85,169,0]]){
 rail(l,-73.46,r,-73.46,y,1.86,'#303138',false)
 for(let j=l;j<r;j+=4.8)box(j,y+.99,-73.46,.39,2,.45,'#cab898')
 box((l+r)/2,y+.16,-73.46,r-l,.32,.37,'#b9aa8f')
 }
 for(let xx of [-154,168])rail(xx,-73,xx,74,xx>0?0:low,2.01,'#474444',false)
 rail(-155,73.1,168,73.1,0,1.99,'#454043',false)
 flush()
}
