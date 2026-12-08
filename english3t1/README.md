# Little English Town

Static learning page for `/english3t1/`. Deploy this directory with the existing website; no build or server dependencies are required. The repository's normal deployment is a push to `main` (see `HOSTING_AND_DEPLOYMENT.md`).

Four games offer randomized six-question rounds: tense identification (588 questions), sentence construction (586), town vocabulary (120 clues for 24 places), and missing verb forms (590). The 1,884 game questions combine the original examples with 16 curated activities, six subjects, both tenses, and affirmative, negative and question forms. The grammar games share learning sentences in different exercise formats.

Each game draws from its own shuffled deck without repeating questions until that deck has been used. Switching games preserves the remaining decks; reloading the page reshuffles them. Correct first attempts earn stars; mistakes allow retries with feedback. Stars are saved only after completing a round in browser local storage, with graceful fallback when storage is unavailable. Switching games starts a new round.

Spanish help is optional. Pronunciation uses the browser's English speech synthesis, when supported; available voices depend on the device. All learning content and styling are local. No account, analytics, or external assets are required.

Question banks, explicit verb forms and Spanish translations are in `questions.js`; game behaviour is in `app.js`; layout and responsive styles are in `style.css`. Load `questions.js` before `app.js`.

Validation: `tests/english3t1/check.cjs` exercises every question's rendering and accepted answer, duplicate prompts and options, deck rollover, representative verb forms, full rounds, wrong-answer retries, duplicate-click scoring, saved stars, Spanish help, and sentence removal/reset. Visual browser QA was unavailable in the authoring session.
