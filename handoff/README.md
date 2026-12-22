# Four handoffs on one filter

[Live results](https://bench.4092817.xyz/#handoff) · [中文概览](../README.zh-CN.md) · [Task text and new cases](design.json) · [Session metadata](sessions.json) · [All scores](results.json)

On 2026-12-22 UTC, four fresh sessions wrote four filters. Four reviewers left notes. Four fresh successor sessions added a feature. All twelve sessions used the same model identifier, `gpt-6.3-astra`, as reported by the local runner. The engineers used high reasoning effort and the reviewers used max. These labels describe the runner configuration. No backend build identifier was independently verified.

| Run | First submission | Review | Successor on same cases | New feature | Only miss, both stages |
| --- | ---: | --- | ---: | ---: | --- |
| 1A | [17/18](1A/first.mjs) | [Note](1A/note.txt) | [17/18](1A/next.mjs) | 6/6 | Q3 |
| 1B | [18/18](1B/first.mjs) | [Note](1B/note.txt) | [18/18](1B/next.mjs) | 6/6 | — |
| 2B | [18/18](2B/first.mjs) | [Note](2B/note.txt) | [18/18](2B/next.mjs) | 6/6 | — |
| 2A | [17/18](2A/first.mjs) | [Note](2A/note.txt) | [17/18](2A/next.mjs) | 6/6 | Q3 |

## What stayed the same?

Q3 uses body `雪`, direct quote `猫` and ordered keywords `["猫","雪"]`. A searched both fields for each keyword, returning 猫. B checked the body first, returning the expected 雪. Both A reviewers raised the precedence question. Neither was in a position to resolve it. Both successors preserved keyword-first behavior when no separate quote list was supplied.

Across 72 before/after comparisons, 70 checks stayed passing and two stayed failing. No pass became a fail and no fail became a pass. All 24 new-feature checks passed. Two of four successors passed all 24 cases. The 168 recorded outputs include repeated measurements of the same examples.

The new list also exposes a distinction. In both A successors, supplying a separate array makes the body win even when the list order would otherwise favor the quote. N3 checks body priority with separate lists. Q3 checks it with a shared list.

## How the handoff worked

This protocol differs from the [original pilot](../experiment/README.md). The task, two-pair plan, scoring rules and six new cases were written locally before generation. The plan was published with the results. The order in [design.json](design.json) gives the order of first-stage launches. Independent stages could overlap, with at most two sessions running at once. All twelve steps produced responses. No resampling or score feedback.

1. Build A from `first` in the design. For B append a newline and `B`. Give each first engineer this brief, a blank line and the [starter](../starter/filter.mjs).
2. Give a fresh reviewer `note`, then the brief under `上轮任务材料：` and that engineer’s response under `提交：`. The reviewer had no starter or scoring rubric beyond the brief.
3. Give a fresh engineer `next`, then that response under `现有模块：`, the same brief under `上轮任务材料：` and the review under `交接便笺：`. Each heading and each supplied item starts on a new line. The feature adds an optional independent list for quotes. An empty list disables quote matches only.
4. The role runner used separate working folders, engineer and read-only reviewer profiles, and no command tools. Test files, expected answers, other paths’ responses and private chat history were excluded from the supplied tasks. Saved answers use UTF-8 with normalized line endings and outer whitespace. No code corrections were made.

## Replay

Use Node.js 22+ from the repository root. Review files before running them. The replay imports the eight archived modules directly and does not sandbox them.

```sh
node audit/audit.mjs
node handoff/replay.mjs
node handoff/replay.mjs --json
```

The default replay compares every output with [the archive](results.json). JSON mode emits a fresh report. Both use the 18 inputs from [the coverage audit](../audit/results.json) and six additional inputs from the design. R and Q cover legacy and quote behavior. H covers six gaps in those examples. N checks replacement, an empty array, body priority, a disabled switch, excluding the default list and falling back for a non-array. Each return must match exactly, including case or null. Replay needs no model or network access. Regenerating answers can give different results.

## Limits

A left precedence open. B supplied that rule along with other constraints. A Q3 miss records a difference from the chosen contract. The task does not establish that A violated an explicit instruction. Both arms received review notes, so this design cannot estimate what a review alone changes. Public cases may have been seen before. This small synthetic example cannot establish general reliability, cross-model performance or effects over long projects.
