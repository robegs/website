import { useState } from "react";
import type { Progress, Question } from "../types";
import { shuffle, word } from "../data/curriculum";
import { distance, evaluate, normalise } from "../learning/engine";
import { Anatomy } from "./Anatomy";
import { Audio, Spanish } from "./shared";
import { HabitPicture } from "./Concepts";
export function OrderInput({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [bank] = useState(() => shuffle(items));
  const put = (item: string) => {
    if (items.includes(item) && !value.includes(item))
      onChange([...value, item]);
  };
  return (
    <div>
      <p className="muted">
        Drag a card to the next slot, or tap cards in order. Tap a placed card
        to return it.
      </p>
      <div
        className="order-slots"
        aria-label="Journey slots"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          put(e.dataTransfer.getData("text/plain"));
        }}
      >
        {items.map((_, i) => (
          <button
            key={i}
            className="order-slot"
            aria-label={`Position ${i + 1}${value[i] ? ": " + value[i] : ", empty"}`}
            onClick={() =>
              value[i] && onChange(value.filter((_, n) => n !== i))
            }
          >
            {i + 1}. {value[i] || "Drop here"}
          </button>
        ))}
      </div>
      <div className="word-bank">
        {bank.map((item) => (
          <button
            key={item}
            draggable={!value.includes(item)}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", item)}
            onClick={() => put(item)}
            disabled={value.includes(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <button className="text-button" onClick={() => onChange([])}>
        Clear the order
      </button>
    </div>
  );
}
export function QuestionCard({
  q,
  p,
  exam = false,
  english = false,
  onDone,
  onAttempt,
}: {
  q: Question;
  p: Progress;
  exam?: boolean;
  english?: boolean;
  onDone: (value: string, correct: boolean, hints: boolean) => void;
  onAttempt?: (correct: boolean, hints: boolean) => void;
}) {
  const [firstAnswer, setFirstAnswer] = useState("");
  const [answer, setAnswer] = useState(""),
    [order, setOrder] = useState<string[]>([]),
    [hint, setHint] = useState(0),
    [attempts, setAttempts] = useState(0),
    [solved, setSolved] = useState(false),
    [message, setMessage] = useState("");
  const [options] = useState(() => shuffle(q.options || []));
  const value = q.type === "order" ? order.join(" > ") : answer;
  const check = () => {
    if (exam) {
      onDone(value, evaluate(q, value), false);
      return;
    }
    if (attempts === 0) setFirstAnswer(value);
    const good = evaluate(q, value);
    onAttempt?.(good, hint > 0 || attempts >= 2);
    setAttempts((n) => n + 1);
    setSolved(good);
    setMessage(
      good
        ? `Well done! ${q.explanation}${/oesophagus/i.test(value) ? " Your school uses the spelling esophagus." : ""}`
        : distance(normalise(value), normalise(q.answer)) <= 2 &&
            ["write", "concept"].includes(q.type)
          ? "Very close! Check the spelling and try again."
          : "Not quite. Try a hint, look at the picture, and have another go.",
    );
  };
  const help = () => {
    setHint((n) => n + 1);
    if (hint >= 3) {
      setAnswer(q.answer);
      if (q.type === "order") setOrder(q.answer.split(" > "));
      setSolved(true);
      setMessage(`Let’s learn it together: ${q.answer}. ${q.explanation}`);
      onAttempt?.(false, true);
    }
  };
  return (
    <section className="question-card" data-question-id={q.id}>
      <span className="eyebrow">
        {q.type === "write" || q.type === "concept"
          ? "RECALL & WRITE"
          : q.type === "order"
            ? "BUILD A JOURNEY"
            : "YOUR SCIENCE MISSION"}
      </span>
      <h2>{q.prompt}</h2>
      <Audio text={q.prompt} p={p} />
      {!exam && !english && (
        <Spanish
          key={q.id}
          text={q.es}
          p={
            (p.objectives[q.objective]?.level || 0) >= 3 &&
            p.language === "bilingual"
              ? { ...p, language: "help" }
              : p
          }
        />
      )}
      {q.illustration && (
        <div className="question-illustration">
          <Anatomy
            layer={word(q.illustration).system}
            selected={q.illustration}
            hidden
            idPrefix={"q-" + q.id}
          />
        </div>
      )}
      {q.id.startsWith("habit-") && <HabitPicture id={q.id.split("-")[1]} />}
      {q.type === "order" ? (
        <OrderInput items={q.options!} value={order} onChange={setOrder} />
      ) : ["write", "concept"].includes(q.type) ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim() && !solved) check();
          }}
        >
          <label className="field-label" htmlFor={"answer-" + q.id}>
            Your English answer
          </label>
          <input
            id={"answer-" + q.id}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={answer}
            disabled={solved}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </form>
      ) : (
        <div className="answers">
          {options.map((a) => (
            <button
              key={a}
              aria-pressed={answer === a}
              className={answer === a ? "chosen" : ""}
              disabled={solved}
              onClick={() => setAnswer(a)}
            >
              {a}
            </button>
          ))}
        </div>
      )}
      {!exam && hint > 0 && (
        <aside className="hint" aria-live="polite">
          {hint === 1 ? (
            `Think about ${q.system === "mixed" ? "how the systems work together" : q.system === "healthy" ? "how this habit helps your body" : q.system + " system"}. ${["write", "concept"].includes(q.type) ? `The answer starts with “${q.answer[0]}”.` : ""}`
          ) : hint === 2 ? (
            <>
              {q.illustration ? (
                <Anatomy
                  layer={word(q.illustration).system}
                  selected={q.illustration}
                  labels
                />
              ) : (
                <p>{q.explanation}</p>
              )}
              {p.language !== "english" && !english && (
                <p lang="es">{q.explanationEs}</p>
              )}
            </>
          ) : (
            q.explanation
          )}
        </aside>
      )}
      {message && (
        <p className={"feedback " + (solved ? "success" : "")} role="status">
          {message}
        </p>
      )}
      <div className="button-row">
        {solved ? (
          <button
            className="primary"
            onClick={() =>
              onDone(
                firstAnswer || value,
                attempts === 1 && hint === 0,
                hint > 0,
              )
            }
          >
            Continue
          </button>
        ) : (
          <button
            className="primary"
            disabled={
              !value.trim() ||
              (q.type === "order" && order.length !== q.options!.length)
            }
            onClick={check}
          >
            {exam ? "Save answer & continue" : "Check answer"}
          </button>
        )}
        {!exam && !solved && (
          <button className="secondary" onClick={help}>
            {hint >= 3 ? "Show me & review later" : "Give me a hint"}
          </button>
        )}
      </div>
      {attempts >= 2 && !solved && !exam && (
        <p className="hint">
          Let’s make it simpler. {q.explanation}{" "}
          <Audio text={q.explanation} p={p} />
        </p>
      )}
    </section>
  );
}
