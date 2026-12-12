# Changelog

## 1.7 · December 12, 2026

From a reading of three new papers on AI and human judgment. One has data: in five experiments with 3,132 people, seeing AI advice almost wiped out "I don't know" (36% of hard questions declined without the AI, 6% with it). The advice was wrong by design, so people got about a third as many right and felt more than twice as sure. It held whether they asked for the advice or it simply appeared. (Marcoccia, Quattrociocchi and Capraro, *AI advice suppresses people's willingness to say "I don't know", even when the advice is wrong and accuracy is incentivized*, arXiv:2607.13562, 2026 (preprint).) The other two papers have no data of their own and change no standard.

- **W8 Working With AI → 1.2:** three new rules. Write your own call before you read the AI's advice on a decision. "Not yet" is an answer. A label the AI made is a draft until a second method checks it.
- **C13 The Six-Lens Board → 1.2:** if an AI writes the board, put your own call and how sure you are on paper first. "Hold this open" is a valid reconciliation. The template gains one line. The schema does not change.
- **C8 Open Question Register → 1.1:** an answer that came only from an AI stays PROVISIONAL until its evidence is checked, and the weekly triage asks whether any question closed on AI advice alone.
- **R5 Evidence That Proves → 1.1:** a paper with no data of its own gives you ideas to test, not findings; a label an AI made is checked against a second method.

## 1.6 · December 5, 2026

- **C13 The Six-Lens Board → 1.1: the CRO seat is now the CMO seat.** The seats are CEO, CFO, CMO, CPO, Legal and Risk, in that order. The seat reads what it read before (positioning, value proposition, go-to-market friction, what the customer gains, where demand is and what blocks it) and now names the revenue that demand produces. The board stays six seats.
- **Schema and examples:** `schemas/six-lens-board.schema.json` requires `CMO` in place of `CRO`, in `seats` and in `pulling_against`. A record written to 1.0 fails the checker until its `CRO` key is renamed `CMO`; nothing else in the record changes.

## 1.5 · December 2, 2026

From the first field report: DEOS Open used to plan and start building a small paid web app with an AI coding agent, in one working day. What held up stays as it was. These are the five places it rubbed.

- **The checker no longer says PASS.** `tools/check.mjs` checks shape, and people read "PASS" as "verified." It now prints **SHAPE OK** and lists the standard's "Done when" items as boxes for a person to tick. Anything that read the old `PASS` line needs to look for `SHAPE OK`.
- **The checker takes a folder.** `node tools/check.mjs workspace/decisions` checks every record in it, in one run, and ends with a count. Exit 0 if every record is the right shape, 1 if any is not, 2 if nothing could be checked, so it can run in CI. Still no dependencies.
- **W8 Working With AI → 1.1:** a sixth step. Before the session ends, write new questions (C8), failures (C9) and the day's close (C12) to the workspace. Lessons from fast troubleshooting lived only in the chat, and C15 reads only the record.
- **P3 Release Checks → 1.1:** a new first category, **0 · Build & secrets.** The version that ships builds from a clean copy where it will run, every file kept out of version control on purpose has a named route into that build, and the build writes nothing outside its own folder. The report's deploy blocker was a file hidden from version control that the host builds from.
- **C1 Decision Record → 1.1:** says which copy is the record. With the checker, the JSON is the record and Markdown is a view; without it, the Markdown is. Keeping both by hand means they drift.
- README and `llms.txt` describe the checker's new output.

## 1.4 · November 20, 2026

- **New: C15 The Daily Improvement Pass** (Core). Once a day, read what the day's work left behind and propose what your standards should learn from it: lessons with evidence, failure candidates, exact amendments, unfiled work. It never adopts, produces nothing on a quiet day, runs the checks your standards name, and reports two numbers that say whether it is worth running. Adapted from DEOS cm_153. Core is now 15 standards; DEOS Open is 56.
- README, START-HERE, core/README, `llms.txt` and `standards.json` updated.
- **Copy no longer states how many standards there are** (README, START-HERE, `llms.txt`), so adding a standard needs no copy edits. The count lives only in `standards.json`, which `tools/build-index.mjs` writes. A test fails if a count comes back into the copy.

## 1.3 · November 17, 2026

- **New: C14 The Humane Check** (Core). Four questions to run before a decision that lands on other people: reason, empathy, autonomy, legacy. Distilled from DEOS's Humanist Core. Core is now 14 standards; DEOS Open is 55.
- README, START-HERE, core/README, `llms.txt` and `standards.json` updated.

## 1.2 · November 16, 2026

- **For agents:** `llms.txt` and `standards.json`, built from the standard files by `tools/build-index.mjs`.
- **Schemas:** JSON Schemas for the Decision Record (C1), Brief (C3), Gate (C5) and Six-Lens Board (C13), with a passing and a failing example of each.
- **Checker:** `tools/check.mjs`, no dependencies, plus `tools/check.test.mjs`, which confirms every failing example fails.
- C1, C3, C5 and C13 link to their schema.
- The CULT+MATH connector serves the standards (`list_standards`, `get_standard`).

## 1.1 · November 16, 2026

- **CONTRIBUTING.md:** three ways to help, house style, how changes are decided, and contribution licensing (same as the repo).
- **Issue forms:** Report a mistake, Request a standard, I used it.
- **Discussions** turned on for questions and show-and-tell.
- **Feedback without GitHub:** a form at cultmath.com/deos.
- README and START-HERE link to the cultmath.com/deos setup guide.

## 1.0 · November 16, 2026

First release. 54 standards in five parts:

- **Core (13):** C1–C12 from DEOS, plus **C13 The Six-Lens Board**.
- **Research (10):** includes **R3 Category Entry Point Read**, new in DEOS Open, built on the Ehrenberg-Bass Institute's published method.
- **Marketing & Brand (13):** includes **M13 The Sell-In Story**, new in DEOS Open, for products sold through distributors to operators.
- **Product & Innovation (8)**
- **Projects & People (10)**

Also: README, START-HERE, LICENSE (CC BY 4.0 for text, MIT for templates), and a starter workspace.

---

Ipalibo Da-Wariboko · CULT+MATH LLC · November 16, 2026
