'use strict';
const places = [
  ['bakery','panadería','🥐','You buy bread here.'],
  ['library','biblioteca','📚','You borrow books here.'],
  ['school','colegio','🏫','Children have lessons here.'],
  ['hospital','hospital','🏥','Doctors and nurses help sick people here.'],
  ['park','parque','🌳','You can play outside among trees here.'],
  ['supermarket','supermercado','🛒','You buy food and things for your home here.'],
  ['cinema','cine','🎬','You watch films on a big screen here.'],
  ['restaurant','restaurante','🍽️','A waiter brings your meal here.'],
  ['post office','oficina de correos','📮','You send letters and parcels here.'],
  ['police station','comisaría','🚓','Police officers work here.'],
  ['train station','estación de tren','🚉','You catch a train here.'],
  ['swimming pool','piscina','🏊','You swim in the water here.']
];
// Text, tense, explanation, Spanish support. Both tenses include negatives and questions.
const timeQuestions = [
  ['She walks to school every day.',0,'“Every day” tells us this is a routine.','Ella va andando al colegio todos los días.'],
  ['They are playing in the park now.',1,'“Are playing” describes an action happening now.','Están jugando en el parque ahora.'],
  ['I visit the library on Saturdays.',0,'“On Saturdays” describes a regular habit.','Visito la biblioteca los sábados.'],
  ['Look! The bus is coming.',1,'“Look!” points to something happening right now.','¡Mira! El autobús está llegando.'],
  ['He doesn’t go to school on Sundays.',0,'“Doesn’t go” describes a routine, even in a negative sentence.','Él no va al colegio los domingos.'],
  ['We aren’t watching a film at the moment.',1,'“Aren’t watching” is present continuous: are + not + verb-ing.','No estamos viendo una película en este momento.'],
  ['Do you usually buy bread here?',0,'“Usually” asks about a habit. Use do + subject + base verb.','¿Sueles comprar pan aquí?'],
  ['Is she swimming right now?',1,'“Is … swimming” asks about an action happening now.','¿Está nadando ahora mismo?'],
  ['My dad works at the hospital.',0,'Present simple also describes things that are generally true.','Mi padre trabaja en el hospital.'],
  ['I am waiting at the train station now.',1,'“Am waiting” tells us what is happening now.','Estoy esperando en la estación de tren ahora.'],
  ['The bakery opens at eight every morning.',0,'“Every morning” describes a regular event.','La panadería abre a las ocho cada mañana.'],
  ['The children are running to the park now.',1,'“Are running” is are + verb-ing, for an action in progress.','Los niños están corriendo hacia el parque ahora.']
];
const grammar = [
  ['She ___ to school every day.',['walks','walk','is walking'],0,'Use walks with she for a daily routine.','Ella va andando al colegio todos los días.'],
  ['Look! They ___ in the park.',['are playing','plays','play'],0,'Look! means now. With they, use are + playing.','¡Mira! Están jugando en el parque.'],
  ['I ___ bread every morning.',['buy','buys','am buying'],0,'Every morning is a routine. With I, use buy.','Compro pan todas las mañanas.'],
  ['He ___ at the moment.',['is swimming','swims','swim'],0,'At the moment means now: he is swimming. Double the m in swimming.','Él está nadando en este momento.'],
  ['She doesn’t ___ to the cinema on Mondays.',['go','goes','going'],0,'After doesn’t, use the base verb: go.','Ella no va al cine los lunes.'],
  ['___ he work at the library?',['Does','Do','Is'],0,'For a present simple question with he, use Does + he + work.','¿Él trabaja en la biblioteca?'],
  ['We ___ watching a film right now.',['are','is','am'],0,'With we, use are: we are watching.','Estamos viendo una película ahora mismo.'],
  ['I ___ studying now.',['am','is','are'],0,'With I, use am: I am studying.','Estoy estudiando ahora.'],
  ['She ___ books in the library every week.',['reads','read','is reading'],0,'Every week is a routine. With she, add -s: reads.','Ella lee libros en la biblioteca cada semana.'],
  ['___ they playing football now?',['Are','Do','Does'],0,'For a present continuous question: Are + they + playing?','¿Están jugando al fútbol ahora?'],
  ['He is ___ a cake right now.',['making','makeing','makes'],0,'Drop the final e in make before adding -ing: making.','Él está haciendo una tarta ahora mismo.'],
  ['We ___ go to school on Sundays.',['don’t','doesn’t','aren’t'],0,'For a negative routine with we, use don’t + base verb.','No vamos al colegio los domingos.'],
  ['She ___ to the park every Saturday.',['goes','go','is going'],0,'With she, go becomes goes in the present simple.','Ella va al parque todos los sábados.'],
  ['He ___ English every evening.',['studies','study','is studying'],0,'With he, study becomes studies: consonant + y changes to -ies.','Él estudia inglés todas las tardes.']
];
const sentences = [
  ['She walks to school every day.','Ella va andando al colegio todos los días.','A routine: she + walks.'],
  ['They are playing in the park.','Ellos están jugando en el parque.','An action in progress: they + are + playing.'],
  ['I am reading a book.','Estoy leyendo un libro.','An action in progress: I + am + reading.'],
  ['He doesn’t work at the cinema.','Él no trabaja en el cine.','After doesn’t, use work without -s.'],
  ['Do you like the library?','¿Te gusta la biblioteca?','Present simple question: Do + you + like?'],
  ['Is she swimming now?','¿Está nadando ahora?','Present continuous question: Is + she + swimming?'],
  ['We buy bread at the bakery.','Compramos pan en la panadería.','A routine: we + buy.'],
  ['The bus is coming now.','El autobús está llegando ahora.','The bus is singular: is + coming.'],
  ['She goes to the park.','Ella va al parque.','With she, go becomes goes.'],
  ['They aren’t watching a film.','No están viendo una película.','Negative present continuous: aren’t + watching.']
];
const titles={time:'Every day or now?',build:'Sentence studio',city:'Town explorer',mix:'Grammar quest'};
const panel=document.querySelector('#game');
let spanish=false, mode='time', round=[], index=0, score=0, missed=false, answered=false, selected=[], tokens=[], stars=0;
try { const saved=JSON.parse(localStorage.getItem('english3t1-progress')); if(Number.isSafeInteger(saved?.stars)&&saved.stars>=0) stars=saved.stars; } catch {}
const shuffle = list => { const result=[...list]; for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result; };
const escapeHTML = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function updateHelp(){ document.querySelectorAll('.translation').forEach(el=>el.hidden=!spanish);document.querySelector('#help-toggle').setAttribute('aria-pressed',String(spanish)); }
function speak(text){if(!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-GB';utterance.rate=.8;window.speechSynthesis.speak(utterance);}
function listenButton(text){return 'speechSynthesis' in window?`<button class="listen" data-say="${escapeHTML(text)}" aria-label="Listen: ${escapeHTML(text)}">♫ Listen</button>`:'';}
function start(game){mode=game;round=shuffle(mode==='time'?timeQuestions:mode==='build'?sentences:mode==='city'?places:grammar).slice(0,6);index=0;score=0;document.querySelectorAll('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===mode)));render();}
function render(){
  missed=false;answered=false;selected=[];
  const q=round[index];
  let prompt='',help='',icon='',instruction='',choices=[],audio='';
  if(mode==='time'){[prompt,, ,help]=q;icon='⏰';instruction='Is this a routine or an action happening now?';choices=['Every day · Present simple','Now · Present continuous'];audio=prompt;}
  if(mode==='mix'){prompt=q[0];help=q[4];icon='🎯';instruction='Choose the words that complete the sentence.';choices=shuffle(q[1]);}
  if(mode==='city'){prompt=q[3];help='¿Qué lugar es? Elige el lugar que corresponde a la pista.';icon='🧭';instruction='Read the clue. Where do you go?';choices=shuffle([q,...shuffle(places.filter(p=>p!==q)).slice(0,3)]);audio=prompt;}
  if(mode==='build'){prompt='Build the sentence';help=q[1];icon='🧩';instruction='Tap the words in order. Tap a word in your sentence to put it back.';tokens=shuffle(q[0].split(' '));}
  panel.innerHTML=`<div class="game-top"><h3 id="game-title">${titles[mode]}</h3><span>Question ${index+1} of ${round.length} · ✦ ${score}</span></div><div class="progress" role="progressbar" aria-label="Round progress" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${index}"><span style="width:${index/round.length*100}%"></span></div><div class="prompt"><span class="prompt-icon" aria-hidden="true">${icon}</span><p>${instruction}</p><h4 tabindex="-1">${prompt}</h4><p class="translation" lang="es" hidden>${help}</p>${audio?listenButton(audio):''}</div>${mode==='build'?'<div class="sentence" aria-label="Your sentence"></div><div class="choices word-bank" aria-label="Available words"></div>':`<div class="choices">${choices.map((c,i)=>`<button class="choice" data-choice="${i}">${mode==='city'?`${c[2]} ${c[0]}`:c}</button>`).join('')}</div>`}<p class="feedback" aria-live="polite"></p><div class="actions">${mode==='build'?'<button class="secondary" id="clear">Start again</button><button class="primary" id="check" disabled>Check sentence</button>':''}<button class="primary" id="next" hidden>${index===round.length-1?'Finish round':'Next question'}</button></div>`;
  panel.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>{
    if(answered)return;
    const choice=choices[Number(button.dataset.choice)];
    const correct=mode==='time'?Number(button.dataset.choice)===q[1]:mode==='mix'?choice===q[1][q[2]]:choice===q;
    if(correct){button.classList.add('correct');finishQuestion(mode==='time'?q[2]:mode==='mix'?q[3]:`Yes! The ${q[0]}. ${q[3]}`,mode==='mix'?q[0].replace('___',choice):'');}
    else {missed=true;button.classList.add('wrong');button.disabled=true;feedback(mode==='time'?`Try again. ${q[2]}`:mode==='mix'?`Try again. ${q[3]}`:'Not quite. Read the clue and try another place.','retry');}
  }));
  if(mode==='build'){renderWords();document.querySelector('#clear').onclick=()=>{selected=[];renderWords();feedback('Choose the words in order.','');};document.querySelector('#check').onclick=()=>{if(selected.map(i=>tokens[i]).join(' ')===q[0])finishQuestion(q[2],q[0]);else{missed=true;feedback('Almost! Check the word order, capital letter and punctuation. You can move words or start again.','retry');}};}
  document.querySelector('#next').onclick=()=>{index++;if(index===round.length)showResult();else{render();panel.querySelector('h4').focus();}};
  updateHelp();
}
function renderWords(){panel.querySelector('.sentence').innerHTML=selected.length?selected.map((id,pos)=>`<button class="word" data-remove="${pos}" aria-label="Remove ${escapeHTML(tokens[id])}">${escapeHTML(tokens[id])}</button>`).join(''):'<span class="hint">Your sentence goes here…</span>';panel.querySelector('.word-bank').innerHTML=tokens.map((word,id)=>`<button class="word" data-word="${id}" ${selected.includes(id)?'disabled':''}>${escapeHTML(word)}</button>`).join('');panel.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{selected.push(Number(b.dataset.word));renderWords();});panel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{selected.splice(Number(b.dataset.remove),1);renderWords();});document.querySelector('#check').disabled=selected.length!==tokens.length;}
function feedback(message,type){const el=panel.querySelector('.feedback');el.textContent=message;el.className=`feedback ${type}`;}
function finishQuestion(explanation,audio){answered=true;if(!missed)score++;feedback(`${missed?'You got it!':'Great work! ✦'} ${explanation}`,'good');panel.querySelectorAll('.choice,.word,#check,#clear').forEach(b=>b.disabled=true);document.querySelector('#next').hidden=false;if(audio)panel.querySelector('.prompt').insertAdjacentHTML('beforeend',listenButton(audio));}
function showResult(){stars+=score;let saved=true;try{localStorage.setItem('english3t1-progress',JSON.stringify({stars}));}catch{saved=false;}document.querySelector('#total-stars').textContent=stars;panel.innerHTML=`<div class="result"><div class="result-icon">${score>=5?'🌟':'🌱'}</div><h4 tabindex="-1">${score>=5?'Brilliant exploring!':'Practice makes progress!'}</h4><p>You completed all ${round.length} questions.<br><b>${score} first-try answers = ${score} new stars.</b><br>${score<6?'Keep practising. Every try helps your English grow.':'A perfect round. You know your stuff!'}</p>${saved?'':'<p>Progress could not be saved in this browser.</p>'}<div class="actions"><button class="primary" id="replay">Play again</button><button class="secondary" id="other">Try another game</button></div></div>`;panel.querySelector('h4').focus();document.querySelector('#replay').onclick=()=>start(mode);document.querySelector('#other').onclick=()=>{const modes=Object.keys(titles);start(modes[(modes.indexOf(mode)+1)%modes.length]);};}
document.querySelector('#total-stars').textContent=stars;
document.querySelector('#wordbook').innerHTML=places.map(p=>`<div class="vocab"><span aria-hidden="true">${p[2]}</span><b>${p[0]}</b><p class="translation" lang="es" hidden>${p[1]}</p>${listenButton(p[0])}</div>`).join('');
document.querySelector('#help-toggle').onclick=()=>{spanish=!spanish;updateHelp();};
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(b.dataset.game));
document.addEventListener('click',event=>{const b=event.target.closest('[data-say]');if(b)speak(b.dataset.say);});
start('time');
