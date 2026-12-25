import { beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => {
  sessionStorage.clear();
  vi.resetModules();
});

it('takes the session token from the address, hides it, and sends it with every request', async () => {
  window.history.replaceState(null, '', '/#token=abc123');
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => new Response('{}'));
  vi.stubGlobal('fetch', fetchMock);
  const { api } = await import('./api');
  expect(window.location.href).not.toContain('abc123');
  await api.queueInstall(['git']);
  expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get('x-devlaunch-token')).toBe('abc123');

  // A reload has no token in the address any more
  vi.resetModules();
  const reloaded = await import('./api');
  await reloaded.api.getProfile();
  expect(new Headers(fetchMock.mock.calls[1][1]?.headers).get('x-devlaunch-token')).toBe('abc123');
});
