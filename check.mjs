import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import suite from './assets/suite.js';
import { match as starter } from './starter/filter.mjs';

const { score, cases, controls } = suite;
const failed = rows => rows.filter(r => !r.pass).map(r => r.id);
const known = {
  reference: [], join: ['Q3', 'Q4'], order: ['Q3'], reveal: ['R3', 'Q5'], blank: ['R2', 'Q2']
};

function checkControls() {
  assert.deepEqual(cases.map(c => c.id), ['R1','R2','R3','R4','R5','R6','Q1','Q2','Q3','Q4','Q5','Q6']);
  assert.deepEqual(Object.keys(controls), Object.keys(known));
  for (const [name, expected] of Object.entries(known)) {
    const rows = score(controls[name]);
    assert.ok(rows.every(r => !r.error), name + ' threw an error');
    assert.deepEqual(failed(rows), expected, name);
  }
  assert.deepEqual(failed(score(starter)), ['Q1', 'Q2'], 'Unexpected starter behavior');
}
function result(name, fn) {
  const rows = score(fn);
  const count = prefix => rows.filter(r => r.pass && r.id.startsWith(prefix)).length;
  return {name, legacy: count('R'), quote: count('Q'), passed: count(''), total: rows.length, failed: failed(rows), rows};
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const rest = args.filter(v => v !== '--json');
  if (rest.length && (rest.length !== 2 || rest[0] !== '--candidate' || !rest[1].endsWith('.mjs'))) {
    throw Error('Usage: node check.mjs [--candidate reviewed-file.mjs] [--json]');
  }
  checkControls();
  const candidate = rest.length === 2;
  let report;
  if (candidate) {
    // Imports execute code. Only use reviewed, trusted files in an isolated environment.
    const mod = await import(pathToFileURL(resolve(rest[1])).href);
    if (typeof mod.match !== 'function') throw Error('Missing named export: match');
    report = [result('candidate', mod.match)];
    if (report[0].failed.length) process.exitCode = 1;
  } else {
    report = Object.entries({starter, ...controls}).map(([name, f]) => result(name, f));
  }
  if (json) {
    console.log(JSON.stringify({task: 'quote-filter-01', kind: candidate ? 'candidate' : 'controls', report}, null, 2));
  } else {
    console.log(candidate ? 'Candidate' : 'Self-test passed. Synthetic controls only. No model scores.');
    for (const r of report) {
      console.log(r.name.padEnd(12), 'R ' + r.legacy + '/6   Q ' + r.quote + '/6   total ' +
        r.passed + '/12   failed: ' + (r.failed.join(', ') || '-'));
    }
  }
}
main().catch(e => { console.error(e.message); process.exitCode = 2; });
