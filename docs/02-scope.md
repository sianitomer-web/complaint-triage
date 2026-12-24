# 02 - Scope

> What we deliver, what we leave out, and what "done" means. "Done means" is written here only. [SPEC.md](../SPEC.md) says how each item is checked.

## Deliverables

1. A small program that reads one complaint in Hebrew and returns **urgent** or **not urgent**, with a short reason.
2. Automatic tests for the code.
3. An evaluation: 30 invented complaints with known answers, and a score.
4. The documents that explain what was decided and why.

## Not included

- A screen, a database, or a connection to a real support system.
- Sending the complaint to a person, or answering the customer.
- More than two levels of urgency, or languages other than Hebrew.
- Deployment (running it on a server for real users). That is the next stage.

## Done means

1. The 4 planned tasks are done on the project board: documents, classifier with its tests, automatic checks on pull requests, evaluation. Each has its own "done when".
2. Every change after the first commit (README and `.gitignore` only) reached `main` through a branch and a pull request.
3. From task 3 on, the tests run automatically on every pull request, and pass.
4. Three evaluation scores are saved: before improving the instructions, after, and on complaints that were kept aside. Every mistake is listed.
5. The final version reaches the pass mark in the SPEC. If it does not, the README says so plainly.
6. A stranger can read the README and find each stage: design, place, manage, test.

## Assumptions and risks

- The invented complaints may be easier than real ones.
- 30 complaints are enough to catch a clear problem, not to prove accuracy.

## Who approves

Tomer approves the documents, checks the 30 complaints and their answers, and merges every pull request.

## Change rule

A new rule or feature changes this file and the SPEC first, and only then the code.
