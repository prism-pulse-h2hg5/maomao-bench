// Re-score only the reviewed submissions shipped with this study.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const design = read('design.json');
assert.equal(createHash('sha256').update(design).digest('hex'),
  'd140fd7465a66e9a3ddd8878ca3e7b4f31ea6ecd8151603a96143172537d3918');
const { sequence, cases, base } = JSON.parse(design);
const audit = JSON.parse(read('../audit/results.json'));
assert.equal(audit.revision, base);
const prior = audit.cases;
const extra = cases.map(([id,post,prefs,expected]) => ({id,post,prefs,expected}));
assert.equal(prior.length, 18);
assert.equal(extra.length, 6);
assert.equal(new Set([...prior,...extra].map(c => c.id)).size, 24);

function score(match, tests) {
  const rows = tests.map(({id,post,prefs,expected}) => {
    const actual = match(structuredClone(post), structuredClone(prefs));
    assert.ok(typeof actual === 'string' || actual === null);
    return { id, expected, actual, pass: actual === expected };
  });
  const failed = rows.filter(row => !row.pass).map(row => row.id);
  return { passed: rows.length - failed.length, failed, rows };
}
const runs = [];
for (const id of sequence) {
  const a = await import('./' + id + '/first.mjs');
  const b = await import('./' + id + '/next.mjs');
  const first = score(a.match, prior);
  const retained = score(b.match, prior);
  const feature = score(b.match, extra);
  const regressions = retained.failed.filter(q => !first.failed.includes(q));
  const repairs = first.failed.filter(q => !retained.failed.includes(q));
  runs.push({ id, first, retained, feature, regressions, repairs });
}
const report = { base, runs };
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.table(runs.map(({id, first, retained, feature, regressions, repairs}) => ({
    id, first: first.passed + '/18', beforeMiss: first.failed.join(),
    retained: retained.passed + '/18', afterMiss: retained.failed.join(),
    feature: feature.passed + '/6', newMiss: feature.failed.join(),
    regressions: regressions.join(), repairs: repairs.join()
  })));
  assert.deepEqual(report, JSON.parse(read('results.json')), 'Replay differs from the archive');
  console.log('All recorded outputs reproduced.');
}
