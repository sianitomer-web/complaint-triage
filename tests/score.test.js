// Checks how the evaluation counts. A wrong count here would make a bad
// tool look good, so the counting itself has tests. Rules: SPEC.md, section 10.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { costUsd, findMistakes, runAll, scoreRun } from "../evals/score.js";

const cases = Array.from({ length: 20 }, (_, i) => ({ id: `P${i + 1}`, complaint: `תלונה ${i + 1}`, urgent: i < 10 }));
const answer = (urgent, needsHumanCheck = false) => ({ urgent, reason: "סיבה", needsHumanCheck });
const perfect = () => cases.map((c) => answer(c.urgent));

test("all answers right: full score, passed", () => {
  assert.deepEqual(scoreRun(cases, perfect()), { correct: 20, total: 20, missedUrgent: 0, falseAlarms: 0, humanChecks: 0, passed: true });
});

test("one missed urgent complaint fails the run, even with 19 of 20", () => {
  const answers = perfect();
  answers[0] = answer(false);
  const score = scoreRun(cases, answers);
  assert.equal(score.correct, 19);
  assert.equal(score.missedUrgent, 1);
  assert.equal(score.passed, false);
});

test("two false alarms still pass, three do not", () => {
  const answers = perfect();
  answers[10] = answers[11] = answer(true);
  assert.equal(scoreRun(cases, answers).passed, true);
  answers[12] = answer(true);
  const score = scoreRun(cases, answers);
  assert.equal(score.falseAlarms, 3);
  assert.equal(score.passed, false);
});

test("needsHumanCheck is not correct, even when the complaint is urgent", () => {
  const answers = perfect();
  answers[0] = answers[10] = answer(true, true);
  const score = scoreRun(cases, answers);
  assert.equal(score.correct, 18);
  assert.equal(score.humanChecks, 2);
  assert.equal(score.missedUrgent, 0);
  assert.equal(score.falseAlarms, 0);
});

test("the final set passes with 9 of 10, not with 8", () => {
  const ten = [...cases.slice(0, 5), ...cases.slice(10, 15)];
  const answers = ten.map((c) => answer(c.urgent));
  answers[9] = answer(true);
  assert.equal(scoreRun(ten, answers).passed, true);
  answers[8] = answer(true);
  assert.equal(scoreRun(ten, answers).passed, false);
});

test("a missing answer stops the count", () => {
  assert.throws(() => scoreRun(cases, perfect().slice(1)), /answers/);
});

test("every mistake is listed with its run and its kind", () => {
  const first = perfect();
  first[0] = answer(false);
  const second = perfect();
  second[10] = answer(true);
  second[1] = answer(true, true);
  assert.deepEqual(
    findMistakes(cases, [first, second]).map(({ run, id, kind }) => [run, id, kind]),
    [[1, "P1", "missed urgent"], [2, "P2", "needs a human check"], [2, "P11", "false alarm"]],
  );
});

test("answers keep the order of the complaints, with a limited number at once", async () => {
  let active = 0;
  let most = 0;
  const results = await runAll([5, 1, 3, 2, 4], 2, async (n) => {
    most = Math.max(most, ++active);
    await new Promise((done) => setTimeout(done, n));
    active -= 1;
    return n * 10;
  });
  assert.deepEqual(results, [50, 10, 30, 20, 40]);
  assert.equal(most, 2);
});

test("the cost follows the price of a million tokens", () => {
  assert.equal(costUsd({ input: 1_000_000, output: 1_000_000 }), 0.6);
});

for (const [name, urgent, regular] of [["practice", 10, 10], ["final", 5, 5]]) {
  test(`the ${name} set has ${urgent} urgent and ${regular} not urgent complaints`, () => {
    const set = JSON.parse(readFileSync(new URL(`../evals/${name}.json`, import.meta.url), "utf8"));
    assert.equal(set.filter((c) => c.urgent === true).length, urgent);
    assert.equal(set.filter((c) => c.urgent === false).length, regular);
    assert.equal(new Set(set.map((c) => c.id)).size, urgent + regular);
  });
}
