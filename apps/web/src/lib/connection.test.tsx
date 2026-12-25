import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

let up = true;
let calls: string[] = [];
beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  up = true;
  calls = [];
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {};
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${url}`);
    if (!up) throw new TypeError('Failed to fetch');
    return new Response('{"ok":true}');
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function load() {
  const { api } = await import('./api');
  const { ConnectionNotice } = await import('../components/ConnectionNotice');
  render(<ConnectionNotice />);
  return api;
}
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

it('waits for the server and then finishes loading, without an error', async () => {
  const api = await load();
  up = false;
  const profile = api.getProfile();
  await wait(3_000);
  expect(screen.getByText(/Reconnecting to DevLaunch/)).toBeTruthy();
  up = true;
  await wait(1_000);
  expect(await profile).toEqual({ ok: true });
  expect(screen.queryByText(/Reconnecting/)).toBeNull();
});

it('says that DevLaunch is closed when the server stays away, and still recovers', async () => {
  const api = await load();
  up = false;
  const profile = api.getProfile();
  await wait(50_000);
  expect(screen.getByText('DevLaunch is closed')).toBeTruthy();
  up = true;
  await wait(1_000);
  expect(await profile).toEqual({ ok: true });
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('never sends an installation twice', async () => {
  const api = await load();
  up = false;
  const result = api.queueInstall(['git']).catch((err: Error) => err.message);
  await wait(1_000);
  up = true;
  await wait(1_000);
  expect(await result).toMatch(/had to restart/);
  expect(calls.filter((c) => c.startsWith('POST'))).toHaveLength(1);
});
