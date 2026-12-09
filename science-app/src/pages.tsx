import { useState, useEffect, useMemo } from "react";
import { useApp } from "./context";
import { HabitPicture, Teamwork } from "./components/Concepts";
import { Anatomy, OrganIcon } from "./components/Anatomy";
import {
  Audio,
  Buddy,
  ProgressBar,
  Spanish,
  Star,
  speak,
} from "./components/shared";
import { QuestionCard } from "./components/QuestionCard";
import {
  adaptive,
  badges,
  makeExam,
  masteryCount,
  normalise,
  fresh,
} from "./learning/engine";
import {
  airJourney,
  foodJourney,
  games,
  habits,
  lessons,
  questions,
  shuffle,
  systemInfo,
  systems,
  vocabulary,
  word,
} from "./data/curriculum";
import type { Progress, Question, System } from "./types";
import { Quiz } from "./games/Quiz";
import { WordGame } from "./games/Activities";
import { initial } from "./learning/engine";
import { validate } from "./storage/progress";

export function Home() {
  const { p, go } = useApp();
  const next = systems.find((s) => !p.completed.includes("lesson-" + s));
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">A BIG ADVENTURE, INSIDE YOU</span>
          <h1>
            Hello, {p.name}!<br />
            Your body is <em>amazing.</em>
          </h1>
          <p>
            Ready to explore your amazing body? Meet your organs. Follow the
            food. Discover the magic of being you.
          </p>
          <div className="button-row">
            <button
              className="primary"
              onClick={() => go(next ? "lesson/" + next : "daily")}
            >
              Continue learning
            </button>
            <button className="secondary" onClick={() => go("lab")}>
              Explore my body
            </button>
          </div>
          <div className="hero-notes">
            <span>29 words to discover</span>
            <span>16 playful missions</span>
            <span>Made for curious minds</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit o1">
            <OrganIcon id="heart" />
          </div>
          <div className="orbit o2">
            <OrganIcon id="lungs" />
          </div>
          <div className="orbit o3">
            <OrganIcon id="stomach" />
          </div>
          <span className="spark s1">✦</span>
          <span className="spark s2">✧</span>
          <Buddy accessory={p.accessory} />
          <div className="speech-bubble">
            Small explorer.
            <br />
            <b>Big discoveries!</b>
          </div>
        </div>
      </section>
      <div className="stats-strip">
        <div>
          <b>{p.stars}</b>
          <span>Stars earned</span>
        </div>
        <div>
          <b>{p.completed.length}</b>
          <span>Missions completed</span>
        </div>
        <div>
          <b>
            {masteryCount(p)}
            <small> / 29</small>
          </b>
          <span>Words mastered</span>
        </div>
        <div>
          <b>{p.xp}</b>
          <span>Explorer XP</span>
        </div>
      </div>
      <ProgressBar
        label="Overall vocabulary learning"
        value={
          (vocabulary.reduce(
            (sum, v) => sum + (p.objectives["word:" + v.id]?.level || 0),
            0,
          ) /
            (29 * 4)) *
          100
        }
      />
      <div className="section-heading">
        <div>
          <p className="eyebrow">CHOOSE YOUR NEXT DISCOVERY</p>
          <h2>Three systems. One incredible you.</h2>
        </div>
        <span className="pill">Start anywhere</span>
      </div>
      <div className="system-cards">
        {systems.map((s, i) => (
          <article className={"system-card " + s} key={s}>
            <div className="card-top">
              <span className="chapter">
                0{i + 1} · {systemInfo[s].name}
              </span>
              <OrganIcon id={["stomach", "lungs", "heart"][i]} />
            </div>
            <h3>{systemInfo[s].title}</h3>
            <p>{systemInfo[s].goal}</p>
            <ProgressBar
              label="Lesson explored"
              value={Math.min(
                100,
                ((p.lessonSteps[s] || 0) / lessons[s].length) * 100,
              )}
            />
            <button className="card-button" onClick={() => go("lesson/" + s)}>
              Let’s explore
            </button>
            <div className="mini-links">
              <button onClick={() => go("practice/" + s)}>Practise</button>
              <button onClick={() => go("game/" + ["feed", "air", "pump"][i])}>
                Play
              </button>
              <button onClick={() => go("exams")}>Take a test</button>
            </div>
          </article>
        ))}
      </div>
      <div className="bottom-grid">
        <button className="daily-card" onClick={() => go("daily")}>
          <span className="medallion">✦</span>
          <div>
            <small>A LITTLE LEARNING, EVERY DAY</small>
            <h3>Your daily discovery</h3>
            <p>A {p.minutes}-minute adventure picked just for you.</p>
          </div>
          <b>Let’s go</b>
        </button>
        <button className="lab-card" onClick={() => go("games")}>
          <div>
            <small>LEARN THROUGH PLAY</small>
            <h3>The Game Zone</h3>
            <p>16 ways to put your knowledge into action.</p>
          </div>
          <span className="game-symbol">✣</span>
        </button>
      </div>
    </>
  );
}
export function Lesson({ system }: { system: System }) {
  const { p, setP, go, finish, attempt } = useApp();
  const steps = lessons[system];
  const [index, setIndex] = useState(
      Math.min(p.lessonSteps[system] || 0, steps.length - 1),
    ),
    [passed, setPassed] = useState(false),
    [quiz, setQuiz] = useState(false),
    [ended, setEnded] = useState(false);
  const step = steps[index];
  const getQuestion = () => {
    if (step.activity.includes("journey"))
      return questions.find((q) => q.id === `${system}-order`)!;
    const target =
      step.words.find(
        (id) =>
          word(id).organ &&
          step.activity.toLowerCase().includes(word(id).en.toLowerCase()),
      ) || step.words.find((id) => word(id).organ);
    if (target)
      return {
        ...questions.find((q) => q.id === target + "-image")!,
        id: `lesson-${system}-${index}`,
      };
    return questions.find(
      (q) => q.vocab.includes(step.words[0]) && q.type === "choice",
    )!;
  };
  if (quiz)
    return (
      <Quiz
        title="Explorer mini quiz"
        id={"lesson-" + system}
        items={adaptive(
          questions.filter((q) => q.system === system),
          p,
          5,
        )}
        onEnd={() => {
          setP((old) => ({
            ...old,
            lessonSteps: { ...old.lessonSteps, [system]: steps.length },
          }));
          setEnded(true);
          setQuiz(false);
        }}
      />
    );
  if (ended)
    return (
      <div className="panel">
        <h1>{systemInfo[system].title}: field notes</h1>
        <Anatomy layer={system} labels />
        <p>{systemInfo[system].goal}</p>
        {vocabulary
          .filter((w) => w.system === system)
          .map((w) => (
            <p key={w.id}>
              <b>{w.en}:</b> {w.definition}
            </p>
          ))}
        <div className="button-row no-print">
          <button className="primary" onClick={() => window.print()}>
            Print my summary
          </button>
          <button onClick={() => go("home")}>Back to adventures</button>
        </div>
      </div>
    );
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">{systemInfo[system].name}</span>
          <h1>{step.title}</h1>
        </div>
        <span>
          {index + 1} / {steps.length}
        </span>
      </div>
      <ProgressBar
        label="Lesson journey"
        value={(index / steps.length) * 100}
      />
      <div className="split panel lesson">
        {system === "circulatory" && index === 6 ? (
          <Teamwork />
        ) : (
          <Anatomy layer={system} selected={step.words[0]} labels />
        )}
        <div>
          <p className="lesson-text">{step.text}</p>
          <Audio text={step.text} p={p} />
          <Spanish key={index} text={step.es} p={p} />
          <div className="lesson-words">
            {step.words.map((id) => (
              <div key={id}>
                <b>{word(id).en}</b>
                <Audio text={word(id).en} p={p} />
              </div>
            ))}
          </div>
          <aside className="buddy-note">
            <Buddy small />
            <p>{step.activity}</p>
          </aside>
          {index === steps.length - 1 ? (
            <button className="primary" onClick={() => setQuiz(true)}>
              Start my mini quiz
            </button>
          ) : (
            <button
              className="primary"
              disabled={!passed}
              onClick={() => {
                setP((old) => ({
                  ...old,
                  lessonSteps: {
                    ...old.lessonSteps,
                    [system]: Math.max(old.lessonSteps[system] || 0, index + 1),
                  },
                }));
                setIndex(index + 1);
                setPassed(false);
              }}
            >
              Next discovery
            </button>
          )}
          {index > 0 && (
            <button
              className="text-button"
              onClick={() => {
                setIndex(index - 1);
                setPassed(false);
              }}
            >
              Previous discovery
            </button>
          )}
        </div>
      </div>
      {index < steps.length - 1 && (
        <QuestionCard
          key={index}
          q={getQuestion()}
          p={p}
          onAttempt={(good, hints) => attempt(getQuestion(), good, hints)}
          onDone={() => setPassed(true)}
        />
      )}
    </>
  );
}
export function GameMenu() {
  const { go, p } = useApp();
  return (
    <>
      <p className="eyebrow">PLAY IS A SUPERPOWER</p>
      <h1>The Game Zone</h1>
      <p>Choose your mission. Every game is unlocked, always.</p>
      <div className="game-grid">
        {games.map(([id, title, description, topic], i) => (
          <button
            key={id}
            className={"game-card " + topic}
            onClick={() => go("game/" + id)}
          >
            <div className="game-card-symbol">
              {i < 2 ? (
                <OrganIcon id={i === 0 ? "stomach" : "lungs"} />
              ) : (
                [
                  "✣",
                  "Aa",
                  "◎",
                  "▦",
                  "?",
                  "abc",
                  "♪",
                  "↕",
                  "♡",
                  "◉",
                  "✓",
                  "T/F",
                  "▥",
                  "✦",
                ][i - 2]
              )}
            </div>
            <small>
              MISSION {String(i + 1).padStart(2, "0")}
              {p.completed.includes(id) ? " · ✓ COMPLETED" : ""}
            </small>
            <h2>{title}</h2>
            <p>{description}</p>
          </button>
        ))}
      </div>
    </>
  );
}
export function Vocabulary() {
  const { p, setP, attempt, finish } = useApp();
  // Keep the selected study group stable while words are introduced or practised.
  const [filterSnapshot, setFilterSnapshot] = useState(p.objectives);
  const [filter, setFilter] = useState("all"),
    [mode, setMode] = useState("cards"),
    [index, setIndex] = useState(0),
    [flipped, setFlipped] = useState(false),
    [result, setResult] = useState("");
  const pool = vocabulary.filter((v) => {
    const m = filterSnapshot[`word:${v.id}`];
    return (
      filter === "all" ||
      filter === v.system ||
      (filter === "new" && !m) ||
      (filter === "difficult" && m && m.streak === 0 && m.incorrect > 0) ||
      (filter === "mastered" && m?.level === 4)
    );
  });
  const v = pool[index % Math.max(1, pool.length)];
  useEffect(() => {
    if (v)
      setP((old) =>
        old.objectives["word:" + v.id]
          ? old
          : {
              ...old,
              objectives: {
                ...old.objectives,
                ["word:" + v.id]: {
                  ...fresh(),
                  level: 1,
                  last: new Date().toISOString(),
                  next: new Date().toISOString(),
                },
              },
            },
      );
  }, [v?.id, setP]);
  const next = () => {
    const candidates = pool.filter((w) => w.id !== v.id);
    const review = adaptive(
      (candidates.length ? candidates : pool).map((w) =>
        questions.find((q) => q.id === w.id + "-write")!,
      ),
      p,
      1,
    )[0];
    setIndex(
      Math.max(
        0,
        pool.findIndex((w) => review.vocab.includes(w.id)),
      ),
    );
    setFlipped(false);
    setResult("");
  };
  const options = useMemo(
    () =>
      v
        ? shuffle([
            v,
            ...shuffle(vocabulary.filter((w) => w.id !== v.id)).slice(0, 3),
          ])
        : [],
    [v?.id],
  );
  const answer = (id: string) => {
    const good = id === v.id;
    const q = questions.find((q) => q.id === v.id + "-function")!;
    attempt(q, good, false, mode === "image-en" ? "image" : "choice");
    setResult(
      good
        ? `Correct! ${v.en}: ${v.definition}`
        : "Try again. Think about the picture or definition.",
    );
    if (good) finish("vocabulary-review");
  };
  return (
    <>
      <h1>Vocabulary Academy</h1>
      <p>Meet it. Hear it. Remember it. Write it.</p>
      <div className="toolbar">
        <label>
          Words
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setFilterSnapshot(p.objectives);
              setIndex(0);
              setResult("");
            }}
          >
            <option value="all">All 29 words</option>
            <option value="new">New words</option>
            <option value="difficult">Difficult words</option>
            <option value="mastered">Mastered words</option>
            {systems.map((s) => (
              <option key={s} value={s}>
                {systemInfo[s].name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Study mode
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setResult("");
            }}
          >
            <option value="cards">Flip flashcards</option>
            {p.language !== "english" && (
              <>
                <option value="en-es">English to Spanish</option>
                <option value="es-en">Spanish to English</option>
              </>
            )}
            <option value="image-en">Image to English</option>
            <option value="en-image">English to image</option>
            <option value="audio-image">Audio to image</option>
            <option value="definition">Definition to English</option>
            <option value="spelling">Spelling</option>
          </select>
        </label>
      </div>
      {!v ? (
        <div className="panel">No words in this group yet. Try All words.</div>
      ) : mode === "spelling" ? (
        <WordGame key={filter} words={pool} />
      ) : (
        <div className="panel vocabulary-panel">
          <span className="eyebrow">
            {systemInfo[v.system].name} · {(index % pool.length) + 1} OF{" "}
            {pool.length}
          </span>
          {mode === "cards" ? (
            <>
              <button
                className="flashcard"
                aria-label="Flip vocabulary card"
                onClick={() => setFlipped(!flipped)}
              >
                {flipped ? (
                  <>
                    <b>{p.language === "english" ? v.en : v.es}</b>
                    <span lang={p.language === "english" ? "en" : "es"}>
                      {p.language === "english" ? v.definition : v.definitionEs}
                    </span>
                    <small>Example: {v.example}</small>
                  </>
                ) : (
                  <>
                    <OrganIcon id={v.id} />
                    <h2>{v.en}</h2>
                    <p>{v.definition}</p>
                    <small>Tap to flip</small>
                  </>
                )}
              </button>
              <Audio text={`${v.en}. ${v.definition}. ${v.example}`} p={p} />
              <p>
                Mastery:{" "}
                {
                  [
                    "Not started",
                    "Introduced",
                    "Learning",
                    "Almost mastered",
                    "Mastered",
                  ][p.objectives["word:" + v.id]?.level || 0]
                }
              </p>
              <small>
                Mastery needs correct recall on several days and in different
                activities, including writing.
              </small>
            </>
          ) : (
            <>
              <h2>
                {mode === "audio-image"
                  ? "Listen and choose the picture"
                  : mode === "definition"
                    ? v.definition
                    : mode === "es-en"
                      ? v.es
                      : mode === "image-en"
                        ? "Which word matches this picture?"
                        : v.en}
              </h2>
              {mode === "image-en" && <OrganIcon id={v.id} />}
              <Audio text={mode === "definition" ? v.definition : v.en} p={p} />
              <div className="answers">
                {options.map((w) => (
                  <button
                    key={w.id}
                    disabled={result.startsWith("Correct")}
                    onClick={() => answer(w.id)}
                  >
                    {mode === "en-image" || mode === "audio-image" ? (
                      <OrganIcon id={w.id} />
                    ) : mode === "en-es" ? (
                      <span lang="es">{w.es}</span>
                    ) : (
                      w.en
                    )}
                  </button>
                ))}
              </div>
              <p role="status">{result}</p>
            </>
          )}
          <button className="primary" onClick={next}>
            Next word
          </button>
        </div>
      )}
    </>
  );
}
type ExamAnswer = {
  q: Question;
  value: string;
  correct: boolean;
  hints: boolean;
};
export function Exams() {
  const { p, setP, attempt, finish, go } = useApp();
  const [exam, setExam] = useState<1 | 2>(p.exam),
    [length, setLength] = useState(20),
    [mode, setMode] = useState("practice"),
    [items, setItems] = useState<Question[]>([]),
    [answers, setAnswers] = useState<ExamAnswer[]>([]),
    [results, setResults] = useState(false),
    [mistakes, setMistakes] = useState<Question[] | null>(null),
    [printAnswers, setPrintAnswers] = useState(false),
    [printExam, setPrintExam] = useState(false);
  const start = () => {
    setItems(makeExam(exam, length));
    setAnswers([]);
    setResults(false);
    setPrintExam(false);
    setPrintAnswers(false);
  };
  if (mistakes)
    return (
      <Quiz
        items={mistakes}
        id="exam-mistakes"
        title="Let’s learn from the tricky ones"
        onEnd={() => setMistakes(null)}
      />
    );
  if (printExam)
    return (
      <div className="print-exam panel">
        <div className="button-row no-print">
          <button className="primary" onClick={() => window.print()}>
            Print / Save PDF
          </button>
          <button onClick={() => setPrintAnswers(!printAnswers)}>
            {printAnswers
              ? "Show question paper"
              : "Show separate answer sheet"}
          </button>
          <button onClick={() => setPrintExam(false)}>Return</button>
        </div>
        <h1>
          My Body Adventure ·{" "}
          {printAnswers ? "Answer sheet" : "Practice exam " + exam}
        </h1>
        <p>
          Practice material based on the supplied curriculum. Not an official
          school exam.
        </p>
        {!printAnswers && (
          <p>Name: ____________________ Date: ______________</p>
        )}
        {items.map((q, i) => (
          <section className="print-question" key={q.id}>
            <h3>
              {i + 1}. {q.prompt}
            </h3>
            {printAnswers ? (
              <p>
                {q.answer}
                <br />
                {q.explanation}
              </p>
            ) : (
              <>
                {q.illustration && (
                  <Anatomy
                    layer={word(q.illustration).system}
                    selected={q.illustration}
                  />
                )}
                <p>{q.options && shuffle(q.options).join("   /   ")}</p>
                <p className="answer-line">
                  _________________________________________________
                </p>
              </>
            )}
          </section>
        ))}
      </div>
    );
  if (results) {
    const correct = answers.filter((a) => a.correct).length;
    const wrong = answers.filter((a) => !a.correct);
    return (
      <>
        <div className="panel celebration">
          <Buddy />
          <h1>Your science discoveries</h1>
          <div className="exam-score">
            {((correct / answers.length) * 10).toFixed(1)}
            <small> / 10</small>
          </div>
          <p>
            {correct} of {answers.length} correct. Mistakes show us what to
            explore next.
          </p>
          <p>This practice score is not a school result.</p>
          <div className="button-row no-print">
            <button
              className="primary"
              disabled={!wrong.length}
              onClick={() => setMistakes(wrong.map((a) => a.q))}
            >
              Practise only mistakes
            </button>
            <button onClick={start}>Generate another exam</button>
            <button
              onClick={() => {
                setPrintExam(true);
                setPrintAnswers(false);
              }}
            >
              Print exam & answers
            </button>
          </div>
        </div>
        <h2>Review by topic</h2>
        {["digestive", "respiratory", "circulatory", "healthy", "mixed"].map(
          (topic) => {
            const group = answers.filter((a) => a.q.system === topic);
            return group.length ? (
              <section className="panel" key={topic}>
                <h3>
                  {topic} · {group.filter((a) => a.correct).length}/
                  {group.length}
                </h3>
                {group.map((a, i) => (
                  <details key={i}>
                    <summary>
                      {a.correct ? "✓ Correct" : "Review"}: {a.q.prompt}
                    </summary>
                    <p>
                      Your answer: {a.value || "No answer"}
                      <br />
                      Expected: {a.q.answer}
                    </p>
                    <p>{a.q.explanation}</p>
                  </details>
                ))}
                <button
                  className="text-button"
                  onClick={() =>
                    go(
                      topic === "healthy"
                        ? "healthy"
                        : systems.includes(topic as System)
                          ? "practice/" + topic
                          : "daily",
                    )
                  }
                >
                  Recommended: practise {topic}
                </button>
              </section>
            ) : null;
          },
        )}
      </>
    );
  }
  if (items.length) {
    const q = items[answers.length];
    return (
      <>
        <div className="section-heading">
          <h1>
            Exam {exam} ·{" "}
            {mode === "real" ? "Real exam simulation" : mode + " mode"}
          </h1>
          <span>
            {answers.length + 1}/{items.length}
          </span>
        </div>
        <p>
          {mode === "real"
            ? "English only. No hints or feedback until the end. Take your time."
            : "Take your time. You can learn from feedback as you go."}
        </p>
        <ProgressBar
          label="Exam progress"
          value={(answers.length / items.length) * 100}
        />
        <QuestionCard
          key={answers.length}
          q={q}
          p={mode === "study" ? p : { ...p, language: "english" }}
          exam={mode === "real"}
          english={mode !== "study"}
          onAttempt={
            mode === "real"
              ? undefined
              : (good, hints) => attempt(q, good, hints)
          }
          onDone={(value, correct, hints) => {
            if (mode === "real") attempt(q, correct, false);
            const next = [...answers, { q, value, correct, hints }];
            setAnswers(next);
            if (next.length === items.length) {
              const score = next.filter((a) => a.correct).length;
              finish("exam-" + exam, score, next.length);
              setP((old) => ({
                ...old,
                exams: [
                  {
                    date: new Date().toISOString(),
                    exam,
                    score,
                    total: next.length,
                  },
                  ...old.exams,
                ].slice(0, 50),
              }));
              setResults(true);
            }
          }}
        />
        <button
          className="text-button"
          onClick={() => {
            if (
              window.confirm(
                "Leave this unfinished exam? Answers in this exam will not be saved as an exam result.",
              )
            )
              setItems([]);
          }}
        >
          Leave exam
        </button>
      </>
    );
  }
  return (
    <>
      <p className="eyebrow">FEEL READY, ONE STEP AT A TIME</p>
      <h1>Exam Practice</h1>
      <p>
        Practise remembering, understanding and writing. These are practice
        papers, not official school exams.
      </p>
      <div className="panel exam-setup">
        <label>
          Choose your exam
          <select
            value={exam}
            onChange={(e) => setExam(+e.target.value as 1 | 2)}
          >
            <option value={1}>Exam 1 · Digestive & respiratory systems</option>
            <option value={2}>Exam 2 · Circulatory & general revision</option>
          </select>
        </label>
        <label>
          How would you like to practise?
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="study">
              Study · translations, hints & feedback
            </option>
            <option value="practice">
              Practice · English, hints & feedback
            </option>
            <option value="real">
              Real exam · English, results at the end
            </option>
          </select>
        </label>
        <label>
          Question count
          <select value={length} onChange={(e) => setLength(+e.target.value)}>
            <option value={10}>Short · 10 questions</option>
            <option value={20}>Standard · 20 questions</option>
            <option value={30}>Complete · 30 questions</option>
          </select>
        </label>
        <p>At least 30% of each paper asks you to write an answer.</p>
        <div className="button-row">
          <button className="primary" onClick={start}>
            Start my exam
          </button>
          <button
            className="secondary"
            onClick={() => {
              setItems(makeExam(exam, length));
              setPrintExam(true);
            }}
          >
            Generate printable paper
          </button>
        </div>
      </div>
    </>
  );
}
export function Daily() {
  const { p } = useApp();
  const [items] = useState(() => {
    const pool = questions.filter((q) =>
      p.exam === 1 ? ["digestive", "respiratory"].includes(q.system) : true,
    );
    const choose = (test: (q: Question) => boolean, n = 1) =>
      adaptive(pool.filter(test), p, n);
    const selected = [
      ...choose((q) => q.id.endsWith("-function")),
      ...choose((q) => q.type === "image"),
      ...choose((q) => q.type === "write"),
      ...choose((q) => q.id.startsWith("concept-")),
      ...choose((q) => q.type === "order"),
    ];
    if (p.minutes > 5)
      selected.push(
        ...adaptive(
          pool.filter((q) => !selected.includes(q)),
          p,
          p.minutes === 15 ? 5 : 3,
        ),
      );
    return selected;
  });
  return (
    <>
      <aside className="hint">
        Your {p.minutes}-minute discovery · Preparing for Exam {p.exam}. No
        timer, no lost rewards if you miss a day.
      </aside>
      <Quiz items={items} id="daily" title="Your daily discovery" />
    </>
  );
}
export function Healthy() {
  const { p, go } = useApp();
  return (
    <>
      <h1>Small habits, happy body</h1>
      <p>Five habits from your school curriculum.</p>
      <div className="habit-grid">
        {habits.map((h, i) => (
          <article className="panel" key={h.id}>
            <HabitPicture id={h.id} />
            <h2>{h.en}</h2>
            <p>{h.why}</p>
            <Audio text={`${h.en}. ${h.why}`} p={p} />
            <Spanish text={`${h.es}. ${h.whyEs}`} p={p} />
          </article>
        ))}
      </div>
      <div className="button-row">
        <button className="primary" onClick={() => go("game/healthy")}>
          Play the habits game
        </button>
        <button className="secondary" onClick={() => go("home-science")}>
          Try science at home
        </button>
      </div>
    </>
  );
}
export function HomeScience() {
  const { p, setP } = useApp();
  return (
    <>
      <h1>Science at Home</h1>
      <section className="panel">
        <h2>My pulse and breathing</h2>
        <p>
          Explore with an adult. Sit quietly and notice your breathing. An adult
          can help you feel your pulse gently at your wrist.
        </p>
        <p>
          If comfortable, walk or march gently for a short time. Stop if you
          feel uncomfortable. Sit down and notice what changed.
        </p>
        <p>
          This is an observation activity, not a medical assessment. You do not
          need to count beats or aim for a number.
        </p>
        {[
          "How does my heart beat before moving?",
          "How does my heart beat afterwards?",
          "Do I breathe faster?",
          "What did I learn?",
        ].map((q, i) => (
          <label key={q}>
            {q}
            <textarea
              value={p.observations[i] || ""}
              onChange={(e) =>
                setP((old) => ({
                  ...old,
                  observations: {
                    ...old.observations,
                    [i]: e.target.value.slice(0, 1000),
                  },
                }))
              }
            />
          </label>
        ))}
        <p className="hint">
          Working muscles need more oxygen. Breathing and the heartbeat usually
          become faster.
        </p>
      </section>
      <h2>Watch together</h2>
      <p>
        Watch the videos recommended by your school with an adult. Videos open
        only when you choose a link.
      </p>
      {[
        ["Digestive System | The Dr. Binocs Show", "https://www.youtube.com/watch?v=ZBZWgrfZFbU"],
        ["Respiratory System | The Dr. Binocs Show", "https://www.youtube.com/watch?v=mOKmjYwfDGU"],
        ["Circulatory System for Kids | Learn how blood travels through the body", "https://www.youtube.com/watch?v=Dw0WO2XZ5fM"],
      ].map(([title,url]) => (
        <a
          className="video-link"
          key={title}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch: {title}
        </a>
      ))}
    </>
  );
}
export function Achievements() {
  const { p, setP } = useApp();
  return (
    <>
      <h1>Your explorer collection</h1>
      <p>Keep every star you earn. All learning activities are always open.</p>
      <div className="badge-grid">
        {badges(p).map(([name, earned]) => (
          <article
            key={name}
            className={"panel badge " + (earned ? "earned" : "")}
          >
            <div>{earned ? "✦" : "✧"}</div>
            <h2>{name}</h2>
            <p>
              {earned
                ? "Earned. Well done!"
                : "Keep exploring to earn this badge."}
            </p>
          </article>
        ))}
      </div>
      <h2>Dress Doctor Buddy</h2>
      <div className="accessories">
        {[
          ["none", 0],
          ["bow", 50],
          ["glasses", 150],
          ["crown", 300],
        ].map(([name, xp]) => (
          <button
            key={name}
            disabled={p.xp < Number(xp)}
            aria-pressed={p.accessory === name}
            onClick={() => setP((old) => ({ ...old, accessory: String(name) }))}
          >
            <Buddy accessory={String(name)} />
            {name} · {xp} XP
          </button>
        ))}
      </div>
    </>
  );
}
export function Parent() {
  const { p, setP, go } = useApp();
  const [message, setMessage] = useState("");
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(p, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-body-adventure-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const difficult = Object.entries(p.objectives)
    .filter(([, m]) => m.incorrect > 0)
    .sort((a, b) => b[1].incorrect - a[1].incorrect)
    .slice(0, 8);
  return (
    <>
      <h1>Parent dashboard</h1>
      <p>
        Progress is stored only in this browser. Export a backup to move it to
        another device.
      </p>
      <div className="stats-strip">
        <div>
          <b>{Math.round(p.seconds / 60)}</b>
          <span>Active study minutes</span>
        </div>
        <div>
          <b>{p.history.length}</b>
          <span>Activities recorded</span>
        </div>
        <div>
          <b>{masteryCount(p)}/29</b>
          <span>Words mastered</span>
        </div>
      </div>
      <section className="panel">
        <h2>Learning settings</h2>
        <div className="settings-grid">
          <label>
            Student name
            <input
              value={p.name}
              maxLength={40}
              onChange={(e) => setP({ ...p, name: e.target.value })}
            />
          </label>
          <label>
            Preparing for
            <select
              value={p.exam}
              onChange={(e) => setP({ ...p, exam: +e.target.value as 1 | 2 })}
            >
              <option value={1}>Exam 1 · Digestive & respiratory</option>
              <option value={2}>Exam 2 · Circulatory & revision</option>
            </select>
          </label>
          <label>
            Daily study session
            <select
              value={p.minutes}
              onChange={(e) => setP({ ...p, minutes: +e.target.value })}
            >
              {[5, 10, 15].map((n) => (
                <option key={n} value={n}>
                  {n} minutes
                </option>
              ))}
            </select>
          </label>
          <label>
            Language support
            <select
              value={p.language}
              onChange={(e) =>
                setP({ ...p, language: e.target.value as Progress["language"] })
              }
            >
              <option value="help">English with Spanish help</option>
              <option value="bilingual">Bilingual learning</option>
              <option value="english">English only</option>
            </select>
          </label>
          <label>
            Preferred English voice
            <select
              value={p.voice}
              onChange={(e) =>
                setP({ ...p, voice: e.target.value as Progress["voice"] })
              }
            >
              <option value="en-GB">British English</option>
              <option value="en-US">American English</option>
            </select>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={p.sound}
              onChange={(e) => setP({ ...p, sound: e.target.checked })}
            />
            Celebration sounds
          </label>
        </div>
        <p>
          Available voices depend on the device. Some voices need internet. No
          microphone is used.
        </p>
      </section>
      <section className="panel">
        <h2>Progress & estimated readiness</h2>
        {systems.map((s) => {
          const words = vocabulary.filter((v) => v.system === s);
          const score =
            (words.reduce(
              (n, w) => n + (p.objectives[`word:${w.id}`]?.level || 0),
              0,
            ) /
              (words.length * 4)) *
            100;
          return (
            <ProgressBar key={s} label={systemInfo[s].name} value={score} />
          );
        })}
        <p>
          These estimates reflect practice mastery, not actual school results.
        </p>
        <h3>Recommended next activity</h3>
        <button className="primary" onClick={() => go("daily")}>
          Adaptive daily revision
        </button>
        <h3>Difficult concepts and words</h3>
        {difficult.length ? (
          <ul>
            {difficult.map(([id, m]) => (
              <li key={id}>
                {id.replace(/^(word|organ|function):/, "").replace(/-/g, " ")} ·{" "}
                {m.incorrect} mistakes · next review {m.next.slice(0, 10)}
              </li>
            ))}
          </ul>
        ) : (
          <p>No difficult concepts recorded yet.</p>
        )}
      </section>
      <section className="panel">
        <h2>Vocabulary mastery</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Word</th>
                <th>Mastery</th>
                <th>Attempts</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {vocabulary.map((v) => {
                const m = p.objectives[`word:${v.id}`];
                return (
                  <tr key={v.id}>
                    <td>{v.en}</td>
                    <td>
                      {
                        [
                          "Not started",
                          "Introduced",
                          "Learning",
                          "Almost mastered",
                          "Mastered",
                        ][m?.level || 0]
                      }
                    </td>
                    <td>{m?.attempts || 0}</td>
                    <td>{m?.next.slice(0, 10) || "Ready to explore"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <div className="split">
        <section className="panel">
          <h2>Recent exam scores</h2>
          {p.exams.length ? (
            p.exams.slice(0, 10).map((e, i) => (
              <p key={i}>
                {e.date.slice(0, 10)} · Exam {e.exam}: {e.score}/{e.total} (
                {((e.score / e.total) * 10).toFixed(1)}/10)
              </p>
            ))
          ) : (
            <p>No exams completed yet.</p>
          )}
        </section>
        <section className="panel">
          <h2>Study history</h2>
          {p.history.slice(0, 15).map((h, i) => (
            <p key={i}>
              {h.date.slice(0, 10)} · {h.activity}: {h.score}/{h.total}
            </p>
          ))}
          {!p.history.length && <p>Your discoveries will appear here.</p>}
        </section>
      </div>
      <section className="panel">
        <h2>Backups & printouts</h2>
        <div className="button-row">
          <button className="primary" onClick={exportData}>
            Export progress JSON
          </button>
          <label className="file-label">
            Import progress
            <input
              type="file"
              accept="application/json,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  if (file.size > 2e6)
                    throw new Error("This backup is too large.");
                  const data = validate(JSON.parse(await file.text()));
                  if (
                    window.confirm(
                      "Replace this device’s progress with the selected backup?",
                    )
                  ) {
                    setP(data);
                    setMessage("Backup imported.");
                  }
                } catch (error) {
                  setMessage(
                    error instanceof Error
                      ? error.message
                      : "Could not import that file.",
                  );
                }
                e.target.value = "";
              }}
            />
          </label>
          <button onClick={() => window.print()}>Print study summary</button>
          <button onClick={() => go("print")}>Printable resources</button>
          <button onClick={() => go("exams")}>Generate printable exam</button>
          <button
            className="danger"
            onClick={() => {
              if (
                window.confirm(
                  "Reset all local progress, stars and settings? Export a backup first if you want to keep them.",
                )
              ) {
                setP(initial());
                setMessage("Progress reset.");
              }
            }}
          >
            Reset progress
          </button>
        </div>
        <p role="status">{message}</p>
      </section>
    </>
  );
}
export function Printables() {
  const [type, setType] = useState("digestive"),
    [labels, setLabels] = useState(true);
  return (
    <>
      <div className="no-print">
        <h1>Your printable explorer kit</h1>
        <div className="toolbar">
          <label>
            Resource
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {systems.map((s) => (
                <option key={s} value={s}>
                  {systemInfo[s].name} summary
                </option>
              ))}
              <option value="vocab">Complete vocabulary</option>
              <option value="healthy">Healthy habits</option>
              <option value="diagram">All-system body diagram</option>
              <option value="cuts">Cut-out word labels</option>
              <option value="food">Food journey ordering</option>
              <option value="air">Air journey ordering</option>
            </select>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={labels}
              onChange={(e) => setLabels(e.target.checked)}
            />
            Show diagram labels
          </label>
          <button className="primary" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
        </div>
      </div>
      <section className="print-resource panel">
        <h2>
          My Body Adventure ·{" "}
          {type === "vocab"
            ? "Vocabulary"
            : type === "healthy"
              ? "Healthy habits"
              : type === "cuts"
                ? "Cut-out labels"
                : type === "diagram"
                  ? "My body"
                  : type === "food"
                    ? "The food journey"
                    : type === "air"
                      ? "The air journey"
                      : systemInfo[type as System].name}
        </h2>
        {systems.includes(type as System) ? (
          <>
            <Anatomy layer={type as System} labels={labels} />
            <p>{systemInfo[type as System].goal}</p>
            {vocabulary
              .filter((v) => v.system === type)
              .map((v) => (
                <p key={v.id}>
                  <b>{v.en}</b> · {v.es}
                  <br />
                  {v.definition}
                </p>
              ))}
          </>
        ) : type === "diagram" ? (
          <>
            <Anatomy layer="all" labels={labels} />
            <p>Diagram colours are simplified. Human blood is always red.</p>
          </>
        ) : type === "vocab" ? (
          <table>
            <thead>
              <tr>
                <th>English</th>
                <th>Español</th>
                <th>Function</th>
              </tr>
            </thead>
            <tbody>
              {vocabulary.map((v) => (
                <tr key={v.id}>
                  <td>{v.en}</td>
                  <td>{v.es}</td>
                  <td>{v.definition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : type === "healthy" ? (
          habits.map((h) => (
            <p key={h.id}>
              <b>
                {h.en} · {h.es}
              </b>
              <br />
              {h.why}
            </p>
          ))
        ) : type === "cuts" ? (
          <div className="cut-labels">
            {vocabulary.map((v) => (
              <span key={v.id}>{v.en}</span>
            ))}
          </div>
        ) : (
          <>
            <p>Cut out the cards. Put them in the correct order.</p>
            <div className="cut-labels">
              {shuffle(type === "food" ? foodJourney : airJourney).map((id) => (
                <span key={id}>
                  <OrganIcon id={id} />
                  {word(id).en}
                </span>
              ))}
            </div>
            <p>1. ____________ 2. ____________ 3. ____________</p>
            <p>4. ____________ 5. ____________ 6. ____________</p>
          </>
        )}
      </section>
    </>
  );
}
