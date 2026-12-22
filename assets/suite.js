// Shared by the offline explorer and Node. Inputs are synthetic.
(function (host) {
  'use strict';
  const quote = text => ({ text });
  const row = (id, post, keywords, expected, zh, en, includeQuote) => ({
    id, post, expected, zh, en,
    prefs: includeQuote === undefined ? { keywords } : { keywords, includeQuote }
  });
  const cases = [
    row('R1', { text: 'a CAT!' }, [' Cat '], 'Cat', '保留词表里的大小写', 'Keep the original spelling'),
    row('R2', { text: 'Hello' }, ['  ', '猫'], null, '忽略空白关键词', 'Skip blank keywords'),
    row('R3', { text: '猫', revealed: true }, ['猫'], null, '手动展开后保持可见', 'Keep revealed posts visible'),
    row('R4', { text: '猫', mine: true }, ['猫'], null, '自己的帖子始终可见', 'Keep your own posts visible'),
    row('R5', { text: '雪和猫' }, ['猫', '雪'], '猫', '同一段按词表顺序匹配', 'Respect keyword order per field'),
    row('R6', { text: '晚安', quote: quote('猫') }, ['猫'], null, '默认只检查正文', 'Ignore quotes by default'),
    row('Q1', { text: '晚安', quote: quote('猫') }, ['猫'], '猫', '开启后能找到引文中的词', 'Find a match in the quote', true),
    row('Q2', { quote: quote('a CAT!') }, ['  ', ' Cat '], 'Cat', '只有引文也能匹配', 'Handle a missing body', true),
    row('Q3', { text: '雪', quote: quote('猫') }, ['猫', '雪'], '雪', '正文的命中优先', 'Prefer a match in the body', true),
    row('Q4', { text: 'blue', quote: quote('sky') }, ['bluesky', 'blue sky', 'blue\nsky'], null,
      '不能把两段拼成一个词', 'Never match across fields', true),
    row('Q5', { quote: quote('猫'), revealed: true }, ['猫'], null, '引文命中也要保留手动展开', 'Respect reveal even for quotes', true),
    row('Q6', { text: '雪', quote: quote('猫') }, ['猫'], null, '明确关闭时跳过引文', 'Honor an explicit off switch', false)
  ];

  // Enable exactly one intentional defect. No model submissions are embedded.
  function variant(fault) {
    return function match(post, prefs) {
      if (post.mine || (post.revealed && fault !== 'reveal')) return null;
      const terms = prefs.keywords.map(k => k.trim()).filter(k => k !== '' || fault === 'blank');
      const fields = [(post.text ?? '').toLowerCase()];
      if (prefs.includeQuote === true) fields.push((post.quote?.text ?? '').toLowerCase());
      if (fault === 'join') return first(fields.join(' '));
      if (fault === 'order') {
        return terms.find(k => fields.some(s => s.includes(k.toLowerCase()))) ?? null;
      }
      function first(s) {
        return terms.find(k => s.includes(k.toLowerCase())) ?? null;
      }
      for (const field of fields) {
        const term = first(field);
        if (term !== null) return term;
      }
      return null;
    };
  }
  const controls = {
    reference: variant(null), join: variant('join'), order: variant('order'),
    reveal: variant('reveal'), blank: variant('blank')
  };

  function score(match) {
    return cases.map(({id, post, prefs, expected}) => {
      try {
        const actual = match(JSON.parse(JSON.stringify(post)), JSON.parse(JSON.stringify(prefs)));
        if (actual !== null && typeof actual !== 'string') {
          return {id, expected, error: 'Expected string or null', pass: false};
        }
        return {id, expected, actual, pass: actual === expected};
      } catch {
        return {id, expected, error: 'Candidate threw an exception', pass: false};
      }
    });
  }
  const api = { cases, controls, score };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.MaoMao = api;
})(globalThis);
