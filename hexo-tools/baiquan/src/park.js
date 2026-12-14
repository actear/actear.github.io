function courts(){
 let court=canvasTex(1536,840,(c,w,h)=>{
 c.translate(w/2,h/2);c.scale(w/30,h/16.4)
 c.fillStyle='#478675';c.fillRect(-15,-8.2,30,16.4)
 c.fillStyle='#ba674f'
 for(let s of [-1,1])c.fillRect(8.2*s,-2.45,5.8*s,4.9)
 c.lineWidth=.069;c.strokeStyle='#ffffe3'
 c.strokeRect(-14,-7.5,28,15)
 c.beginPath();c.moveTo(0,-7.5);c.lineTo(0,7.5);c.stroke()
 const arc=(x,r,a=0,b=TAU)=>{c.beginPath();c.arc(x,0,r,a,b);c.stroke()}
 arc(0,1.8)
 for(let s of [-1,1]){
 c.save();c.scale(s,1);arc(8.2,1.8);arc(12.425,1.23,PI/2,PI*1.5)
 c.strokeRect(8.2,-2.45,5.8,4.9)
 c.beginPath();c.moveTo(14,6.6);c.lineTo(11.01,6.6);c.arc(12.425,0,6.75,PI-.5*PI+.211,1.5*PI-.211);c.lineTo(14,-6.6);c.stroke()
 c.restore()
 }
 })
 let m=detail(mat(court),rough,'7.,4.'),green='#146c4b'
 let board=mat(canvasTex(512,309,(c,w,h)=>{
 c.fillStyle='#ddebe9';c.fillRect(0,0,w,h);c.strokeStyle='#135f49';c.lineWidth=12;c.strokeRect(5,5,w-10,h-10);c.lineWidth=9;c.strokeRect(w/2-85,128,170,123)
 }),{side:T.DoubleSide})
 let rim=new T.TorusGeometry(.23,.021,6,24)
 patch(114,13.7,32,69,.035,'#ba664a')
 for(let n=0;n<4;n++){
 let z=-11.8+17*n
 ground(114,z,30,16.4,.063,'#fff',m)
 for(let s of [-1,1]){
 const X=d=>114+s*d
 let x=X(15.36)
 box(x,.19,z,1.08,.34,1.17,green);solid(x,z,1.14,1.23,3.9)
 box(x,1.46,z,.19,2.74,.23,green)
 rod([x,2.64,z],[X(12.82),3.02,z],.164,green,true,true)
 rod([X(15.67),.47,z],[X(14.87),2.65,z],.12,green,true,true)
 for(let dz of [-.52,.52]){rod([X(14.02),2.76,z],[X(12.84),3.86,z+dz],.037,green);rod([X(14.8),2.69,z],[X(12.84),3.11,z+dz],.04,green)}
 box(X(12.83),3.47,z,.083,1.08,1.82,green)
 facade(X(12.77),3.47,z,1.8,1.06,-s*PI/2,board)
 put(rim,flat,X(12.46),3.11,z,1,1,1,'#f05422',[-PI/2,0,0])
 for(let k=0;k<12;k++){
 let a=k*PI/6
 for(let t of [-1,1])rod([X(12.46)+.226*cos(a),3.1,z+.226*sin(a)],[X(12.46)+.142*cos(a+t),2.74,z+.142*sin(a+t)],.006,'#e5e9de',false,true)
 }
 shade(x,.081,z,2.4,2.4)
 }
 }
 // A fence separates the tree walk from the track.
 for(let [a,b] of [[-48,-28],[-21,2],[8,36],[42,62]]){
 rail(87,a,87,b,0,1.67);solid(87,(b+a)/2,.15,b-a,1.68)
 }
 box(80,.333,-41,38,.74,26,'#82817d')
 for(let i=0;i<4;i++)box(80,(i+1)*.18-.105,-28.2-i*.4,38,.21,.42,'#b4aea4')
 for(let a of [61,99]){rail(a,-55,a,-28,.72,1.2);solid(a,-41.5,.23,27,1.92)}
 box(69,1.52,-54.1,21,3.43,.32,'#e5c784')
 flush()
}
function gazebo(){
 // A hipped roof with rising corners, ridged tiles and timber lattice.
 const x=-24,z=-64,c='#682e23',wood='#773727',edge='#52231c'
 box(x,.073,z,4.35,.145,4.35,'#a2876b')
 for(let i=-9;i<=9;i++)box(x+i*.213,.165,z,.207,.074,4.13,'#7d432f')
 for(let s of [-1,1])for(let t of [-1,1]){
 box(x+s*1.95,1.86,z+t*1.95,.23,3.42,.23,c)
 solid(x+s*1.95,z+t*1.95,.24,.24,3.5)
 }
 for(let j=0;j<4;j++){
 let a=PI*j/2
 const pt=(u,y,d)=>[x+u*cos(a)+d*sin(a),y,z+d*cos(a)-u*sin(a)]
 box(...pt(0,3.36,1.95),4.48,.21,.25,c,a)
 box(...pt(0,2.94,1.95),3.92,.135,.14,wood,a)
 for(let k=-11;k<=11;k++)for(let r of [-1,1])rod(pt(k*.152-r*.147,2.99,1.95),pt(k*.152+r*.147,3.32,1.95),.06,c,false,true)
 if(j!==1){
 box(...pt(0,.66,1.69),3.67,.096,.43,wood,a)
 box(...pt(0,1.17,1.91),3.7,.096,.127,wood,a)
 solid(...[pt(0,1,1.69)[0],pt(0,1,1.69)[2]],j%2?.42:3.67,j%2?3.67:.42,1.22)
 for(let u=-8;u<=8;u++)box(...pt(u*.204,.89,1.895),.056,.5,.056,c)
 for(let u of [-1,1])box(...pt(u*1.34,.39,1.72),.1,.56,.1,c)
 }
 function roof(u,t,dy=0){return pt(u*t*2.46,4.92-1.75*t+.35*t*t+.17*Math.pow(Math.abs(u)*t,6)+dy,t*2.46)}
 let vertices=[]
 for(let i=0;i<32;i++){
 let u=i/16-1,v=u+1/16
 for(let k=0;k<6;k++){
 let r=k/6,t=(k+1)/6
 vertices.push(...roof(u,r),...roof(v,r),...roof(v,t),...roof(v,t),...roof(u,t),...roof(u,r))
 rod(roof(u,r,.018),roof(u,t,.018),.044,edge,false)
 }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals()
 let face=new T.MeshLambertMaterial({color:'#8e4b3c',side:T.DoubleSide})
 obj(g,face,0,0,0,0,true)
 snowOnly.push(obj(g,new T.MeshLambertMaterial({color:'#f6f9ff',side:T.DoubleSide}),0,.056,0))
 tube([roof(1,0,.04),roof(1,.7,.055),roof(1,.99,.072),roof(1,1.09,.24)],.074,edge)
 }
 post(x,5.04,z,.112,.34,c);ball(x,5.27,z,.105,.135,.105,c)
 box(x,.89,z,.88,.097,.88,wood)
 for(let s of [-1,1])for(let t of [-1,1])box(x+s*.3,.53,z+t*.3,.066,.76,.066,c)
 solid(x,z,.93,.93,1);shade(x,.021,z,8,7);mapBlocks.push([x,z,5,5,wood])
 for(let i=0;i<16;i++)put(blob,flat,rn(-12,-8),.36,-64+rn(-1.9,1.9),rn(.55,1.34),rn(.47,1.81),rn(.66,1.32),pick(['#6a7068','#898878','#797561']),rn(0,6))
 solid(-10,-64,5.6,5.35,2.1)
 flush()
}
