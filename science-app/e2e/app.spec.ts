import { test, expect, type Page } from "@playwright/test";
import {
  questions,
  foodJourney,
  airJourney,
  word,
  vocabulary,
} from "../src/data/curriculum";
test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});
async function goto(page: Page, route: string) {
  await page.goto("./#" + route);
}
test("home, navigation, responsive layouts and all game screens have no runtime errors", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await expect(
    page.getByRole("heading", { name: /Hello, Sofía/ }),
  ).toBeVisible();
  await page.screenshot({
    path: `qa/home-${info.project.name}.png`,
    fullPage: true,
  });
  for (const id of [
    "feed",
    "air",
    "order",
    "label",
    "find",
    "memory",
    "detective",
    "spelling",
    "listen",
    "breathe",
    "pump",
    "deliver",
    "healthy",
    "true",
    "sort",
    "boss",
  ]) {
    await goto(page, "game/" + id);
    await expect(page.locator("main h1").first()).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      id + " no horizontal overflow",
    ).toBe(true);
  }
  for (const id of [
    "lab",
    "vocabulary",
    "exams",
    "daily",
    "healthy",
    "parent",
    "achievements",
    "print",
    "home-science",
  ]) {
    await goto(page, id);
    await expect(page.locator("main h1").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test("both journeys can be completed and progress survives reload", async ({
  page,
}) => {
  for (const [id, route] of [
    ["feed", foodJourney],
    ["air", airJourney],
  ] as const) {
    await goto(page, "game/" + id);
    await page.getByRole("button", { name: /^Start / }).click();
    for (const organ of route) {
      await page
        .getByRole("button", { name: word(organ).en, exact: true })
        .click();
      await page
        .getByRole("button", { name: "Travel to the next stop" })
        .click();
    }
    await expect(
      page.getByRole("heading", { name: "Brilliant exploring!" }),
    ).toBeVisible();
  }
  await page.reload();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("my-body-adventure-v1")!),
  );
  expect(saved.completed).toEqual(expect.arrayContaining(["feed", "air"]));
  expect(saved.stars).toBeGreaterThanOrEqual(12);
});
test("ordering accepts touch-friendly placement and spelling checks a written answer", async ({
  page,
}) => {
  await goto(page, "game/order");
  const text = await page.locator(".question-card h2").textContent();
  const route = text?.includes("food") ? foodJourney : airJourney;
  for (const id of route)
    await page
      .locator(".word-bank")
      .getByRole("button", { name: word(id).en, exact: true })
      .click();
  await page.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Well done");
  await goto(page, "game/spelling");
  const clue = await page.locator(".spelling-panel>p").first().textContent();
  const v = vocabulary.find((w) => w.definition === clue)!;
  await page.getByLabel("Your English word").fill(v.en);
  await page.getByRole("button", { name: "Check spelling" }).click();
  await expect(page.getByRole("status")).toContainText("Excellent");
});
test("real exam hides feedback and translations until results", async ({
  page,
}) => {
  await goto(page, "exams");
  await page.getByLabel("How would you like to practise?").selectOption("real");
  await page.getByLabel("Question count").selectOption("10");
  await page.getByRole("button", { name: "Start my exam" }).click();
  for (let i = 0; i < 10; i++) {
    await expect(
      page.getByRole("button", { name: "Give me a hint" }),
    ).toHaveCount(0);
    await expect(page.locator(".spanish")).toHaveCount(0);
    const prompt = await page.locator(".question-card h2").textContent();
    const qid = await page
      .locator(".question-card")
      .getAttribute("data-question-id");
    let q = questions.find((q) => q.id === qid?.replace(/-match$/, ""));
    if (!q && prompt?.startsWith("Match this definition"))
      q = questions.find(
        (q) =>
          q.type === "choice" &&
          q.vocab.length === 1 &&
          prompt.endsWith(q.explanation),
      );
    expect(q).toBeTruthy();
    if (q!.type === "order") {
      for (const name of q!.answer.split(" > "))
        await page
          .locator(".word-bank")
          .getByRole("button", { name, exact: true })
          .click();
    } else if (["write", "concept"].includes(q!.type))
      await page.getByLabel("Your English answer").fill(q!.answer);
    else
      await page
        .locator(".answers")
        .getByRole("button", { name: q!.answer, exact: true })
        .click();
    await page.getByRole("button", { name: "Save answer & continue" }).click();
    if (i < 9) await expect(page.locator(".feedback")).toHaveCount(0);
  }
  await expect(page.locator(".exam-score")).toContainText("10.0");
  await expect(
    page.getByRole("heading", { name: "Review by topic" }),
  ).toBeVisible();
});
test("body lab, memory, breathing and delivery interactions", async ({
  page,
}) => {
  await goto(page, "lab");
  await page.locator("#body-stomach").click();
  await expect(page.locator("main h2")).toContainText("Stomach");
  await page
    .getByRole("combobox", { name: "Mode", exact: true })
    .selectOption("lapbook");
  await page
    .locator(".word-bank")
    .getByRole("button", { name: "Mouth", exact: true })
    .click();
  await page.locator(".target-grid button").nth(0).click();
  await expect(page.getByText("1 / 10 organs placed")).toBeVisible();
  await goto(page, "game/memory");
  await page
    .getByRole("button", { name: "Turn over card 1", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Turn over card 2", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText(
    /matching pair|Different cards/,
  );
  await goto(page, "game/breathe");
  await page.getByRole("button", { name: "Inhale", exact: true }).click();
  await expect(page.locator(".anatomy")).toHaveClass(/breath-in/);
  await page.getByRole("button", { name: "Exhale", exact: true }).click();
  await expect(page.locator(".anatomy")).toHaveClass(/breath-out/);
  await goto(page, "game/deliver");
  let pos = 12;
  async function move(to: number) {
    while (pos % 5 !== to % 5) {
      const right = pos % 5 < to % 5;
      await page
        .getByRole("button", { name: right ? "Move right" : "Move left" })
        .click();
      pos += right ? 1 : -1;
    }
    while (Math.floor(pos / 5) !== Math.floor(to / 5)) {
      const down = pos < to;
      await page
        .getByRole("button", { name: down ? "Move down" : "Move up" })
        .click();
      pos += down ? 5 : -5;
    }
    await page.getByRole("button", { name: "Collect or deliver here" }).click();
  }
  for (const to of [0, 4, 24]) {
    await move(2);
    await move(20);
    await move(to);
  }
  await expect(
    page.getByText("Mission complete! The body has its supplies."),
  ).toBeVisible();
});
test("parent settings, print layout and offline reload", async ({
  page,
  context,
}, info) => {
  await goto(page, "parent");
  await page.getByLabel("Student name").fill("Explorer");
  await page.getByLabel("Language support").selectOption("english");
  await page.reload();
  await expect(page.getByLabel("Student name")).toHaveValue("Explorer");
  await goto(page, "print");
  await page
    .getByRole("combobox", { name: "Resource", exact: true })
    .selectOption("respiratory");
  await page.emulateMedia({ media: "print" });
  await page.screenshot({
    path: `qa/print-${info.project.name}.png`,
    fullPage: true,
  });
  await expect(page.locator(".sidebar")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(async () => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBeTruthy();
  await context.setOffline(true);
  await page.reload();
  await goto(page, "game/spelling");
  await expect(
    page.getByRole("heading", { name: "Spelling Lab" }),
  ).toBeVisible();
  await context.setOffline(false);
});

test("all three lessons complete through their mini quizzes", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "desktop",
    "Lesson content is shared; touch mechanics are covered in each viewport.",
  );
  test.setTimeout(120000);
  async function solve() {
    const card = page.locator(".question-card");
    const id = await card.getAttribute("data-question-id");
    let q = questions.find((q) => q.id === id);
    let answer = q?.answer;
    const selected = card.locator(".organ.selected");
    if (await selected.count()) {
      const classes = await selected.getAttribute("class");
      const organ = classes!.match(/organ-([^ ]+)/)![1];
      answer = word(organ).en;
    }
    if (await card.locator(".order-slots").count()) {
      const title = await card.locator("h2").textContent();
      for (const id of title!.includes("food") ? foodJourney : airJourney)
        await card
          .locator(".word-bank")
          .getByRole("button", { name: word(id).en, exact: true })
          .click();
    } else if (await card.locator("input").count())
      await card.locator("input").fill(answer!);
    else
      await card
        .locator(".answers")
        .getByRole("button", { name: answer!, exact: true })
        .click();
    await card
      .getByRole("button", { name: "Check answer", exact: true })
      .click();
    await card.getByRole("button", { name: "Continue", exact: true }).click();
  }
  for (const [system, steps] of [
    ["digestive", 10],
    ["respiratory", 9],
    ["circulatory", 8],
  ] as const) {
    await goto(page, "lesson/" + system);
    for (let i = 0; i < steps - 1; i++) {
      await solve();
      await page
        .getByRole("button", { name: "Next discovery", exact: true })
        .click();
    }
    await page.getByRole("button", { name: "Start my mini quiz" }).click();
    for (let i = 0; i < 5; i++) await solve();
    await expect(
      page.getByRole("heading", { name: "Mission complete!" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Back to lesson" }).click();
    await expect(
      page.getByRole("button", { name: "Print my summary" }),
    ).toBeVisible();
  }
  const progress = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("my-body-adventure-v1")!),
  );
  expect(progress.lessonSteps).toEqual({
    digestive: 10,
    respiratory: 9,
    circulatory: 8,
  });
});

test("new-word study groups stay stable and all vocabulary modes work", async ({
  page,
}) => {
  await goto(page, "vocabulary");
  await page
    .getByRole("combobox", { name: "Words", exact: true })
    .selectOption("new");
  await expect(
    page.getByRole("button", { name: "Flip vocabulary card" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next word", exact: true }).click();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("my-body-adventure-v1")!),
  );
  expect(
    Object.keys(saved.objectives).filter((id) => id.startsWith("word:")).length,
  ).toBeLessThanOrEqual(3);
  await page
    .getByRole("combobox", { name: "Words", exact: true })
    .selectOption("all");
  for (const mode of [
    "en-es",
    "es-en",
    "image-en",
    "en-image",
    "audio-image",
    "definition",
  ]) {
    await page
      .getByRole("combobox", { name: "Study mode", exact: true })
      .selectOption(mode);
    await expect(page.locator(".answers button")).toHaveCount(4);
  }
  await page
    .getByRole("combobox", { name: "Study mode", exact: true })
    .selectOption("spelling");
  await expect(
    page.getByRole("heading", { name: "Spelling Lab" }),
  ).toBeVisible();
});
