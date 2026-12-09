import { useEffect, useState, useRef } from "react";
import { Context } from "./context";
import { load, save } from "./storage/progress";
import { applyAnswer, completion, adaptive, badges } from "./learning/engine";
import type { Question, System } from "./types";
import { questions, systems, systemInfo, lessons } from "./data/curriculum";
import {
  Home,
  Lesson,
  GameMenu,
  Vocabulary,
  Exams,
  Daily,
  Healthy,
  HomeScience,
  Achievements,
  Parent,
  Printables,
} from "./pages";
import { BodyLab, GameRouter } from "./games/Activities";
import { Quiz } from "./games/Quiz";
import { Buddy, Star, chime } from "./components/shared";
const navigation = [
  ["home", "⌂", "Adventure home"],
  ["lab", "◎", "My Body Lab"],
  ["vocabulary", "Aa", "Vocabulary Academy"],
  ["games", "✣", "Game Zone"],
  ["healthy", "♡", "Healthy Habits"],
  ["exams", "▤", "Exam Practice"],
  ["daily", "✦", "Daily Challenge"],
  ["achievements", "♧", "My Achievements"],
  ["home-science", "⌁", "Science at Home"],
  ["print", "▧", "Print & create"],
  ["parent", "⚙", "Parent dashboard"],
];
function Practice({ system }: { system: System }) {
  const [items] = useState(() =>
    adaptive(
      questions.filter((q) => q.system === system),
      load(),
      8,
    ),
  );
  return (
    <Quiz
      items={items}
      id={"practice-" + system}
      title={systemInfo[system].name + " practice"}
    />
  );
}
export default function App() {
  const reloadForUpdate = useRef(false);
  const [p, setP] = useState(load),
    [page, setPage] = useState(() => location.hash.slice(1) || "home"),
    [storageOkay, setStorageOkay] = useState(true),
    [menu, setMenu] = useState(false),
    [update, setUpdate] = useState<ServiceWorker | null>(null),
    [offline, setOffline] = useState(!navigator.onLine);
  const go = (next: string) => {
    location.hash = next;
    setPage(next);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => {
    const handle = () => {
      setPage(location.hash.slice(1) || "home");
      setMenu(false);
    };
    window.addEventListener("hashchange", handle);
    return () => window.removeEventListener("hashchange", handle);
  }, []);
  useEffect(() => {
    setStorageOkay(save(p));
    const earned = badges(p)
      .filter(([, yes]) => yes)
      .map(([name]) => name);
    if (earned.some((name) => !p.earnedBadges.includes(name)))
      setP((old) => ({ ...old, earnedBadges: earned }));
  }, [p]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        setP((old) => ({ ...old, seconds: old.seconds + 15 }));
    }, 15000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const handle = () => setOffline(!navigator.onLine);
    window.addEventListener("online", handle);
    window.addEventListener("offline", handle);
    return () => {
      window.removeEventListener("online", handle);
      window.removeEventListener("offline", handle);
    };
  }, []);
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/science/sw.js", { scope: "/science/" })
        .then((reg) => {
          if (reg.waiting) setUpdate(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const worker = reg.installing;
            worker?.addEventListener("statechange", () => {
              if (
                worker.state === "installed" &&
                navigator.serviceWorker.controller
              )
                setUpdate(worker);
            });
          });
        })
        .catch(() => setStorageOkay(false));
      const handler = () => {
        if (reloadForUpdate.current) location.reload();
      };
      navigator.serviceWorker.addEventListener("controllerchange", handler);
      return () =>
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          handler,
        );
    }
  }, []);
  const attempt = (
    q: Question,
    good: boolean,
    hints = false,
    type = q.type,
  ) => {
    setP((old) => applyAnswer(old, q, good, hints, type));
    if (good) chime(p.sound);
  };
  const finish = (id: string, score = 1, total = 1) => {
    setP((old) => {
      const next = completion(old, id, score, total);
      if (id.startsWith("lesson-")) {
        const system = id.slice(7) as System;
        if (lessons[system])
          next.lessonSteps = {
            ...next.lessonSteps,
            [system]: lessons[system].length,
          };
      }
      return next;
    });
    chime(p.sound);
  };
  let content;
  const [section, arg] = page.split("/");
  switch (section) {
    case "home":
      content = <Home />;
      break;
    case "lesson":
      content = systems.includes(arg as System) ? (
        <Lesson system={arg as System} />
      ) : (
        <Home />
      );
      break;
    case "practice":
      content = systems.includes(arg as System) ? (
        <Practice system={arg as System} />
      ) : (
        <Daily />
      );
      break;
    case "lab":
      content = <BodyLab />;
      break;
    case "vocabulary":
      content = <Vocabulary />;
      break;
    case "games":
      content = <GameMenu />;
      break;
    case "game":
      content = <GameRouter id={arg} />;
      break;
    case "exams":
      content = <Exams />;
      break;
    case "daily":
      content = <Daily />;
      break;
    case "healthy":
      content = <Healthy />;
      break;
    case "home-science":
      content = <HomeScience />;
      break;
    case "achievements":
      content = <Achievements />;
      break;
    case "parent":
      content = <Parent />;
      break;
    case "print":
      content = <Printables />;
      break;
    default:
      content = <Home />;
  }
  return (
    <Context.Provider value={{ p, setP, go, attempt, finish }}>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to learning
      </a>
      <aside className={"sidebar " + (menu ? "open" : "")}>
        <a href="#home" className="brand">
          <div className="brand-mark">✳</div>
          <span>
            my body
            <br />
            <b>adventure</b>
          </span>
        </a>
        <p className="sidebar-caption">LITTLE SCIENTIST, BIG WORLD</p>
        <nav aria-label="Main navigation">
          {navigation.map(([id, icon, label]) => (
            <button
              key={id}
              className={section === id ? "active" : ""}
              onClick={() => go(id)}
              aria-current={section === id ? "page" : undefined}
            >
              <span>{icon}</span>
              {label}
              {id === "daily" && <i>NEW DAY</i>}
            </button>
          ))}
        </nav>
        <div className="sidebar-buddy">
          <Buddy small accessory={p.accessory} />
          <p>
            You don’t have to know it all.
            <br />
            <b>Just stay curious!</b>
          </p>
        </div>
        <small className="privacy">
          No ads. No accounts.
          <br />
          Your learning stays with you.
        </small>
      </aside>
      <div className="app-shell">
        <header className="topbar">
          <div>
            <button
              className="menu-button"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation"
              aria-expanded={menu}
            >
              ☰
            </button>
            <span className="breadcrumb">
              MY BODY ADVENTURE <span>/</span>{" "}
              <b>
                {section === "home"
                  ? "Explorer’s home"
                  : section.replace("-", " ")}
              </b>
            </span>
          </div>
          <div className="top-actions">
            {offline && <span className="pill">Offline explorer</span>}
            <Star>{p.stars}</Star>
            <span className="avatar" aria-label={p.name}>
              {p.name.charAt(0).toUpperCase() || "S"}
            </span>
          </div>
        </header>
        {update && (
          <div className="notice">
            A new adventure update is ready. Finish your activity first.
            <button
              onClick={() => {
                reloadForUpdate.current = true;
                update.postMessage({ type: "SKIP_WAITING" });
              }}
            >
              Update now
            </button>
          </div>
        )}
        {!storageOkay && (
          <div className="notice" role="status">
            Saving or offline setup is unavailable in this browser. You can
            still learn; export progress from the parent dashboard before
            closing.
          </div>
        )}
        <main id="main" tabIndex={-1} key={page}>
          {content}
        </main>
        <footer>
          <span>My Body Adventure · Explore, Play & Learn!</span>
          <button onClick={() => go("parent")}>For grown-ups</button>
        </footer>
      </div>
    </Context.Provider>
  );
}
