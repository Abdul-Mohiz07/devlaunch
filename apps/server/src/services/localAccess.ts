import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type express from 'express';

/**
 * Who may talk to the local server.
 *
 * Every website open on this PC can send requests to 127.0.0.1, so being local proves nothing. Each launch
 * creates a random session token that only the DevLaunch window receives (in the URL fragment, which browsers
 * never send to a server). Host and Origin are checked as well, so DNS rebinding and other local web apps fail
 * even before the token is looked at. No CORS headers are sent: no other origin may read a response.
 */
export const SESSION_HEADER = 'x-devlaunch-token';

export function createSessionToken(): string {
  return randomBytes(32).toString('hex');
}

const digest = (value: string) => createHash('sha256').update(value).digest();

export function isLocalHost(host: string | undefined, port: number | undefined): boolean {
  return Boolean(host && port) && (host === `127.0.0.1:${port}` || host === `localhost:${port}`);
}

/** Applies to every request, including the static files. */
export function requireLocalHost(): express.RequestHandler {
  return (req, res, next) => {
    if (!isLocalHost(req.headers.host, req.socket.localPort)) {
      res.status(403).json({ error: 'This address is not allowed.' });
      return;
    }
    next();
  };
}

/** Applies to every /api request. */
export function requireSession(token: string): express.RequestHandler {
  if (token.length < 32) throw new Error('A session token of at least 32 characters is required.');
  const expected = digest(token);
  return (req, res, next) => {
    const { origin, host } = req.headers;
    const site = req.headers['sec-fetch-site'];
    if ((origin !== undefined && origin !== `http://${host}`) || site === 'cross-site' || site === 'same-site') {
      res.status(403).json({ error: 'Requests from other websites are not allowed.' });
      return;
    }
    const given = req.headers[SESSION_HEADER];
    if (typeof given !== 'string' || !timingSafeEqual(digest(given), expected)) {
      res.status(401).json({ error: 'Open DevLaunch from its shortcut to use it.' });
      return;
    }
    next();
  };
}

export function securityHeaders(): express.RequestHandler {
  return (_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  };
}
