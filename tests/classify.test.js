// Tests for the code around the model. The model is fake, so they are free
// and give the same result every time. Rules: SPEC.md, section 6.
import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, HUMAN_CHECK_REASON, MAX_LENGTH } from "../src/classify.js";

const COMPLAINT = "הכבל התחמם מאוד והיה ריח שרוף";
const needsHuman = { urgent: true, reason: HUMAN_CHECK_REASON, needsHumanCheck: true };

// A fake model that returns a fixed answer and counts how often it was called.
function fakeModel(answer) {
  const model = async () => {
    model.calls += 1;
    if (answer instanceof Error) throw answer;
    return answer;
  };
  model.calls = 0;
  return model;
}

const run = (text, model, onFailure = () => {}) => classify(text, model, { onFailure });

for (const [name, text] of [["empty text", ""], ["only spaces", "  \n\t "], ["a missing text", undefined]]) {
  test(`${name} is an error, and the model is not called`, async () => {
    const model = fakeModel({ urgent: false, reason: "תקין" });
    await assert.rejects(run(text, model), /empty/);
    assert.equal(model.calls, 0);
  });
}

test("text over the limit needs a human check, and the model is not called", async () => {
  const model = fakeModel({ urgent: false, reason: "תקין" });
  assert.deepEqual(await run("א".repeat(MAX_LENGTH + 1), model), needsHuman);
  assert.equal(model.calls, 0);
});

test("text exactly at the limit goes to the model", async () => {
  const model = fakeModel({ urgent: false, reason: "תקין" });
  const result = await run("א".repeat(MAX_LENGTH), model);
  assert.equal(result.needsHumanCheck, false);
  assert.equal(model.calls, 1);
});

test("text with no Hebrew letters needs a human check, and the model is not called", async () => {
  const model = fakeModel({ urgent: false, reason: "תקין" });
  assert.deepEqual(await run("The cable is smoking!", model), needsHuman);
  assert.equal(model.calls, 0);
});

test("Hebrew mixed with English goes to the model", async () => {
  const model = fakeModel({ urgent: false, reason: "תקלה באפליקציה" });
  assert.equal((await run("האפליקציה מציגה Error 500", model)).needsHumanCheck, false);
});

for (const urgent of [true, false]) {
  test(`a valid answer (urgent: ${urgent}) is returned as it is`, async () => {
    const model = fakeModel({ urgent, reason: "הסבר קצר" });
    assert.deepEqual(await run(COMPLAINT, model), { urgent, reason: "הסבר קצר", needsHumanCheck: false });
  });
}

for (const [name, answer] of [
  ["no answer", null],
  ["an answer that is only text", "not urgent"],
  ["urgent as text instead of true or false", { urgent: "false", reason: "תקין" }],
  ["a missing reason", { urgent: false }],
  ["an empty reason", { urgent: false, reason: " " }],
  ["a reason that is not in Hebrew", { urgent: false, reason: "all good" }],
]) {
  test(`${name} needs a human check`, async () => {
    assert.deepEqual(await run(COMPLAINT, fakeModel(answer)), needsHuman);
  });
}

test("a model that fails needs a human check, and the cause is reported", async () => {
  let cause;
  const result = await run(COMPLAINT, fakeModel(new Error("timeout")), (error) => { cause = error; });
  assert.deepEqual(result, needsHuman);
  assert.match(cause.message, /timeout/);
});
