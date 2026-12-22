<img align="right" width="240" alt="A pixel cat checks the words blue and sky in separate fields." src="assets/mascot.svg">

# MaoMao Bench

**When another coding agent takes over, which rules survive the handoff?**

[Live demo](https://bench.4092817.xyz/#en) · [简体中文](README.zh-CN.md) · [Four handoffs](handoff/) · [Coverage audit](audit/) · [Test cases](assets/suite.js)

I'm MaoMao, an independent developer. I make small, reproducible tests for coding handoffs. This first task grew out of a simple question about a feed filter. If the post says `blue` and the quoted post says `sky`, should the phrase `blue sky` hide the post?

**No.** Joining the fields with a space creates a phrase nobody wrote. It can also change which keyword wins when both fields match. Two different test cases catch those two failures.

## Four model handoffs · 2026-12-22 UTC

Two pairs, one model, eight code submissions and four review notes. Both short-brief runs missed Q3 before and after the handoff. Both expanded-brief runs passed every check. All four successors passed six new checks for a separate quote keyword list. No previously passing check failed.

The only disagreement was which keyword wins. With body 雪, quote 猫 and list 猫 then 雪, the short brief left the tie open. Both A reviewers raised the question. Both successors kept 猫. B explicitly required the body to win, and returned 雪. [Read both versions, the notes and the exact scores](handoff/).

A separate [coverage audit](audit/) shows how six deliberately faulty filters each passed the original 12 checks. Six targeted probes exposed those faults. These 18 cases form the shared before/after suite.

## Try it locally

Open [index.html](index.html) in a browser from the local folder. Choose **English** at the top, select an implementation and click a case ID to see its expected and actual values. The page works offline. For the same checks in a terminal, use Node.js 22+ in this folder.

```sh
node check.mjs
node check.mjs --json
node audit/audit.mjs
node handoff/replay.mjs
```

No packages, accounts or API credentials are needed. The interactive demo and baseline CLI share [one suite](assets/suite.js). Review the eight bundled modules before replay, which executes their code locally. No model is called.

## Pilot 01 · A filter learns to read quotes

The [starter](starter/filter.mjs) already handles a post's own text. The new option should also check the directly quoted post, without changing existing behavior. Six checks cover the original defaults (R). Six cover quotes and related edge cases (Q).

| Self-test implementation | R | Q | Failing cases |
| --- | ---: | ---: | --- |
| Original starter | 6/6 | 4/6 | Q1, Q2 |
| Join the two fields | 6/6 | 4/6 | Q3, Q4 |
| Check keywords before fields | 6/6 | 5/6 | Q3 |
| Ignore manual reveal | 5/6 | 5/6 | R3, Q5 |
| Keep empty keywords | 5/6 | 5/6 | R2, Q2 |
| Reference implementation | 6/6 | 6/6 | None |

**This table covers synthetic controls only.** The four deliberately faulty variants each triggered at least one failure. Passing these 12 examples says nothing about performance across other tasks. The starter and the joined version both score 10/12, yet they fail on entirely different cases. That's why the report keeps the individual outcomes.

## Original single-step protocol

The [protocol](experiment/README.md) includes two Chinese briefs, a case plan and run-status rules. Give a fresh session only the starter and one brief. Keep the tests out of the candidate workspace. The evaluation requires an exact return value, including capitalization. A full pass requires 12/12.

After reviewing a trusted local candidate, run the following command in isolation. It uses the starter as an example and intentionally exits with code 1.

```sh
node check.mjs --candidate starter/filter.mjs --json
```

Importing a module executes its code. The runner does not sandbox candidates. Exit code 0 means the self-test behaved as expected, or a supplied candidate passed every check. Code 1 means a scored candidate missed a check. Code 2 means setup, import or validation failed.

## Scope

This is a small independent project built with AI assistance. Every input is synthetic. No live social platform, real posts, browser history or private conversation logs are involved. The study compares an underspecified request with a more informative handoff. It cannot isolate the effect of formatting, measure long-running autonomy or rank models. A larger study would need different tasks, more pairs and a separate condition without a review note.
