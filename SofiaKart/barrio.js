// Ejes de las avenidas de Buenavista, con curvas suavizadas para los karts.
const recorrido=[
 [-100.7,-13.4],[-89.5,-19.6],[8.5,-76.5],[91,-123.7],[105,-133],
 [111,-140],[109.3,-151.9],[76.1,-208.7],[42.2,-266],[35,-275],
 [28,-277],[19.3,-274.3],[-75,-219.4],[-183,-156.6],[-223.5,-133],
 [-237.8,-124.7],[-247,-133],[-257,-135.4],[-267.3,-132.4],[-275.5,-123.6],
 [-277.7,-112.9],[-274.8,-103.3],[-267.6,-96],[-257.9,-92.8],[-245.5,-95.8],
 [-237.2,-81.6],[-216.2,-45.4],[-192.4,-4.4],[-182.7,12.4],[-190.2,20.2],
 [-192.2,32.9],[-184.7,45.2],[-173.7,49.2],[-164.3,47.3],[-155,38.2],
 [-153.2,26.1],[-156.3,18.4],[-140.4,9.4]
]
const aerial=new Image()
aerial.src='buenavista.jpg'
const mapX=x=>150+(x+80)*.66,mapZ=z=>150+(z+122)*.66
function mapaBase(ctx){
 ctx.save()
 ctx.beginPath();ctx.roundRect(0,0,300,300,34);ctx.clip()
 ctx.fillStyle='#221d4b';ctx.fillRect(0,0,300,300)
 if(aerial.naturalWidth)ctx.drawImage(aerial,mapX(-425),mapZ(-444.2),765*.66,666.3*.66)
 ctx.fillStyle='#19144355';ctx.fillRect(0,0,300,300)
 ctx.restore()
 ctx.beginPath()
 for(let p of route.getPoints(360))ctx.lineTo(mapX(p.x),mapZ(p.z))
 ctx.closePath();ctx.lineWidth=9;ctx.strokeStyle='#211c39';ctx.stroke()
 ctx.lineWidth=4;ctx.strokeStyle='white';ctx.stroke()
}
function barrio(city){
 const surface=new T.Mesh(new T.PlaneGeometry(765,666.3),new T.MeshBasicMaterial({color:0xb6b490}))
 surface.position.set(-42.5,-.05,-111.05);surface.rotation.x=-pi/2;scene.add(surface)
 function ortofoto(){
  const texture=new T.Texture(aerial)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true
  surface.material.color.set(white);surface.material.map=texture;surface.material.needsUpdate=true
 }
 if(location.protocol!=='file:'){
  if(aerial.naturalWidth)ortofoto()
  else aerial.addEventListener('load',ortofoto,{once:true})
 }
 const samples=route.getSpacedPoints(250)
 const near=(x,z,d)=>samples.some(p=>(p.x-x)**2+(p.z-z)**2<d*d)
 // Keep courtyard holes and individual roof heights. Batch all walls and roofs.
 const vertices=[],colors=[]
 function tri(a,b,c,col){
  vertices.push(...a,...b,...c)
  const rgb=new T.Color(col).toArray()
  colors.push(...rgb,...rgb,...rgb)
 }
 const palette=[0x998883,0xe4dbce,0xbd7154,0xe1dfd5,0xb8775b,0xd1c2af]
 for(const [style,floors,rings] of edificios){
  const school=style===0,level=school?4.25:3.12,h=level*floors+.5
  const shape=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
  const faces=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1))
  const roof=shape.flat().map(v=>[v.x,h,v.y])
  for(const [a,b,c] of faces)tri(roof[a],roof[b],roof[c],0xb1a89e)
  for(const ring of rings)for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
   const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx)
   const col=palette[style]
   tri([x,0,z],[u,0,v],[x,h,z],col);tri([x,h,z],[u,0,v],[u,h,v],col)
   if(len<2.1||!near((x+u)/2,(z+v)/2,66+len*.5))continue
   const detail=(c,t,y,w,b,d)=>{box(city,c,x+dx*t,y,z+dz*t,w,b,d).rotation.y=angle}
   detail(0x767778,.5,h,len,.25,.32)
   let count=Math.max(1,Math.floor(len/3.45))
   for(let f=0;f<floors;f++){
    const y=f*level
    if(len>5)detail(school?0x594e50:0xe9e5db,.5,y+.26,len,.33,.23)
    for(let j=0;j<count;j++){
     let t=(j+.5)/count,w=len/count*.61
     const balcony=!school&&f>0&&j%3===1
     detail(0xeeeae0,t,y+1.79,w+.22,1.9,.18)
     detail(school?0x324350:0x38556b,t,y+1.79,w,1.68,.24)
     detail(0x97a7b3,t,y+1.79,.084,1.68,.28)
     if(balcony){
      detail(0xe8e4de,t,y+.52,w+.72,.21,1.95)
      detail(0x566776,t,y+.97,w+.66,.73,1.79)
      detail(0xcfd4d8,t,y+1.38,w+.72,.09,1.84)
     }
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const buildings=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 buildings.castShadow=buildings.receiveShadow=true
 scene.add(buildings)
 // Colegio, acceso acristalado y cerramiento sobre el zócalo de hormigón.
 function fence(a,b,height,spacing){
  let [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx)
  for(let y of [.26,height])box(city,y<1?0xb5ab9e:0x3c4651,x+dx/2,y,z+dz/2,len,y<1?.52:.09,.16).rotation.y=angle
  for(let k=0;k<len;k+=spacing)box(city,0x354153,x+dx*k/len,height/2,z+dz*k/len,.065,height,.065)
 }
 fence([-84,-10.9],[1.7,-61],2.35,.24);fence([15,-68.4],[26.6,-75.2],2.35,.24)
 for(const x of [115,126])place(box(city,0x1c5196,0,0,0,.24,3.8,.24),x,12,1.9)
 place(box(city,0x5b5c63,0,0,0,4,.32,13),120,12,3.8)
 place(box(city,0x385b74,0,0,0,.5,3.5,12),120,13.8,1.75)
 for(let m of [99]){
  sign(scene,'COLEGIO  MARÍA BLANCHARD',m,10.3,3.1,10,1.52,'#15438a').rotateY(-1.06)
  sign(scene,'COMUNIDAD DE MADRID',m,10.3,4.14,10,.56,'#bc212e').rotateY(-1.06)
 }
 for(const pitch of pistas){
  pitch.forEach((v,i)=>fence(v,pitch[(i+1)%4],4.6,.6))
 }
 for(const [x,z] of [[-256,-114],[-173,29]]){
  mesh(city,tube,0xaaa590,x,.14,z,21,.32,21)
  mesh(city,tube,0x86a456,x,.32,z,20,.25,20)
  for(let i=0;i<9;i++)round(city,0x476d35,x+7*Math.cos(i*.698),1,z+7*Math.sin(i*.698),2.6,1.7,2.6)
 }
 for(const m of [731,758,785,943,969,995]){
  for(const k of [-1,1])place(box(city,0x535a61,0,0,0,.1,2.1,.1),m+k*1.6,9,1.05)
  sign(scene,'❮   ❮   ❮',m,9,2,6,1.38,'#144098').rotateY(-.83)
 }
 for(const m of [694,914]){
  place(box(city,0x515860,0,0,0,.14,3.8,.14),m,8.6,1.9)
  const disc=place(mesh(city,tube,0x1751ba,0,0,0,2,.14,2),m,8.6,3.6)
  disc.rotateX(pi/2)
  sign(scene,'↺',m-.09,8.6,3.6,1.32,1.28,'#1751ba')
 }
}
