# Little English Town

Static learning page for `/english3t1/`. Deploy this directory with the existing website; no build or server dependencies are required. The repository's normal deployment is a push to `main` (see `HOSTING_AND_DEPLOYMENT.md`).

Four games offer randomized six-question rounds: tense identification, sentence construction, town vocabulary, and missing verb forms. Correct first attempts earn stars; mistakes allow retries with feedback. Stars are saved only after completing a round in browser local storage, with graceful fallback when storage is unavailable. Switching games starts a new round.

Spanish help is optional. Pronunciation uses the browser's English speech synthesis, when supported; available voices depend on the device. All learning content and styling are local. No account, analytics, or external assets are required.

Question banks and vocabulary are in `app.js`; layout and responsive styles are in `style.css`.

Validation performed: JavaScript syntax check; local HTTP response; DOM interaction checks using LinkeDOM for complete rounds in every game, wrong-answer retries, duplicate-click scoring, saved stars, Spanish help, and sentence removal/reset. Visual browser QA was unavailable in the authoring session.
