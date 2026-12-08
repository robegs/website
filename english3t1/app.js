'use strict';
const titles={time:'Every day or now?',build:'Sentence studio',city:'Town explorer',mix:'Grammar quest'};
const panel=document.querySelector('#game');
let spanish=false, mode='time', round=[], index=0, score=0, missed=false, answered=false, selected=[], tokens=[], stars=0;
try { const saved=JSON.parse(localStorage.getItem('english3t1-progress')); if(Number.isSafeInteger(saved?.stars)&&saved.stars>=0) stars=saved.stars; } catch {}
const shuffle = list => { const result=[...list]; for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result; };
const escapeHTML = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function updateHelp(){ document.querySelectorAll('.translation').forEach(el=>el.hidden=!spanish);document.querySelector('#help-toggle').setAttribute('aria-pressed',String(spanish)); }
function speak(text){if(!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-GB';utterance.rate=.8;window.speechSynthesis.speak(utterance);}
function listenButton(text){return 'speechSynthesis' in window?`<button class="listen" data-say="${escapeHTML(text)}" aria-label="Listen: ${escapeHTML(text)}">♫ Listen</button>`:'';}
const banks={time:timeQuestions,build:sentences,city:cityQuestions,mix:grammar};
const decks={};
function drawRound(game){
  const picked=[];
  while(picked.length<6){
    if(!decks[game]?.length)decks[game]=shuffle(banks[game]);
    const next=decks[game].findIndex(q=>!picked.includes(q));
    picked.push(decks[game].splice(next,1)[0]);
  }
  return picked;
}
function start(game){mode=game;round=drawRound(mode);index=0;score=0;document.querySelectorAll('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===mode)));render();}
function render(){
  missed=false;answered=false;selected=[];
  const q=round[index];
  let prompt='',help='',icon='',instruction='',choices=[],audio='';
  if(mode==='time'){[prompt,, ,help]=q;icon='⏰';instruction='Is this a routine or an action happening now?';choices=['Every day · Present simple','Now · Present continuous'];audio=prompt;}
  if(mode==='mix'){prompt=q[0];help=q[4];icon='🎯';instruction='Choose the words that complete the sentence.';choices=shuffle(q[1]);}
  if(mode==='city'){prompt=q[3];help='¿Qué lugar es? Elige el lugar que corresponde a la pista.';icon='🧭';instruction='Read the clue. Where do you go?';choices=shuffle([q,...shuffle(places.filter(p=>p[0]!==q[0])).slice(0,3)]);audio=prompt;}
  if(mode==='build'){prompt='Build the sentence';help=q[1];icon='🧩';instruction='Tap the words in order. Tap a word in your sentence to put it back.';tokens=shuffle(q[0].split(' '));}
  panel.innerHTML=`<div class="game-top"><h3 id="game-title">${titles[mode]}</h3><span>${banks[mode].length} questions · Round ${index+1}/${round.length} · ✦ ${score}</span></div><div class="progress" role="progressbar" aria-label="Round progress" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${index}"><span style="width:${index/round.length*100}%"></span></div><div class="prompt"><span class="prompt-icon" aria-hidden="true">${icon}</span><p>${instruction}</p><h4 tabindex="-1">${prompt}</h4><p class="translation" lang="es" hidden>${help}</p>${audio?listenButton(audio):''}</div>${mode==='build'?'<div class="sentence" aria-label="Your sentence"></div><div class="choices word-bank" aria-label="Available words"></div>':`<div class="choices">${choices.map((c,i)=>`<button class="choice" data-choice="${i}">${mode==='city'?`${c[2]} ${c[0]}`:c}</button>`).join('')}</div>`}<p class="feedback" aria-live="polite"></p><div class="actions">${mode==='build'?'<button class="secondary" id="clear">Start again</button><button class="primary" id="check" disabled>Check sentence</button>':''}<button class="primary" id="next" hidden>${index===round.length-1?'Finish round':'Next question'}</button></div>`;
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
document.querySelector('#bank-size').textContent=Object.values(banks).reduce((sum,bank)=>sum+bank.length,0).toLocaleString('en-GB')+' QUESTIONS TO EXPLORE';
document.querySelector('summary span').textContent=places.length+' places to discover';
document.querySelector('#wordbook').innerHTML=places.map(p=>`<div class="vocab"><span aria-hidden="true">${p[2]}</span><b>${p[0]}</b><p class="translation" lang="es" hidden>${p[1]}</p>${listenButton(p[0])}</div>`).join('');
document.querySelector('#help-toggle').onclick=()=>{spanish=!spanish;updateHelp();};
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(b.dataset.game));
document.addEventListener('click',event=>{const b=event.target.closest('[data-say]');if(b)speak(b.dataset.say);});
start('time');
