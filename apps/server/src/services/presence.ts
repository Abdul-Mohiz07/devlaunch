import type express from 'express';

/**
 * Knows how many DevLaunch pages are open. Each page holds one request open for as long as it exists, so closing it
 * is noticed at once. The launcher asks for the number and keeps the server running while a page needs it.
 */
export function createPresence(pingMs = 20_000) {
  let pages = 0;
  const count: express.RequestHandler = (_req, res) => {
    res.json({ pages });
  };
  const hold: express.RequestHandler = (_req, res) => {
    pages += 1;
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Cache-Control', 'no-store');
    res.write('\n');
    const ping = setInterval(() => res.write('\n'), pingMs);
    res.on('close', () => {
      clearInterval(ping);
      pages -= 1;
    });
  };
  return { count, hold };
}
