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
    const keyword = term.toLowerCase();
    if (body.includes(keyword) || quote.includes(keyword)) return term;
  }
  return null;
}
