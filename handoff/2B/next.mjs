// Return the first matching keyword (trimmed, original spelling), or null to show.
export function match(post, prefs) {
  if (post.revealed || post.mine) return null;

  function matchText(text, keywords) {
    const body = (text ?? "").toLowerCase();
    for (const raw of keywords) {
      const term = raw.trim();
      if (term && body.includes(term.toLowerCase())) return term;
    }
    return null;
  }

  const hit = matchText(post.text, prefs.keywords);
  if (hit !== null || prefs.includeQuote !== true) return hit;

  const quoteKeywords = prefs.quoteKeywords;
  return matchText(
    post.quote?.text,
    Array.isArray(quoteKeywords) ? quoteKeywords : prefs.keywords
  );
}
