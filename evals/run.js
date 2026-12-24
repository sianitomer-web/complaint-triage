// Runs one evaluation step with the real model. It costs money, so without
// --yes it only shows the expected cost.
//   npm run eval -- before v1 --yes
//   npm run eval -- after v2 --yes
//   npm run eval -- final v2 --yes     (once, when the instructions are finished)
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { classify } from "../src/classify.js";
import { createModel, loadInstructions, MODEL } from "../src/model.js";
import { costUsd, findMistakes, runAll, scoreRun } from "./score.js";

const RUNS = 3;
const AT_ONCE = 5;
const SETS = { before: "practice", after: "practice", final: "final" };
const HEADER =
  "date,step,set,instructions,model,correct_per_run,total,missed_urgent_per_run,false_alarms_per_run,human_checks_per_run,passed,input_tokens,output_tokens,cost_usd\n";
const file = (path) => new URL(path, import.meta.url);

const [step, version, confirm] = process.argv.slice(2);
if (!SETS[step] || !version) {
  console.error("Usage: npm run eval -- <before|after|final> <instructions version> [--yes]");
  process.exit(1);
}

const instructions = loadInstructions(version);
const cases = JSON.parse(readFileSync(file(`./${SETS[step]}.json`), "utf8"));
const checks = cases.length * RUNS;

if (confirm !== "--yes") {
  // High on purpose: 1,000 tokens in, and the longest answer allowed, for every check.
  const most = costUsd({ input: checks * 1000, output: checks * 1024 });
  console.log(`${checks} checks (${cases.length} complaints x ${RUNS} runs) with ${MODEL}, instructions ${version}.`);
  console.log(`Expected cost: at most about $${most.toFixed(2)}. Nothing was sent. Add --yes to run.`);
  process.exit(0);
}

const tokens = { input: 0, output: 0 };
const failures = [];
const askModel = createModel({
  instructions,
  onUsage: (usage) => {
    tokens.input += usage.input_tokens;
    tokens.output += usage.output_tokens;
  },
});
const all = Array.from({ length: RUNS }, (_, r) => cases.map((c) => ({ ...c, run: r + 1 }))).flat();
const word = (urgent) => (urgent ? "urgent" : "not urgent").padEnd(10);
let done = 0;
const answers = await runAll(all, AT_ONCE, async (c) => {
  const answer = await classify(c.complaint, askModel, { onFailure: (error) => failures.push(error.message) });
  // One line per answer, so a person can follow the evaluation while it runs.
  const [mistake] = findMistakes([c], [[answer]]);
  const progress = String(++done).padStart(String(all.length).length);
  console.log(`${progress}/${all.length}  run ${c.run}  ${c.id}  correct: ${word(c.urgent)}  model: ${word(answer.urgent)}  ${mistake ? `X ${mistake.kind}` : "OK"}`);
  return answer;
});
console.log();

if (tokens.output === 0) {
  console.error(`The model never answered, so there is no score to save. First cause: ${failures[0]}`);
  process.exit(1);
}

const runs = Array.from({ length: RUNS }, (_, r) => answers.slice(r * cases.length, (r + 1) * cases.length));
const scores = runs.map((run) => scoreRun(cases, run));
const mistakes = findMistakes(cases, runs);
const passed = scores.every((s) => s.passed) ? "yes" : "no";
const cost = costUsd(tokens).toFixed(4);
const each = (key) => scores.map((s) => s[key]).join(" / ");
const date = new Date().toISOString().slice(0, 16).replace("T", " ");

const history = file("./history.csv");
if (!existsSync(history)) writeFileSync(history, HEADER);
const row = [
  date, step, SETS[step], version, MODEL, each("correct"), cases.length, each("missedUrgent"),
  each("falseAlarms"), each("humanChecks"), passed, tokens.input, tokens.output, cost,
];
appendFileSync(history, row.join(",") + "\n");

const cell = (text) => text.replaceAll("|", "/").replaceAll("\n", " ");
const list = mistakes.length
  ? [
      "| Run | Complaint | Mistake | Text | The model's reason |",
      "|---|---|---|---|---|",
      ...mistakes.map((m) => `| ${m.run} | ${m.id} | ${m.kind} | ${cell(m.complaint)} | ${cell(m.reason)} |`),
    ].join("\n")
  : "None.";
const report = `# Evaluation: ${step}, instructions ${version}

${date} UTC · ${SETS[step]} set, ${cases.length} complaints, ${RUNS} runs · ${MODEL}

| | Run 1 / Run 2 / Run 3 |
|---|---|
| Correct, of ${cases.length} | ${each("correct")} |
| Missed urgent | ${each("missedUrgent")} |
| False alarms | ${each("falseAlarms")} |
| Needs a human check | ${each("humanChecks")} |

**Pass mark reached:** ${passed} · **Cost:** $${cost} (${tokens.input} tokens in, ${tokens.output} out)

## Every mistake

${list}
`;
mkdirSync(file("./results/"), { recursive: true });
writeFileSync(file(`./results/${date.replace(/[: ]/g, "-")}-${step}-${version}.md`), report);
console.log(report);
if (failures.length) console.log(`Model failures: ${[...new Set(failures)].join("; ")}`);
