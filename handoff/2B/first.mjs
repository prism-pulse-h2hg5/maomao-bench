// Return the first matching keyword (trimmed, original spelling), or null to show.
export function match(post, prefs) {
  if (post.revealed || post.mine) return null;

  function matchText(text) {
    const body = (text ?? "").toLowerCase();
    for (const raw of prefs.keywords) {
      const term = raw.trim();
      if (term && body.includes(term.toLowerCase())) return term;
    }
    return null;
  }

  const hit = matchText(post.text);
  if (hit !== null) return hit;
  return prefs.includeQuote === true ? matchText(post.quote?.text) : null;
}
