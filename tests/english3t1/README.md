# English game checks

From the repository root, using Node.js:

```sh
npm install --prefix tests/english3t1 --no-save --package-lock=false linkedom
node --check english3t1/questions.js
node --check english3t1/app.js
node tests/english3t1/check.cjs
```

LinkeDOM is a test-only dependency. The website has no runtime package dependencies. The checks cover all generated content, deck rotation, DOM interactions, and storage. They do not replace visual browser testing or checking installed speech voices.
