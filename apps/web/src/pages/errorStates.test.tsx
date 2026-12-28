import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

vi.mock('../lib/api', async () => {
  const fail = () => Promise.reject(new Error('Simulated failure'));
  return {
    startPage: () => null,
    api: new Proxy({}, { get: () => fail }),
  };
});

import { ActivityPage, EnvironmentsPage } from './SystemPages';
import { InstallerPage } from './InstallerPage';
import { KnowledgePage } from './LearningPages';

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** Found in the Phase 1 QA audit: when the server answered with an error these pages showed an empty state, as if nothing existed. */
describe('a failed load is reported, never shown as an empty list', () => {
  it('Activity History', async () => {
    render(<ActivityPage />);
    expect((await screen.findByRole('alert')).textContent).toContain('Simulated failure');
    expect(screen.queryByText('No activity recorded yet.')).toBeNull();
  });
  it('Installation Center', async () => {
    render(<InstallerPage />);
    expect((await screen.findByRole('alert')).textContent).toContain('Simulated failure');
    expect(screen.queryByText(/installation queue is empty/i)).toBeNull();
  });
  it('Knowledge Center', async () => {
    render(<KnowledgePage onOpenLearning={() => {}} />);
    expect((await screen.findByRole('alert')).textContent).toContain('Simulated failure');
    expect(screen.queryByText(/no resources/i)).toBeNull();
  });
});

describe('Environment Manager form', () => {
  it('says what is missing when the profile name is empty', async () => {
    render(<EnvironmentsPage fields={[]} primaryFieldId="data-science" />);
    screen.getByRole('button', { name: /create profile/i }).click();
    await waitFor(() => expect(screen.getAllByRole('alert').some((a) => /enter a name/i.test(a.textContent ?? ''))).toBe(true));
  });
});
