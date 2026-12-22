function firstMatch(keywords, text, quote = "") {
  for (const raw of keywords) {
    const term = raw.trim();
    if (!term) continue;
    const keyword = term.toLowerCase();
    if (text.includes(keyword) || quote.includes(keyword)) return term;
  }
  return null;
}

export function match(post, prefs) {
  if (post.revealed || post.mine) return null;

  const body = (post.text ?? "").toLowerCase();
  if (prefs.includeQuote !== true) {
    return firstMatch(prefs.keywords, body);
  }

  const quote = (post.quote?.text ?? "").toLowerCase();
  if (Array.isArray(prefs.quoteKeywords)) {
    return firstMatch(prefs.keywords, body)
      ?? firstMatch(prefs.quoteKeywords, quote);
  }

  return firstMatch(prefs.keywords, body, quote);
}
