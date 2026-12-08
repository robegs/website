const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {parseHTML}=require('linkedom');
const root=process.cwd();
const {window}=parseHTML(fs.readFileSync(root+'/english3t1/index.html','utf8'));
const saved=new Map();
const context=vm.createContext({window,document:window.document,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},console});
vm.runInContext(fs.readFileSync(root+'/english3t1/questions.js','utf8'),context);
vm.runInContext(fs.readFileSync(root+'/english3t1/app.js','utf8'),context);
const run=s=>vm.runInContext(s,context);
for(const mode of ['time','mix','city','build']) {
 run(`start('${mode}')`);
 for(let i=0;i<6;i++) {
  if(mode==='build'){
   run(`selected=round[index][0].split(' ').map((word,i,words)=>{const used=words.slice(0,i).filter(w=>w===word).length;return tokens.map((t,j)=>t===word?j:-1).filter(j=>j>=0)[used];});renderWords();`);
   window.document.querySelector('#check').onclick();
  } else {
   const answer=run(mode==='time'?"round[index][1]===0?'Every day · Present simple':'Now · Present continuous'":mode==='mix'?'round[index][1][round[index][2]]':'round[index][0]');
   const choices=[...window.document.querySelectorAll('.choice')];
   const target=choices.find(b=>mode==='city'?b.textContent.endsWith(' '+answer):b.textContent===answer);
   assert.ok(target,'correct option exists');target.click();
   target.click();assert.equal(run('score'),i+1,'double click does not award twice');
  }
  assert.equal(run('answered'),true,mode+' accepts correct answer');
  assert.equal(window.document.querySelector('#next').hidden,false);
  window.document.querySelector('#next').onclick();
 }
 assert.equal(run('score'),6);assert.ok(window.document.querySelector('#replay'));
}
assert.equal(run('stars'),24);assert.equal(JSON.parse(saved.get('english3t1-progress')).stars,24);
run("start('time')");
const wrong=[...window.document.querySelectorAll('.choice')][run('1-round[index][1]')];wrong.click();assert.equal(run('missed'),true);assert.equal(wrong.disabled,true);
[...window.document.querySelectorAll('.choice')][run('round[index][1]')].click();assert.equal(run('score'),0);
window.document.querySelector('#help-toggle').onclick();assert.equal(window.document.querySelector('.translation').hidden,false);
run("start('build')");window.document.querySelector('[data-word]').onclick();assert.equal(run('selected.length'),1);window.document.querySelector('[data-remove]').onclick();assert.equal(run('selected.length'),0);
run("selected=tokens.map((_,i)=>i).reverse(); if(selected.map(i=>tokens[i]).join(' ')===round[index][0])selected.reverse();renderWords();");window.document.querySelector('#check').onclick();assert.equal(run('answered'),false);
window.document.querySelector('#clear').onclick();assert.equal(run('selected.length'),0);
for(const p of ['index.html','style.css','app.js'])assert.ok(fs.statSync(root+'/english3t1/'+p).size>0);
console.log('PASS: all four full rounds, answers, double-click scoring, retries, persistence, Spanish help, word removal and reset.');

const counts=run('Object.fromEntries(Object.entries(banks).map(([key,bank])=>[key,bank.length]))');
assert.ok(counts.time>=500 && counts.build>=500 && counts.mix>=500 && counts.city>=100);
for(const name of Object.keys(counts)){
  const prompts=run(`banks.${name}.map(q=>q[${name==='city'?3:0}])`);
  assert.equal(new Set(prompts).size,prompts.length,name+' has no duplicate prompts');
  // Traverse more than one complete deck, including a round spanning the boundary.
  run(`decks.${name}=[]`);
  const drawn=[];
  for(let n=0;n<Math.ceil(counts[name]/6)+1;n++){
    const batch=run(`drawRound('${name}').map(q=>banks.${name}.indexOf(q))`);
    assert.equal(new Set(batch).size,6,'no duplicates within a round');
    drawn.push(...batch);
  }
  assert.equal(new Set(drawn.slice(0,counts[name])).size,counts[name],'entire bank used before repeats');
  for(let n=0;n<counts[name];n++){
    run(`mode='${name}';round=[banks.${name}[${n}]];index=0;score=0;render()`);
    const q=run('round[0]');
    assert.ok(q.every(value=>value!==undefined),'complete record');
    if(name==='build'){
      run(`selected=round[0][0].split(' ').map((word,i,words)=>{const used=words.slice(0,i).filter(w=>w===word).length;return tokens.map((t,j)=>t===word?j:-1).filter(j=>j>=0)[used];});renderWords();`);
      assert.equal(window.document.querySelector('#check').disabled,false);
      window.document.querySelector('#check').onclick();
    }else{
      const buttons=[...window.document.querySelectorAll('.choice')];
      assert.equal(new Set(buttons.map(b=>b.textContent)).size,buttons.length,'distinct choices');
      let button;
      if(name==='time')button=buttons[q[1]];
      if(name==='city')button=buttons.find(b=>b.textContent===q[2]+' '+q[0]);
      if(name==='mix'){
        assert.equal(q[0].split('___').length,2,'one gap');
        assert.equal(new Set(q[1]).size,3,'three distinct grammar options');
        button=buttons.find(b=>b.textContent===q[1][q[2]]);
      }
      assert.ok(button,'correct choice is present');button.click();
    }
    assert.equal(run('answered'),true,name+' answer '+n);
    assert.equal(run('score'),1);
  }
}
// Representative linguistic rules, independent of the question generator.
for(const expected of [
  'She studies English at school every Monday.',
  'Does he go to the supermarket every Saturday?',
  'They are swimming in the swimming pool now.',
  'I am not making a cake at home now.',
  'We don’t ride a bike near the river every Tuesday.',
  'Are you writing a letter at home now?'
])assert.ok(run('timeQuestions').some(q=>q[0]===expected),expected);
assert.equal(run('places.length'),24);
console.log('PASS: every question renders and accepts its answer; unique prompts and choices; complete deck rotation.',JSON.stringify(counts));
