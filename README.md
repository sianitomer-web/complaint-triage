# Complaint Triage

Reads one customer complaint in Hebrew and decides if a person needs to see it now.

Built for Electric Wize, a fictional company that runs public charging stations for electric cars. Complaints about danger ("there is a burning smell from the station") should not wait in the same queue as "I did not get a receipt". All complaints here are invented.

## Status

Documents only. The classifier, tests and evaluation are not built yet.

## Where each stage is

| Stage | Question it answers | Where |
|---|---|---|
| **Design** | What do we build, for whom, and why? | [Discovery](docs/01-discovery.md) · [Scope](docs/02-scope.md) · [SPEC](SPEC.md) · [Architecture](Architecture.md) |
| **Place** | Where does each part run, and what are the limits? | [Architecture, sections 2 and 3](Architecture.md#2-where-each-part-runs) |
| **Manage** | How does work move from a task to `main`? | [Practice](Practice.md) · [Milestones](docs/03-board.md) · [Project board](https://github.com/users/sianitomer-web/projects/6) · pull requests |
| **Test** | How do we know it works? | `tests/` for the code · `evals/` for the model's judgment |

New here? Start with [SPEC.md](SPEC.md). It explains the company, the problem and the words we use.

Deployment is out of scope and is the next stage.
