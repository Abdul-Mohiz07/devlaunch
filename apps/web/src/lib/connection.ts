/**
 * The connection to the DevLaunch server on this PC. The launcher restarts the server when it stops, at the same
 * address and with the same token, so a page only has to wait and carry on.
 */
export type ConnectionState = 'connected' | 'reconnecting' | 'stopped';

const RETRY_MS = 500;
const STOPPED_AFTER_MS = 45_000;

let state: ConnectionState = 'connected';
let waiting: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: ConnectionState) {
  if (next === state) return;
  state = next;
  listeners.forEach((listener) => listener());
}
export const getConnectionState = () => state;
export function onConnectionChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves when the server answers again. It never gives up: the server can still come back later. */
export function waitForServer(headers: Record<string, string>): Promise<void> {
  waiting ??= (async () => {
    const since = Date.now();
    setState('reconnecting');
    for (;;) {
      const answer = await fetch('/api/presence', { headers, signal: AbortSignal.timeout(5_000) }).catch(() => null);
      if (answer?.ok) break;
      if (Date.now() - since > STOPPED_AFTER_MS) setState('stopped');
      await pause(RETRY_MS);
    }
    waiting = null;
    setState('connected');
  })();
  return waiting;
}

/** Tells the server that this page is open, and notices at once when the server stops. */
export function holdConnection(headers: Record<string, string>): void {
  const hold = async () => {
    for (;;) {
      try {
        const res = await fetch('/api/presence/hold', { headers });
        if (res.status === 401 || res.status === 403) return; // not opened by the launcher; the page explains that
        const reader = res.body!.getReader();
        while (!(await reader.read()).done);
      } catch {
        // The server stopped: wait below
      }
      await waitForServer(headers);
    }
  };
  // One request for all windows together, because browsers allow only six connections. The lock passes to
  // another window when the one that holds it is closed.
  if (navigator.locks) void navigator.locks.request('devlaunch-open', hold);
  else void hold();
}
