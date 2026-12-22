# MaoMao Bench | What can a perfect score miss?

**Coverage audit.** This standalone extension examines one synthetic post-filter task. The live site still demonstrates the original 12 checks. This package adds six more. It contains no private posts, account credentials, agent conversations or scored model submissions.

## Reproduce

Use Node.js 22 or later from the folder containing this file. No dependencies, network access or sign-in are needed.

```sh
node audit.mjs
node audit.mjs --json
```

The first command checks the public snapshot, runs all variants and prints their results. The second emits the complete inputs, expectations and outputs for comparison with `results.json`. Exit code 0 means that the built-in checks behaved as recorded. There is no model call.

The baseline is an unmodified copy of [suite.js at 6e9d4d5](https://github.com/prism-pulse-h2hg5/maomao-bench/blob/6e9d4d5466b57c2b80cc69168b252f468c8fd93a/assets/suite.js). The [original contract](https://github.com/prism-pulse-h2hg5/maomao-bench/blob/6e9d4d5466b57c2b80cc69168b252f468c8fd93a/experiment/README.md) supplies the behavioral expectations. A match returns the trimmed keyword in its original case. A null result leaves the post visible.

## What changed?

The two correct implementations pass all 18 checks. Four existing negative controls already fail at least one original check. Each of the six new negative controls passes the original 12 and misses exactly its targeted additional check.

| Case | Mutation | Expected | Faulty return |
| --- | --- | --- | --- |
| H1 | Ignore the own-post exemption with quotes enabled | null | cat |
| H2 | Disable the whole filter when quotes are off | snow | null |
| H3 | Prefer text position over keyword order inside a quote | cat | snow |
| H4 | Read a nested quote beyond the direct quote | null | cat |
| H5 | Require a quote before scanning the body | cat | null |
| H6 | Interpret a literal period as a regular expression | null | . |

For example, R4 checks a reader's own post with the quote feature off. Q5 tests a manually revealed post with the feature on. Neither covers the combination of own post and enabled quote filtering. H1 fills that gap.

The new variants and their probes were co-designed with AI assistance after inspecting the public checks. They are diagnostic examples, not independent observations of how often software fails. These cases are public to anyone receiving this package. Keep them separate from any future blind evaluation. No claims about a specific model, long-running autonomy, or field reliability follow.

## Layout

- `suite.js` contains the pinned 12-case suite and the original controls.
- `audit.mjs` contains the six new checks, a second implementation, six single-fault variants and result assertions.
- `results.json` records the 216 outcomes for 12 implementations across 18 cases, including the original checks.
- [Handoff study](../handoff/) uses these 18 checks to score separately collected model code.

[Interactive baseline](https://bench.4092817.xyz/#en) · [Project repository](https://github.com/prism-pulse-h2hg5/maomao-bench)
