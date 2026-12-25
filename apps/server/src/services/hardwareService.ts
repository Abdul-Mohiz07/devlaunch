import os from 'node:os';
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type {
  HardwareProfile,
  HardwareEvaluation,
  PersonalizedRecommendationMeta,
  RecommendationDimensions,
  RecommendationTier,
  SoftwareTool,
} from '@devlaunch/shared';

const execFileAsync = promisify(execFile);

export async function detectLocalHardware(userId: string): Promise<Omit<HardwareProfile, 'id' | 'updatedAt'>> {
  const cpus = os.cpus();
  const cpuModel = cpus[0]?.model?.trim() || 'Unknown Processor';
  const cpuCores = cpus.length || 4;
  const cpuArch = os.arch();
  const ramGb = Math.max(1, Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10);
  const platform = os.platform();
  const osType = platform === 'win32' ? 'windows' : platform === 'darwin' ? 'macos' : 'linux';
  const osVersion = os.release();

  let gpuModel = 'Unknown GPU';
  let gpuType: 'integrated' | 'dedicated' | 'unknown' = 'unknown';
  let vramGb = 0;
  let freeStorageGb = 50;
  let totalStorageGb = 256;

  // Real disk space via Node fs.statfsSync (works without PowerShell)
  try {
    const stat = fs.statfsSync(platform === 'win32' ? 'C:\\' : '/');
    freeStorageGb = Math.round(((stat.bavail * stat.bsize) / (1024 ** 3)) * 10) / 10;
    totalStorageGb = Math.round(((stat.blocks * stat.bsize) / (1024 ** 3)) * 10) / 10;
  } catch {
    // Fallback if statfsSync is unavailable
  }

  if (platform === 'win32') {
    try {
      const psScript = `
        $gpu = Get-CimInstance Win32_VideoController | Select-Object -First 1 Name, AdapterRAM
        [PSCustomObject]@{
          GpuName = $gpu.Name
          AdapterRAM = $gpu.AdapterRAM
        } | ConvertTo-Json -Compress
      `;
      const { stdout } = await execFileAsync(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-Command', psScript],
        { timeout: 6000, windowsHide: true }
      );
      const parsed = JSON.parse(stdout.trim());
      if (parsed.GpuName) {
        gpuModel = String(parsed.GpuName);
        const lower = gpuModel.toLowerCase();
        if (lower.includes('nvidia') || lower.includes('rtx') || lower.includes('gtx') || lower.includes('radeon rx') || lower.includes('radeon pro')) {
          gpuType = 'dedicated';
        } else if (
          lower.includes('intel') ||
          lower.includes('uhd') ||
          lower.includes('iris') ||
          lower.includes('radeon (tm) graphics') ||
          lower.includes('radeon(tm) graphics') ||
          lower.includes('radeon graphics') ||
          lower.includes('vega')
        ) {
          gpuType = 'integrated';
        }
      }
      if (typeof parsed.AdapterRAM === 'number' && parsed.AdapterRAM > 0) {
        vramGb = Math.round((parsed.AdapterRAM / (1024 ** 3)) * 10) / 10;
      }
    } catch {
      // Fallback: check nvidia-smi or infer integrated graphics from CPU model
      try {
        const { stdout } = await execFileAsync('nvidia-smi', ['--query-gpu=name,memory.total', '--format=csv,noheader,nounits'], { timeout: 3000, windowsHide: true });
        const [name, memMb] = stdout.trim().split(',').map((s) => s.trim());
        if (name) {
          gpuModel = name;
          gpuType = 'dedicated';
          vramGb = memMb ? Math.round((Number(memMb) / 1024) * 10) / 10 : 0;
        }
      } catch {
        const cpuLower = cpuModel.toLowerCase();
        if (cpuLower.includes('radeon graphics')) {
          gpuModel = 'AMD Radeon Graphics (Integrated)';
          gpuType = 'integrated';
          vramGb = 0.5;
        } else if (cpuLower.includes('intel')) {
          gpuModel = 'Intel Integrated Graphics';
          gpuType = 'integrated';
          vramGb = 0.5;
        }
      }
    }
  }

  return {
    userId,
    os: osType,
    osVersion,
    cpuModel,
    cpuCores,
    cpuArch,
    ramGb,
    gpuModel,
    gpuType,
    vramGb,
    freeStorageGb,
    totalStorageGb,
    detectedAutomatically: true,
  };
}

export function classifyHardwareTier(hw: HardwareProfile): RecommendationTier {
  if (hw.ramGb >= 32 && hw.gpuType === 'dedicated' && hw.vramGb >= 6) {
    return 'professional';
  }
  if (hw.ramGb >= 12) {
    return 'balanced';
  }
  return 'lightweight';
}

export function evaluateToolForHardware(
  tool: SoftwareTool,
  hw: HardwareProfile | null,
  allTools: SoftwareTool[]
): HardwareEvaluation {
  if (!hw || !Number.isFinite(hw.ramGb) || hw.ramGb <= 0) {
    return {
      toolId: tool.id,
      tier: 'balanced',
      compatibility: 'unknown',
      expectedRamUsageGb: Math.max(0.3, tool.minRamGb * 0.5),
      reasons: ['Hardware specifications have not been detected or entered yet.'],
      limitations: ['Run hardware detection in Settings or Onboarding to verify compatibility.'],
      preferCloud: tool.isCloudBased,
    };
  }

  const tier = classifyHardwareTier(hw);
  const reasons: string[] = [];
  const limitations: string[] = [];
  let compatibility: HardwareEvaluation['compatibility'] = 'compatible';
  let preferCloud = false;
  let recommendedAlternativeId: string | undefined;

  if (!tool.supportedOs.includes(hw.os)) {
    compatibility = 'unsupported_os';
    limitations.push(`${tool.name} does not natively support ${hw.os}.`);
  }

  if (tool.isCloudBased) {
    if (compatibility !== 'unsupported_os') {
      compatibility = 'optimal';
    }
    preferCloud = true;
    reasons.push('Runs in your browser, keeping local CPU, RAM, and GPU usage minimal.');
    return {
      toolId: tool.id,
      tier,
      compatibility,
      expectedRamUsageGb: 0.5,
      reasons,
      limitations,
      preferCloud,
    };
  }

  const approxGb = tool.approxSizeMb ? tool.approxSizeMb / 1024 : 0.2;
  if (hw.freeStorageGb < approxGb + 0.5) {
    if (compatibility !== 'unsupported_os') compatibility = 'insufficient_resources';
    limitations.push(
      `Needs ~${(approxGb + 0.5).toFixed(1)} GB free space to install and run safely; only ${hw.freeStorageGb} GB is free.`
    );
  } else if (hw.freeStorageGb < approxGb + 2) {
    if (compatibility === 'compatible') compatibility = 'limited';
    limitations.push(`Tight disk space (${hw.freeStorageGb} GB free); keep at least 2 GB buffer.`);
  }

  if (hw.ramGb < tool.minRamGb) {
    if (compatibility !== 'unsupported_os') compatibility = 'insufficient_resources';
    limitations.push(`Requires at least ${tool.minRamGb} GB RAM; your system has ${hw.ramGb} GB.`);
  } else if (hw.ramGb < tool.recommendedRamGb) {
    if (compatibility === 'compatible') compatibility = 'limited';
    limitations.push(
      `Your ${hw.ramGb} GB RAM meets the ${tool.minRamGb} GB minimum, but ${tool.recommendedRamGb} GB is recommended for smooth multitasking.`
    );
  } else {
    reasons.push(`Meets or exceeds the ${tool.recommendedRamGb} GB recommended RAM.`);
  }

  if (tool.minVramGb > 0 && (hw.gpuType !== 'dedicated' || hw.vramGb < tool.minVramGb)) {
    if (compatibility === 'compatible' || compatibility === 'limited') {
      compatibility = 'cloud_recommended';
    }
    limitations.push(
      `Requires ${tool.minVramGb} GB+ dedicated VRAM for smooth local use; detected ${hw.gpuType} GPU (${hw.vramGb} GB VRAM).`
    );
    preferCloud = true;
  }

  if (compatibility === 'compatible' && hw.ramGb >= tool.recommendedRamGb * 1.5 && hw.freeStorageGb >= approxGb + 5) {
    compatibility = 'optimal';
    reasons.push('Your system has generous RAM and storage headroom for this tool.');
  }

  if (
    tool.alternatives.length > 0 &&
    (compatibility === 'limited' ||
      compatibility === 'insufficient_resources' ||
      compatibility === 'cloud_recommended' ||
      compatibility === 'unsupported_os')
  ) {
    const alt = tool.alternatives
      .map((id) => allTools.find((t) => t.id === id))
      .find((t) => t && (t.isCloudBased || (t.supportedOs.includes(hw.os) && t.minRamGb <= hw.ramGb)));
    if (alt) {
      recommendedAlternativeId = alt.id;
      reasons.push(`Recommended alternative: ${alt.name}${alt.isCloudBased ? ' (runs in browser)' : ' (lighter local footprint)'}.`);
    }
  }

  if (reasons.length === 0) {
    reasons.push(`Compatible with ${hw.os} (${hw.ramGb} GB RAM, ${hw.cpuCores} CPU cores).`);
  }

  return {
    toolId: tool.id,
    tier,
    compatibility,
    expectedRamUsageGb: Math.min(tool.recommendedRamGb * 0.4, Math.max(0.3, tool.minRamGb * 0.5)),
    reasons,
    limitations,
    recommendedAlternativeId,
    preferCloud,
  };
}

export function scoreToolForUser(
  tool: SoftwareTool,
  basePriority: number,
  role: string,
  hwEval: HardwareEvaluation | null,
  experienceLevel: string,
  toolPreference: string,
  budgetPreference: string,
  isInstalled: boolean,
  userOs: string = 'windows',
  allTools: SoftwareTool[] = [],
  fieldReason: string = ''
): PersonalizedRecommendationMeta {
  const careerRelevance = Math.min(
    100,
    Math.max(
      20,
      role === 'essential' ? Math.max(85, basePriority) : role === 'recommended' ? Math.max(70, basePriority) : basePriority
    )
  );

  const compat = hwEval?.compatibility ?? 'unknown';
  const hardwareCompatibility =
    compat === 'optimal'
      ? 100
      : compat === 'compatible'
      ? 88
      : compat === 'cloud_recommended'
      ? tool.isCloudBased
        ? 98
        : 55
      : compat === 'limited'
      ? 65
      : compat === 'unknown'
      ? 50
      : 15; // insufficient_resources or unsupported_os

  const recipeForOs = tool.recipes.find((r) => r.os === userOs);
  const installationAvailability = tool.isCloudBased
    ? 100
    : recipeForOs?.packageManager === 'winget'
    ? 95
    : recipeForOs
    ? 80
    : 40;

  let userPreference = 75;
  if (budgetPreference === 'free_only') {
    userPreference = tool.pricing === 'free' || tool.pricing === 'open_source' ? 100 : tool.pricing === 'freemium' ? 70 : 25;
  } else if (budgetPreference === 'freemium') {
    userPreference = tool.pricing === 'paid' ? 45 : 95;
  } else {
    userPreference = 90;
  }
  if (toolPreference === 'lightweight') {
    if (role === 'lightweight_alternative' || tool.minRamGb <= 4 || tool.isCloudBased) userPreference = Math.min(100, userPreference + 10);
    else if (tool.recommendedRamGb >= 16) userPreference = Math.max(20, userPreference - 25);
  } else if (toolPreference === 'industry_standard' && role === 'industry_standard') {
    userPreference = Math.min(100, userPreference + 15);
  }

  let experienceFit = 80;
  if (experienceLevel === 'beginner') {
    experienceFit = tool.level === 'beginner' ? 100 : tool.level === 'intermediate' ? 72 : 45;
  } else if (experienceLevel === 'intermediate') {
    experienceFit = tool.level === 'intermediate' ? 100 : 82;
  } else {
    experienceFit = tool.level === 'advanced' ? 100 : 85;
  }

  const learningValue =
    role === 'essential' ? 98 : role === 'recommended' || role === 'industry_standard' ? 88 : role === 'cloud_alternative' ? 82 : 70;

  const dimensions: RecommendationDimensions = {
    careerRelevance,
    hardwareCompatibility,
    installationAvailability,
    userPreference,
    experienceFit,
    learningValue,
  };

  // Weighted composite score across all 6 dimensions
  let score = Math.round(
    careerRelevance * 0.3 +
      hardwareCompatibility * 0.25 +
      installationAvailability * 0.1 +
      userPreference * 0.15 +
      experienceFit * 0.1 +
      learningValue * 0.1
  );

  if (isInstalled) score += 4;
  if (hwEval?.preferCloud && tool.isCloudBased) score += 10;

  let badge: PersonalizedRecommendationMeta['personalizedBadge'] = 'Top Pick';
  if (isInstalled) badge = 'Already Installed';
  else if (compat === 'unsupported_os' || compat === 'insufficient_resources') badge = 'Unsupported';
  else if ((hwEval?.preferCloud && tool.isCloudBased) || compat === 'cloud_recommended') badge = 'Cloud Recommended';
  else if (role === 'lightweight_alternative' || (toolPreference === 'lightweight' && tool.minRamGb <= 4)) badge = 'Lightweight Fit';
  else if (compat === 'limited' || role === 'advanced' || tool.recommendedRamGb >= 16) badge = 'Optional / Heavy';

  const altTool = hwEval?.recommendedAlternativeId
    ? allTools.find((t) => t.id === hwEval.recommendedAlternativeId)
    : tool.alternatives.map((id) => allTools.find((t) => t.id === id)).find(Boolean);

  const cloudTool =
    tool.isCloudBased
      ? tool
      : tool.alternatives.map((id) => allTools.find((t) => t.id === id)).find((t) => t?.isCloudBased);

  const hardwareSummary =
    compat === 'optimal'
      ? 'Your computer has plenty of RAM and storage to run this smoothly.'
      : compat === 'compatible'
      ? 'Your computer meets the requirements to run this locally.'
      : compat === 'limited'
      ? hwEval?.limitations[0] || 'Your laptop can run this, but multitasking may feel slow.'
      : compat === 'cloud_recommended'
      ? hwEval?.limitations[0] || 'Local GPU/VRAM is limited; a browser-based cloud option is recommended.'
      : compat === 'insufficient_resources'
      ? hwEval?.limitations[0] || 'Your current RAM or free disk space is below the minimum requirement.'
      : compat === 'unsupported_os'
      ? `Not natively supported on ${userOs}.`
      : 'Hardware specs unknown — run Auto-Detect Hardware in Settings.';

  const installationSupport = tool.isCloudBased
    ? 'Browser-based (no local installation needed)'
    : recipeForOs?.packageManager === 'winget'
    ? `Supported via Winget on ${userOs} (requires your approval)`
    : recipeForOs
    ? `Supported via ${recipeForOs.packageManager} on ${userOs}`
    : `Manual download from official site (${tool.officialWebsite})`;

  const nextStep = isInstalled
    ? 'Already installed — open Verification or start Stage 1 of your Learning Roadmap.'
    : tool.isCloudBased
    ? 'Open the official web link in your browser to start immediately.'
    : compat === 'insufficient_resources' || compat === 'unsupported_os'
    ? altTool
      ? `Use ${altTool.name} instead — it fits your current hardware.`
      : 'Free up disk space or upgrade RAM before installing locally.'
    : compat === 'cloud_recommended' && cloudTool
    ? `Try ${cloudTool.name} in your browser for GPU workloads, or install locally for small CPU tasks.`
    : 'Click "Prepare Install" to preview the command and approve installation.';

  const personalizedReason = isInstalled
    ? 'Already detected on your system — ready to use.'
    : `${hardwareSummary} (${experienceLevel} fit: ${experienceFit}%, relevance: ${careerRelevance}%).`;

  return {
    personalizedScore: score,
    personalizedBadge: badge,
    personalizedReason,
    dimensions,
    explanation: {
      whyRelevant: fieldReason || tool.whyUseful,
      hardwareSummary,
      lighterAlternative: altTool && !altTool.isCloudBased ? altTool.name : undefined,
      cloudRecommended: Boolean(hwEval?.preferCloud),
      cloudAlternative: cloudTool && cloudTool.id !== tool.id ? cloudTool.name : undefined,
      installationSupport,
      nextStep,
    },
  };
}
