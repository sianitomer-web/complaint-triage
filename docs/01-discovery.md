# 01 - Discovery

> Electric Wize is a fictional company, so these answers are assumptions we chose, not findings from a real client. With a real client, each one is checked in conversation.

## The company

Electric Wize runs public charging stations for electric cars in parking lots, malls and streets. Drivers charge their cars and pay through an app. When something goes wrong, they write a complaint to customer support.

## 1. Situation today

- Dozens of complaints arrive every day, and all of them enter one queue.
- Support reads them in order of arrival. "I was charged twice" and "there is a burning smell from the station" wait the same way.
- **At risk:** a complaint about a real danger can wait for hours before anyone reads it.

## 2. Real goal

A dangerous complaint is seen by a person right away, not when its turn comes. The number that matters most: **urgent complaints that were missed. Target: 0.**

## 3. What we cannot lean on

- **The customer's tone.** People report danger calmly, and get angry about money.
- **The customer's label.** Nobody marks their own complaint correctly.
- **The model alone.** It can be wrong or return a broken answer, so code checks every answer.
- **Spare time of the shift manager.** Too many false alarms, and they stop looking.
- **Real data.** We have none, so every complaint here is invented. A good score here does not prove the same score on real complaints.

## 4. Already tried, still unknown

- **Tried:** an earlier project for the same company, the [Complaint Investigator](https://github.com/sianitomer-web/electric-wize-complaint-investigator), has a step, built in Make without code, that flags urgent complaints. It worked in a few hand-made checks, but its accuracy was never measured.
- **Not checked yet:** how real drivers write, how many complaints a day are truly urgent, and how many false alarms a shift manager accepts.

## 5. When we would stop

If the tool still misses urgent complaints after the steps in the [SPEC, section 10](../SPEC.md#10-how-we-know-it-works), it must not decide alone. We stop and say so, instead of lowering the pass mark.

## Which stage is the business in?

We place a business in one of three stages before choosing a tool: firefighter (everything is urgent), builder (growing and adding order) and inspector (runs by systems and data). Assumed here: **builder**. Electric Wize has a working support team and a system for complaints, but sorting is still manual. Sorting complaints is a good first target at this stage: quick to build, does not change how the team is organised, easy to measure, and has one owner (the shift manager). With a real client this is scored with a questionnaire, not assumed.

## Workflow or agent?

**Workflow.** The steps are known in advance and never change: check the text, ask the model one question, check the answer. An agent is for work where the next step depends on what was just found.

**Decision:** go. The task is small, repeats all day, and can be measured.
