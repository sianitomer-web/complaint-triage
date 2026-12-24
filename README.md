# Complaint Triage

Reads one customer complaint in Hebrew and decides if a person needs to see it now.

Built for Electric Wize, a fictional company that runs public charging stations for electric cars. Complaints about danger ("there is a burning smell from the station") should not wait in the same queue as "I did not get a receipt". All complaints here are invented.

## Status

All four stages are done. The tests run on every pull request, and a failing test blocks the merge. The evaluation reached the pass mark.

## Scores

Each complaint ran 3 times, and all 3 runs gave the same score. Model: Claude Haiku 5.5. The whole evaluation cost $0.015.

| Step | Instructions | Complaints | Correct | Missed urgent | False alarms | Pass mark | Details |
|---|---|---|---|---|---|---|---|
| Before | [v1](instructions/v1.md), short | 20, practice set | 18 of 20 | 0 | 2 | reached | [Result](evals/results/2026-12-24-09-58-before-v1.md) |
| After | [v2](instructions/v2.md), improved | 20, practice set | 19 of 20 | 0 | 1 | reached | [Result](evals/results/2026-12-24-10-02-after-v2.md) |
| Final | v2, not changed | 10, never used before | 10 of 10 | 0 | 0 | reached | [Result](evals/results/2026-12-24-10-05-final-v2.md) |

**Known mistake, left as it is:** a driver wrote "I was electrocuted when I saw the bill", a Hebrew figure of speech, and the model marks it urgent. It is a false alarm that costs a few minutes. Teaching the model to ignore that word could hide a real electric shock.

**What the scores do not prove:** the sets are small, and the complaints are invented, not real. Some final complaints resemble practice ones, such as a hot handle and a hot plug, so 10 of 10 says little about new kinds of complaint. Before real use, the tool needs a check on real complaints.

## Where each stage is

| Stage | Question it answers | Where |
|---|---|---|
| **Design** | What do we build, for whom, and why? | [Discovery](docs/01-discovery.md) · [Scope](docs/02-scope.md) · [SPEC](SPEC.md) · [Architecture](Architecture.md) |
| **Place** | Where does each part run, and what are the limits? | [Architecture, sections 2 and 3](Architecture.md#2-where-each-part-runs) |
| **Manage** | How does work move from a task to `main`? | [Practice](Practice.md) · [Milestones](docs/03-board.md) · [Project board](https://github.com/users/sianitomer-web/projects/6) · pull requests |
| **Test** | How do we know it works? | `tests/` for the code · `evals/` for the model's judgment |

## Try it

Needs Node.js 22 or newer.

```bash
npm install
npm test
```

The tests use a fake model, so they are free and need no key. To classify a real complaint, copy `.env.example` to `.env`, add a Claude API key, and run:

```bash
npm run classify -- "יש ריח שרוף מהעמדה"
```

To see what an evaluation would cost, without sending anything:

```bash
npm run eval -- before v1
```

Adding `--yes` runs it with the real model.

New here? Start with [SPEC.md](SPEC.md). It explains the company, the problem and the words we use.

Deployment is out of scope and is the next stage.
