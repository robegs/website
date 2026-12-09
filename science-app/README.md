# My Body Adventure – Explore, Play & Learn!

A local-first Natural Science learning app for the existing static website, published under **https://robegs.es/science/**.

## Curriculum and scope

The original user brief is preserved in [PROJECT_BRIEF.md](PROJECT_BRIEF.md). The subsequently supplied `Circular_Natural_Science.pdf` was read and visually reviewed on 9 December 2026. Its 29 vocabulary terms, exact food and air journeys, five habits, lapbook project and two exam scopes match the implemented curriculum. All three original YouTube destinations were extracted from its link annotations and used in Science at Home. The school PDF remains a local reference, outside the published files.

- 29 required vocabulary terms, with English speech, Spanish support, definitions, examples and original SVG imagery.
- 10 digestive, 9 respiratory and 8 circulatory lesson screens, with mini quizzes and printable summaries.
- 287 structured questions/templates: 97 digestive, 93 respiratory, 49 circulatory, 20 healthy-habit and 28 mixed. Question formats reuse vocabulary in different recall contexts.
- All 16 requested game entry points, including interactive journeys, drag/tap ordering, labels, organ finding, four memory modes, five spelling modes, listening, breathing, heart pumping, a keyboard/touch blood-delivery adventure, habits, true/false, system sorting and a mixed Doctor Challenge.
- Body Lab layers, hidden-label challenges, enlarged targets for small organs, and a persistent digital lapbook.
- Two exam sets, study/practice/real modes, 10/20/30-question papers, at least 30% written recall, final review, mistakes-only practice, and separate printable answer sheets.
- Adaptive daily practice, local mastery records, spaced review, achievements, mascot accessories, parent settings, backups, observations, print resources and offline PWA support.

The food journey is **Mouth → Esophagus → Stomach → Small intestine → Large intestine → Rectum**. The air journey is **Nose → Pharynx → Larynx → Trachea → Bronchi → Lungs**. The liver and pancreas are helpers, not food-route stops. Illustrations explain that human blood is red and air is a mixture of gases.

## Install and develop

Use Node.js 24 and npm. From this directory:

```sh
npm ci
npm run dev
```

Open the printed local URL with `/science/` appended. No backend, account, API key, paid service or external database is needed. Runtime content and assets are self-hosted.

## Build and publish

```sh
npm run build
npm run preview
```

The build first type-checks, then writes static files to **`../science/`** and generates a versioned offline cache. That directory is generated output; edit `science-app/src` instead. It is intentionally tracked so the existing GitHub Pages branch deployment can publish the site without changing other pages.

After changing source, run the tests and build, then commit both `science-app/` and `science/`. Push to the repository's `main` branch. The existing GitHub Pages deployment serves `science/index.html` at `/science/`. The Vite base, manifest paths and service-worker scope all use `/science/`; change all three if deploying elsewhere.

Source formatting: `npx prettier --write src e2e scripts`. To regenerate the original SVG-based PNG icons, install Chrome and run `node scripts/icons.mjs`. The generated icons are already included; normal builds do not need a browser.

## Test

```sh
npm test
npm run build
npx playwright install chrome
npm run test:e2e
node scripts/content-report.mjs
```

Unit tests check curriculum completeness, correct journeys, key scientific distinctions, answer evaluation, spelling variants, mastery requirements, adaptive selection, exam writing quotas, scores and storage validation. Playwright runs the production build in Chrome at desktop, tablet and phone sizes, including touch-friendly controls, saved progress, a complete real exam with delayed feedback, a delivery mission, printable views, and offline reload. It also completes all three lessons and their mini quizzes on desktop. Screenshots are saved to the ignored `qa/` directory; failure traces are in `test-results/`.

An optional `ci-workflow.example.yml` is included for future CI setup. The current GitHub login cannot create workflows, so automated checks were run locally rather than installing that workflow. Browser checks use Chromium/Chrome emulation; they do not claim testing on a physical iPad or Android device. Available speech voices and installation UI vary by browser/device. Screenshots and print CSS were visually reviewed; parents can choose A4 and save as PDF in their own print dialogue.

## Content and architecture

- `src/data/curriculum.ts`: vocabulary, systems, habits, lessons, journeys, structured question bank and game catalogue.
- `src/components/Anatomy.tsx`: connected original SVG systems, individual stable organ groups, selected states and journey animation.
- `src/components/Concepts.tsx`: healthy-habit illustrations and the three-system teamwork animation.
- `src/components/QuestionCard.tsx`: reusable question/ordering interface, progressive hints and exam-safe delayed feedback.
- `src/games/`: reusable quiz rounds and game-specific interactions.
- `src/learning/engine.ts`: evaluation, mastery, adaptive selection, exam generation and achievements.
- `src/storage/progress.ts`: versioned storage and backup validation.
- `src/pages.tsx`: lessons, vocabulary, exam flows, parent dashboard, observations and printable resources.
- `src/App.tsx`: hash navigation, persistence, offline state and explicit update handling.
- `scripts/offline.mjs`: build-time offline asset inventory and scoped service worker.

Each question has an ID, topic, vocabulary links, type, difficulty, English/Spanish prompts, answer, feedback, objective and optional illustration. Add or edit content here rather than putting questions in UI components.

## Learning and privacy

Progress lives in `localStorage` under `my-body-adventure-v1`. Export/import is manual through the parent dashboard. No analytics, advertisements, microphone permissions or external content loads are used. Only clicking a video link opens another website. The student's name is a local setting; the default is the name supplied in the brief.

Mastery is independent of speed. A mastered objective requires a streak of correct unassisted answers, success on at least three dates, at least three exercise types, and active recall such as writing or ordering. Review intervals are 1, 3, 7 and 14 days. Errors lower current mastery and raise revision priority, but earned stars and badges remain. Bilingual hints become optional for almost-mastered objectives. Estimated readiness is practice feedback, not a school grade.

The daily duration is a suggested session size, not a countdown. Study time counts visible-app time in 15-second increments; it is an estimate, not surveillance of attention. Study history keeps the latest 300 activities and 50 exams. Storage or speech failure does not block learning; export a backup if browser storage is unavailable.

## Offline and printing

After a successful first load and cache installation, all core activities work offline. The browser may offer installation via its install/share menu. Videos and some speech voices still require internet. A new service worker waits; an update banner lets the learner finish the current activity before refreshing. Its cache and scope are restricted to `/science/`, so the other websites are unaffected.

Print & Create offers system summaries, vocabulary, habits, labelled/unlabelled diagrams, cut-out words and both journey activities. Exam Practice generates separate question and answer views. Print CSS hides navigation and controls and uses A4 margins. Use the browser's Print / Save as PDF function.
