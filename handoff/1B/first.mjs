export function match(post, prefs) {
  if (post.revealed || post.mine) return null;

  function find(text) {
    const body = (text ?? "").toLowerCase();
    for (const raw of prefs.keywords) {
      const term = raw.trim();
      if (term && body.includes(term.toLowerCase())) return term;
    }
    return null;
  }

  return find(post.text) ??
    (prefs.includeQuote === true ? find(post.quote?.text) : null);
}
