import React from 'react';
import { Download, Globe, PackageCheck } from 'lucide-react';

/** The three ways a tool reaches a beginner's computer, in the words the app uses everywhere. */
export const INSTALL_KINDS = [
  {
    icon: PackageCheck,
    title: 'DevLaunch installs it',
    text: 'After you approve, DevLaunch asks the Windows Package Manager (winget) to download and install it, then checks that it works.',
  },
  {
    icon: Download,
    title: 'You download it',
    text: 'DevLaunch links to the official download page and gives the steps. You run the installer yourself.',
  },
  {
    icon: Globe,
    title: 'Runs in your browser',
    text: 'Nothing to install. Open the website and sign in.',
  },
] as const;

export const InstallKinds: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <section aria-label="How tools are installed" className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90">
    <h2 className="text-sm font-semibold text-slate-100">Three kinds of tools</h2>
    <ul className={`mt-2 grid gap-3 ${compact ? 'sm:grid-cols-3' : 'md:grid-cols-3'}`}>
      {INSTALL_KINDS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-start gap-2 text-sm">
          <Icon className="w-4 h-4 mt-0.5 text-cyan-400 shrink-0" aria-hidden="true" />
          <span>
            <strong className="text-slate-100">{title}.</strong> <span className="text-slate-300">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  </section>
);

/** One line that says how a prepared job will install its tool. */
export function describeJobMethod(job: { method?: string; packageId?: string }): string {
  if (job.method === 'winget') return `Installed by the Windows Package Manager (winget), package ${job.packageId ?? 'unknown'}.`;
  if (job.method === 'direct') return 'Installed by a reviewed command that DevLaunch runs for you.';
  if (job.method === 'web') return 'Runs in the browser. Nothing is installed.';
  return 'Installed with a reviewed recipe.';
}

const STATUS_TEXT: Record<string, string> = {
  awaiting_approval: 'Waiting for your approval',
  queued: 'Waiting for another installation',
  validating: 'Checking this computer',
  downloading: 'Downloading',
  installing: 'Installing',
  verifying: 'Checking it works',
  completed: 'Done',
  failed: 'Failed',
  cancelled: 'Cancelled',
  timed_out: 'Stopped: no progress',
};
export const jobStatusText = (status: string) => STATUS_TEXT[status] ?? status.replace(/_/g, ' ');
