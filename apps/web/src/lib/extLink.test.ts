import { describe, expect, it } from 'vitest';
import { extLink } from './extLink';

describe('extLink', () => {
  it('opens ordinary web addresses in a new tab without leaking the opener', () => {
    const l = extLink('https://docs.python.org/3/tutorial/');
    expect(l.href).toBe('https://docs.python.org/3/tutorial/');
    expect(l.target).toBe('_blank');
    expect(l.rel).toContain('noopener');
  });
  it.each(['javascript:alert(1)', 'data:text/html,x', 'file:///C:/Windows', 'not a url', '', undefined, null])('keeps %s inert and explains why', (bad) => {
    const l = extLink(bad);
    expect(l.href).toBeUndefined();
    expect(l['aria-disabled']).toBe(true);
    expect(l.title).toMatch(/not available/);
  });
});
