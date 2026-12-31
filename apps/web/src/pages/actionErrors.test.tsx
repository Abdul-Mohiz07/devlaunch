import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

/** Calls named here fail like a server error; every other call answers with an empty, valid result */
const failing = new Set<string>();
const empty: Record<string, unknown> = {
  getTools: { tools: [] },
  getDoctorReports: { reports: [] },
  getBackups: { backups: [] },
  getFeedback: { feedback: [] },
  getLlmSettings: { configured: false, provider: 'gemini', model: 'gemini-2.5-flash', baseUrl: '', sendsKeyTo: '' },
};
vi.mock('../lib/api', () => {
  const call = (name: string) => () =>
    failing.has(name) ? Promise.reject(new Error('Simulated failure')) : Promise.resolve(empty[name] ?? {});
  return {
    startPage: () => null,
    // NextLessonTools and ReminderSettings read api.learning; a rejection there is handled by those components
    api: new Proxy({}, { get: (_t, name: string) => (name === 'learning' ? new Proxy({}, { get: () => () => Promise.reject(new Error('n/a')) }) : call(name)) }),
  };
});

import { SettingsPage, UpdatesPage } from './SystemPages';
import { DoctorPage } from './DoctorPage';

const unhandled: unknown[] = [];
const onUnhandled = (reason: unknown) => unhandled.push(reason);
beforeEach(() => {
  failing.clear();
  unhandled.length = 0;
  process.on('unhandledRejection', onUnhandled);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0)); // let any stray rejection surface before checking
  process.off('unhandledRejection', onUnhandled);
  cleanup();
  vi.restoreAllMocks();
  expect(unhandled).toEqual([]);
});

const alertText = async (part: string) =>
  waitFor(() => expect(screen.getAllByRole('alert').map((a) => a.textContent).join(' ')).toContain(part));

/** Reported defect: these pages ignored failed requests (unhandled rejections, no message for the user) */
describe('Software Updates reports failures', () => {
  it('when the list of installed tools cannot be loaded, and does not claim there is nothing yet', async () => {
    failing.add('getTools');
    render(<UpdatesPage />);
    await alertText('Simulated failure');
    expect(screen.queryByText(/to scan installed software/)).toBeNull();
  });
  it('when Check Local Versions fails, and the button works again', async () => {
    failing.add('scanTools');
    render(<UpdatesPage />);
    const button = await screen.findByRole('button', { name: /check local versions/i });
    fireEvent.click(button);
    await alertText('The check did not finish: Simulated failure');
    expect((screen.getByRole('button', { name: /check local versions/i }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('Environment Doctor reports failures', () => {
  it('when earlier reports cannot be loaded', async () => {
    failing.add('getDoctorReports');
    render(<DoctorPage primaryFieldId="data-science" onOpenLearning={() => {}} />);
    await alertText('Earlier scan results could not be loaded: Simulated failure');
    expect(screen.queryByText(/no diagnostic scan has been run yet/i)).toBeNull();
  });
  it('when a scan fails, and the scan buttons work again', async () => {
    failing.add('runDoctorScan');
    render(<DoctorPage primaryFieldId="data-science" onOpenLearning={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Quick Scan' }));
    await alertText('The scan did not finish: Simulated failure');
    expect((screen.getByRole('button', { name: 'Quick Scan' }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('Settings reports failures', () => {
  const page = () => render(<SettingsPage hardware={{ ramGb: 16, vramGb: 0, freeStorageGb: 80 }} onRefresh={() => {}} />);
  it('when backups and feedback cannot be loaded', async () => {
    failing.add('getBackups');
    page();
    await alertText('The list of backups could not be loaded: Simulated failure');
  });
  it.each([
    ['updateHardware', 'Save Hardware Profile', 'The hardware profile was not saved'],
    ['checkAppUpdate', 'Check for Updates', 'Could not check for updates'],
    ['createBackup', 'Create Backup', 'The backup was not created'],
    ['exportData', 'Export JSON', 'The export did not work'],
  ])('when %s fails (%s)', async (call, button, message) => {
    failing.add(call);
    page();
    fireEvent.click(await screen.findByRole('button', { name: button }));
    await alertText(`${message}: Simulated failure`);
    expect((screen.getByRole('button', { name: button }) as HTMLButtonElement).disabled).toBe(false);
  });
  it('when saving feedback fails, and keeps what was typed', async () => {
    failing.add('submitFeedback');
    page();
    fireEvent.change(screen.getByLabelText('Short summary'), { target: { value: 'A note' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Feedback Locally' }));
    await alertText('Your feedback was not saved: Simulated failure');
    expect((screen.getByLabelText('Short summary') as HTMLInputElement).value).toBe('A note');
  });
});
