import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

/**
 * The installation screens a beginner sees: what kind of tool it is, what will run, the approval, and the result.
 * These tests render the React pages with a mocked server; they say nothing about Windows.
 */
const tool = (id: string, name: string, installSupport: number, extra: Record<string, unknown> = {}) => ({
  id, name, installSupport, category: 'Test', description: `${name} description`, pricing: 'free', level: 'beginner',
  supportedOs: ['windows'], minRamGb: 1, approxSizeMb: 10, docsUrl: 'https://example.org/docs',
  downloadUrl: `https://example.org/${id}/download`, officialWebsite: `https://example.org/${id}`, isCloudBased: installSupport === 4,
  installInstructions: 'i', configInstructions: 'c', verifyInstructions: 'v', whyUseful: 'w', recipes: [], ...extra,
});
const job = (over: Record<string, unknown>) => ({
  id: 'j1', toolId: 'git', toolName: 'Git', recipeId: 'git-win-winget', status: 'awaiting_approval', verified: false,
  command: 'winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements --silent --disable-interactivity',
  logs: ['Waiting for explicit user approval before execution.'], method: 'winget', packageId: 'Git.Git', requiresAdmin: true,
  postInstallSteps: [], createdAt: 'x', updatedAt: 'x', ...over,
});

const state = { jobs: [job({})] as any[], approveFails: false };
const calls: string[] = [];
vi.mock('../lib/api', () => ({
  startPage: () => null,
  api: {
    getInstallJobs: () => Promise.resolve({ jobs: state.jobs }),
    getTools: () =>
      Promise.resolve({
        tools: [
          { tool: tool('git', 'Git', 1), installedStatus: null },
          { tool: tool('nmap', 'Nmap', 3), installedStatus: null },
          { tool: tool('google-colab', 'Google Colab', 4), installedStatus: null },
        ],
      }),
    approveInstall: (id: string) => {
      calls.push(`approve ${id}`);
      return state.approveFails ? Promise.reject(new Error('Simulated failure')) : Promise.resolve({ job: state.jobs[0] });
    },
    cancelInstall: (id: string) => { calls.push(`cancel ${id}`); return Promise.resolve({ job: state.jobs[0] }); },
    retryInstall: () => Promise.resolve({ job: state.jobs[0] }),
    queueInstall: (ids: string[]) => { calls.push(`queue ${ids.join(',')}`); return Promise.resolve({ jobs: [], skipped: [], addedForPrerequisites: [] }); },
    getToolkit: () =>
      Promise.resolve({
        fieldId: 'data-science',
        hardwareTier: 'balanced',
        items: [
          { mapping: { role: 'essential', priority: 90, toolId: 'git' }, tool: tool('git', 'Git', 1), installedStatus: null, hardwareEvaluation: { compatibility: 'compatible', reasons: [], limitations: [] } },
          { mapping: { role: 'optional', priority: 60, toolId: 'nmap' }, tool: tool('nmap', 'Nmap', 3), installedStatus: null, hardwareEvaluation: { compatibility: 'compatible', reasons: [], limitations: [] } },
          { mapping: { role: 'cloud_alternative', priority: 80, toolId: 'google-colab' }, tool: tool('google-colab', 'Google Colab', 4), installedStatus: null, hardwareEvaluation: { compatibility: 'compatible', reasons: [], limitations: [] } },
        ],
      }),
    scanTools: () => Promise.resolve({}),
  },
}));

import { InstallerPage } from './InstallerPage';
import { ToolkitsPage } from './ToolkitsPage';

beforeEach(() => {
  state.jobs = [job({})];
  state.approveFails = false;
  calls.length = 0;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Installation Center', () => {
  it('explains the three kinds of tools and offers only tools DevLaunch can install', async () => {
    render(<InstallerPage />);
    const kinds = await screen.findByRole('region', { name: 'How tools are installed' });
    expect(within(kinds).getByText(/DevLaunch installs it/)).toBeTruthy();
    expect(within(kinds).getByText(/You download it/)).toBeTruthy();
    expect(within(kinds).getByText(/Runs in your browser/)).toBeTruthy();
    const select = screen.getByRole('combobox', { name: 'Tool to install' });
    const options = within(select).getAllByRole('option').map((o) => o.textContent?.trim());
    expect(options).toEqual(['Git']);
  });
  it('shows the method, the administrator prompt and that nothing has run before approval', async () => {
    render(<InstallerPage />);
    expect(await screen.findByText(/Windows Package Manager \(winget\), package Git\.Git/)).toBeTruthy();
    expect(screen.getByText(/Windows will ask for administrator permission/)).toBeTruthy();
    expect(screen.getByText(/Nothing has been downloaded yet/)).toBeTruthy();
    expect(screen.getByText('Waiting for your approval')).toBeTruthy();
    expect(screen.getByText(/--silent --disable-interactivity/)).toBeTruthy();
    expect(calls).toEqual([]); // opening the page approves nothing
  });
  it('approves only when the person presses Approve and install', async () => {
    render(<InstallerPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Approve and install Git' }));
    await waitFor(() => expect(calls).toEqual(['approve j1']));
  });
  it('Cancel sends a cancel, not an approval', async () => {
    render(<InstallerPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel Git' }));
    await waitFor(() => expect(calls).toEqual(['cancel j1']));
  });
  it('reports a failed approval instead of doing nothing', async () => {
    state.approveFails = true;
    render(<InstallerPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Approve and install Git' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Starting the installation did not work: Simulated failure'));
  });
  it('tells apart "installed and checked" from "installed, command not working yet"', async () => {
    state.jobs = [
      job({ id: 'a', toolName: 'Python 3.12', status: 'completed', verified: false, errorMessage: 'Python 3.12 is installed, but its command (python --version) does not work yet.' }),
      job({ id: 'b', toolName: 'jq', status: 'completed', verified: true, requiresAdmin: false, packageId: 'jqlang.jq' }),
    ];
    render(<InstallerPage />);
    expect(await screen.findByText('Installed, not checked')).toBeTruthy();
    expect(screen.getByText(/does not work yet/).closest('[role="status"]')).toBeTruthy();
    expect(screen.getByText('Verified')).toBeTruthy();
    expect(screen.queryByText(/administrator permission/)).toBeNull(); // not shown once the job is finished
  });
});

describe('Toolkits page', () => {
  it('gives each kind of tool the right action', async () => {
    render(<ToolkitsPage fields={[]} primaryFieldId="data-science" onNavigate={() => {}} />);
    await screen.findByText('Git');
    expect(screen.getByRole('button', { name: /Prepare Install/ })).toBeTruthy(); // only Git
    expect(screen.getAllByRole('button', { name: /Prepare Install/ })).toHaveLength(1);
    const download = screen.getByRole('link', { name: /Official download for Nmap/ });
    expect(download.getAttribute('href')).toBe('https://example.org/nmap/download');
    const open = screen.getByRole('link', { name: /Open website of Google Colab/ });
    expect(open.getAttribute('href')).toBe('https://example.org/google-colab');
    expect(screen.getByText('You download it from the official site')).toBeTruthy();
    expect(screen.getByText('Runs in your browser; nothing to install')).toBeTruthy();
  });
});
