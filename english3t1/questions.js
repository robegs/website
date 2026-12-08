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

// Explicit verb forms and translations keep the combinations grammatical.
// Subject order for Spanish forms: I, you, he, she, we, they.
const subjects = [
  ['I','yo','am',false],['you','tú','are',false],['he','él','is',true],
  ['she','ella','is',true],['we','nosotros','are',false],['they','ellos','are',false]
];
const activities = [
  ['walk','walks','walking','to the park','al parque',['camino','caminas','camina','camina','caminamos','caminan'],'caminando','every morning','cada mañana'],
  ['read','reads','reading','a book at the library','un libro en la biblioteca',['leo','lees','lee','lee','leemos','leen'],'leyendo','every afternoon','cada tarde'],
  ['buy','buys','buying','bread at the bakery','pan en la panadería',['compro','compras','compra','compra','compramos','compran'],'comprando','every day','todos los días'],
  ['watch','watches','watching','a film at the cinema','una película en el cine',['veo','ves','ve','ve','vemos','ven'],'viendo','every Saturday','cada sábado'],
  ['eat','eats','eating','lunch at the restaurant','en el restaurante',['como','comes','come','come','comemos','comen'],'comiendo','every Sunday','cada domingo'],
  ['swim','swims','swimming','in the swimming pool','en la piscina',['nado','nadas','nada','nada','nadamos','nadan'],'nadando','every Friday','cada viernes'],
  ['run','runs','running','around the park','por el parque',['corro','corres','corre','corre','corremos','corren'],'corriendo','every evening','cada tarde'],
  ['make','makes','making','a cake at home','una tarta en casa',['hago','haces','hace','hace','hacemos','hacen'],'haciendo','every weekend','cada fin de semana'],
  ['study','studies','studying','English at school','inglés en el colegio',['estudio','estudias','estudia','estudia','estudiamos','estudian'],'estudiando','every Monday','cada lunes'],
  ['ride','rides','riding','a bike near the river','en bicicleta cerca del río',['monto','montas','monta','monta','montamos','montan'],'montando','every Tuesday','cada martes'],
  ['write','writes','writing','a letter at home','una carta en casa',['escribo','escribes','escribe','escribe','escribimos','escriben'],'escribiendo','every Wednesday','cada miércoles'],
  ['play','plays','playing','football at the sports centre','al fútbol en el polideportivo',['juego','juegas','juega','juega','jugamos','juegan'],'jugando','every Thursday','cada jueves'],
  ['wait','waits','waiting','at the bus stop','en la parada de autobús',['espero','esperas','espera','espera','esperamos','esperan'],'esperando','every morning','cada mañana'],
  ['work','works','working','at the hospital','en el hospital',['trabajo','trabajas','trabaja','trabaja','trabajamos','trabajan'],'trabajando','every Monday','cada lunes'],
  ['go','goes','going','to the supermarket','al supermercado',['voy','vas','va','va','vamos','van'],'yendo','every Saturday','cada sábado'],
  ['dance','dances','dancing','at the town festival','en la fiesta del pueblo',['bailo','bailas','baila','baila','bailamos','bailan'],'bailando','every summer','cada verano']
];
const capitalise = text => text[0].toUpperCase()+text.slice(1);
const spanishBe=['estoy','estás','está','está','estamos','están'];
activities.forEach(([base,third,ing,tail,esTail,esVerbs,esIng,habit,esHabit])=>{
  subjects.forEach(([subject,esSubject,be,singular],person)=>{
    const verb=singular?third:base, auxiliary=singular?'does':'do';
    const routine=`${esSubject} ${esVerbs[person]} ${esTail} ${esHabit}`;
    const ongoing=`${esSubject} ${spanishBe[person]} ${esIng} ${esTail} ahora`;
    const simpleHelp=`“${habit}” describes a routine. With ${subject}, use ${verb}.`;
    const continuousHelp=`“Now” means an action in progress: ${subject} + ${be} + ${ing}.`;
    const rows=[
      [0,`${capitalise(subject)} ${verb} ${tail} ${habit}.`,capitalise(routine)+'.',simpleHelp,`${capitalise(subject)} ___ ${tail} ${habit}.`,[verb,singular?base:third,ing]],
      [0,`${capitalise(subject)} ${auxiliary}n’t ${base} ${tail} ${habit}.`,capitalise(`${esSubject} no ${esVerbs[person]} ${esTail} ${esHabit}`)+'.',`For a negative routine with ${subject}, use ${auxiliary}n’t + ${base}.`,`${capitalise(subject)} ___ ${base} ${tail} ${habit}.`,[`${auxiliary}n’t`,singular?'don’t':'doesn’t','isn’t']],
      [0,`${capitalise(auxiliary)} ${subject} ${base} ${tail} ${habit}?`,`¿${capitalise(routine)}?`,`For a routine question, use ${capitalise(auxiliary)} + ${subject} + ${base}.`, `___ ${subject} ${base} ${tail} ${habit}?`,[capitalise(auxiliary),singular?'Do':'Does','Are']],
      [1,`${capitalise(subject)} ${be} ${ing} ${tail} now.`,capitalise(ongoing)+'.',continuousHelp,`${capitalise(subject)} ___ ${tail} now.`,[`${be} ${ing}`,`${be} ${base}`,`${be} ${third}`]],
      [1,`${capitalise(subject)} ${be} not ${ing} ${tail} now.`,capitalise(`${esSubject} no ${spanishBe[person]} ${esIng} ${esTail} ahora`)+'.',`Use ${be} + not + ${ing} for a negative action happening now.`,`${capitalise(subject)} ___ not ${ing} ${tail} now.`,[be,...['am','is','are'].filter(v=>v!==be)]],
      [1,`${capitalise(be)} ${subject} ${ing} ${tail} now?`,`¿${capitalise(ongoing)}?`,`For an action happening now, ask ${capitalise(be)} + ${subject} + ${ing}?`,`___ ${subject} ${ing} ${tail} now?`,[capitalise(be),...['am','is','are'].filter(v=>v!==be).map(capitalise)]]
    ];
    rows.forEach(([tense,text,translation,explanation,gap,options])=>{
      timeQuestions.push([text,tense,explanation,translation]);
      sentences.push([text,translation,explanation]);
      grammar.push([gap,options,0,explanation,translation]);
    });
  });
});

// Each location has distinct clues; distractors always use other locations.
const extraPlaces = [
  ['museum','museo','🏛️','You look at old objects and learn about history here.'],
  ['zoo','zoológico','🦒','You can see giraffes and lions in animal enclosures here.'],
  ['airport','aeropuerto','✈️','You catch a plane here.'],
  ['bus stop','parada de autobús','🚏','You wait beside the road for a bus here.'],
  ['fire station','parque de bomberos','🚒','Firefighters keep their fire engines here.'],
  ['bank','banco','🏦','You open a savings account here.'],
  ['pharmacy','farmacia','💊','A pharmacist gives you medicine here.'],
  ['bookshop','librería','📖','You buy new books from a bookseller here.'],
  ['pet shop','tienda de animales','🐾','You buy pet food and hamster cages here.'],
  ['sports centre','polideportivo','🏀','You can use an indoor basketball court and a gym here.'],
  ['playground','zona de juegos','🛝','You play on swings and slides here.'],
  ['bridge','puente','🌉','You use this structure to cross over a river.']
];
places.push(...extraPlaces);
const townClues = [
  ['The baker is making fresh bread here.','You go here to buy a fresh loaf.','This shop sells bread and rolls from its ovens.','You ask the baker for two bread rolls here.'],
  ['You borrow a storybook and return it later here.','The librarian helps you find a book here.','You use a library card to borrow books here.','You return your borrowed books to this place.'],
  ['The pupils are learning maths in classrooms here.','Teachers give children lessons in this building.','Children go to this place to study with their teachers.','The pupils are having an English lesson here.'],
  ['An ambulance brings an injured person to this building.','Patients stay in beds while doctors treat them here.','Surgeons carry out operations in this building.','Nurses look after patients on the wards here.'],
  ['You walk along paths through this public green space.','Families enjoy picnics on the grass in this public green space.','People stroll among trees in this public green space.','The gardener looks after the lawns in this public green space.'],
  ['You push a trolley along aisles full of groceries here.','You pay for your trolley of groceries at the checkout here.','This large self-service shop sells milk, vegetables and cleaning products.','You fill a shopping trolley with your weekly groceries here.'],
  ['You buy a ticket to watch a film on a huge screen here.','The audience is watching a film in this dark room.','You check film times and buy cinema tickets here.','You sit in a row of seats to watch a new movie here.'],
  ['You choose a meal from a menu and a waiter takes your order here.','The waiter brings the bill after your dinner here.','You book a table for a meal with waiter service here.','The chef prepares meals for customers sitting at tables here.'],
  ['You buy stamps and post a parcel at this counter.','You take a package here to send it by post.','The postal worker weighs your parcel here.','You pay to send a letter abroad at this place.'],
  ['You report a stolen bicycle to officers at this building.','Police officers start their patrols from this building.','You go to this building to speak to a police officer.','Police cars are parked outside the officers’ workplace.'],
  ['You wait on a platform for your train here.','You buy a rail ticket and find your platform here.','Passengers get on trains beside the platforms here.','The announcement tells you which platform your train leaves from.'],
  ['You practise swimming lengths in this place.','Swimmers use lanes in the water here.','You wear goggles and swim from one end to the other here.','The swimming instructor teaches you to float here.'],
  ['You look at ancient pottery in glass cases here.','You visit an exhibition about ancient Egypt here.','You read labels beside historical objects in this building.','A guide explains the history of the objects on display here.'],
  ['A zookeeper feeds the giraffes here.','Visitors watch lions safely from outside their enclosure here.','Keepers care for wild animals in enclosures here.','You follow the signs to the giraffe enclosure here.'],
  ['You go through security before boarding a plane here.','Pilots and passengers arrive here for their flights.','You check in your suitcase before your flight here.','You wait at a boarding gate for your plane here.'],
  ['You stand by this roadside sign to catch a bus.','The bus driver picks up waiting passengers at this roadside place.','You check the bus timetable on this roadside sign.','You wait here until your number 10 bus arrives.'],
  ['Firefighters put on their equipment beside their engines here.','The fire engines leave this building when the alarm rings.','Firefighters return their engines to this building after a call.','You visit this building to learn how firefighters work.'],
  ['The bank teller helps you pay money into your account here.','You visit this place to open a bank account.','You talk to a bank worker about your savings here.','You deposit money into your savings account at this branch.'],
  ['You take a prescription to the pharmacist here.','The pharmacist explains how to take your medicine here.','You collect prescribed medicine at this shop.','This shop has a pharmacist who can advise you about medicine.'],
  ['The bookseller helps you choose a new book to buy here.','You pay for a new storybook to keep at this shop.','This shop sells novels, dictionaries and picture books.','You ask the bookseller how much a new dictionary costs.'],
  ['You buy a dog lead and a cat toy at this shop.','This shop sells fish food and pet accessories.','You choose a new hamster cage at this shop.','You ask the shop assistant for food for your pet rabbit.'],
  ['You book an indoor badminton court at this place.','You can join a gym class and play indoor basketball here.','You practise different indoor sports in this building.','You hire a court and borrow sports equipment at reception here.'],
  ['Children take turns on the swings in this play area.','You climb up the ladder and go down the slide here.','This play area has a seesaw and climbing frame.','Children play on a slide beside the swings here.'],
  ['Cars use this structure to travel over the river.','You walk across this structure to reach the other riverbank.','This structure connects the two sides of a river.','Boats pass underneath this structure as people cross above.']
];
const cityQuestions = places.flatMap((place,i)=>[place,...townClues[i].map(clue=>[...place.slice(0,3),clue])]);
