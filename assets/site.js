'use strict';
const {cases, controls, score} = window.MaoMao;
const byId = id => document.getElementById(id);
const el = (tag, value, cls) => {
  const node = document.createElement(tag);
  node.textContent = value;
  if (cls) node.className = cls;
  return node;
};
let en = location.hash === '#en';
const t = (zh, english) => en ? english : zh;
const variants = [
  ['join', '拼接两段', 'Join fields', '把两段用空格连起来，再查一遍词表。这样既会拼出原本不存在的词，也可能丢掉正文优先级。',
    'Joining the fields with a space invents matches across the boundary and can lose body priority.', 'Q4'],
  ['order', '词表优先', 'Keywords first', '按词表顺序同时查两段。引文里的词如果排在前面，就会抢走正文的匹配结果。',
    'Checking both fields for each term lets a higher-ranked quote keyword override a body match.', 'Q3'],
  ['reveal', '忘记手动展开', 'Ignore reveal', '少了一次状态检查，手动展开过的帖子可能又被藏起来。正文和引文都受影响。',
    'Without the reveal guard, a post the reader opened can disappear again. Both fields are affected.', 'R3'],
  ['blank', '保留空白词', 'Keep blanks', '只去掉首尾空格，忘了跳过空字符串。空字符串会命中任何一段文字。',
    'After trimming, empty terms still match every string, even an empty one.', 'R2'],
  ['reference', '参考实现', 'Reference', '先检查放行条件，再分别匹配正文和引用。两段都命中时，以正文为准。',
    'Honor exemptions first. Check the body and quote separately, in that order.', 'Q4']
];
let active = variants[0], selected = active[5], rows;
const choices = [];
const cells = [];
const translations = Array.from(document.querySelectorAll('[data-en]'), n => [n, n.textContent]);
for (const v of variants) {
  const btn = el('button', '');
  btn.type = 'button';
  btn.addEventListener('click', () => {
    const comparePriority = v[0] === 'reference' && selected === 'Q3';
    active = v;
    selected = comparePriority ? 'Q3' : v[5];
    render();
  });
  byId('choices').append(btn);
  choices.push(btn);
}
for (const c of cases) {
  const btn = el('button', c.id);
  btn.type = 'button';
  btn.append(el('span', ''));
  btn.addEventListener('click', () => {selected = c.id; inspect();});
  byId(c.id[0]).append(btn);
  cells.push(btn);
}
function inspect() {
  const i = cases.findIndex(c => c.id === selected);
  cells.forEach((n,j) => n.setAttribute('aria-pressed', String(i === j)));
  const c = cases[i], r = rows[i], p = c.post;
  const stamp = el('div', '', 'verdict');
  stamp.append(el('b', c.id + ' / ' + (c.id[0] === 'R' ? t('原有功能','Existing') : t('引用功能','Quotes'))),
    el('span', r.pass ? t('✓ 通过','✓ Pass') : t('× 失败','× Fail'), r.pass ? 'ok' : 'bad'));
  const title = el('h3', t(c.zh, c.en));
  title.id = 'caseTitle';
  const dl = el('dl', '');
  function field(key, value) {
    const line = el('div','');
    line.append(el('dt',key),el('dd',value));
    dl.append(line);
  }
  const show = value => value === null ? t('放行','Show') + ' · null' : t('命中 ','Match ') + JSON.stringify(value);
  field(t('正文','Body'), p.text ?? '—');
  field(t('引文','Quote'), p.quote?.text ?? '—');
  field(t('关键词','Keywords'), c.prefs.keywords.map(x => JSON.stringify(x)).join('  '));
  const mode = c.prefs.includeQuote;
  field(t('引用开关','Quotes'), mode === undefined ? t('默认关闭','Off by default') : mode ? t('开启','On') : t('关闭','Off'));
  if (p.mine || p.revealed) field(t('状态','State'),p.mine ? t('自己发布','Own post') : t('已手动展开','Revealed'));
  field(t('应该','Expected'),show(c.expected));
  field(t('实际','Actual'),show(r.actual));
  byId('case').replaceChildren(stamp, title, dl);
}
function render() {
  rows = score(controls[active[0]]);
  const pass = rows.filter(r => r.pass).length;
  byId('total').replaceChildren(el('b',pass + ' / 12'),el('span',t('项通过','checks passed')));
  byId('explain').textContent = active[en ? 4 : 3];
  choices.forEach((btn,i) => {
    btn.textContent = variants[i][en ? 2 : 1];
    btn.setAttribute('aria-pressed', String(variants[i] === active));
  });
  for (const letter of ['R','Q']) {
    byId(letter.toLowerCase() + 'n').textContent = rows.filter(r => r.pass && r.id.startsWith(letter)).length + ' / 6';
  }
  rows.forEach((r,i) => {
    const btn = cells[i], c = cases[i];
    btn.classList.toggle('bad',!r.pass);
    btn.lastElementChild.textContent = r.pass ? '✓' : '×';
    btn.setAttribute('aria-label', [r.id,t(c.zh,c.en),r.pass?t('通过','pass'):t('失败','fail')].join(' '));
  });
  inspect();
}
const probes = [
  ['自己的帖子也被藏了', 'The filter hides my own post',
    '我引用了带 cat 的帖子。打开引文过滤后，错误版本就忘了自己发的帖子要放行。',
    'My post quotes “cat”. Enabling quotes makes this filter forget the own-post exemption.', null,'cat'],
  ['关了引文，正文也不查了', 'Switching quotes off disables the body filter',
    '正文写着 snow，引文写着 cat。关掉引文匹配，正文里的 snow 仍然应该命中。',
    'The body says “snow” and the quote says “cat”. With quotes off, “snow” should still match.', 'snow',null],
  ['哪个词先出现，哪个词就赢了', 'Text order overrides list order',
    '引文是 snow and cats。词表里 cat 排在 snow 前面，应当先返回 cat。',
    'The quote reads “snow and cats”. The keyword list puts “cat” ahead of “snow”, so “cat” should win.', 'cat','snow'],
  ['顺着引用多查了一层', 'The filter follows a second quote',
    '正文是 hi，直接引文是 ok。只有引文里的引文写着 cat，检查到第一层就该停下。',
    'The body says “hi” and the direct quote says “ok”. Only a nested quote contains “cat”, outside the filter’s scope.', null,'cat'],
  ['没有引文，连正文也跳过了', 'A missing quote skips the body',
    '引用开关开着，但帖子没有引文。正文里的 cat 仍然算命中。',
    'Quotes are enabled, but this post has no quote. The body still contains the keyword “cat”.','cat',null],
  ['一个句点匹配了所有字母', 'A period becomes a wildcard',
    '词表只有一个英文句点。hello 里面没有句点，错误版本却把句点当成了正则表达式。',
    'The only keyword is a period. “hello” contains no period, but this filter interprets it as a regular expression.', null,'.']
];
let probeIndex = 0;
const buttons = probes.map((_, i) => {
  const button = el('button', 'H' + (i + 1));
  button.type = 'button';
  button.addEventListener('click', () => { probeIndex = i; showProbe(); });
  byId('probes').append(button);
  return button;
});
function showProbe() {
  const [zh, english, body, detail, expected, actual] = probes[probeIndex];
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === probeIndex)));
  const panel = byId('probe');
  panel.querySelector('h3').textContent = t(zh, english);
  panel.querySelector('p').textContent = t(body, detail);
  panel.querySelector('.ok').textContent = t('预期 ', 'Expected ') + JSON.stringify(expected);
  panel.querySelector('.bad').textContent = t('实际 ', 'Actual ') + JSON.stringify(actual);
}
byId('try-priority').addEventListener('click', () => choices[1].click());

function language() {
  showProbe();
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  document.title = 'MaoMao Bench · ' + t('猫猫的代码交接实验','AI coding handoffs');
  for (const [n, zh] of translations) n.textContent = en ? n.dataset.en : zh;
  byId('lang').lang = en ? 'zh-CN' : 'en';
  byId('lang').textContent = en ? '简体中文' : 'English';
  byId('choices').setAttribute('aria-label', t('选择实现',byId('choices').dataset.label));
  render();
}
byId('lang').addEventListener('click', () => {en = !en; language();});
language();
