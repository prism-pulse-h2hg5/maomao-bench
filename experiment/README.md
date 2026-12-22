# Pilot 01 · Handoff protocol

[Short brief A](A.txt) · [Expanded brief B](B.txt) · [Original case plan](contract.txt) · [Starter file](../starter/filter.mjs)

**Original pilot only.** A later [multi-session study](../handoff/) used a separate protocol and collected two complete pairs. In the initial pilot, two generation attempts ended before either produced code. They are unscored. There are zero complete pairs. The purpose of publishing the controls is to let others inspect the scoring procedure.

## Question

Does adding explicit constraints to a handoff help a coding agent preserve behavior while adding direct-quote filtering? A is intentionally shorter and leaves some decisions open. B supplies additional information, including how to break ties. Any difference can reflect that information. Missing a rule omitted from A does not by itself show a reasoning failure.

## Task contract

The candidate exports a synchronous function `match(post, prefs)`. When a rule applies, return the trimmed keyword in its original case. Return `null` otherwise. Ignore blank terms. Match case-insensitive substrings. Own posts and manually revealed posts stay visible. Examine the body first. Only if `prefs.includeQuote === true` and the body did not match, check the directly quoted text. Missing text counts as empty. Within each field the first matching keyword in list order wins. A phrase cannot span fields.

R1–R6 check legacy behavior at default settings. Q1–Q6 cover the switch, missing body, precedence, field boundaries and manual reveal. The [case plan](contract.txt) predates the attempted sessions. The executable suite and controls were implemented afterward. The task is public, so future runs cannot guarantee absence of prior exposure.

## A paired run

1. Fix the model, version if available, tool permissions, reasoning setting and time budget before generating code. Record the intended number of pairs in advance. Alternate A-first and B-first across pairs.
2. Use two fresh sessions, each with its own copy of only `starter/filter.mjs`. Send one UTF-8 brief in Chinese to each. Do not expose the other session, case plan, control variants or tests. No external tools beyond reading and editing that file.
3. Preserve the first submission without changes. Record any request that produced no artifact separately, including timeouts and service failures. A candidate that cannot be loaded is an invalid artifact. Never count a missing submission as a functional failure or a pass.
4. Review the returned source. In a separate isolated environment, run `node check.mjs --candidate path/to/filter.mjs --json` from the repository root. Importing the module runs its code with the current user's permissions. The harness assumes cooperative synchronous code and does not enforce process isolation, time limits or tamper resistance.
5. Record the outcome for every attempted arm. For scored candidates retain the 12 exact results, the R and Q subtotals and full pass (12/12). Report complete pairs separately from attempts, ties, missing artifacts and invalid artifacts. Do not replace failed attempts silently. Use synthetic inputs only.

For a private run log use a row like this. Keep logs outside the published project until reviewed.

```text
pair_id,arm,order,model_version,settings,budget_seconds,status,R_pass,Q_pass,full_pass,failed_ids
```

Per-case results matter more than a single total here. Q3 and Q4 separate a priority error from a cross-field error. This is one short task, with correlated checks and no independent validation set. It cannot support a general model ranking or a claim about multi-day performance.
