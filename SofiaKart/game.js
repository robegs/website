const T=THREE, $=id=>document.getElementById(id), pi=Math.PI
const drivers=[
 ['Sofía',0xff7923,'fox'],['Pipo',0xffffff,'panda'],['Luna',0xffb3de,'rabbit'],
 ['Leo',0xffc337,'cat'],['Coco',0x63df91,'frog'],['Nube',0xb7baff,'bear']
]
const cars=[['Centella',0x9034ff,34,16],['Tiburón',0x00cddd,37,12],['Cometa',0xff294f,32,21]]
let driver=0,car=0,renderer,scene,cam,preview,mode='menu',paused=false
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,12),tube=new T.CylinderGeometry(.5,.5,1,16),cone=new T.ConeGeometry(.5,1,8)
const star=new T.Shape()
for(let i=0;i<10;i++){
 const a=pi*i/5,r=i%2?.21:.46
 star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
}
const badge=new T.ShapeGeometry(star)
const mats=new Map()
function mesh(parent,geo,color,x,y,z,w,h,d){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.58}))
 const o=new T.Mesh(geo,mats.get(color))
 o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
}
const box=(p,...a)=>mesh(p,cube,...a), round=(p,...a)=>mesh(p,ball,...a)
const dark=0x211c39,white=0xfffaff,gold=0xffc512
function kart(i,j){
 const g=new T.Group(),[,fur,type]=drivers[i],c=cars[j][1]
 const b=(...a)=>box(g,...a),s=(...a)=>round(g,...a)
 b(dark,0,.32,0,1.66,.25,2.52)
 b(c,0,.59,0,1.65,.42,2.45)
 s(c,0,.7,-.85,1.66,.68,1.38)
 b(gold,0,1,-1,.22,.07,.85)
 b(white,0,.61,-1.27,1.25,.12,.1)
 b(c,0,1.12,1.13,2.05,.14,.42)
 mesh(g,badge,gold,0,.62,1.255,.53,.53,1)
 mesh(g,badge,gold,0,.89,-1.53,.61,.61,1).rotation.y=pi
 for(let k of [-1,1]){
  for(let z of [-.85,.85]){
   mesh(g,tube,dark,k*.91,.42,z,.83,.45,.83).rotation.z=pi/2
   mesh(g,tube,c,k*1.15,.42,z,.54,.04,.54).rotation.z=pi/2
   s(gold,k*1.18,.42,z,.09,.26,.26)
  }
  b(dark,k*.58,.93,1.1,.12,.36,.15)
  b(0xff3657,k*.57,.61,1.24,.36,.15,.09)
  if(j===1)b(c,k*.81,.82,.62,.18,.75,1.05).rotation.x=.45
  if(j===2)mesh(g,tube,0x939ab4,k*.42,.36,1.26,.3,.44,.3).rotation.x=pi/2
  s(c,k*.48,1,-.28,.33,.32,.78)
 }
 s(c,0,1,.1,1.07,1.05,.94)
 s(gold,0,1.37,.1,1.14,.28,1.03)
 s(fur,0,1.91,.1,1.52,1.36,1.35)
 s(white,0,1.72,-.39,1.21,.65,.53)
 for(let k of [-1,1]){
  if(['fox','cat'].includes(type)){
   mesh(g,cone,fur,.5*k,2.52,.1,.59,.79,.55).rotation.z=-k*.24
   mesh(g,cone,0xff94a0,.5*k,2.51,-.015,.35,.54,.43).rotation.z=-k*.24
  }else s(type==='panda'?dark:fur,k*.48,2.46,.1,.54,type==='rabbit'?1.56:.57,.44)
  if(type==='panda')s(dark,k*.33,1.99,-.48,.5,.53,.2)
  s(dark,k*.31,1.98,-.538,.225,.31,.14)
  s(white,k*.28,2.04,-.61,.083,.086,.05)
  s(c,k*.26,2.4,-.33,.62,.38,.26)
  s(0x28275c,k*.26,2.41,-.38,.49,.28,.23)
 }
 s(dark,0,1.81,-.65,.24,.17,.13)
 s(c,0,2.32,.1,1.32,.16,1.2)
 return g
}
function init(){
 if(renderer)return
 renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.domElement.id='scene';document.body.insertBefore(renderer.domElement,$('menu'))
 cam=new T.PerspectiveCamera(61,1,.1,240)
 resize();window.addEventListener('resize',resize)
 requestAnimationFrame(frame)
}
function resize(){
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
function world(){
 const w=new T.Scene()
 w.add(new T.HemisphereLight(0xfffaff,0xffdead,2))
 const sun=new T.DirectionalLight(0xfff5dc,2.25)
 sun.position.set(6,10,-4);w.add(sun)
 return w
}
function showKart(){
 init();mode='garage';renderer.domElement.hidden=false
 preview=world()
 const g=kart(driver,car);preview.add(g)
 g.rotation.y=pi-.64
 mesh(preview,tube,0x362985,0,-.15,0,4,.27,4)
 mesh(preview,tube,0xffcd2c,0,-.23,0,4.03,.095,4.03)
}
// Smooth the entries to both roundabouts without moving the long straights.
const axes=new T.CatmullRomCurve3(recorrido.map(([x,z])=>new T.Vector3(x,0,z)),true)
axes.arcLengthDivisions=2000
const route=new T.CatmullRomCurve3(Array.from({length:220},(_,i)=>{
 const p=new T.Vector3()
 for(let j=-10;j<=10;j++)p.add(axes.getPointAt(((i*5+j+1100)%1100)/1100))
 return p.divideScalar(21)
}),true)
route.arcLengthDivisions=2000
const lengthLap=route.getLength(),finish=lengthLap*3
function at(m,l=0){
 const t=((m/lengthLap)%1+1)%1,p=route.getPointAt(t),v=route.getTangentAt(t)
 return {x:p.x-v.z*l,z:p.z+v.x*l,a:Math.atan2(-v.x,-v.z)}
}
function place(o,m,l,h=0){
 let {x,z,a}=at(m,l);o.position.set(x,h,z);o.rotation.y=a;return o
}
function sign(root,txt,m,l,y,w,h,bg='#312281'){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=160
 const ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,160)
 ctx.fillStyle='white';ctx.font='bold 102px Arial';ctx.textAlign='center';ctx.fillText(txt,512,117,975)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 root.add(board);place(board,m,l,y)
 return board
}
const streets=[[29,'Av. Niceto Alcalá Zamora'],[283,'Av. José Prat'],[442,'Av. Isabel de Palencia'],[650,'Zona Deportiva Buenavista'],[845,'Av. Segunda República']]
function onStreet(m){return m<211||m>268&&m<376||m>422&&m<708||m>840&&m<929||m>1050}
const ramps=[[52,0],[184,4],[332,-4],[491,0],[664,4],[890,-4]]
let coins=[]
function track(){
 scene=world();scene.background=new T.Color(0x75ceff);scene.fog=new T.Fog(0xd3e7fb,75,210)
 const city=new T.Group()
 const sunlight=scene.children[1]
 sunlight.position.set(65,250,-240)
 sunlight.target.position.set(-80,0,-122);scene.add(sunlight.target)
 sunlight.castShadow=true
 Object.assign(sunlight.shadow.camera,{left:-240,right:240,top:240,bottom:-240,near:1,far:650})
 sunlight.shadow.camera.updateProjectionMatrix()
 sunlight.shadow.mapSize.setScalar(Math.min(2048,renderer.capabilities.maxTextureSize))
 sunlight.shadow.normalBias=.19
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 for(let i=0;i<38;i++){
  const m=lengthLap*i/38
  for(let j=0;j<4;j++)place(round(city,white,0,0,0,15,7+j%2*4,11),m+j*6,-52,21+i%6*3)
 }
 for(const m of [22,145,307,512,765,945]){
  for(const k of [-1,1])place(box(city,dark,0,0,0,.14,8,.14),m,k*8.15,4)
  for(let j=-10;j<=10;j++){
   const y=6.7+j*j*.012
   place(box(city,dark,0,0,0,.86,.055,.05),m,j*.8,y).rotateZ(j*.03)
   place(mesh(city,cone,[gold,0xff3764,0x5634dc,0x12dacc][(j+10)%4],0,0,0,.74,.92,.07),m,j*.8,y-.46).rotateZ(pi)
  }
 }
 box(city,0x99b66d,-80,-.22,-122,900,.3,900)
 barrio(city)
 const n=Math.ceil(lengthLap/2)
 for(let i=0;i<n;i++){
  const m=i*lengthLap/n
  const block=(col,l,y,w,h,d)=>place(box(city,col,0,0,0,w,h,d),m,l,y)
  block(0x555774,0,-.05,16,.1,2.9)
  if(i%4===0)block(white,0,.01,.15,.02,3)
  for(const k of [-1,1]){
   block(0xc8bcc2,k*10,.01,4,.18,3.8)
   block(i%2?white:0xff3852,k*7.7,.34,i%2?.64:.63,i%2?.68:.67,2.05)
   block(white,k*7.08,.012,.16,.02,2.8)
   if(i%8===0&&onStreet(m)){
    const l=k*10
    if(!(m<138&&k===1)){
     block(0x75513b,l,1.66,.25,3.32,.25)
     place(round(city,i%3?0x659449:0x84a344,0,0,0,3.35,4.14,3.35),m,l,4.23)
    }
    block(0x434956,k*9.3,4,.13,8,.13)
    block(0x424454,k*8.6,8,1.6,.12,.19)
    block(white,k*8.05,7.88,.75,.14,.32)
   }
  }
 }
 for(let i=0;i<16;i++)for(let j=0;j<2;j++)place(box(city,(i+j)%2?white:dark,0,0,0,1,.03,1),j,i-7.5,.025)
 for(let k of [-1,1])place(box(city,dark,0,0,0,.6,7,.6),0,k*7.3,3.5)
 sign(scene,'★  SOFÍA KART  ★',0,0,6.6,15,2.1)
 for(const [m,txt] of streets){
  place(box(city,dark,0,0,0,.16,4.2,.16),m,-8.6,2.1)
  sign(scene,txt,m,-6,4.6,8,1.32,'#1554af')
 }
 for(const m of [66,213,268,311,378,424,518,623,703,842,1046])
  for(let l=-6.5;l<7;l+=1.3)place(box(city,0xe6e5dc,0,0,0,.66,.025,3.4),m,l,.034)
 for(let [m,l] of ramps){
  place(box(city,0xff8a15,0,0,0,5,.17,6.2),m-3,l,.6).rotateX(.19)
  for(let j=0;j<3;j++)for(let k of [-1,1]){
   place(box(city,0xfffa74,0,0,0,2.35,.04,.48),m-5+j*1.8,l+k, .37+j*.35).rotateX(.19).rotateY(-k*.35)
  }
 }
 // Batch repeated street geometry into one draw call per material and shape.
 const batches=new Map()
 for(const o of city.children){
  const cell=o.geometry===cube&&o.position.y>1?Math.floor(o.position.x/105)+','+Math.floor(o.position.z/105):''
  const key=o.geometry.id+'-'+o.material.id+'-'+cell
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(o)
 }
 for(const list of batches.values()){
  const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  batch.castShadow=list.some(o=>o.position.y>1&&o.position.y<20)
  batch.receiveShadow=true
  list.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix)})
  scene.add(batch)
 }
 for(let m=16,i=0;m<lengthLap-22;m+=32,i++){
  let l=[0,-4,4,0,4,-4][i%6]
  for(let d=0;d<18;d+=6){
   if(ramps.some(([r])=>Math.abs(m+d-r)<9))continue
   const o=mesh(scene,tube,gold,0,0,0,1.35,.25,1.35)
   place(o,m+d,l,1.1);o.rotation.order='YXZ';o.rotation.x=pi/2
   for(const k of [-1,1])mesh(o,badge,0xfff398,0,k*.51,0,.85,.85,.85).rotation.x=-k*pi/2
   coins.push({o,m:m+d,l,angle:o.rotation.y})
  }
 }
}
let racers=[],me,remote,elapsed,boost,steer,notice,noticeUntil,lastSent,previous=0
const keys=new Set()
function start(other,host=true,delay=3){
 init();if(!scene)track()
 mode='race';paused=false;keys.clear();renderer.domElement.hidden=false
 $('menu').hidden=true;$('hud').hidden=false;$('cover').hidden=true
 tools()
 for(const r of racers)scene.remove(r.g,r.shadow)
 racers=[];remote=null;elapsed=-delay;boost=steer=noticeUntil=lastSent=0;notice=''
 for(const coin of coins){coin.lap=-1;coin.o.visible=true}
 const players=[[driver,car]]
 if(other)host?players.push(other):players.unshift(other)
 for(let i=0;i<6;i++)if(!players.some(p=>p[0]===i)&&players.length<6)players.push([i,i%3])
 players.forEach(([d,c],i)=>{
  let g=kart(d,c),shadow=mesh(scene,tube,0x35354e,0,0,0,2.4,.02,3)
  scene.add(g)
  const r={g,shadow,d,c,m:-10+Math.floor(i/2)*4,l:i%2?2:-2,v:0,h:0,vy:0,time:Infinity}
  racers.push(r)
 })
 me=racers[host?0:1]
 if(other)remote=racers[host?1:0]
 update(0);previous=performance.now()
}
function jump(power=9){
 if(me.h<=0&&me.vy<=0&&elapsed>=0&&!paused)me.vy=power
}
function say(txt){notice=txt;noticeUntil=elapsed+.85}
function drive(dt){
 const carType=cars[car],left=keys.has('ArrowLeft')||keys.has('KeyA'),right=keys.has('ArrowRight')||keys.has('KeyD')
 steer+=((Number(right)-Number(left))-steer)*Math.min(1,dt*10)
 const brake=keys.has('ArrowDown')||keys.has('KeyS')
 const old=me.m
 boost=Math.max(0,boost-dt)
 me.v=brake?Math.max(0,me.v-36*dt):Math.min(carType[2]+(boost?9:0),me.v+carType[3]*dt)
 const bend=Math.sin(at(me.m+4).a-at(me.m).a)/4
 me.l+=(steer*(car===1?10:12)+bend*me.v*me.v*.14)*dt*Math.min(1,me.v/6)
 if(Math.abs(me.l)>6.16){me.l=Math.sign(me.l)*6.16;me.v=Math.min(17,me.v);boost=0}
 me.m+=me.v*dt
 me.vy-=24*dt;me.h=Math.max(0,me.h+me.vy*dt)
 if(!me.h)me.vy=0
 const lap=Math.floor(me.m/lengthLap),m=me.m-lap*lengthLap
 for(let [r,l] of ramps){
  if(Math.abs(l-me.l)>2.7)continue
  if(m>r-6&&m<r)me.h=Math.max(me.h,(m-r+6)*.2)
  if(m>=r&&old<lap*lengthLap+r&&me.h<1.6){me.vy=12;boost=1.25;say('¡Salto!')}
 }
 for(let coin of coins){
  coin.o.visible=coin.lap!==lap
  if(lap>=0&&coin.o.visible&&Math.abs(coin.m-m)<1.45&&Math.abs(coin.l-me.l)<1.6&&me.h<2){
   coin.o.visible=false;coin.lap=lap;me.coins=(me.coins||0)+1;boost=1.55;say('+1 ★')
  }
 }
 for(const [i,r] of racers.entries()){
  if(r===me||r===remote||r.time!==Infinity)continue
  // Use race time so both online players see the same computer drivers.
  const top=24+i*1.35,accel=10+i,t=Math.min(elapsed,top/accel)
  r.v=accel*t
  r.m=-10+Math.floor(i/2)*4+.5*accel*t*t+top*(elapsed-t)
  r.l=(i%2?2:-2)+(4.9*Math.sin(r.m*.023+i*1.9)-(i%2?2:-2))*Math.min(1,elapsed/2)
  const dist=r.m%lengthLap
  r.h=0
  for(const [a,b] of ramps)if(dist>a-6&&dist<a+29&&Math.abs(b-r.l)<2.7){
   const t=(dist-a)/29;r.h=t<0?(dist-a+6)*.2:1.2*(1-t)+13*t*(1-t)
  }
  if(Math.abs(r.m-me.m)<2.15&&Math.abs(r.l-me.l)<1.9&&Math.abs(r.h-me.h)<1.3){
   me.l=T.MathUtils.clamp(me.l+(me.l>r.l?1:-1)*8*dt,-6.16,6.16)
   if(r.m>me.m)me.v=Math.max(0,me.v-17*dt)
  }
  if(r.m>=finish)r.time=elapsed
 }
 if(me.m>=finish)me.time=elapsed
}
function receive(data){
 if(mode!=='race'||!remote||!Array.isArray(data)||data.length!==5||!data.every(Number.isFinite))return
 const [m,l,h,v,time]=data
 if(m>=-11&&m<=finish+3&&Math.abs(l)<=7&&h>=0&&h<10&&v>=0&&v<50)
 Object.assign(remote,{m,l,h,v,time:time>0?time:Infinity})
}
function update(dt){
 elapsed+=dt
 if(elapsed>=0&&me.time===Infinity)drive(Math.min(dt,elapsed))
 if(remote&&elapsed>0){
  if(remote.time===Infinity)remote.m+=remote.v*dt
  if(elapsed-lastSent>.05||me.time!==Infinity){
   send([me.m,me.l,me.h,me.v,isFinite(me.time)?me.time:0]);lastSent=elapsed
  }
 }
 const rank=1+racers.filter(r=>r!==me&&(isFinite(me.time)?r.time<me.time:r.m>me.m)).length
 $('position').textContent=rank+'º / 6'
 $('laps').innerHTML='Vuelta '+Math.min(3,Math.max(1,1+Math.floor(me.m/lengthLap)))+'/3　<b>★ '+(me.coins||0)+'</b>'
 $('speed').textContent=Math.round(3.6*me.v)+' km/h'
 $('message').textContent=elapsed<0?Math.ceil(-elapsed):elapsed<.75?'¡YA!':elapsed<noticeUntil?notice:''
 for(const r of racers){
  place(r.g,r.m,r.l,r.h);place(r.shadow,r.m,r.l,.04)
  if(r===me){r.g.rotation.y-=steer*.22;r.g.rotation.z=-steer*.075;r.g.rotation.x=me.vy*.015}
 }
 for(const {o,angle} of coins)o.rotation.y=angle+elapsed*3
 const eye=at(me.m-7.8,me.l*.86),target=at(me.m+6,me.l*.8)
 cam.position.set(eye.x,4.35+me.h*.68,eye.z)
 cam.lookAt(target.x,1.1+me.h*.53,target.z)
 cam.fov=cam.aspect<.8?76:60+(boost?5:0);cam.updateProjectionMatrix()
 const ctx=$('map').getContext('2d')
 ctx.clearRect(0,0,300,300);mapaBase(ctx)
 for(let r of [...racers.filter(r=>r!==me),me]){
  ctx.beginPath();ctx.arc(mapX(r.g.position.x),mapZ(r.g.position.z),r===me?13:8,0,pi*2)
  ctx.fillStyle=r===me?'gold':r===remote?'cyan':'#ff5487';ctx.fill();ctx.strokeStyle='#211c39';ctx.lineWidth=3;ctx.stroke()
 }
 if(isFinite(me.time))results(rank)
}
function frame(now){
 const dt=T.MathUtils.clamp((now-previous)/1000,0,remote?1:.15);previous=now
 requestAnimationFrame(frame)
 if(mode==='garage'){
  cam.fov=39;cam.updateProjectionMatrix()
  let portrait=cam.aspect<=1
  cam.position.set(0,3.8,portrait?12:7.8);cam.lookAt(0,1.3,0)
  cam.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.22,portrait?innerHeight*.24:0,innerWidth,innerHeight)
  preview.children[2].rotation.y=pi-.64+Math.sin(now*.001)*.32
  renderer.render(preview,cam);cam.clearViewOffset()
 }else if(mode==='race'&&!paused){
  // Bound physics steps to keep jumps and pickups reliable at low frame rates.
  const steps=Math.max(1,Math.ceil(dt*40))
  for(let i=0;i<steps&&mode==='race';i++)update(dt/steps)
  renderer.render(scene,cam)
 }
}
window.addEventListener('keydown',e=>{
 if(mode!=='race'||$('modal').open)return
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pauseGame();return}
 keys.add(e.code)
 if(e.code==='Space'&&!e.repeat)jump()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();if(mode==='race'&&!remote&&!paused)pauseGame()})
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{
  b.setPointerCapture(e.pointerId);b.classList.add('down');keys.add(b.dataset.key)
  if(b.dataset.key==='Space')jump()
 }
 b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('down')}
}
