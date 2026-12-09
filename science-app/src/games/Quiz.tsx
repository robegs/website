import { useState } from "react";
import type { Question } from "../types";
import { QuestionCard } from "../components/QuestionCard";
import { Buddy, ProgressBar } from "../components/shared";
import { useApp } from "../context";
export function Quiz({
  items,
  id = "practice",
  title = "Practice mission",
  onEnd,
}: {
  items: Question[];
  id?: string;
  title?: string;
  onEnd?: () => void;
}) {
  const { p, attempt, finish, go } = useApp();
  const [index, setIndex] = useState(0),
    [score, setScore] = useState(0);
  if (!items.length)
    return (
      <div className="panel">
        <h2>No words in this group yet.</h2>
        <p>Try All words to start learning.</p>
        <button onClick={() => go("vocabulary")}>Back to vocabulary</button>
      </div>
    );
  if (index >= items.length)
    return (
      <div className="panel celebration">
        <Buddy accessory={p.accessory} />
        <h2>Mission complete!</h2>
        <p>
          {score} of {items.length} answers without help. Every try grows your
          science skills.
        </p>
        <div className="button-row">
          <button
            className="primary"
            onClick={() => {
              setIndex(0);
              setScore(0);
            }}
          >
            Practise again
          </button>
          <button className="secondary" onClick={onEnd || (() => go("games"))}>
            {onEnd ? "Back to lesson" : "Choose an adventure"}
          </button>
        </div>
      </div>
    );
  return (
    <>
      <div className="section-heading">
        <h1>{title}</h1>
        <span>
          {index + 1} / {items.length}
        </span>
      </div>
      <ProgressBar
        label="Mission progress"
        value={(index / items.length) * 100}
      />
      <QuestionCard
        key={`${id}-${index}`}
        q={items[index]}
        p={p}
        onAttempt={(good, hints) => attempt(items[index], good, hints)}
        onDone={(_, correct) => {
          const s = score + (correct ? 1 : 0);
          setScore(s);
          setIndex(index + 1);
          if (index === items.length - 1) finish(id, s, items.length);
        }}
      />
    </>
  );
}
