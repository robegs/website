import type { System, Word, Topic, Question } from "../types";
export const systemInfo: Record<
  System,
  { name: string; title: string; goal: string; es: string; color: string }
> = {
  digestive: {
    name: "Digestive system",
    title: "Food Adventure",
    goal: "The digestive system breaks down food so our body can get nutrients.",
    es: "El sistema digestivo descompone los alimentos para obtener nutrientes.",
    color: "#c36721",
  },
  respiratory: {
    name: "Respiratory system",
    title: "Air Adventure",
    goal: "The respiratory system helps us breathe and get oxygen.",
    es: "El sistema respiratorio nos ayuda a respirar y obtener oxígeno.",
    color: "#2678b7",
  },
  circulatory: {
    name: "Circulatory system",
    title: "Blood Adventure",
    goal: "The circulatory system moves blood around our body.",
    es: "El sistema circulatorio mueve la sangre por el cuerpo.",
    color: "#c44860",
  },
};
export const systems = Object.keys(systemInfo) as System[];
const rows: Record<System, string[][]> = {
  digestive: [
    [
      "mouth",
      "Mouth",
      "Boca",
      "Food enters our body here.",
      "Los alimentos entran en nuestro cuerpo por aquí.",
    ],
    [
      "teeth",
      "Teeth",
      "Dientes",
      "Teeth cut and chew food.",
      "Los dientes cortan y mastican la comida.",
    ],
    [
      "tongue",
      "Tongue",
      "Lengua",
      "The tongue helps us taste and swallow food.",
      "La lengua nos ayuda a saborear y tragar.",
    ],
    [
      "esophagus",
      "Esophagus",
      "Esófago",
      "A tube that carries food to the stomach.",
      "Un tubo que lleva los alimentos al estómago.",
    ],
    [
      "stomach",
      "Stomach",
      "Estómago",
      "It mixes food and helps break it down.",
      "Mezcla la comida y ayuda a descomponerla.",
    ],
    [
      "liver",
      "Liver",
      "Hígado",
      "It makes bile, which helps digest food.",
      "Produce bilis, que ayuda a digerir la comida.",
    ],
    [
      "pancreas",
      "Pancreas",
      "Páncreas",
      "It makes juices that help digest food.",
      "Produce jugos que ayudan a digerir la comida.",
    ],
    [
      "small-intestine",
      "Small intestine",
      "Intestino delgado",
      "Nutrients from food pass into the blood here.",
      "Aquí los nutrientes de la comida pasan a la sangre.",
    ],
    [
      "large-intestine",
      "Large intestine",
      "Intestino grueso",
      "It absorbs water from what is left of the food.",
      "Absorbe agua de lo que queda de la comida.",
    ],
    [
      "rectum",
      "Rectum",
      "Recto",
      "It stores solid waste before it leaves the body.",
      "Almacena los desechos sólidos antes de que salgan del cuerpo.",
    ],
    [
      "nutrients",
      "Nutrients",
      "Nutrientes",
      "Useful substances in food that our body needs.",
      "Sustancias útiles de los alimentos que nuestro cuerpo necesita.",
    ],
    [
      "waste",
      "Waste",
      "Desechos",
      "Things our body does not need.",
      "Cosas que nuestro cuerpo no necesita.",
    ],
  ],
  respiratory: [
    [
      "nose",
      "Nose",
      "Nariz",
      "Air can enter our body through the nose.",
      "El aire puede entrar al cuerpo por la nariz.",
    ],
    [
      "pharynx",
      "Pharynx",
      "Faringe",
      "A passage that air travels through.",
      "Un conducto por el que pasa el aire.",
    ],
    [
      "larynx",
      "Larynx",
      "Laringe",
      "Air passes through it. It also helps us make sounds.",
      "El aire pasa por ella. También nos ayuda a producir sonidos.",
    ],
    [
      "trachea",
      "Trachea",
      "Tráquea",
      "A tube that carries air towards the lungs.",
      "Un tubo que lleva el aire hacia los pulmones.",
    ],
    [
      "bronchi",
      "Bronchi",
      "Bronquios",
      "Two main tubes that carry air into the lungs.",
      "Dos tubos principales que llevan el aire a los pulmones.",
    ],
    [
      "lungs",
      "Lungs",
      "Pulmones",
      "They help oxygen enter our blood and remove carbon dioxide.",
      "Ayudan a que el oxígeno entre en la sangre y a eliminar dióxido de carbono.",
    ],
    [
      "diaphragm",
      "Diaphragm",
      "Diafragma",
      "A muscle that helps us breathe.",
      "Un músculo que nos ayuda a respirar.",
    ],
    [
      "inhale",
      "Inhale",
      "Inspirar",
      "To breathe air in.",
      "Tomar aire hacia dentro.",
    ],
    [
      "exhale",
      "Exhale",
      "Espirar",
      "To breathe air out.",
      "Expulsar el aire hacia fuera.",
    ],
    [
      "oxygen",
      "Oxygen",
      "Oxígeno",
      "A gas our body needs to live.",
      "Un gas que nuestro cuerpo necesita para vivir.",
    ],
    [
      "carbon-dioxide",
      "Carbon dioxide",
      "Dióxido de carbono",
      "A gas our body produces and breathes out.",
      "Un gas que nuestro cuerpo produce y expulsa al respirar.",
    ],
  ],
  circulatory: [
    [
      "heart",
      "Heart",
      "Corazón",
      "The heart pumps blood around the body.",
      "El corazón bombea sangre por el cuerpo.",
    ],
    [
      "blood",
      "Blood",
      "Sangre",
      "Blood carries oxygen and nutrients around the body.",
      "La sangre transporta oxígeno y nutrientes por el cuerpo.",
    ],
    [
      "blood-vessels",
      "Blood vessels",
      "Vasos sanguíneos",
      "Tubes that carry blood around the body.",
      "Tubos que transportan sangre por el cuerpo.",
    ],
    [
      "arteries",
      "Arteries",
      "Arterias",
      "Blood vessels that carry blood away from the heart.",
      "Vasos sanguíneos que llevan la sangre desde el corazón al resto del cuerpo.",
    ],
    [
      "veins",
      "Veins",
      "Venas",
      "Blood vessels that carry blood back to the heart.",
      "Vasos sanguíneos que llevan la sangre de vuelta al corazón.",
    ],
    [
      "pulse",
      "Pulse",
      "Pulso",
      "The beat we can feel when the heart pumps blood.",
      "El latido que sentimos cuando el corazón bombea sangre.",
    ],
  ],
};
const concepts = [
  "nutrients",
  "waste",
  "inhale",
  "exhale",
  "oxygen",
  "carbon-dioxide",
  "blood",
  "pulse",
];
export const vocabulary: Word[] = systems.flatMap((system) =>
  rows[system].map(([id, en, es, definition, definitionEs]) => ({
    id,
    en,
    es,
    definition,
    definitionEs,
    system,
    organ: !concepts.includes(id),
    example:
      (
        {
          mouth: "I chew my food in my mouth.",
          teeth: "I brush my teeth.",
          tongue: "My tongue helps me taste an apple.",
          heart: "My heart beats faster when I run.",
          lungs: "My lungs help me breathe.",
          oxygen: "Blood carries oxygen to my muscles.",
          nutrients: "Food gives my body nutrients.",
          inhale: "I inhale and air goes in.",
          exhale: "I exhale and air goes out.",
          pulse: "I can feel my pulse at my wrist.",
        } as Record<string, string>
      )[id] || definition,
  })),
);
export const word = (id: string) => vocabulary.find((w) => w.id === id)!;
export const foodJourney = [
  "mouth",
  "esophagus",
  "stomach",
  "small-intestine",
  "large-intestine",
  "rectum",
];
export const airJourney = [
  "nose",
  "pharynx",
  "larynx",
  "trachea",
  "bronchi",
  "lungs",
];
export const habits = [
  {
    id: "variety",
    en: "Eat a variety of foods",
    es: "Comer variado",
    why: "Different foods give us different nutrients.",
    whyEs: "Distintos alimentos aportan distintos nutrientes.",
    bad: "Eating the same few foods every day",
  },
  {
    id: "chew",
    en: "Chew your food well",
    es: "Masticar bien",
    why: "Chewing breaks food into smaller pieces and helps us swallow.",
    whyEs: "Masticar rompe los alimentos en trozos pequeños y ayuda a tragar.",
    bad: "Swallowing large pieces without chewing",
  },
  {
    id: "water",
    en: "Drink water",
    es: "Beber agua",
    why: "Our body needs water to work well.",
    whyEs: "Nuestro cuerpo necesita agua para funcionar bien.",
    bad: "Ignoring thirst and not drinking water",
  },
  {
    id: "teeth",
    en: "Brush your teeth",
    es: "Lavarse los dientes",
    why: "Brushing helps keep our teeth clean and healthy.",
    whyEs: "Cepillarse ayuda a mantener los dientes limpios y sanos.",
    bad: "Going to bed without brushing your teeth",
  },
  {
    id: "sleep",
    en: "Get enough sleep",
    es: "Dormir lo suficiente",
    why: "Sleep helps our body rest and grow.",
    whyEs: "Dormir ayuda al cuerpo a descansar y crecer.",
    bad: "Staying up so late that you do not get enough sleep",
  },
];
export type LessonStep = {
  title: string;
  text: string;
  es: string;
  words: string[];
  activity: string;
};
export const lessons: Record<System, LessonStep[]> = {
  digestive: [
    {
      title: "Food gives us nutrients",
      text: "We need food for energy, growth and repair. Digestion breaks food down.",
      es: "Necesitamos alimentos para tener energía, crecer y reparar el cuerpo. La digestión descompone la comida.",
      words: ["nutrients"],
      activity: "Which system breaks down food?",
    },
    {
      title: "A busy mouth",
      text: "Teeth chew food into small pieces. The tongue helps us taste and swallow.",
      es: "Los dientes mastican la comida. La lengua nos ayuda a saborear y tragar.",
      words: ["mouth", "teeth", "tongue"],
      activity: "Find the teeth.",
    },
    {
      title: "Down the esophagus",
      text: "This tube carries swallowed food from the mouth towards the stomach.",
      es: "Este tubo lleva la comida desde la boca hacia el estómago.",
      words: ["esophagus"],
      activity: "Find the esophagus.",
    },
    {
      title: "Mix it up!",
      text: "The stomach mixes food with digestive juices and helps break it down.",
      es: "El estómago mezcla la comida con jugos digestivos y ayuda a descomponerla.",
      words: ["stomach"],
      activity: "Find the stomach.",
    },
    {
      title: "Helpful neighbours",
      text: "The liver makes bile. The pancreas makes digestive juices. Food does not travel through these helpers.",
      es: "El hígado produce bilis y el páncreas jugos digestivos. La comida no pasa por estos órganos.",
      words: ["liver", "pancreas"],
      activity: "Find the liver.",
    },
    {
      title: "Nutrients join the blood",
      text: "In the small intestine, nutrients pass from digested food into the blood.",
      es: "En el intestino delgado, los nutrientes pasan a la sangre.",
      words: ["small-intestine", "nutrients"],
      activity: "Find the small intestine.",
    },
    {
      title: "Save the water",
      text: "The large intestine absorbs water from what is left. The rectum stores solid waste.",
      es: "El intestino grueso absorbe agua. El recto almacena los desechos sólidos.",
      words: ["large-intestine", "rectum"],
      activity: "Find the large intestine.",
    },
    {
      title: "Useful nutrients, leftover waste",
      text: "Our body uses nutrients. Solid waste travels on to the rectum before leaving the body.",
      es: "El cuerpo usa los nutrientes. Los desechos sólidos llegan al recto antes de salir.",
      words: ["nutrients", "waste"],
      activity: "Which word means things our body does not need?",
    },
    {
      title: "The food journey",
      text: "Mouth, esophagus, stomach, small intestine, large intestine, rectum. Helpers are not stops on this route.",
      es: "Boca, esófago, estómago, intestino delgado, intestino grueso, recto. Los órganos auxiliares no son paradas.",
      words: foodJourney,
      activity: "Build the food journey.",
    },
    {
      title: "You are a Food Explorer!",
      text: "Chew well. Eat a variety of foods. Now test what you remember.",
      es: "Mastica bien. Come variado. Ahora comprueba lo que recuerdas.",
      words: ["stomach", "small-intestine"],
      activity: "Mini quiz",
    },
  ],
  respiratory: [
    {
      title: "Air for our amazing body",
      text: "Our body needs oxygen from the air. We breathe in and out all day.",
      es: "El cuerpo necesita oxígeno del aire. Inspiramos y espiramos todo el día.",
      words: ["oxygen", "inhale", "exhale"],
      activity: "Which gas does our body need?",
    },
    {
      title: "Start at the nose",
      text: "Air can enter through the nose. Our school air journey starts here.",
      es: "El aire puede entrar por la nariz. Aquí empieza el recorrido que aprendemos.",
      words: ["nose"],
      activity: "Find the nose.",
    },
    {
      title: "Two passages",
      text: "Air passes through the pharynx and then the larynx. The larynx also helps us make sounds.",
      es: "El aire pasa por la faringe y luego la laringe, que también ayuda a producir sonidos.",
      words: ["pharynx", "larynx"],
      activity: "Find the larynx.",
    },
    {
      title: "The air tubes",
      text: "The trachea leads to two bronchi. The bronchi carry air into the lungs.",
      es: "La tráquea se divide en dos bronquios, que llevan aire a los pulmones.",
      words: ["trachea", "bronchi"],
      activity: "Find the bronchi.",
    },
    {
      title: "An exchange in the lungs",
      text: "Oxygen enters the blood in the lungs. Carbon dioxide leaves the blood and is breathed out.",
      es: "En los pulmones el oxígeno entra en la sangre. El dióxido de carbono sale de la sangre y lo expulsamos.",
      words: ["lungs", "oxygen", "carbon-dioxide"],
      activity: "Find the lungs.",
    },
    {
      title: "Our breathing muscle",
      text: "When we inhale, the diaphragm moves down and the lungs expand. When we exhale, it moves up and the lungs get smaller.",
      es: "Al inspirar, el diafragma baja y los pulmones se expanden. Al espirar sube y los pulmones se hacen más pequeños.",
      words: ["diaphragm", "inhale", "exhale"],
      activity: "Try the breathing simulator.",
    },
    {
      title: "Air is a mixture",
      text: "Air going in and out contains several gases. We use some oxygen and breathe out more carbon dioxide than we breathe in.",
      es: "El aire que entra y sale tiene varios gases. Usamos parte del oxígeno y expulsamos más dióxido de carbono del que entra.",
      words: ["oxygen", "carbon-dioxide"],
      activity: "Does exhaled air contain only carbon dioxide?",
    },
    {
      title: "Follow the air",
      text: "Nose, pharynx, larynx, trachea, bronchi, lungs.",
      es: "Nariz, faringe, laringe, tráquea, bronquios, pulmones.",
      words: airJourney,
      activity: "Build the air journey.",
    },
    {
      title: "Moving needs more oxygen",
      text: "When we exercise, our muscles need more oxygen. We breathe faster to help supply it.",
      es: "Al hacer ejercicio, los músculos necesitan más oxígeno. Respiramos más rápido para aportarlo.",
      words: ["lungs", "oxygen"],
      activity: "Mini quiz",
    },
  ],
  circulatory: [
    {
      title: "Meet your pump",
      text: "The heart is a muscle that pumps blood around the body.",
      es: "El corazón es un músculo que bombea sangre por el cuerpo.",
      words: ["heart"],
      activity: "Find the heart.",
    },
    {
      title: "A delivery service",
      text: "Blood carries oxygen and nutrients to different parts of the body.",
      es: "La sangre lleva oxígeno y nutrientes a las distintas partes del cuerpo.",
      words: ["blood"],
      activity: "What carries oxygen and nutrients?",
    },
    {
      title: "A network of tubes",
      text: "Blood vessels carry blood. Arteries lead away from the heart. Veins lead back towards it.",
      es: "Los vasos llevan sangre. Las arterias salen del corazón y las venas vuelven a él.",
      words: ["blood-vessels", "arteries", "veins"],
      activity: "Find the arteries.",
    },
    {
      title: "Follow the arrows",
      text: "Red and blue are diagram colours. Human blood is always red, even inside veins.",
      es: "Rojo y azul son colores del dibujo. La sangre humana siempre es roja, incluso en las venas.",
      words: ["arteries", "veins", "blood"],
      activity: "What colour is human blood?",
    },
    {
      title: "Feel the beat",
      text: "Your pulse is the beat you can feel when your heart pumps blood. It is not a sound you must hear.",
      es: "El pulso es el latido que puedes sentir cuando el corazón bombea sangre.",
      words: ["pulse", "heart"],
      activity: "Try the heart pump.",
    },
    {
      title: "Ready to move",
      text: "During exercise, the heart beats faster to deliver more oxygen and nutrients to working muscles.",
      es: "Al hacer ejercicio, el corazón late más rápido para llevar oxígeno y nutrientes a los músculos.",
      words: ["heart", "blood"],
      activity: "Try exercise mode.",
    },
    {
      title: "Three systems, one team",
      text: "Digestion provides nutrients. Breathing provides oxygen. Blood delivers both around the body.",
      es: "La digestión aporta nutrientes. La respiración aporta oxígeno. La sangre transporta ambos.",
      words: ["heart", "lungs", "small-intestine"],
      activity: "Try a delivery mission.",
    },
    {
      title: "You are a Heart Hero!",
      text: "Arteries go away. Veins come back. Your heart keeps blood moving.",
      es: "Las arterias salen. Las venas vuelven. El corazón mantiene la sangre en movimiento.",
      words: ["heart", "arteries", "veins"],
      activity: "Mini quiz",
    },
  ],
};

export const shuffle = <T>(items: T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const bank: Question[] = [];
function add(q: Question) {
  bank.push(q);
}
vocabulary.forEach((v, i) => {
  const other = vocabulary.filter((w) => w.id !== v.id);
  const opts = [
    v.en,
    ...other
      .filter((w) => w.system === v.system)
      .slice(0, 3)
      .map((w) => w.en),
  ];
  const common = {
    system: v.system,
    vocab: [v.id],
    difficulty: 1 as const,
    explanation: v.definition,
    explanationEs: v.definitionEs,
    objective: `word:${v.id}`,
  };
  add({
    ...common,
    id: `${v.id}-translate`,
    type: "choice",
    prompt: `What is “${v.es}” in English?`,
    es: `¿Cómo se dice “${v.es}” en inglés?`,
    answer: v.en,
    options: opts,
  });
  add({
    ...common,
    id: `${v.id}-function`,
    type: "choice",
    prompt: `Which word fits? ${v.definition}`,
    es: `¿Qué palabra corresponde? ${v.definitionEs}`,
    answer: v.en,
    options: opts,
    objective: `function:${v.id}`,
  });
  add({
    ...common,
    id: `${v.id}-write`,
    type: "write",
    difficulty: 2,
    prompt: `Write the English word: ${v.definition}`,
    es: `Escribe la palabra inglesa: ${v.definitionEs}`,
    answer: v.en,
  });
  add({
    ...common,
    id: `${v.id}-letters`,
    type: "write",
    difficulty: 2,
    prompt: `Complete the word: ${v.en
      .split("")
      .map((c, n) => (n % 2 === 1 && c !== " " ? "_" : c))
      .join("")}`,
    es: `Completa la palabra: ${v.es}`,
    answer: v.en,
  });
  const wrong = other[(i * 3) % other.length];
  add({
    ...common,
    id: `${v.id}-true`,
    type: "truefalse",
    prompt: `“${v.en}” means “${v.es}”.`,
    es: `¿Es correcta esta traducción?`,
    answer: "True",
    options: ["True", "False"],
  });
  add({
    ...common,
    id: `${v.id}-false`,
    type: "truefalse",
    prompt: `“${v.en}” means “${wrong.es}”.`,
    es: "¿Es correcta esta traducción?",
    answer: "False",
    options: ["True", "False"],
    explanation: `${v.en} means ${v.es}. ${v.definition}`,
  });
  if (v.organ)
    add({
      ...common,
      id: `${v.id}-image`,
      type: "image",
      prompt: "Name the highlighted body part.",
      es: "Nombra la parte resaltada.",
      answer: v.en,
      options: opts,
      illustration: v.id,
      objective: `organ:${v.id}`,
    });
});
(
  [
    ["digestive", foodJourney],
    ["respiratory", airJourney],
  ] as [System, string[]][]
).forEach(([system, journey]) => {
  journey
    .slice(0, -1)
    .forEach((id, i) =>
      add({
        id: `${system}-next-${i}`,
        system,
        vocab: [id, journey[i + 1]],
        type: "choice",
        difficulty: 1,
        prompt: `What comes after the ${word(id).en.toLowerCase()} in the ${system === "digestive" ? "food" : "air"} journey?`,
        es: `¿Qué viene después de ${word(id).es.toLowerCase()}?`,
        answer: word(journey[i + 1]).en,
        options: journey.filter((x) => x !== id).map((x) => word(x).en),
        explanation: journey.map((x) => word(x).en).join(" → "),
        explanationEs: journey.map((x) => word(x).es).join(" → "),
        objective: `journey:${system}`,
      }),
    );
  add({
    id: `${system}-order`,
    system,
    vocab: journey,
    type: "order",
    difficulty: 2,
    prompt: `Put the ${system === "digestive" ? "food" : "air"} journey in order.`,
    es: "Coloca el recorrido en orden.",
    answer: journey.map((x) => word(x).en).join(" > "),
    options: journey.map((x) => word(x).en),
    explanation: journey.map((x) => word(x).en).join(" → "),
    explanationEs: journey.map((x) => word(x).es).join(" → "),
    objective: `journey:${system}`,
  });
});
habits.forEach((h) => {
  [0, 1, 2, 3].forEach((n) =>
    add({
      id: `habit-${h.id}-${n}`,
      system: "healthy",
      vocab: [],
      type: n < 2 ? "choice" : n === 2 ? "write" : "truefalse",
      difficulty: n === 2 ? 2 : 1,
      prompt:
        n === 0
          ? `Is this a healthy habit? ${h.en}.`
          : n === 1
            ? `Is this a healthy habit? ${h.bad}.`
            : n === 2
              ? `Complete the habit: ${h.en.split(" ").slice(0, -1).join(" ")} ___.`
              : `${h.en}: ${h.why}`,
      es: n === 1 ? "¿Ayuda este hábito a cuidar el cuerpo?" : h.es,
      answer:
        n === 0
          ? "Healthy"
          : n === 1
            ? "Unhealthy"
            : n === 2
              ? h.en.split(" ").at(-1)!
              : "True",
      options:
        n < 2
          ? ["Healthy", "Unhealthy"]
          : n === 3
            ? ["True", "False"]
            : undefined,
      explanation: h.why,
      explanationEs: h.whyEs,
      objective: `habit:${h.id}`,
    }),
  );
});
const facts: [Topic, string, string, string, string[], string, string][] = [
  [
    "digestive",
    "What does digestion do?",
    "Breaks down food",
    "¿Qué hace la digestión?",
    ["Pumps blood", "Moves air"],
    systemInfo.digestive.goal,
    systemInfo.digestive.es,
  ],
  [
    "digestive",
    "Does food travel through the liver?",
    "No",
    "¿La comida pasa por el hígado?",
    ["Yes"],
    "The liver helps digestion, but food does not pass through it.",
    "El hígado ayuda a digerir, pero la comida no pasa por él.",
  ],
  [
    "digestive",
    "Does food travel through the pancreas?",
    "No",
    "¿La comida pasa por el páncreas?",
    ["Yes"],
    "The pancreas sends digestive juices. It is not a stop on the food journey.",
    "El páncreas aporta jugos; no es una parada del recorrido.",
  ],
  [
    "digestive",
    "Why do we need food?",
    "For energy, growth and repair",
    "¿Para qué necesitamos alimentos?",
    ["Only to taste things", "To fill our lungs"],
    "Food provides energy and nutrients for growth and repair.",
    "Los alimentos aportan energía y nutrientes para crecer y reparar.",
  ],
  [
    "digestive",
    "What does chewing do to food?",
    "Breaks it into smaller pieces",
    "¿Qué hace la masticación?",
    ["Turns it into air", "Pumps it into veins"],
    "Teeth break food into smaller pieces before we swallow.",
    "Los dientes rompen la comida en trozos más pequeños.",
  ],
  [
    "respiratory",
    "When we inhale, which way does the diaphragm move?",
    "Down",
    "Al inspirar, ¿hacia dónde se mueve el diafragma?",
    ["Up"],
    "It moves down and the lungs expand.",
    "Baja y los pulmones se expanden.",
  ],
  [
    "respiratory",
    "When we exhale, which way does the diaphragm move?",
    "Up",
    "Al espirar, ¿hacia dónde se mueve el diafragma?",
    ["Down"],
    "It moves up and the lungs become smaller.",
    "Sube y los pulmones se hacen más pequeños.",
  ],
  [
    "respiratory",
    "Does inhaled air contain only oxygen?",
    "No",
    "¿El aire inspirado contiene solo oxígeno?",
    ["Yes"],
    "Air contains several gases, including oxygen.",
    "El aire contiene varios gases, incluido el oxígeno.",
  ],
  [
    "respiratory",
    "Does exhaled air contain only carbon dioxide?",
    "No",
    "¿El aire espirado contiene solo dióxido de carbono?",
    ["Yes"],
    "Exhaled air is still a mixture of gases, including some oxygen.",
    "El aire espirado sigue siendo una mezcla, con algo de oxígeno.",
  ],
  [
    "respiratory",
    "Why do we breathe faster after running?",
    "Our muscles need more oxygen",
    "¿Por qué respiramos más rápido tras correr?",
    ["Our bones need more teeth", "Food enters our lungs"],
    "Working muscles need more oxygen.",
    "Los músculos que trabajan necesitan más oxígeno.",
  ],
  [
    "respiratory",
    "Where does oxygen enter the blood?",
    "Lungs",
    "¿Dónde entra el oxígeno en la sangre?",
    ["Rectum", "Stomach"],
    "Oxygen passes into the blood in the lungs.",
    "El oxígeno pasa a la sangre en los pulmones.",
  ],
  [
    "circulatory",
    "What colour is human blood inside veins?",
    "Red",
    "¿De qué color es la sangre en las venas?",
    ["Blue", "Green"],
    "Human blood is always red. Blue is a diagram colour.",
    "La sangre humana siempre es roja. El azul es un color del dibujo.",
  ],
  [
    "circulatory",
    "During exercise, the heart usually beats…",
    "Faster",
    "Durante el ejercicio, el corazón suele latir…",
    ["Slower", "Not at all"],
    "The heart pumps faster to deliver more oxygen to working muscles.",
    "El corazón bombea más rápido para aportar oxígeno a los músculos.",
  ],
  [
    "circulatory",
    "Which direction do arteries carry blood?",
    "Away from the heart",
    "¿En qué dirección llevan sangre las arterias?",
    ["Back to the heart"],
    "Arteries carry blood away from the heart.",
    "Las arterias llevan sangre desde el corazón.",
  ],
  [
    "circulatory",
    "Which direction do veins carry blood?",
    "Back to the heart",
    "¿En qué dirección llevan sangre las venas?",
    ["Away from the heart"],
    "Veins carry blood back to the heart.",
    "Las venas llevan sangre de vuelta al corazón.",
  ],
  [
    "mixed",
    "Which system gets nutrients from food?",
    "Digestive",
    "¿Qué sistema obtiene nutrientes de los alimentos?",
    ["Respiratory", "Circulatory"],
    systemInfo.digestive.goal,
    systemInfo.digestive.es,
  ],
  [
    "mixed",
    "Which system gets oxygen from air?",
    "Respiratory",
    "¿Qué sistema obtiene oxígeno del aire?",
    ["Digestive", "Circulatory"],
    systemInfo.respiratory.goal,
    systemInfo.respiratory.es,
  ],
  [
    "mixed",
    "Which system delivers oxygen and nutrients?",
    "Circulatory",
    "¿Qué sistema reparte oxígeno y nutrientes?",
    ["Digestive", "Respiratory"],
    "Blood delivers oxygen and nutrients around the body.",
    "La sangre reparte oxígeno y nutrientes por el cuerpo.",
  ],
  [
    "mixed",
    "What carries nutrients from the intestine around the body?",
    "Blood",
    "¿Qué transporta nutrientes desde el intestino?",
    ["Air", "Teeth"],
    "Nutrients enter the blood in the small intestine.",
    "Los nutrientes pasan a la sangre en el intestino delgado.",
  ],
  [
    "mixed",
    "Do food and air follow the same complete journey?",
    "No",
    "¿Siguen la comida y el aire el mismo recorrido completo?",
    ["Yes"],
    "Food goes towards the stomach. Air goes towards the lungs.",
    "La comida va hacia el estómago. El aire hacia los pulmones.",
  ],
  [
    "mixed",
    "Does food travel through the lungs?",
    "No",
    "¿La comida pasa por los pulmones?",
    ["Yes"],
    "Food follows the digestive journey, not the lungs.",
    "Los alimentos siguen el recorrido digestivo, no los pulmones.",
  ],
  [
    "mixed",
    "Which two supplies does blood deliver?",
    "Oxygen and nutrients",
    "¿Qué dos sustancias reparte la sangre?",
    ["Teeth and air tubes", "Bile and teeth"],
    "The three systems work as a team to supply the body.",
    "Los tres sistemas colaboran para abastecer al cuerpo.",
  ],
  [
    "mixed",
    "What should a blood delivery collect at the lungs?",
    "Oxygen",
    "¿Qué recoge la sangre en los pulmones?",
    ["Solid waste", "Bile"],
    "Oxygen moves from the lungs into the blood.",
    "El oxígeno pasa de los pulmones a la sangre.",
  ],
  [
    "mixed",
    "What should a blood delivery collect at the small intestine?",
    "Nutrients",
    "¿Qué recoge la sangre en el intestino delgado?",
    ["Teeth", "Air"],
    "Digested nutrients enter the blood here.",
    "Aquí los nutrientes digeridos entran en la sangre.",
  ],
  [
    "mixed",
    "Which organ keeps the delivery blood moving?",
    "Heart",
    "¿Qué órgano mantiene la sangre en movimiento?",
    ["Larynx", "Tongue"],
    "The heart pumps the blood.",
    "El corazón bombea la sangre.",
  ],
  [
    "mixed",
    "Which part helps both tasting and swallowing?",
    "Tongue",
    "¿Qué parte ayuda a saborear y tragar?",
    ["Heart", "Lungs"],
    word("tongue").definition,
    word("tongue").definitionEs,
  ],
  [
    "mixed",
    "Which healthy habit helps your teeth?",
    "Brushing them",
    "¿Qué hábito cuida los dientes?",
    ["Never cleaning them", "Skipping sleep"],
    "Brushing helps remove food and keeps teeth clean.",
    "Cepillarse ayuda a eliminar restos y mantener los dientes limpios.",
  ],
  [
    "mixed",
    "Which body part makes bile?",
    "Liver",
    "¿Qué órgano produce bilis?",
    ["Heart", "Trachea"],
    word("liver").definition,
    word("liver").definitionEs,
  ],
  [
    "mixed",
    "What happens to breathing during comfortable exercise?",
    "It usually gets faster",
    "¿Qué suele pasar con la respiración al moverse?",
    ["It stops completely", "It becomes digestion"],
    "Moving muscles need more oxygen.",
    "Los músculos que se mueven necesitan más oxígeno.",
  ],
  [
    "mixed",
    "Which healthy habit helps the body rest and grow?",
    "Getting enough sleep",
    "¿Qué hábito ayuda a descansar y crecer?",
    ["Never sleeping", "Skipping water"],
    habits[4].why,
    habits[4].whyEs,
  ],
];
facts.forEach(
  ([system, prompt, answer, es, wrong, explanation, explanationEs], i) => {
    add({
      id: `concept-${i}`,
      system,
      vocab: [],
      type: "choice",
      difficulty: 2,
      prompt,
      es,
      answer,
      options: [answer, ...wrong],
      explanation,
      explanationEs,
      objective: `concept:${i}`,
    });
    if (answer.split(" ").length <= 3 && !["Yes", "No"].includes(answer))
      add({
        id: `recall-${i}`,
        system,
        vocab: [],
        type: "concept",
        difficulty: 3,
        prompt: `${prompt} Write ${answer.split(" ").length === 1 ? "one word" : "a short answer"}.`,
        es,
        answer,
        explanation,
        explanationEs,
        objective: `concept:${i}`,
      });
  },
);
const statements: [Topic, string, boolean, string, string][] = [
  [
    "circulatory",
    "The heart pumps blood.",
    true,
    "The heart is our blood pump.",
    "El corazón bombea la sangre.",
  ],
  [
    "digestive",
    "Food travels through the lungs.",
    false,
    "Food travels through the digestive system, not the lungs.",
    "La comida recorre el sistema digestivo, no los pulmones.",
  ],
  [
    "respiratory",
    "The lungs help us breathe.",
    true,
    word("lungs").definition,
    word("lungs").definitionEs,
  ],
  [
    "circulatory",
    "Veins carry blood back to the heart.",
    true,
    word("veins").definition,
    word("veins").definitionEs,
  ],
  [
    "respiratory",
    "The stomach is part of the respiratory system.",
    false,
    "The stomach is part of the digestive system.",
    "El estómago pertenece al sistema digestivo.",
  ],
  [
    "respiratory",
    "The diaphragm helps us breathe.",
    true,
    word("diaphragm").definition,
    word("diaphragm").definitionEs,
  ],
  [
    "digestive",
    "The liver helps the digestive system.",
    true,
    "The liver makes bile to help digestion.",
    "El hígado produce bilis para ayudar a la digestión.",
  ],
  [
    "digestive",
    "Food passes through the pancreas.",
    false,
    "The pancreas helps digestion but food does not pass through it.",
    "El páncreas ayuda a digerir, pero la comida no pasa por él.",
  ],
  [
    "circulatory",
    "Human blood is blue inside veins.",
    false,
    "Human blood is always red.",
    "La sangre humana siempre es roja.",
  ],
  [
    "respiratory",
    "Inhaled air contains only oxygen.",
    false,
    "Air contains several gases.",
    "El aire contiene varios gases.",
  ],
  [
    "respiratory",
    "The diaphragm moves down when we inhale.",
    true,
    "The diaphragm moves down and the lungs expand.",
    "El diafragma baja y los pulmones se expanden.",
  ],
  [
    "mixed",
    "Blood carries oxygen and nutrients.",
    true,
    word("blood").definition,
    word("blood").definitionEs,
  ],
];
statements.forEach(([system, prompt, correct, explanation, explanationEs], i) =>
  add({
    id: `science-tf-${i}`,
    system,
    vocab: [],
    type: "truefalse",
    difficulty: 1,
    prompt,
    es: "¿Es verdadera o falsa esta afirmación?",
    answer: correct ? "True" : "False",
    options: ["True", "False"],
    explanation,
    explanationEs,
    objective: `understanding:${i}`,
  }),
);
export const questions = bank;
export const games = [
  [
    "feed",
    "Feed the Body",
    "Guide a snack through the food journey.",
    "digestive",
  ],
  [
    "air",
    "The Air Adventure",
    "Choose the path air takes to your lungs.",
    "respiratory",
  ],
  ["order", "Build the Journey", "Drag or tap the organs into order.", "mixed"],
  ["label", "Label the Body", "Place labels or write organ names.", "mixed"],
  ["find", "Find the Organ", "Find a body part by its name or job.", "mixed"],
  ["memory", "Memory Match", "Turn cards and find the pairs.", "mixed"],
  ["detective", "Vocabulary Detective", "Solve the body word clues.", "mixed"],
  ["spelling", "Spelling Lab", "Build, complete and write new words.", "mixed"],
  ["listen", "Listen and Find", "Use your ears to find the word.", "mixed"],
  [
    "breathe",
    "Breathe In, Breathe Out",
    "See your lungs and diaphragm move.",
    "respiratory",
  ],
  ["pump", "Heart Pump", "Send blood out and bring it back.", "circulatory"],
  [
    "deliver",
    "Deliver Oxygen & Nutrients",
    "Drive the blood delivery team.",
    "mixed",
  ],
  [
    "healthy",
    "Healthy or Unhealthy?",
    "Choose habits that care for your body.",
    "healthy",
  ],
  ["true", "True or False", "Investigate the science statements.", "mixed"],
  ["sort", "Which System?", "Sort organs into their body systems.", "mixed"],
  ["boss", "Doctor Challenge", "A friendly final mission with Buddy.", "mixed"],
] as const;
