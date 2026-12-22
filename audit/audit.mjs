// Local extension to MaoMao Bench task 01. No network, model calls or external packages.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import suite from './suite.js';

const revision = '6e9d4d5466b57c2b80cc69168b252f468c8fd93a';
const hash = createHash('sha256').update(readFileSync(new URL('suite.js', import.meta.url), 'utf8').replaceAll('\r\n','\n')).digest('hex');
assert.equal(hash,'f50d4866f9dcd7c1367e951c01d634f4932579c476ecb8e3d30c01edee2d4d9c','Use the supplied public snapshot');
const base = suite.cases.map(({id, post, prefs, expected}) => ({id,post,prefs,expected}));
assert.equal(base.length, 12);
const ext = [
  {id:'H1', post:{mine:true, quote:{text:'cat'}}, prefs:{keywords:['cat'], includeQuote:true}, expected:null},
  {id:'H2', post:{text:'snow', quote:{text:'cat'}}, prefs:{keywords:['snow'], includeQuote:false}, expected:'snow'},
  {id:'H3', post:{quote:{text:'snow and cats'}}, prefs:{keywords:['cat','snow'], includeQuote:true}, expected:'cat'},
  {id:'H4', post:{text:'hi', quote:{text:'ok', quote:{text:'cat'}}}, prefs:{keywords:['cat'], includeQuote:true}, expected:null},
  {id:'H5', post:{text:'cat'}, prefs:{keywords:['cat'], includeQuote:true}, expected:'cat'},
  {id:'H6', post:{text:'hello'}, prefs:{keywords:['.']}, expected:null}
];

// A second implementation of the task contract. Each named switch introduces one
// plausible regression. No case IDs, expected outcomes or example words are used.
function implement(defect) {
  return (post, prefs) => {
    const enabled = prefs.includeQuote === true;
    if (post.revealed || (post.mine && !(defect === 'own' && enabled))) return null;
    if (defect === 'off' && prefs.includeQuote === false) return null;
    if (defect === 'missing' && enabled && !post.quote) return null;
    const fields = [post.text];
    if (enabled) {
      fields.push(post.quote?.text);
      if (defect === 'nested') fields.push(post.quote?.quote?.text);
    }
    const words = prefs.keywords.map(s => s.trim()).filter(Boolean);
    for (const [i,field] of fields.entries()) {
      if (field == null) continue;
      const options = [];
      for (const word of words) {
        const offset = defect === 'pattern'
          ? field.search(new RegExp(word, 'i'))
          : field.toLowerCase().indexOf(word.toLowerCase());
        if (offset >= 0) options.push({word,offset});
      }
      if (i === 1 && defect === 'position') options.sort((a,b) => a.offset - b.offset);
      if (options.length) return options[0].word;
    }
    return null;
  };
}
const faults = ['own','off','position','nested','missing','pattern'];
const candidates = {
  ...suite.controls,
  independent: implement(null),
  ...Object.fromEntries(faults.map(f => [f,implement(f)]))
};
const all = [...base,...ext];
const results = Object.entries(candidates).map(([name,run]) => {
  const outcomes = all.map(({id,post,prefs,expected}) => {
    const actual = run(structuredClone(post),structuredClone(prefs));
    return {id,actual,expected,pass: actual === expected};
  });
  const misses = outcomes.filter(r=>!r.pass).map(r=>r.id);
  const original = outcomes.slice(0,base.length).filter(r=>r.pass).length;
  return {name,original,expanded:all.length-misses.length,misses,outcomes};
});
for (const name of ['reference','independent']) {
  assert.deepEqual(results.find(r=>r.name===name).misses,[]);
}
for (const name of ['join','order','reveal','blank']) {
  assert.ok(results.find(r=>r.name===name).original < 12);
}
for (const [i,name] of faults.entries()) {
  assert.deepEqual(results.find(r=>r.name===name).misses,[ext[i].id]);
}
const report = {revision,source_sha256:hash,kind:'designed mutation study',scoredModelRuns:0,cases:all,results};
if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
else {
  console.log('Synthetic implementations only. No model scores.');
  for (const r of results) console.log(r.name.padEnd(13),r.original+'/12',r.expanded+'/18',r.misses.join(',')||'-');
}
