// Return the first matching keyword (trimmed, original spelling), or null to show.
export function match(post, prefs) {
  if (post.revealed || post.mine) return null;
  const body = (post.text ?? "").toLowerCase();
  const quote = prefs.includeQuote === true
    ? (post.quote?.text ?? "").toLowerCase()
    : "";
  for (const raw of prefs.keywords) {
    const term = raw.trim();
    if (!term) continue;
    const needle = term.toLowerCase();
    if (body.includes(needle) || quote.includes(needle)) return term;
  }
  return null;
}
