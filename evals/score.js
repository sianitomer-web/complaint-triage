// Counts how good the model's decisions were. No model and no files here,
// so every rule can be tested. The pass mark: SPEC.md, section 10.

const PASS_SHARE = 0.9; // 18 of 20 in practice, 9 of 10 in the final set
const USD_PER_MILLION = { input: 0.1, output: 0.5 }; // Claude Haiku 5.5, checked 2026-12-24

function kindOfMistake(expected, answer) {
  if (answer.needsHumanCheck) return "needs a human check";
  if (answer.urgent === expected) return null;
  return expected ? "missed urgent" : "false alarm";
}

export function scoreRun(cases, answers) {
  if (cases.length !== answers.length) throw new Error(`${cases.length} complaints but ${answers.length} answers`);
  const kinds = cases.map((c, i) => kindOfMistake(c.urgent, answers[i]));
  const count = (kind) => kinds.filter((k) => k === kind).length;
  const correct = count(null);
  const missedUrgent = count("missed urgent");
  return {
    correct,
    total: cases.length,
    missedUrgent,
    falseAlarms: count("false alarm"),
    humanChecks: count("needs a human check"),
    passed: missedUrgent === 0 && correct >= cases.length * PASS_SHARE,
  };
}

export const findMistakes = (cases, runs) =>
  runs.flatMap((answers, r) =>
    cases
      .map((c, i) => ({ run: r + 1, id: c.id, kind: kindOfMistake(c.urgent, answers[i]), complaint: c.complaint, reason: answers[i].reason }))
      .filter((m) => m.kind),
  );

export const costUsd = ({ input, output }) =>
  (input * USD_PER_MILLION.input + output * USD_PER_MILLION.output) / 1_000_000;

// Works on a few items at once, and keeps the results in the original order.
export async function runAll(items, atOnce, work) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await work(items[i]);
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
  return results;
}
