import { questions, vocabulary, lessons } from "../src/data/curriculum.ts";
console.log(
  JSON.stringify(
    {
      words: vocabulary.length,
      questions: questions.length,
      topics: Object.fromEntries(
        ["digestive", "respiratory", "circulatory", "healthy", "mixed"].map(
          (topic) => [
            topic,
            questions.filter((q) => q.system === topic).length,
          ],
        ),
      ),
      lessons: Object.fromEntries(
        Object.entries(lessons).map(([system, steps]) => [
          system,
          steps.length,
        ]),
      ),
    },
    null,
    2,
  ),
);
