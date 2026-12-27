/** Properties for an anchor that leaves the app. Only http(s) addresses become links: anything else (a malformed or script address) stays inert and says so. */
export function extLink(url: unknown): { href?: string; target?: '_blank'; rel?: string; 'aria-disabled'?: true; title?: string } {
  try {
    const p = new URL(String(url));
    if (p.protocol === 'https:' || p.protocol === 'http:') return { href: p.href, target: '_blank', rel: 'noopener noreferrer' };
  } catch { /* falls through */ }
  return { 'aria-disabled': true, title: 'This link is not available. Search for the course title instead.' };
}
