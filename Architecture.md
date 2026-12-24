# Architecture - Complaint Triage

> How the parts connect, where each one runs, the limits, and why. What the tool does: [SPEC.md](SPEC.md).
> When the system changes, this file changes in the same pull request.

## 1. System diagram

```mermaid
flowchart LR
    subgraph local["Our code (Node.js)"]
        IN["Complaint text"] --> V1["Check the input"]
        V1 --> P["Add the instructions"]
        V2["Check the answer"] --> OUT["urgent, reason, needsHumanCheck"]
        V1 -- "too long, or no Hebrew" --> OUT
        V1 -- "empty" --> ERR["Error"]
    end
    P --> M["Claude API"]
    M -- "answer, or no answer" --> V2
    T["Tests, with a fake model"] -.-> V1
    T -.-> V2
    E["Evaluation, 30 complaints"] -.-> IN
```

The model makes one decision. Code does everything that can be a fixed rule: checking the input, checking the answer, and choosing "urgent" when something fails.

## 2. Where each part runs

| Part | Where | Notes |
|---|---|---|
| Classifier | Tomer's computer | No server yet. Deployment is the next stage |
| Model | Claude API (Anthropic) | Paid per use, on Tomer's account |
| Tests | GitHub Actions | On every pull request. Free of model costs, needs no key |
| Evaluation | Tomer's computer, by hand | Uses the real model and costs money, so it never runs by itself |
| API key | `.env` file on Tomer's computer | Ignored by Git. `.env.example` holds the name only: `ANTHROPIC_API_KEY` |

It needs almost no computing power: the program sends text and waits for the answer.

## 3. Limits

| Limit | Number | What happens when it is reached |
|---|---|---|
| Complaint length | 2,000 characters | Not sent to the model. Result: urgent, "needs a human check" |
| Waiting for the model | 20 seconds per try, up to 3 tries | Result: urgent, "needs a human check" |
| Length of the model's answer | 1,024 tokens, including its thinking | A cut answer is not valid: urgent, "needs a human check" |
| Cost of the whole evaluation | Real cost: $0.015 for 150 complaint checks, about $0.0001 for one complaint | The expected cost is shown to Tomer before each run |
| Monthly spend on the API account | This project does not set one | Set a limit in the Claude Console before real use. When it is reached, the API stops answering |

## 4. Decisions

| Date | Choice | Why | What would change it |
|---|---|---|---|
| 2026-12-24 | Workflow, not an agent | The steps are always the same | If deciding required looking up other systems |
| 2026-12-24 | In doubt, urgent | A missed danger costs far more than a false alarm | If false alarms flood the shift manager |
| 2026-12-24 | Every failure ends as urgent | A broken tool must not hide a danger | Nothing |
| 2026-12-24 | Claude Haiku 5.5 (`claude-haiku-5-5`) | A small, clear task. The cheapest current Claude model, already used in the Complaint Investigator | If better instructions are not enough (SPEC, section 10) |
| 2026-12-24 | The API enforces the answer's structure, and code checks it again | The answer always arrives as `urgent` and `reason`, not as free text | Nothing |
| 2026-12-24 | The evaluation does not block a pull request | It costs money and needs a key. Its score is written in the pull request instead | Before deployment |
| 2026-12-24 | A final set of complaints, kept aside | A score on the complaints we tuned on is too optimistic | If we get real complaints to test on |
| 2026-12-24 | Node.js | Same language as the Complaint Investigator | If the real support system requires another |
