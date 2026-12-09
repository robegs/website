import { useEffect, useState } from "react";
import { useApp } from "../context";
import { Anatomy, OrganIcon } from "../components/Anatomy";
import { Audio, Buddy, Spanish, speak } from "../components/shared";
import { QuestionCard } from "../components/QuestionCard";
import {
  airJourney,
  foodJourney,
  questions,
  vocabulary,
  word,
  shuffle,
  systemInfo,
  systems,
  habits,
} from "../data/curriculum";
import { adaptive, normalise, distance } from "../learning/engine";
import type { Question, System, Word } from "../types";
import { Quiz } from "./Quiz";
function objective(v: Word, type: Question["type"] = "choice"): Question {
  return {
    id: "game-" + v.id,
    system: v.system,
    vocab: [v.id],
    type,
    difficulty: 1,
    prompt: v.definition,
    es: v.definitionEs,
    answer: v.en,
    explanation: v.definition,
    explanationEs: v.definitionEs,
    objective: `word:${v.id}`,
  };
}
function Done({ id, again }: { id: string; again: () => void }) {
  const { go } = useApp();
  return (
    <div className="panel celebration">
      <Buddy />
      <h2>Brilliant exploring!</h2>
      <p>
        You completed this mission. Your progress has been saved on this device.
      </p>
      <div className="button-row">
        <button className="primary" onClick={again}>
          Play again
        </button>
        <button className="secondary" onClick={() => go("games")}>
          Game Zone
        </button>
      </div>
      <small>
        {id === "feed"
          ? "Nutrients entered the blood at the small intestine. Waste continued to the large intestine and rectum."
          : id === "air"
            ? "Oxygen enters the blood in the lungs. Carbon dioxide leaves the blood and is breathed out. Air is a mixture of gases."
            : ""}
      </small>
    </div>
  );
}
export function JourneyGame({ air = false }: { air?: boolean }) {
  const { p, attempt, finish } = useApp();
  const route = air ? airJourney : foodJourney;
  const [step, setStep] = useState(-1),
    [snack, setSnack] = useState("Apple"),
    [message, setMessage] = useState(""),
    [moving, setMoving] = useState(false);
  const [options, setOptions] = useState(() => shuffle(route));
  const select = (id: string) => {
    if (moving) return;
    const correct = id === route[step];
    const v = word(route[step]);
    attempt(
      {
        ...objective(v),
        objective: `journey:${air ? "respiratory" : "digestive"}`,
      },
      correct,
    );
    if (!correct) {
      setMessage(
        `Try again. ${step === 0 ? "Start where " + (air ? "air" : "food") + " enters." : "Think about what comes after " + word(route[step - 1]).en + "."}`,
      );
      return;
    }
    setMoving(true);
    setMessage(v.definition);
  };
  if (step === route.length)
    return (
      <Done
        id={air ? "air" : "feed"}
        again={() => {
          setStep(-1);
          setMessage("");
          setOptions(shuffle(route));
        }}
      />
    );
  return (
    <>
      <h1>{air ? "The Air Adventure" : "Feed the Body"}</h1>
      <p>
        {air
          ? "Guide a breath through the airways."
          : "Choose your snack. Help it follow the food journey."}
      </p>
      {step < 0 ? (
        <div className="panel journey-start">
          <Anatomy layer={air ? "respiratory" : "digestive"} />
          {!air && (
            <label>
              Pick a snack
              <select value={snack} onChange={(e) => setSnack(e.target.value)}>
                <option>Apple</option>
                <option>Sandwich</option>
                <option>Carrot</option>
              </select>
            </label>
          )}
          <button className="primary" onClick={() => setStep(0)}>
            Start {air ? "the air" : snack.toLowerCase() + "’s"} adventure
          </button>
        </div>
      ) : (
        <div className="split panel">
          <div className="animated-route">
            <Anatomy
              layer={air ? "respiratory" : "digestive"}
              selected={route[Math.max(0, step - (moving ? 0 : 1))]}
              journeyStep={moving ? step : Math.max(0, step - 1)}
              labels
            />
          </div>
          <div>
            <span className="eyebrow">STOP {step + 1} OF 6</span>
            <h2>
              {step === 0
                ? "Where does " + (air ? "air" : "food") + " go first?"
                : "Where does " +
                  (air ? "air" : "food") +
                  " go after the " +
                  word(route[step - 1]).en.toLowerCase() +
                  "?"}
            </h2>
            <div className="answers">
              {options.map((id) => (
                <button key={id} disabled={moving} onClick={() => select(id)}>
                  {word(id).en}
                </button>
              ))}
            </div>
            <p role="status">{message}</p>
            {moving && (
              <>
                <OrganIcon id={route[step]} />
                <Audio text={word(route[step]).definition} p={p} />
                <button
                  className="primary"
                  onClick={() => {
                    if (step === 5) finish(air ? "air" : "feed", 6, 6);
                    setStep(step + 1);
                    setMoving(false);
                    setMessage("");
                    setOptions(shuffle(route));
                  }}
                >
                  Travel to the next stop
                </button>
              </>
            )}
            {!air && (
              <aside className="hint">
                The liver and pancreas are helpers, not stops on this journey.
              </aside>
            )}
          </div>
        </div>
      )}
    </>
  );
}
export function BodyLab({ game }: { game?: "find" | "label" }) {
  const { p, setP, attempt, finish } = useApp();
  const [layer, setLayer] = useState<System | "all">("digestive"),
    [mode, setMode] = useState(game || "explore"),
    [difficulty, setDifficulty] = useState("easy"),
    [selected, setSelected] = useState("stomach"),
    [target, setTarget] = useState("stomach"),
    [typed, setTyped] = useState(""),
    [chosen, setChosen] = useState(""),
    [message, setMessage] = useState(""),
    [count, setCount] = useState(0),
    [functionClue, setFunctionClue] = useState(false);
  const organs = vocabulary.filter(
    (v) => v.organ && (layer === "all" || v.system === layer),
  );
  const v = word(selected),
    targetWord = word(target);
  const placed = p.lapbook[layer] || [];
  const next = () => {
    setTarget(shuffle(organs.filter((w) => w.id !== target))[0].id);
    setTyped("");
    setChosen("");
    setMessage("");
  };
  const mark = (id: string) => {
    const wanted = mode === "lapbook" ? chosen : target;
    if (!wanted) {
      setMessage("Choose an organ label first.");
      return;
    }
    const good = id === wanted;
    attempt(
      { ...objective(word(wanted)), objective: `organ:${wanted}` },
      good,
      false,
      difficulty === "hard" ? "write" : "image",
    );
    setMessage(
      good
        ? `You found it! ${word(wanted).definition}`
        : "Not quite. Look at its position and try again.",
    );
    if (good) {
      setSelected(wanted);
      setCount((n) => n + 1);
      if (mode === "lapbook") {
        const updated = [...new Set([...placed, wanted])];
        setP((old) => ({
          ...old,
          lapbook: { ...old.lapbook, [layer]: updated },
        }));
        setChosen("");
        if (updated.length === organs.length)
          finish("lapbook-" + layer, updated.length, updated.length);
      } else if ((count + 1) % 5 === 0) finish(game || "body-lab", 5, 5);
    }
  };
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">MY BODY LAB</p>
          <h1>
            {game === "find"
              ? "Find the Organ"
              : game === "label"
                ? "Label the Body"
                : "Your amazing inside story"}
          </h1>
        </div>
        <button className="secondary" onClick={() => window.print()}>
          Print diagram
        </button>
      </div>
      <div className="toolbar no-print">
        <label>
          Layer
          <select
            value={layer}
            onChange={(e) => {
              const s = e.target.value as System | "all";
              setLayer(s);
              const w = vocabulary.find(
                (v) => v.organ && (s === "all" || v.system === s),
              )!;
              setSelected(w.id);
              setTarget(w.id);
              setMessage("");
              setChosen("");
            }}
          >
            {systems.map((s) => (
              <option key={s} value={s}>
                {systemInfo[s].name}
              </option>
            ))}
            <option value="all">All systems</option>
          </select>
        </label>
        <label>
          Mode
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setMessage("");
            }}
          >
            <option value="explore">Explore with labels</option>
            <option value="find">Challenge: find the organ</option>
            <option value="label">Label the body</option>
            <option value="lapbook">Build my lapbook</option>
            <option value="blank">Print without labels</option>
          </select>
        </label>
        {mode === "label" && (
          <label>
            Difficulty
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="easy">Easy · Spanish hints</option>
              <option value="medium">Medium · English bank</option>
              <option value="hard">Hard · write it</option>
            </select>
          </label>
        )}
        {mode === "find" && (
          <label className="check">
            <input
              type="checkbox"
              checked={functionClue}
              onChange={(e) => setFunctionClue(e.target.checked)}
            />
            Use function clues
          </label>
        )}
      </div>
      <div className="split panel">
        <div>
          <Anatomy
            layer={layer}
            selected={mode === "label" ? target : selected}
            labels={
              mode === "explore" ||
              (mode === "lapbook" && placed.length === organs.length)
            }
            placed={mode === "lapbook" ? placed : undefined}
            hidden={mode !== "explore"}
            onSelect={
              mode === "blank"
                ? undefined
                : (id) =>
                    mode === "find" || mode === "lapbook"
                      ? mark(id)
                      : setSelected(id)
            }
          />
          <small>
            Front view. Your left is the body’s right. Diagram colours simplify
            the systems.
          </small>
        </div>
        <div className="no-print">
          {mode === "explore" ? (
            <>
              <span className="eyebrow">TAP AN ORGAN TO EXPLORE</span>
              <OrganIcon id={v.id} />
              <h2>{v.en}</h2>
              <p>{v.definition}</p>
              <Audio text={`${v.en}. ${v.definition}`} p={p} />
              <Spanish text={`${v.es}. ${v.definitionEs}`} p={p} />
            </>
          ) : mode === "blank" ? (
            <p>Ready to print a body diagram without labels.</p>
          ) : (
            <>
              <h2>
                {mode === "find"
                  ? functionClue
                    ? `Find the organ: ${targetWord.definition}`
                    : `Find the ${targetWord.en.toLowerCase()}.`
                  : mode === "lapbook"
                    ? "Build your digital lapbook"
                    : "Name the highlighted organ"}
              </h2>
              {mode === "label" &&
                difficulty === "easy" &&
                p.language !== "english" && (
                  <p lang="es">Pista: {targetWord.es}</p>
                )}
              {mode === "label" && difficulty === "hard" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    mark(
                      normalise(typed) === normalise(targetWord.en)
                        ? target
                        : "wrong",
                    );
                  }}
                >
                  <label>
                    English name
                    <input
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      spellCheck={false}
                    />
                  </label>
                  <button className="primary">Check label</button>
                </form>
              ) : mode === "label" ? (
                <div className="word-bank">
                  {organs.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => mark(w.id)}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", w.id)
                      }
                    >
                      {w.en}
                    </button>
                  ))}
                  <div
                    className="drop-label"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      mark(e.dataTransfer.getData("text/plain"));
                    }}
                  >
                    Drop a label here for the highlighted organ
                  </div>
                </div>
              ) : mode === "lapbook" ? (
                <>
                  <p>
                    Choose an organ, then tap its matching outline or numbered
                    target. Labels are added with each correct placement.
                  </p>
                  <div className="word-bank">
                    {organs.map((w) => (
                      <button
                        key={w.id}
                        disabled={placed.includes(w.id)}
                        className={chosen === w.id ? "chosen" : ""}
                        draggable
                        onDragStart={(e) => {
                          setChosen(w.id);
                          e.dataTransfer.setData("text/plain", w.id);
                        }}
                        onClick={() => setChosen(w.id)}
                      >
                        {placed.includes(w.id) ? "✓ " : ""}
                        {w.en}
                      </button>
                    ))}
                  </div>
                  <p>
                    {placed.length} / {organs.length} organs placed
                  </p>
                </>
              ) : null}
              <p role="status" className="feedback">
                {message}
              </p>
              {mode !== "lapbook" && (
                <button className="primary" onClick={next}>
                  Next organ
                </button>
              )}
            </>
          )}
          {mode === "find" || mode === "lapbook" ? (
            <div className="target-grid">
              <p>Small targets? Use these enlarged body-part tiles.</p>
              {organs.map((w, i) => (
                <button
                  key={w.id}
                  aria-label={`Target ${i + 1}`}
                  onClick={() => mark(w.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const organ = e.dataTransfer.getData("text/plain");
                    if (organ === w.id) {
                      setChosen(organ);
                      const updated = [...new Set([...placed, organ])];
                      setP((old) => ({
                        ...old,
                        lapbook: { ...old.lapbook, [layer]: updated },
                      }));
                      attempt(
                        { ...objective(w), objective: `organ:${w.id}` },
                        true,
                      );
                      setMessage(`Placed ${w.en}.`);
                      if (updated.length === organs.length)
                        finish(
                          "lapbook-" + layer,
                          updated.length,
                          updated.length,
                        );
                    } else setMessage("Try another target.");
                  }}
                >
                  <span>{i + 1}</span>
                  <span aria-hidden="true">
                    <OrganIcon id={w.id} />
                  </span>
                  {mode === "lapbook" && placed.includes(w.id) && <b>{w.en}</b>}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
export function MemoryGame() {
  const { p, attempt, finish } = useApp();
  const [kind, setKind] = useState(
      p.language === "english" ? "function" : "translation",
    ),
    [size, setSize] = useState(4),
    [seed, setSeed] = useState(0),
    [open, setOpen] = useState<number[]>([]),
    [matched, setMatched] = useState<string[]>([]),
    [message, setMessage] = useState("");
  const [cards, setCards] = useState(() => makeCards(4));
  function makeCards(n: number) {
    return shuffle(
      shuffle(vocabulary.filter((w) => w.organ))
        .slice(0, n)
        .flatMap((w) => [
          { w, side: 0 },
          { w, side: 1 },
        ]),
    );
  }
  const reset = (n = size) => {
    setCards(makeCards(n));
    setOpen([]);
    setMatched([]);
    setMessage("");
    setSeed(seed + 1);
  };
  const turn = (i: number) => {
    if (
      open.length === 2 ||
      open.includes(i) ||
      matched.includes(cards[i].w.id)
    )
      return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      const good = cards[next[0]].w.id === cards[i].w.id;
      attempt(objective(cards[i].w), good);
      setMessage(
        good
          ? "A matching pair!"
          : "Different cards. Remember their positions, then turn them back.",
      );
      if (good) {
        const done = [...matched, cards[i].w.id];
        setMatched(done);
        setOpen([]);
        if (done.length === size) finish("memory", size, size);
      }
    }
  };
  return (
    <>
      <h1>Memory Match</h1>
      <div className="toolbar">
        <label>
          Match
          <select
            value={kind}
            onChange={(e) => {
              setKind(e.target.value);
              reset();
            }}
          >
            {p.language !== "english" && (
              <option value="translation">English + Spanish</option>
            )}
            <option value="image">English + illustration</option>
            <option value="function">English + function</option>
            <option value="image-function">Illustration + function</option>
          </select>
        </label>
        <label>
          Board
          <select
            value={size}
            onChange={(e) => {
              setSize(+e.target.value);
              reset(+e.target.value);
            }}
          >
            <option value={4}>4 pairs</option>
            <option value={6}>6 pairs</option>
            <option value={8}>8 pairs</option>
          </select>
        </label>
        <button onClick={() => reset()}>New board</button>
      </div>
      <p>
        {matched.length} of {size} pairs found
      </p>
      <div className="memory-grid">
        {cards.map((c, i) => {
          const face = open.includes(i) || matched.includes(c.w.id);
          return (
            <button
              key={`${seed}-${i}`}
              className={"memory-card " + (face ? "flipped" : "")}
              aria-label={face ? undefined : `Turn over card ${i + 1}`}
              disabled={matched.includes(c.w.id)}
              onClick={() => turn(i)}
            >
              {!face ? (
                <span className="card-back">✦</span>
              ) : c.side === 0 ? (
                kind === "image-function" ? (
                  <OrganIcon id={c.w.id} />
                ) : (
                  c.w.en
                )
              ) : kind === "translation" ? (
                <span lang="es">{c.w.es}</span>
              ) : kind === "image" ? (
                <OrganIcon id={c.w.id} />
              ) : (
                c.w.definition
              )}
            </button>
          );
        })}
      </div>
      <p role="status">{message}</p>
      {open.length === 2 && (
        <button className="primary" onClick={() => setOpen([])}>
          Turn cards back
        </button>
      )}
      {matched.length === size && (
        <p className="feedback success">
          Memory mission complete! Try a new board or a different matching mode.
        </p>
      )}
      <Spanish
        text="Da la vuelta a dos cartas y encuentra las parejas."
        p={p}
      />
    </>
  );
}
export function WordGame({
  listen = false,
  mode: initialMode = "type",
  words,
}: {
  listen?: boolean;
  mode?: string;
  words?: Word[];
}) {
  const { p, attempt, finish } = useApp();
  const [mode, setMode] = useState(initialMode),
    [round, setRound] = useState(() =>
      shuffle(words || vocabulary).slice(0, 6),
    ),
    [index, setIndex] = useState(0),
    [letters, setLetters] = useState<number[]>([]),
    [hint, setHint] = useState(0),
    [input, setInput] = useState(""),
    [message, setMessage] = useState(""),
    [solved, setSolved] = useState(false);
  const v = round[index];
  const [letterBank, setLetterBank] = useState(() =>
    shuffle((v?.en || "").split("").map((letter, i) => ({ letter, i }))),
  );
  const [spellings, setSpellings] = useState(() =>
    shuffleStableSpellings(v?.en || ""),
  );
  const [options, setOptions] = useState(() =>
    shuffle([
      v,
      ...shuffle(vocabulary.filter((w) => w.id !== v?.id)).slice(0, 3),
    ]),
  );
  if (!round.length)
    return <p>No words in this filter. Choose another group.</p>;
  const resetWord = (w: Word) => {
    setSpellings(shuffleStableSpellings(w.en));
    setInput("");
    setHint(0);
    setLetters([]);
    setMessage("");
    setSolved(false);
    setLetterBank(shuffle(w.en.split("").map((letter, i) => ({ letter, i }))));
    setOptions(
      shuffle([
        w,
        ...shuffle(vocabulary.filter((x) => x.id !== w.id)).slice(0, 3),
      ]),
    );
  };
  const check = (a = input) => {
    const good = normalise(a) === normalise(v.en);
    const type = listen || mode === "choose" ? "choice" : "write";
    attempt(objective(v, type), good, hint > 0, type);
    setSolved(good);
    setMessage(
      good
        ? `Excellent! ${v.en}. ${v.definition}${/oesophagus/i.test(a) ? " Your school uses esophagus." : ""}`
        : normalise(a).length && distance(normalise(a), normalise(v.en)) <= 2
          ? "Nearly there. Check the letters and spaces. Try again!"
          : "Try again. Use a hint to get started.",
    );
  };
  if (index >= round.length)
    return (
      <Done
        id={listen ? "listen" : "spelling"}
        again={() => {
          const r = shuffle(words || vocabulary).slice(0, 6);
          setRound(r);
          setIndex(0);
          resetWord(r[0]);
        }}
      />
    );
  const audioMode = listen || mode === "dictation";
  return (
    <>
      <h1>{listen ? "Listen and Find" : "Spelling Lab"}</h1>
      <div className="toolbar">
        {!listen && (
          <label>
            Activity
            <select
              value={mode}
              onChange={(e) => {
                setMode(e.target.value);
                resetWord(v);
              }}
            >
              <option value="missing">Missing letters</option>
              <option value="letters">Rearrange letters</option>
              <option value="choose">Choose the spelling</option>
              <option value="type">Write the whole word</option>
              <option value="dictation">Hear it, write it</option>
            </select>
          </label>
        )}
        <span>
          Word {index + 1} / {round.length}
        </span>
      </div>
      <div className="panel spelling-panel">
        <h2>
          {audioMode
            ? "Listen carefully. Which word do you hear?"
            : mode === "missing"
              ? v.en
                  .split("")
                  .map((c, i) => (i % 2 && c !== " " ? "_" : c))
                  .join(" ")
              : "Write the English word"}
        </h2>
        {audioMode ? (
          <>
            <button className="primary" onClick={() => speak(v.en, p.voice)}>
              Play word
            </button>
            <button
              className="secondary"
              onClick={() => speak(v.en, p.voice, true)}
            >
              Play slowly
            </button>
            {!("speechSynthesis" in window) && (
              <p>Audio is unavailable. Use this clue instead: {v.definition}</p>
            )}
          </>
        ) : (
          <>
            <p>{v.definition}</p>
            <Spanish text={v.es} p={p} />
          </>
        )}
        {listen ? (
          <div className="answers">
            {options.map((w) => (
              <button key={w.id} disabled={solved} onClick={() => check(w.en)}>
                {<OrganIcon id={w.id} />}
              </button>
            ))}
          </div>
        ) : mode === "choose" ? (
          <div className="answers">
            {spellings.map((w) => (
              <button key={w} disabled={solved} onClick={() => check(w)}>
                {w}
              </button>
            ))}
          </div>
        ) : mode === "letters" ? (
          <>
            <div className="sentence-letters">
              {letters.map((id, i) => (
                <button
                  key={i}
                  onClick={() => setLetters(letters.filter((_, n) => n !== i))}
                >
                  {letterBank[id].letter === " " ? "␣" : letterBank[id].letter}
                </button>
              ))}
            </div>
            <div className="word-bank">
              {letterBank.map((x, i) => (
                <button
                  key={x.i}
                  disabled={letters.includes(i) || solved}
                  onClick={() => setLetters([...letters, i])}
                >
                  {x.letter === " " ? "␣" : x.letter}
                </button>
              ))}
            </div>
            <button
              className="primary"
              disabled={solved || letters.length !== letterBank.length}
              onClick={() =>
                check(letters.map((i) => letterBank[i].letter).join(""))
              }
            >
              Check word
            </button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <label>
              Your English word
              <input
                spellCheck={false}
                autoComplete="off"
                value={input}
                disabled={solved}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
            <button className="primary" disabled={!input.trim() || solved}>
              Check spelling
            </button>
          </form>
        )}
        <p role="status">{message}</p>
        {!solved && (
          <button
            className="text-button"
            onClick={() => {
              setHint(hint + 1);
              setMessage(
                hint === 0
                  ? `It begins with “${v.en[0]}” and has ${v.en.replace(/ /g, "").length} letters.`
                  : hint === 1
                    ? `Look carefully: ${v.en.slice(0, Math.ceil(v.en.length / 2))}…`
                    : `The word is ${v.en}. Read it, then write it yourself.`,
              );
            }}
          >
            Spelling hint
          </button>
        )}
        {solved && (
          <button
            className="primary"
            onClick={() => {
              if (index === round.length - 1) {
                finish(
                  listen ? "listen" : "spelling",
                  round.length,
                  round.length,
                );
                setIndex(index + 1);
              } else {
                setIndex(index + 1);
                resetWord(round[index + 1]);
              }
            }}
          >
            Next word
          </button>
        )}
      </div>
    </>
  );
}
function shuffleStableSpellings(s: string) {
  return shuffle(
    [
      s,
      ...new Set(
        [s + "e", s.slice(0, -1), s.slice(1) + s[0]].filter((w) => w !== s),
      ),
    ].slice(0, 3),
  );
}
export function Breathing() {
  const { p, attempt, finish } = useApp();
  const [phase, setPhase] = useState<"in" | "out">("out"),
    [seen, setSeen] = useState<string[]>([]),
    [guess, setGuess] = useState<"in" | "out" | null>(null),
    [message, setMessage] = useState("");
  return (
    <>
      <h1>Breathe In, Breathe Out</h1>
      <p>A model to explore, not a timed breathing exercise.</p>
      <div className="split panel">
        <Anatomy layer="respiratory" breath={phase} />
        <div>
          <h2>
            {phase === "in" ? "The lungs expand" : "The lungs become smaller"}
          </h2>
          <p>
            {phase === "in"
              ? "The diaphragm moves down. Air enters."
              : "The diaphragm moves up. Air leaves."}
          </p>
          <Audio
            text={
              phase === "in"
                ? "Inhale. The diaphragm moves down and the lungs expand."
                : "Exhale. The diaphragm moves up and the lungs get smaller."
            }
            p={p}
          />
          <div className="button-row">
            <button
              className="primary"
              onClick={() => {
                setPhase("in");
                setSeen([...new Set([...seen, "in"])]);
              }}
            >
              Inhale
            </button>
            <button
              className="secondary"
              onClick={() => {
                setPhase("out");
                setSeen([...new Set([...seen, "out"])]);
              }}
            >
              Exhale
            </button>
          </div>
          <button
            onClick={() => {
              const random = Math.random() > 0.5 ? "in" : "out";
              setPhase(random);
              setGuess(random);
              setMessage("");
            }}
          >
            Mystery movement
          </button>
          {guess && (
            <>
              <p>Which action is shown?</p>
              <div className="answers">
                {["Inhale", "Exhale"].map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      const good = (a === "Inhale" ? "in" : "out") === guess;
                      attempt(objective(word(a.toLowerCase())), good);
                      setMessage(
                        good
                          ? "Correct! You understand the movement."
                          : "Look at the diaphragm: down for inhale, up for exhale.",
                      );
                      if (good && seen.length === 2) {
                        finish("breathe");
                        setGuess(null);
                      }
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </>
          )}
          <p role="status">{message}</p>
          <p className="hint">
            Both inhaled and exhaled air are mixtures of gases. Oxygen enters
            the blood; carbon dioxide leaves it.
          </p>
        </div>
      </div>
    </>
  );
}
export function HeartPump() {
  const { p, attempt, finish } = useApp();
  const [exercise, setExercise] = useState(false),
    [pumps, setPumps] = useState(0),
    [answer, setAnswer] = useState("");
  return (
    <>
      <h1>Heart Pump</h1>
      <div className="split panel">
        <div
          className={"pump-scene " + (exercise ? "exercise" : "")}
          key={`${exercise}-${pumps}`}
        >
          <Anatomy layer="circulatory" selected="heart" />
          <span className="blood-dot out-dot" />
          <span className="blood-dot return-dot" />
        </div>
        <div>
          <h2>Away and back again</h2>
          <p>
            The heart pumps blood. Arteries carry it away; veins bring it back.
          </p>
          <Audio
            text="Arteries carry blood away from the heart. Veins carry blood back to the heart."
            p={p}
          />
          <div className="button-row">
            <button className="primary" onClick={() => setPumps((n) => n + 1)}>
              Pump the heart
            </button>
            <button
              className="secondary"
              onClick={() => setExercise(!exercise)}
            >
              {exercise ? "Switch to rest" : "Switch to exercise"}
            </button>
          </div>
          <p>
            {exercise
              ? "Exercise: faster delivery for working muscles."
              : "Rest: a gentler pace."}{" "}
            This is an illustration, not a measured heart rate.
          </p>
          <p>Follow the moving dots. Which vessels bring blood back?</p>
          <div className="answers">
            {["Arteries", "Veins"].map((a) => (
              <button
                key={a}
                onClick={() => {
                  const good = a === "Veins";
                  attempt(objective(word("veins")), good);
                  setAnswer(
                    good
                      ? "Well done! Veins bring blood back."
                      : "Arteries go away. Try the other vessels.",
                  );
                  if (good && pumps > 0) finish("pump");
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <p role="status">{answer}</p>
          <aside className="hint">
            Human blood is always red. Red and blue lines help us follow
            different vessels in this drawing.
          </aside>
        </div>
      </div>
    </>
  );
}
export function Delivery() {
  const { finish, attempt } = useApp();
  const [pos, setPos] = useState(12),
    [cargo, setCargo] = useState<string[]>([]),
    [delivered, setDelivered] = useState<number[]>([]),
    [message, setMessage] = useState(
      "Collect oxygen at the lungs and nutrients at the small intestine.",
    );
  const stops: Record<number, string> = {
    2: "lungs",
    20: "small-intestine",
    4: "Brain",
    24: "Leg muscles",
    0: "Arm muscles",
  };
  const move = (dx: number, dy: number) =>
    setPos((old) => {
      const x = (old % 5) + dx,
        y = Math.floor(old / 5) + dy;
      return x >= 0 && x < 5 && y >= 0 && y < 5 ? y * 5 + x : old;
    });
  const collect = () => {
    const stop = stops[pos];
    if (stop === "lungs" || stop === "small-intestine") {
      const item = stop === "lungs" ? "Oxygen" : "Nutrients";
      setCargo([...new Set([...cargo, item])]);
      setMessage(`Collected ${item.toLowerCase()}.`);
      attempt(objective(word(stop)), true);
    } else if (stop) {
      if (cargo.length < 2) {
        setMessage(
          "This body part needs BOTH oxygen and nutrients. Visit both collection points.",
        );
        return;
      }
      if (delivered.includes(pos)) {
        setMessage("Already delivered here. Visit another body part.");
        return;
      }
      const done = [...delivered, pos];
      setDelivered(done);
      setCargo([]);
      setMessage(
        `Delivery complete at the ${stop.toLowerCase()}! Collect fresh supplies for the next stop.`,
      );
      if (done.length === 3) finish("deliver", 3, 3);
    } else setMessage("Move to a collection or delivery tile first.");
  };
  return (
    <>
      <h1>Deliver Oxygen & Nutrients</h1>
      <p>
        You are the blood delivery team. Use the arrow buttons or arrow keys on
        the board.
      </p>
      <div className="split panel">
        <div>
          <div
            className="delivery-board"
            tabIndex={0}
            role="group"
            aria-label="Blood delivery board. Use arrow keys to move."
            onKeyDown={(e) => {
              const moves: Record<string, [number, number]> = {
                ArrowLeft: [-1, 0],
                ArrowRight: [1, 0],
                ArrowUp: [0, -1],
                ArrowDown: [0, 1],
              };
              if (moves[e.key]) {
                e.preventDefault();
                move(...moves[e.key]);
              }
            }}
          >
            {Array.from({ length: 25 }, (_, i) => (
              <div className={"tile " + (pos === i ? "current" : "")} key={i}>
                {stops[i] ? (
                  stops[i] === "lungs" || stops[i] === "small-intestine" ? (
                    <>
                      <OrganIcon id={stops[i]} />
                      <small>{word(stops[i]).en}</small>
                    </>
                  ) : (
                    <span>
                      {delivered.includes(i) ? "✓ " : ""}
                      {stops[i]}
                    </span>
                  )
                ) : (
                  <span className="route-dot">·</span>
                )}
                {pos === i && (
                  <span
                    className="courier"
                    aria-label="Your blood delivery character"
                  >
                    ●
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="movement">
            <button onClick={() => move(0, -1)} aria-label="Move up">
              ↑
            </button>
            <div>
              <button onClick={() => move(-1, 0)} aria-label="Move left">
                ←
              </button>
              <button onClick={() => move(0, 1)} aria-label="Move down">
                ↓
              </button>
              <button onClick={() => move(1, 0)} aria-label="Move right">
                →
              </button>
            </div>
          </div>
        </div>
        <div>
          <Buddy small />
          <h2>Three systems. One team.</h2>
          <p>
            Digestive: collect nutrients.
            <br />
            Respiratory: collect oxygen.
            <br />
            Circulatory: deliver both in blood.
          </p>
          <p className="cargo">
            On board: {cargo.join(" + ") || "Ready for supplies"}
          </p>
          <p>{delivered.length} / 3 body parts supplied</p>
          <button className="primary" onClick={collect}>
            Collect or deliver here
          </button>
          <p role="status">{message}</p>
          {delivered.length === 3 && (
            <p className="feedback success">
              Mission complete! The body has its supplies.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
export function SortGame() {
  const { p, attempt, finish } = useApp();
  const [deck, setDeck] = useState(() =>
      shuffle(vocabulary.filter((w) => w.organ)).slice(0, 8),
    ),
    [index, setIndex] = useState(0),
    [message, setMessage] = useState("");
  const v = deck[index];
  if (!v)
    return (
      <Done
        id="sort"
        again={() => {
          setDeck(shuffle(vocabulary.filter((w) => w.organ)).slice(0, 8));
          setIndex(0);
          setMessage("");
        }}
      />
    );
  const choose = (s: System) => {
    const good = s === v.system;
    attempt({ ...objective(v), objective: `system:${v.system}` }, good);
    if (good) {
      setMessage(
        `Correct! ${v.en} belongs to the ${systemInfo[s].name.toLowerCase()}.`,
      );
      setIndex(index + 1);
      if (index === deck.length - 1) finish("sort", 8, 8);
    } else setMessage("Try another system. " + v.definition);
  };
  return (
    <>
      <h1>Which System?</h1>
      <p>Tap a system, or drag the organ into its container.</p>
      <div className="panel">
        <div
          draggable
          onDragStart={(e) => e.dataTransfer.setData("text/plain", v.id)}
          className="sort-item"
        >
          <OrganIcon id={v.id} />
          <h2>{v.en}</h2>
          <Audio text={v.en} p={p} />
        </div>
        <div className="system-bins">
          {systems.map((s) => (
            <button
              key={s}
              className={s}
              onClick={() => choose(s)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.getData("text/plain") === v.id) choose(s);
              }}
            >
              <OrganIcon
                id={
                  s === "digestive"
                    ? "stomach"
                    : s === "respiratory"
                      ? "lungs"
                      : "heart"
                }
              />
              {systemInfo[s].name}
            </button>
          ))}
        </div>
        <p role="status">{message}</p>
      </div>
    </>
  );
}
export function GameRouter({ id }: { id: string }) {
  const { p } = useApp();
  const [items] = useState(() => {
    if (id === "order") return questions.filter((q) => q.type === "order");
    if (id === "healthy")
      return adaptive(
        questions.filter(
          (q) => q.id.startsWith("habit-") && q.type === "choice",
        ),
        p,
        8,
      );
    if (id === "true")
      return adaptive(
        questions.filter((q) => q.id.startsWith("science-tf-")),
        p,
        8,
      );
    if (id === "boss")
      return [
        shuffle(questions.filter((q) => q.type === "image"))[0],
        ...questions.filter((q) => q.type === "order"),
        ...adaptive(
          questions.filter((q) => q.type === "write"),
          p,
          2,
        ),
        ...adaptive(
          questions.filter((q) => q.id.startsWith("concept-")),
          p,
          2,
        ),
        questions.find((q) => q.system === "healthy")!,
      ];
    return adaptive(
      questions.filter((q) => q.type === "choice" || q.type === "image"),
      p,
      8,
    );
  });
  switch (id) {
    case "feed":
      return <JourneyGame />;
    case "air":
      return <JourneyGame air />;
    case "find":
      return <BodyLab game="find" />;
    case "label":
      return <BodyLab game="label" />;
    case "memory":
      return <MemoryGame />;
    case "spelling":
      return <WordGame />;
    case "listen":
      return <WordGame listen />;
    case "breathe":
      return <Breathing />;
    case "pump":
      return <HeartPump />;
    case "deliver":
      return <Delivery />;
    case "sort":
      return <SortGame />;
    default:
      return (
        <Quiz
          items={items}
          id={id}
          title={
            id === "boss"
              ? "Doctor Challenge"
              : id === "order"
                ? "Build the Journey"
                : id === "healthy"
                  ? "Healthy or Unhealthy?"
                  : id === "true"
                    ? "True or False"
                    : "Vocabulary Detective"
          }
        />
      );
  }
}
