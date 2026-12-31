import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import type { DatabaseSync } from 'node:sqlite';
import type { DiagnosticIssue, DiagnosticReport } from '@devlaunch/shared';
import { currentPath, findOnWindowsPath, runCommand } from './commandRunner.js';
import { installedRamGb } from './hardwareService.js';
import { checkWingetAvailable } from './systemCheckService.js';
import { withTransaction } from '../db/transaction.js';

const runCmd = runCommand;

function checkPortOpen(port: number, host = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

export async function runEnvironmentScan(
  db: DatabaseSync,
  mode: 'quick' | 'full' | 'field',
  fieldId?: string
): Promise<DiagnosticReport> {
  const issues: DiagnosticIssue[] = [];

  // 1. Python, pip, multiple versions, and package conflicts
  const pyCheck = await runCmd('python', ['--version']);
  if (!pyCheck.ok) {
    issues.push({
      id: 'py-missing',
      category: 'python',
      title: 'Python is not accessible in PATH',
      severity: fieldId?.includes('data') || fieldId?.includes('ai') || fieldId?.includes('machine') ? 'critical' : 'warning',
      explanation: 'Running `python --version` failed. Either Python is not installed or the Windows Store alias is intercepting it.',
      rootCause: 'Missing Python installation or WindowsApps store alias.',
      suggestedSolution: 'Install Python 3.12 via the Installation Center (Winget) and disable the Store python.exe alias if needed.',
      manualInstructions: [
        'Run: winget install --id Python.Python.3.12 -e',
        'Windows Settings > Apps > Advanced app settings > App execution aliases > turn off python.exe / python3.exe Store aliases.',
      ],
      verified: false,
    });
  } else {
    issues.push({
      id: 'py-ok',
      category: 'python',
      title: `Python detected (${pyCheck.out})`,
      severity: 'healthy',
      explanation: 'Python is installed and reachable from your terminal PATH.',
      rootCause: 'N/A',
      suggestedSolution: 'No action needed.',
      manualInstructions: [],
      verified: true,
    });

    if (process.platform === 'win32') {
      const paths = findOnWindowsPath('python', await currentPath());
      if (paths.length > 1) {
          issues.push({
            id: 'py-multiple',
            category: 'python',
            title: `Multiple Python executables found in PATH (${paths.length})`,
            severity: 'info',
            explanation: `Found: ${paths.join(' | ')}. Packages installed via pip may land in a different Python than the one your IDE uses.`,
            rootCause: 'Multiple Python distributions or Store alias in PATH.',
            suggestedSolution: 'Use virtual environments (`python -m venv .venv`) per project.',
            manualInstructions: ['Create a project venv: python -m venv .venv', 'Activate it: .\\.venv\\Scripts\\Activate.ps1'],
            verified: true,
          });
        }
    }

    if (mode !== 'quick') {
      const pipCheck = await runCmd('python', ['-m', 'pip', '--version']);
      if (!pipCheck.ok) {
        issues.push({
          id: 'pip-broken',
          category: 'python',
          title: 'pip package manager is missing or broken',
          severity: 'warning',
          explanation: 'Python is installed, but `python -m pip --version` failed.',
          rootCause: 'ensurepip was skipped or pip was corrupted.',
          suggestedSolution: 'Run Python ensurepip to restore pip safely.',
          manualInstructions: ['Run: python -m ensurepip --upgrade'],
          safeFixId: 'fix-ensurepip',
          safeFixLabel: 'Restore pip (ensurepip)',
          safeFixCommandPreview: 'python -m ensurepip --upgrade',
          verified: false,
        });
      } else {
        const pipConflict = await runCmd('python', ['-m', 'pip', 'check'], 6000);
        if (!pipConflict.ok) {
          issues.push({
            id: 'pip-conflicts',
            category: 'python',
            title: 'Python package dependency conflicts detected',
            severity: 'warning',
            explanation: `pip check reported dependency mismatches: ${pipConflict.out.slice(0, 220)}`,
            rootCause: 'Incompatible library versions installed into the same Python environment.',
            suggestedSolution: 'Use isolated virtual environments per project instead of installing everything globally.',
            manualInstructions: ['Run: python -m pip check', 'Create a clean venv for each project.'],
            verified: false,
          });
        }
      }

      const condaCheck = await runCmd('conda', ['--version']);
      if (condaCheck.ok) {
        issues.push({
          id: 'conda-ok',
          category: 'python',
          title: `Conda detected (${condaCheck.out})`,
          severity: 'healthy',
          explanation: 'Conda / Miniconda is available for isolated scientific environments.',
          rootCause: 'N/A',
          suggestedSolution: 'No action needed.',
          manualInstructions: [],
          verified: true,
        });
      }

      const jupyterCheck = await runCmd('python', ['-m', 'jupyter', '--version']);
      if (jupyterCheck.ok) {
        issues.push({
          id: 'jupyter-ok',
          category: 'python',
          title: 'Jupyter runtime detected',
          severity: 'healthy',
          explanation: 'Jupyter is available for interactive notebooks.',
          rootCause: 'N/A',
          suggestedSolution: 'No action needed.',
          manualInstructions: [],
          verified: true,
        });
      }
    }
  }

  // 2. Node.js & npm
  const nodeCheck = await runCmd('node', ['--version']);
  if (!nodeCheck.ok) {
    issues.push({
      id: 'node-missing',
      category: 'nodejs',
      title: 'Node.js is not installed or not in PATH',
      severity: fieldId?.includes('web') || fieldId?.includes('front') || fieldId?.includes('back') ? 'critical' : 'info',
      explanation: 'Node.js is required for JavaScript, TypeScript, React, and modern web tooling.',
      rootCause: 'Node.js runtime not found in PATH.',
      suggestedSolution: 'Install Node.js LTS from the Installation Center.',
      manualInstructions: ['Run: winget install --id OpenJS.NodeJS.LTS -e'],
      verified: false,
    });
  } else {
    const npmCheck = await runCmd('npm', ['--version']);
    issues.push({
      id: 'node-ok',
      category: 'nodejs',
      title: `Node.js ${nodeCheck.out}${npmCheck.ok ? ` & npm ${npmCheck.out}` : ''} detected`,
      severity: npmCheck.ok ? 'healthy' : 'warning',
      explanation: npmCheck.ok ? 'Node.js and npm are available on PATH.' : 'Node.js is installed, but npm failed to run.',
      rootCause: npmCheck.ok ? 'N/A' : 'npm missing from Node.js PATH.',
      suggestedSolution: npmCheck.ok ? 'No action needed.' : 'Reinstall Node.js LTS.',
      manualInstructions: npmCheck.ok ? [] : ['winget install --id OpenJS.NodeJS.LTS -e'],
      verified: npmCheck.ok,
    });
  }

  // 3. Git & Configuration
  const gitCheck = await runCmd('git', ['--version']);
  if (!gitCheck.ok) {
    issues.push({
      id: 'git-missing',
      category: 'git',
      title: 'Git is not installed or not in PATH',
      severity: 'warning',
      explanation: 'Git is needed to clone repositories, track code versions, and publish projects to GitHub.',
      rootCause: 'Git binary not found in PATH.',
      suggestedSolution: 'Install Git for Windows via the Installation Center.',
      manualInstructions: ['Run: winget install --id Git.Git -e'],
      verified: false,
    });
  } else {
    const gitUser = await runCmd('git', ['config', '--global', 'user.name']);
    const gitEmail = await runCmd('git', ['config', '--global', 'user.email']);
    if (!gitUser.ok || !gitUser.out || !gitEmail.ok || !gitEmail.out) {
      issues.push({
        id: 'git-identity',
        category: 'git',
        title: 'Git global user.name or user.email is not configured',
        severity: 'info',
        explanation: 'Git is installed, but commits will fail until you set your name and email.',
        rootCause: 'Missing ~/.gitconfig [user] entries.',
        suggestedSolution: 'Set your global Git identity.',
        manualInstructions: [
          'git config --global user.name "Your Name"',
          'git config --global user.email "you@example.com"',
        ],
        verified: false,
      });
    } else {
      issues.push({
        id: 'git-ok',
        category: 'git',
        title: `Git configured (${gitCheck.out})`,
        severity: 'healthy',
        explanation: `Git is installed and configured for ${gitUser.out}.`,
        rootCause: 'N/A',
        suggestedSolution: 'No action needed.',
        manualInstructions: [],
        verified: true,
      });
    }
  }

  // 4. Full & Field-Specific Checks: Databases, Containers, Java, CUDA, PATH, Disk
  if (mode === 'full' || mode === 'field') {
    const [pgCheck, pgPortOpen, mysqlCheck, dockerCheck, javaCheck, nvidiaCheck, winget] = await Promise.all([
      runCmd('psql', ['--version']),
      checkPortOpen(5432),
      runCmd('mysql', ['--version']),
      runCmd('docker', ['--version']),
      runCmd('java', ['-version']),
      runCmd('nvidia-smi', ['--query-gpu=name,driver_version', '--format=csv,noheader']),
      checkWingetAvailable(),
    ]);

    issues.push(
      pgCheck.ok
        ? {
            id: 'pg-ok',
            category: 'database',
            title: `PostgreSQL CLI detected (${pgCheck.out})`,
            severity: pgPortOpen ? 'healthy' : 'info',
            explanation: pgPortOpen
              ? 'psql is installed and PostgreSQL is listening on port 5432.'
              : 'psql is installed, but no PostgreSQL server is listening on port 5432.',
            rootCause: pgPortOpen ? 'N/A' : 'PostgreSQL Windows service is stopped.',
            suggestedSolution: pgPortOpen ? 'No action needed.' : 'Start the postgresql service in Windows Services when needed.',
            manualInstructions: pgPortOpen ? [] : ['Open Services (services.msc) and start postgresql-x64-16.'],
            verified: true,
          }
        : {
            id: 'pg-missing',
            category: 'database',
            title: 'PostgreSQL CLI (psql) not detected',
            severity: 'info',
            explanation: 'PostgreSQL is not installed or its bin folder is not in PATH.',
            rootCause: 'PostgreSQL not installed or PATH missing C:\\Program Files\\PostgreSQL\\16\\bin.',
            suggestedSolution: 'Install PostgreSQL from the Installation Center if your field uses SQL databases.',
            manualInstructions: ['Install PostgreSQL 16 and add its bin directory to PATH.'],
            verified: false,
          }
    );

    if (mysqlCheck.ok) {
      const mysqlPortOpen = await checkPortOpen(3306);
      issues.push({
        id: 'mysql-ok',
        category: 'database',
        title: `MySQL detected (${mysqlCheck.out})`,
        severity: mysqlPortOpen ? 'healthy' : 'info',
        explanation: mysqlPortOpen ? 'MySQL is listening on port 3306.' : 'MySQL CLI is installed; server port 3306 is not active.',
        rootCause: mysqlPortOpen ? 'N/A' : 'MySQL service stopped.',
        suggestedSolution: mysqlPortOpen ? 'No action needed.' : 'Start MySQL service when needed.',
        manualInstructions: [],
        verified: true,
      });
    }

    if (dockerCheck.ok) {
      const dockerInfo = await runCmd('docker', ['info'], 5000);
      issues.push({
        id: dockerInfo.ok ? 'docker-ok' : 'docker-daemon-stopped',
        category: 'containers',
        title: dockerInfo.ok ? `Docker ready (${dockerCheck.out})` : 'Docker CLI installed, but Docker daemon is not running',
        severity: dockerInfo.ok ? 'healthy' : 'warning',
        explanation: dockerInfo.ok
          ? 'Docker Engine is running and ready for containers.'
          : 'Docker commands will fail until Docker Desktop is started.',
        rootCause: dockerInfo.ok ? 'N/A' : 'Docker Desktop background service is stopped.',
        suggestedSolution: dockerInfo.ok ? 'No action needed.' : 'Launch Docker Desktop from the Start Menu.',
        manualInstructions: dockerInfo.ok ? [] : ['Start Docker Desktop and wait for Engine Running status.'],
        verified: dockerInfo.ok,
      });
    }

    if (javaCheck.ok) {
      issues.push({
        id: 'java-ok',
        category: 'system',
        title: `Java Runtime detected (${javaCheck.out.split(/\r?\n/)[0]})`,
        severity: 'healthy',
        explanation: 'Java is available (useful for Android, Burp Suite, and enterprise JVM tools).',
        rootCause: 'N/A',
        suggestedSolution: 'No action needed.',
        manualInstructions: [],
        verified: true,
      });
    }

    if (nvidiaCheck.ok && nvidiaCheck.out) {
      issues.push({
        id: 'cuda-ok',
        category: 'system',
        title: `NVIDIA GPU & Driver detected (${nvidiaCheck.out})`,
        severity: 'healthy',
        // Only the driver was detected. Whether a framework can use this GPU depends on the GPU model and the framework build.
        explanation:
          'An NVIDIA graphics card and its driver were found. PyTorch can use it if you install a CUDA build of PyTorch and your card is supported by that build. ' +
          'TensorFlow 2.11 and later cannot use the GPU on native Windows; it needs WSL2 or runs on the processor.',
        rootCause: 'N/A',
        suggestedSolution: 'No action needed for the driver. Check GPU use inside your framework before relying on it.',
        manualInstructions: [
          'PyTorch: run  python -c "import torch; print(torch.cuda.is_available())"  after installing a CUDA build from pytorch.org.',
          'TensorFlow on Windows: use WSL2 for GPU training (TensorFlow 2.10 was the last release with native Windows GPU support).',
        ],
        verified: true,
      });
    } else {
      issues.push({
        id: 'cuda-none',
        category: 'system',
        title: 'No NVIDIA CUDA GPU detected',
        severity: 'info',
        explanation: 'Local CPU training works for tabular ML (Scikit-learn), while heavy deep learning should use cloud GPUs like Google Colab.',
        rootCause: 'Integrated or non-NVIDIA GPU.',
        suggestedSolution: 'Use Google Colab for PyTorch/TensorFlow GPU workloads.',
        manualInstructions: [],
        verified: true,
      });
    }

    issues.push(
      winget.available
        ? {
            id: 'winget-ok',
            category: 'system',
            title: `Windows Package Manager (winget ${winget.version}) ready`,
            severity: 'healthy',
            explanation: 'Winget is available for automated software installation.',
            rootCause: 'N/A',
            suggestedSolution: 'No action needed.',
            manualInstructions: [],
            verified: true,
          }
        : {
            id: 'winget-missing',
            category: 'system',
            title: 'Winget CLI is not accessible in this shell',
            severity: 'warning',
            explanation: 'Automated Windows package installation requires Winget (App Installer).',
            rootCause: 'App Installer not installed or blocked by Windows execution policy.',
            suggestedSolution: 'Install or update "App Installer" from the Microsoft Store, or use official direct installers.',
            manualInstructions: ['Open Microsoft Store > search "App Installer" > Update/Install.'],
            verified: false,
          }
    );

    // PATH quality check
    const rawPath = await currentPath();
    const pathEntries = rawPath.split(pathDelimiter()).filter(Boolean);
    const seen = new Set<string>();
    const duplicates = pathEntries.filter((p) => {
      const norm = p.toLowerCase();
      if (seen.has(norm)) return true;
      seen.add(norm);
      return false;
    });
    if (duplicates.length > 3) {
      issues.push({
        id: 'path-duplicates',
        category: 'path',
        title: `PATH contains ${duplicates.length} duplicate entries`,
        severity: 'info',
        explanation: 'Duplicate PATH entries slow down command lookup slightly and can cause confusion.',
        rootCause: 'Repeated installer PATH appends.',
        suggestedSolution: 'Periodically clean duplicate User PATH entries in Windows Environment Variables.',
        manualInstructions: ['Open "Edit the system environment variables" > Environment Variables > Path.'],
        verified: true,
      });
    } else {
      issues.push({
        id: 'path-ok',
        category: 'path',
        title: `PATH environment variable healthy (${pathEntries.length} entries)`,
        severity: 'healthy',
        explanation: 'System PATH structure looks clean.',
        rootCause: 'N/A',
        suggestedSolution: 'No action needed.',
        manualInstructions: [],
        verified: true,
      });
    }
  }

  // 5. Real Disk Space & RAM checks
  try {
    const stat = fs.statfsSync(process.platform === 'win32' ? 'C:\\' : '/');
    const freeGb = Math.round(((stat.bavail * stat.bsize) / (1024 ** 3)) * 10) / 10;
    if (freeGb < 10) {
      issues.push({
        id: 'disk-low',
        category: 'system',
        title: `Low free disk space (${freeGb} GB available)`,
        severity: freeGb < 5 ? 'critical' : 'warning',
        explanation: 'SDKs, Docker images, and IDEs require at least 10–20 GB of free disk space.',
        rootCause: 'Drive storage nearly full.',
        suggestedSolution: 'Free up space or use lightweight/cloud tools.',
        manualInstructions: ['Run Windows Disk Cleanup or clear unused package caches.'],
        verified: true,
      });
    } else {
      issues.push({
        id: 'disk-ok',
        category: 'system',
        title: `Disk space healthy (${freeGb} GB free)`,
        severity: 'healthy',
        explanation: 'Sufficient free storage for development toolkits.',
        rootCause: 'N/A',
        suggestedSolution: 'No action needed.',
        manualInstructions: [],
        verified: true,
      });
    }
  } catch {
    // Ignore if statfs unavailable
  }

  const ramGb = installedRamGb(os.totalmem());
  if (ramGb < 8) {
    issues.push({
      id: 'ram-low',
      category: 'system',
      title: `Limited system RAM (${ramGb} GB)`,
      severity: 'warning',
      explanation: 'Heavy IDEs, Docker, or local VMs may cause swapping on systems under 8 GB RAM.',
      rootCause: 'Hardware memory constraint.',
      suggestedSolution: 'Use DevLaunch Lightweight tier tools (VS Code, Miniconda, Google Colab, Onshape).',
      manualInstructions: ['Enable Lightweight preference in Settings or Hardware Profile.'],
      verified: true,
    });
  }

  const summary = {
    healthy: issues.filter((i) => i.severity === 'healthy').length,
    info: issues.filter((i) => i.severity === 'info').length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    critical: issues.filter((i) => i.severity === 'critical').length,
  };

  const report: DiagnosticReport = {
    id: randomUUID(),
    mode,
    fieldId,
    ranAt: new Date().toISOString(),
    summary,
    issues,
  };

  withTransaction(db, () => {
  db.prepare(
    'INSERT INTO diagnostic_reports (id, mode, field_id, ran_at, summary, issues) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(report.id, report.mode, report.fieldId ?? null, report.ranAt, JSON.stringify(report.summary), JSON.stringify(report.issues));

  db.prepare(
    'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    randomUUID(),
    'diagnostic',
    `Environment Doctor (${mode} scan)`,
    `${summary.healthy} healthy, ${summary.warnings} warnings, ${summary.critical} critical`,
    summary.critical > 0 ? 'error' : summary.warnings > 0 ? 'warning' : 'success',
    report.ranAt
  );
  });

  return report;
}

function pathDelimiter(): string {
  return process.platform === 'win32' ? ';' : ':';
}

const SAFE_FIX_COMMANDS: Record<string, { cmd: string; args: string[]; verifyArgs: string[] }> = {
  'fix-ensurepip': {
    cmd: 'python',
    args: ['-m', 'ensurepip', '--upgrade'],
    verifyArgs: ['-m', 'pip', '--version'],
  },
};

export async function applySafeDiagnosticFix(
  db: DatabaseSync,
  fixId: string
): Promise<{ ok: boolean; verified: boolean; output: string }> {
  // Own keys only: "constructor" or "__proto__" must not reach the command runner
  const recipe = Object.hasOwn(SAFE_FIX_COMMANDS, fixId) ? SAFE_FIX_COMMANDS[fixId] : undefined;
  if (!recipe) {
    return { ok: false, verified: false, output: 'Unknown or unapproved diagnostic fix ID.' };
  }
  const res = await runCmd(recipe.cmd, recipe.args, 15000);
  let verified = false;
  if (res.ok) {
    const verify = await runCmd(recipe.cmd, recipe.verifyArgs, 5000);
    verified = verify.ok;
  }

  db.prepare(
    'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    randomUUID(),
    'diagnostic',
    `Applied safe fix: ${fixId}`,
    verified ? 'Fix applied and verified' : res.out.slice(0, 150),
    verified ? 'success' : 'warning',
    new Date().toISOString()
  );

  return { ok: res.ok, verified, output: res.out };
}
