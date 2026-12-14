function sides(){
 building(-114,-45.8,76,19,21.93,red,low);trim(-114,-45.8,76,19,low)
 grid(-114,-36.3,0,27,2.72,6,1.49,1.82,low,3.52,0,(i,j)=>!j&&(i===21||i===22))
 grid(-114,-55.3,PI,25,2.92,6,1.6,1.8,low)
 grid(-76,-45.8,PI/2,4,3.8,6,1.56,1.8,low)
 pipes(-114,-36.3,74.6,low,21.7,6)
 stoop(-90.87,-36.3,2.03,0,low)
 stoop(-92.99,-36.3,2.03,0,low)
 typeplate('学生公寓',-91.8,low+3.33,-36.05,4.1,.57)
 building(-142,-6.3,15.6,60,11.83,'#dfa293',low)
 grid(-134.2,-6.3,PI/2,19,3.04,3,2.27,2.05,low,3.66)
 for(let y of [3.25,7.04,10.84])box(-134.22,y+low,-6.3,.26,.64,60.08,white)
 for(let i=0;i<20;i++)box(-134,low+5.63,-35.18+i*3.04,.5,11.32,.37,'#f3d6bd')
 post(-134.1,low+6.33,-16.86,2.1,12.66,'#edd7c0');post(-134.1,low+12.72,-16.86,2.32,.48,'#da9889')
 grid(-132,-16.86,PI/2,1,3,3,1.54,2.02,low,3.66)
 stoop(-134.2,.32,3.28,PI/2,low)
 for(let j=0;j<3;j++)box(-142,low+12.1+.48*j,-6.3,15.8-4*j,.51,60.2-j*2,'#577e99')
 flush()
 // East courts, silver-grey activity hall and the end of the tree walk.
 building(146,21,26,45,10.49,'#b6bec7')
 const rib=canvasTex(256,512,(c,w,h)=>{
 c.fillStyle='#a6b0b9';c.fillRect(0,0,w,h)
 for(let j=0;j<64;j++){c.fillStyle='#778594';c.fillRect(0,8*j,256,1);c.fillStyle='#bac6ce';c.fillRect(0,8*j+2,256,1)}
 },true)
 facade(132.989,5.36,21,45,10.26,-PI/2,mat(repeatTex(rib,9,2)))
 grid(133,21,-PI/2,12,3.51,2,2.12,2.13,2.62,3.56)
 grid(133,21,-PI/2,12,3.51,1,1.61,.88,.18,3.2,0,(i)=>i>=8)
 grid(146,-1.5,PI,6,3.88,2,2.22,2.1,2.62,3.56)
 grid(146,43.5,0,6,3.88,2,2.22,2.05,2.62,3.56)
 grid(159,21,PI/2,12,3.51,2,2.12,2.13,2.62,3.56)
 box(146,10.36,21,26.95,.35,45.88,'#516475')
 for(let s of [-1,1]){
 box(146+6.64*s,11.31,21,13.51,.18,45.73,'#657b91',[0,0,-s*.121])
 for(let z=-1.66;z<44;z+=.81)box(146+6.64*s,11.45,z,13.55,.075,.085,'#93a0aa',[0,0,-s*.121],false)
 }
 for(let j=0;j<5;j++){
 let z=-1+j*10.88
 post(132.76,5.47,z,.078,9.83,'#586c79')
 }
 box(132.86,2.76,21,.1,.094,44.95,'#535762',0,false)
 box(132.9,.46,21,.22,.92,44.98,'#657276')
 for(let k=0;k<4;k++)box(132.19+.165*k,.095+k*.158,21,1.93-.33*k,.2,44,'#a5a7a4')
 solid(132.51,21,1.12,44,.7)
 stoop(133,31.6,2.91,-PI/2,.67,2.32)
 stoop(133,38.4,2.91,-PI/2,.67,2.32)
 box(132.19,3.2,35,1.84,.18,12.2,'#718697')
 for(let i=0;i<6;i++)box(131.3+.154*i,.084+i*.117,35,1.98-.305*i,.167,11.99,'#b4b3a8')
 for(let z of [29.07,41]){for(let x of [130.52,131.98])post(x,x<131?.56:1.01,z,.044,1,'#667580');rod([130.52,1.05,z],[131.98,1.55,z],.045,'#697b84')}
 building(77,-62,44,13,10.65,'#c1b5a5')
 grid(77,-55.5,0,13,3.29,3,2.14,1.84)
 building(141,-63,42,12,7.6,'#dec9b5')
 grid(141,-57,0,12,3.35,2,2.14,1.84)
 building(159,-36,14,29,8.1,'#c9c7bf')
 grid(152,-36,-PI/2,8,3.42,2,2.26,1.8)
 box(114,2.59,53,38,5.2,1.2,'#e0bf94')
 for(let j=0;j<7;j++)box(96+j*6,2.86,52.25,.7,5.74,.75,'#816154')
 box(114,1.88,49.9,12,3.78,4.4,'#364865');box(114,3.88,49.9,12.63,.31,5,'#41698a')
 grid(114,47.7,PI,2,5.07,1,3.65,1.6)
 solid(114,51,13,6,4.2);solid(114,53,38,1.4,5.5)
 flush()
}
const lightPosts=[]
function lamp(x,z,turn=0,y=0){
 const pos=(u,h)=>[x+u*cos(turn),y+h,z-u*sin(turn)]
 post(x,y+.78,z,.089,1.56,'#285788')
 post(x,y+3.95,z,.066,4.8,'#e3e6e4')
 post(x,y+.14,z,.119,.28,'#214568')
 let a=pos(0,5.83),b=pos(1.24,5.52)
 rod(a,b,.043,'#d7dedb')
 let last=pos(0,4.86)
 for(let i=1;i<=9;i++){let p=pos(-.24*sin(i*.46)+.46*(i/9)**2,4.86+1.01*i/9);rod(last,p,.036,'#d3dad7',false);last=p}
 ball(...pos(1.38,5.48),.398,.124,.158,'#344154',turn)
 ball(...pos(1.38,5.414),.32,.085,.14,'#fff3c8',turn,false,bulb)
 lightPosts.push([pos(1.38,5.36),[x,y,z]])
 shade(x,y+.024,z,.78,.78)
}
const bulb=mat(null,{emissive:0x3b3222});lampGlows.push(bulb)
let flag,originalFlag
function courtyard(){
 for(let s of [-1,1]){
 const x=M+s*24.55
 box(x,.19,-28.1,39,.38,2.98,'#bc6454',0,true,stone)
 box(x,.406,-28.1,39.18,.105,3.2,'#e5c6a7')
 box(x,.467,-28.1,38.76,.056,2.83,'#6b533a')
 box(x,.56,-28.1,38.87,.25,2.85,'#f0f7ff',0,false,flat,2)
 for(let j=0;j<110;j++){
 let u=rn(-19,19),v=rn(-1.03,1.03),r=rn(.27,.54)
 put(blob,flat,x+u,.54,-28.1+v,r*1.61,r*.76,r,pick(['#477529','#557530','#748d37','#6a9639']),0,false,true,1)
 if(j%2===0)for(let k=0;k<4;k++)put(blob,flat,x+u+rn(-.32,.32),.59+r*.74,-28.1+v+rn(-.16,.16),.089,.085,.09,pick(['#fcd883','#ffc998','#ff6140']),0,false,true,1)
 }
 solid(x,-28.1,39.2,3.2,.61)
 }
 for(let k=0;k<2;k++)box(M,.068+.14*k,-28.1,9.99-.69*k,.14,3.55-.5*k,'#d2b8a3')
 post(M,7.21,-28.1,.089,14.15,'#dce2e4')
 post(M,.413,-28.1,.19,.38,'#9c9c95');ball(M,14.34,-28.1,.133,.133,.133,'#efbd6a')
 solid(M,-28.1,.23,.23,14.4)
 let f=canvasTex(768,512,(c)=>{
 c.scale(25.6,25.6);c.fillStyle='#f32017';c.fillRect(0,0,30,20)
 function star(x,y,r,angle){c.beginPath();for(let j=0;j<10;j++){
 let a=angle+j*PI/5,l=j%2?r*.382:r;c.lineTo(x+l*cos(a),y+l*sin(a))
 }c.closePath();c.fillStyle='#ffeb45';c.fill()}
 star(5,5,3,-PI/2)
 for(let [x,y] of [[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-y,5-x))
 })
 let geo=new T.PlaneGeometry(3.6,2.4,22,10);geo.translate(1.8,-1.2,0)
 flag=obj(geo,mat(f,{side:T.DoubleSide,emissive:0x4c0600}),M,14.23,-28.1)
 originalFlag=geo.attributes.position.array.slice()
 for(let i=-58;i<=73;i+=14)if(Math.abs(i-M)>5)lamp(i,-25.7,-PI*.42)
 for(let i=-53;i<=78;i+=23)lamp(i,36,PI*.45)
 for(let i=-14;i<=31;i+=13)lamp(82.7,i,PI)
 flush()
}
function wind(t){
 let attr=flag.geometry.attributes.position
 for(let i=0;i<attr.count;i++){
 let x=originalFlag[i*3],y=originalFlag[i*3+1],v=x/3.6
 attr.setXYZ(i,x*(.91+.04*cos(x*2-t*4)),y-v*(.43+.19*sin(x*2.1-t*4+y*.53)),v*(.46*sin(2.52*x-t*4+y*.47)+.17*cos(4.1*x-t*6-y)))
 }attr.needsUpdate=true;flag.geometry.computeVertexNormals()
 sky.position.copy(cam.position);skyUniforms.time.value=t
 updateFlurries(t)
}
