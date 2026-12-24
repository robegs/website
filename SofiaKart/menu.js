const paths={
 play:'<path fill="currentColor" d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
 arrow:'<path d="M8 5l7 7-7 7" stroke-width="4"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 pin:'<path d="M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 exit:'<path d="M10 3H3v18h7m-1-9h13m-5-5 5 5-5 5"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'
const menu=$('menu'),modal=$('modal')
let online=false,peer,link,timer
function tools(){
 const race=mode==='race'
 $('tools').innerHTML='<button id="info" aria-label="'+(race?(remote?'Salir':'Pausa'):'Cómo jugar')+'">'+icon(race?(remote?'exit':'pause'):'help')+'</button>'+
 (document.fullscreenEnabled?'<button id="full" aria-label="Pantalla completa">'+icon('full')+'</button>':'')
 $('info').onclick=race?pauseGame:help
 if($('full'))$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
}
function popup(html){
 modal.innerHTML=html
 if(!modal.open)modal.showModal()
}
function help(){
 popup('<h2>Cómo jugar</h2><p>Da 3 vueltas y cruza la meta en primer lugar. El kart acelera solo y sigue las curvas. Gira para evitar los bordillos y adelantar.</p><p><b>← → o A / D</b> · Girar<br><b>↓ o S</b> · Frenar<br><b>Espacio</b> · Saltar</p><p>En el móvil, usa los botones de la pantalla. Las monedas y las rampas te dan turbo.</p><div class="row"><button class="gold" id="ok">Entendido</button></div>')
 $('ok').onclick=()=>modal.close()
}
function home(){
 disconnect();modal.close();mode='menu';menu.hidden=false
 $('hud').hidden=true;$('cover').hidden=false
 if(renderer)renderer.domElement.hidden=true
 tools()
 menu.innerHTML='<section class="home"><h1><span>SOFÍA</span> <span>KART</span></h1>'+
 '<button class="gold" id="solo">'+icon('play')+' Carrera individual '+icon('arrow')+'</button>'+
 '<button id="online">'+icon('globe')+' Jugar online '+icon('arrow')+'</button></section>'+
 '<button class="location" id="viewMap">'+icon('pin')+' Buenavista · Getafe '+icon('arrow')+'</button>'
 $('viewMap').onclick=showMap
 $('solo').onclick=()=>garage(false);$('online').onclick=()=>garage(true)
}
function showMap(){
 popup('<h2>Buenavista · Getafe</h2><canvas id="overview" width="900" height="900"></canvas>'+
 '<p>Salida junto al CEIP María Blanchard<br>1,08 km por vuelta · 2 rotondas</p>'+
 '<div class="credits">Ortofoto del PNOA-MA © <a href="https://www.ign.es/" target="_blank" rel="noopener">Instituto Geográfico Nacional</a> · Edificios © <a href="https://www.catastro.hacienda.gob.es/" target="_blank" rel="noopener">Dirección General del Catastro</a> · Calles © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></div>'+
 '<div class="row"><button id="ok" class="gold">Volver</button></div>')
 $('ok').onclick=()=>modal.close()
 const ctx=$('overview').getContext('2d')
 ctx.scale(3,3)
 function renderMap(){
  mapaBase(ctx)
  ctx.font='bold 9px Arial';ctx.textAlign='center'
  for(const [m,name,offset] of [[95,'CEIP María Blanchard',16],[165,'Niceto Alcalá Zamora',-12],[320,'José Prat',-14],[555,'Isabel de Palencia',-12],[870,'Segunda República',-13]]){
   const {x,z,a}=at(m)
   ctx.save();ctx.translate(mapX(x),mapZ(z))
   if(m!==95)ctx.rotate(Math.atan(Math.tan(-a-Math.PI/2)))
   ctx.lineWidth=3;ctx.strokeStyle='#17133d';ctx.strokeText(name,0,offset)
   ctx.fillStyle=m===95?'#ffde28':'white';ctx.fillText(name,0,offset);ctx.restore()
  }
  const {x,z}=at(0)
  ctx.fillStyle='gold';ctx.beginPath();ctx.arc(mapX(x),mapZ(z),5,0,pi*2);ctx.fill()
 }
 renderMap()
 if(!aerial.complete)aerial.addEventListener('load',renderMap,{once:true})
}
function garage(net){
 online=net
 try{showKart()}catch(e){popup('<h2>Se necesita WebGL</h2><p>Activa la aceleración gráfica del navegador y vuelve a cargar la página.</p>');return}
 $('cover').hidden=true
 menu.innerHTML='<section class="panel"><h2>Elige tu equipo</h2><label>Piloto</label>'+
 chooser('pilot',drivers[driver][0],driver,drivers.length)+'<label>Kart</label>'+
 chooser('auto',cars[car][0],car,cars.length)+
 '<label>'+['Equilibrado','Más velocidad','Más aceleración'][car]+'</label>'+
 '<div class="row"><button id="back">Volver</button><button class="gold" id="go">'+(online?'Sala online':'¡A correr!')+icon('arrow')+'</button></div></section>'
 $('back').onclick=home;$('go').onclick=online?lobby:()=>start()
 for(const b of menu.querySelectorAll('[data-step]'))b.onclick=()=>{
  const delta=Number(b.dataset.step)
  if(b.dataset.which==='pilot')driver=(driver+delta+drivers.length)%drivers.length
  else car=(car+delta+cars.length)%cars.length
  garage(net)
 }
}
function chooser(key,name,index,total){
 const btn=d=>'<button aria-label="'+(d<0?'Anterior':'Siguiente')+' '+(key==='pilot'?'piloto':'kart')+'" data-which="'+key+'" data-step="'+d+'">'+(d<0?'〈':'〉')+'</button>'
 return '<div class="row">'+btn(-1)+'<strong>'+name+' · '+(index+1)+'/'+total+'</strong>'+btn(1)+'</div>'
}
function pauseGame(){
 if(modal.open)return
 paused=!remote
 popup('<h2>'+(remote?'¿Salir de la carrera?':'Pausa')+'</h2><p>'+(remote?'La carrera continúa mientras decides.':'Getafe · María Blanchard')+'</p><div class="row"><button id="quit">Salir</button><button class="gold" id="ok">Continuar</button></div>')
 $('ok').onclick=()=>modal.close();$('quit').onclick=home
}
modal.oncancel=e=>{if(mode==='done')e.preventDefault();else if(mode==='garage')disconnect()}
modal.onclose=()=>{paused=false;keys.clear()}
function results(rank){
 mode='done'
 popup('<h2>'+(rank===1?'¡Victoria!':'¡Meta! · '+rank+'º')+'</h2><p>'+drivers[driver][0]+' · '+cars[car][0]+'</p><p>★ '+(me.coins||0)+' monedas · '+me.time.toFixed(2)+' s</p><div class="row"><button id="quit">Inicio</button>'+(!remote?'<button id="again" class="gold">Repetir</button>':'')+'</div>')
 $('quit').onclick=home
 if($('again'))$('again').onclick=()=>{modal.close();start()}
}
function lobby(){
 popup('<h2>Jugar online</h2><p>Dos jugadores y cuatro rivales de la máquina. Elegid vuestros karts y compartid el código de sala.</p><div class="row"><button class="gold" id="create">Crear sala</button></div><p>O introduce un código</p><div class="row"><input aria-label="Código de sala" id="code" inputmode="numeric" placeholder="000000" maxlength="6"><button id="join">Unirme</button></div><p id="status"></p><div class="row"><button id="cancel">Volver</button></div>')
 $('cancel').onclick=()=>{disconnect();modal.close()}
 $('create').onclick=()=>connect(true,String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000))
 $('join').onclick=()=>/^\d{6}$/.test($('code').value)?connect(false,$('code').value):$('status').textContent='Escribe los seis números.'
}
function disconnect(){
 clearTimeout(timer)
 const p=peer;peer=null;link=null;p?.destroy()
}
function send(data){if(link?.open)link.send(data)}
function connect(host,code){
 disconnect()
 const id='sofiakart-buenavista-v2-'+code
 $('create').disabled=$('join').disabled=true
 const status=$('status')
 status.textContent='Conectando…'
 const p=peer=host?new Peer(id):new Peer()
 function fail(){
  if(peer!==p)return
  disconnect()
  if(mode==='race'){
   remote=null;tools();say('Rival desconectado')
  }else if(mode==='garage'){
   lobby();$('status').textContent='No se pudo conectar. Comprueba el código y la red e inténtalo de nuevo.'
  }
 }
 timer=setTimeout(fail,18000)
 p.on('error',fail)
 p.on('open',()=>{
  if(p!==peer)return
  if(host){clearTimeout(timer);status.textContent='Código '+code+' · Esperando rival…'}
  else attach(p.connect(id,{reliable:true}))
 })
 p.on('connection',c=>{if(host&&!link)attach(c);else c.close()})
 function attach(c){
  link=c
  c.on('close',fail);c.on('error',fail)
  c.on('open',()=>{if(!host)send({driver,car})})
  c.on('data',msg=>{
   if(peer!==p)return
   if(mode==='race'){receive(msg);return}
   if(mode!=='garage'||!msg||!Number.isInteger(msg.driver)||!drivers[msg.driver]||!Number.isInteger(msg.car)||!cars[msg.car])return
   clearTimeout(timer)
   if(host)send({driver,car})
   modal.close();start([msg.driver,msg.car],host)
  })
 }
}
home()
