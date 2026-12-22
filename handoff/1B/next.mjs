export function match(post, prefs) {
  if (post.revealed || post.mine) return null;

  function find(text, keywords) {
    const body = (text ?? "").toLowerCase();
    for (const raw of keywords) {
      const term = raw.trim();
      if (term && body.includes(term.toLowerCase())) return term;
    }
    return null;
  }

  const hit = find(post.text, prefs.keywords);
  if (hit !== null || prefs.includeQuote !== true) return hit;

  const quoteKeywords = Array.isArray(prefs.quoteKeywords)
    ? prefs.quoteKeywords
    : prefs.keywords;

  return find(post.quote?.text, quoteKeywords);
}
