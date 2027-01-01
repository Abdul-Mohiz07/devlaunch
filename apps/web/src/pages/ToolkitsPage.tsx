import { extLink } from '../lib/extLink';
import React, { useEffect, useState } from 'react';
import {
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Cloud,
  Download,
  ExternalLink,
  Search,
  RefreshCw,
  Info,
  X,
  Layers,
} from 'lucide-react';
import { api } from '../lib/api';
import { Dialog } from '../components/Dialog';
import { InstallKinds } from '../components/InstallKinds';
import type { NavSection } from '../components/Layout';

interface ToolkitsPageProps {
  fields: any[];
  primaryFieldId: string;
  onNavigate: (s: NavSection) => void;
}

const ROLE_LABELS: Record<string, string> = {
  all: 'All Roles',
  essential: 'Essential',
  recommended: 'Recommended',
  industry_standard: 'Industry Standard',
  lightweight_alternative: 'Lightweight Alternative',
  cloud_alternative: 'Cloud Alternative',
  advanced: 'Advanced',
  optional: 'Optional',
};

const COMPAT_LABELS: Record<string, string> = {
  optimal: 'Compatible (Optimal)',
  compatible: 'Compatible',
  limited: 'Compatible with limitations',
  cloud_recommended: 'Cloud recommended',
  insufficient_resources: 'Insufficient resources',
  unsupported_os: 'Unsupported OS',
  unknown: 'Unknown hardware info',
  incompatible: 'Incompatible',
};

const SUPPORT_TEXT: Record<number, string> = {
  1: 'DevLaunch installs it and checks it',
  2: 'DevLaunch installs it; a few steps are yours',
  3: 'You download it from the official site',
  4: 'Runs in your browser; nothing to install',
};

export const ToolkitsPage: React.FC<ToolkitsPageProps> = ({ fields, primaryFieldId, onNavigate }) => {
  const [selectedFieldId, setSelectedFieldId] = useState(primaryFieldId || 'data-science');
  const [toolkit, setToolkit] = useState<{ fieldId: string; hardwareTier: string; items: any[] } | null>(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const [queueNotice, setQueueNotice] = useState('');
  const [sortBy, setSortBy] = useState<'priority' | 'name' | 'ram'>('priority');
  const [search, setSearch] = useState('');
  const [selectedToolIds, setSelectedToolIds] = useState<string[]>([]);
  const [detailItem, setDetailItem] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [queueing, setQueueing] = useState(false);

  const loadToolkit = async (fId: string) => {
    try {
      setError(null);
      const data = await api.getToolkit(fId);
      setToolkit(data);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    loadToolkit(selectedFieldId);
  }, [selectedFieldId]);

  const handleScan = async () => {
    setScanning(true);
    try {
      await api.scanTools();
      await loadToolkit(selectedFieldId);
    } finally {
      setScanning(false);
    }
  };

  const toggleSelect = (toolId: string) => {
    setSelectedToolIds((prev) => (prev.includes(toolId) ? prev.filter((x) => x !== toolId) : [...prev, toolId]));
  };

  const handleQueueSelected = async (ids: string[]) => {
    if (ids.length === 0) return;
    setQueueing(true);
    try {
      const r = await api.queueInstall(ids);
      setSelectedToolIds([]);
      if (r.jobs.length) onNavigate('installer');
      else setQueueNotice(r.skipped.map((x) => x.message).join(' '));
    } catch (err) {
      setQueueNotice(`The installation could not be prepared: ${(err as Error).message}`);
    } finally {
      setQueueing(false);
    }
  };

  const items = (toolkit?.items || [])
    .filter((item) => {
      if (roleFilter !== 'all' && item.mapping.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.tool.name.toLowerCase().includes(q) ||
          item.tool.description.toLowerCase().includes(q) ||
          item.tool.category.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.tool.name.localeCompare(b.tool.name);
      if (sortBy === 'ram') return a.tool.minRamGb - b.tool.minRamGb;
      return (b.personalization?.personalizedScore ?? b.mapping.priority) - (a.personalization?.personalizedScore ?? a.mapping.priority);
    });

  const missingEssentialIds = (toolkit?.items || [])
    .filter((it) => it.mapping.role === 'essential' && !it.installedStatus?.installed && !it.tool.isCloudBased)
    .map((it) => it.tool.id);

  return (
    <div className="space-y-6">
      {queueNotice && <p role="status" className="text-sm text-amber-200">{queueNotice}</p>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Smart Toolkit Generator</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Hardware-aware recommendations tailored to your{' '}
            <span className="capitalize text-violet-300 font-medium">{toolkit?.hardwareTier || 'balanced'}</span> tier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleScan}
            disabled={scanning}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Scanning...' : 'Detect Installed'}
          </button>

          {missingEssentialIds.length > 0 && (
            <button
              onClick={() => handleQueueSelected(missingEssentialIds)}
              disabled={queueing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-cyan-700 hover:bg-cyan-800 text-white"
            >
              <Download className="w-3.5 h-3.5" />
              Queue Missing Starter Kit ({missingEssentialIds.length})
            </button>
          )}

          {selectedToolIds.length > 0 && (
            <button
              onClick={() => handleQueueSelected(selectedToolIds)}
              disabled={queueing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="w-3.5 h-3.5" />
              Queue Selected ({selectedToolIds.length})
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Technical field"
          value={selectedFieldId}
          onChange={(e) => setSelectedFieldId(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
        >
          {fields.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Tool role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
        >
          {Object.entries(ROLE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort tools"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="w-full sm:w-auto px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
        >
          <option value="priority">Sort: Priority</option>
          <option value="name">Sort: Name</option>
          <option value="ram">Sort: Lowest RAM</option>
        </select>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter tools"
            placeholder="Filter tools..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
          />
        </div>
      </div>

      <InstallKinds />

      {/* Tool Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map(({ mapping, tool, hardwareEvaluation, installedStatus, sharedAcrossFields, personalization }) => {
          const isInstalled = installedStatus?.installed;
          const isSelected = selectedToolIds.includes(tool.id);
          const compat = hardwareEvaluation?.compatibility || 'compatible';

          return (
            <div
              key={`${mapping.role}-${tool.id}`}
              className={`p-5 rounded-xl bg-[#0b1120] border transition-colors ${
                isSelected ? 'border-cyan-500/60' : 'border-slate-800/90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Wrench className="w-4 h-4 text-cyan-400" />
                    <h2 className="text-base font-semibold text-slate-100">{tool.name}</h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/20">
                      {ROLE_LABELS[mapping.role] || mapping.role}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize">
                      {tool.pricing.replace('_', ' ')}
                    </span>
                    {personalization?.personalizedBadge && (
                      <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/20">
                        {personalization.personalizedBadge}
                      </span>
                    )}
                    {sharedAcrossFields && (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/20">
                        <Layers className="w-2.5 h-2.5" /> Shared
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {tool.category} · {tool.approxSizeMb ? `~${tool.approxSizeMb} MB` : 'Cloud / Web'}
                  </div>
                </div>

                {isInstalled ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {installedStatus.detectedVersion || 'Installed'}
                  </span>
                ) : (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(tool.id)}
                    aria-label={`Select ${tool.name}`}
                    className="w-4 h-4 accent-cyan-500 mt-1 cursor-pointer"
                  />
                )}
              </div>

              <p className="text-sm text-slate-300 mt-3">{tool.description}</p>
              {personalization?.explanation ? (
                <div className="mt-2.5 space-y-1 text-sm">
                  <p className="text-cyan-300/90">
                    <span className="font-medium">Why you need it:</span> {personalization.explanation.whyRelevant}
                  </p>
                  <p className="text-slate-300">
                    <span className="font-medium text-slate-200">Next step:</span> {personalization.explanation.nextStep}
                  </p>
                  {(personalization.explanation.lighterAlternative || personalization.explanation.cloudAlternative) && (
                    <p className="text-violet-300">
                      <span className="font-medium">Alternative:</span>{' '}
                      {personalization.explanation.cloudAlternative || personalization.explanation.lighterAlternative}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-cyan-300/90 mt-1.5">
                  <span className="font-medium">Why for this field:</span> {mapping.reason}
                </p>
              )}

              {/* Hardware Evaluation */}
              {hardwareEvaluation && (
                <div className="mt-3 p-3 rounded-lg bg-[#060913] border border-slate-800/80 text-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Can your laptop run it?</span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        compat === 'optimal' || compat === 'compatible'
                          ? 'text-emerald-400'
                          : compat === 'cloud_recommended'
                          ? 'text-cyan-400'
                          : compat === 'insufficient_resources' || compat === 'unsupported_os' || compat === 'incompatible'
                          ? 'text-red-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {compat === 'cloud_recommended' ? (
                        <Cloud className="w-3.5 h-3.5" />
                      ) : compat === 'limited' || compat === 'insufficient_resources' || compat === 'unsupported_os' || compat === 'incompatible' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {COMPAT_LABELS[compat] || compat.replace('_', ' ')}
                    </span>
                  </div>
                  {hardwareEvaluation.reasons.map((r: string) => (
                    <div key={r} className="text-slate-400">
                      • {r}
                    </div>
                  ))}
                  {hardwareEvaluation.limitations.map((l: string) => (
                    <div key={l} className="text-amber-300/90">
                      ! {l}
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-3">
                  <a
                    {...extLink(tool.officialWebsite)}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-300"
                  >
                    Official Site <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    {...extLink(tool.docsUrl)}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-300"
                  >
                    Docs <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => setDetailItem({ tool, mapping, personalization })}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-300"
                  >
                    <Info className="w-3.5 h-3.5" /> Details
                  </button>
                </div>

                <span className="text-sm text-slate-400">{SUPPORT_TEXT[tool.installSupport ?? 4]}</span>
                {!isInstalled && tool.installSupport === 3 && (
                  <a
                    {...extLink(tool.downloadUrl)}
                    aria-label={`Official download for ${tool.name}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-cyan-300 border border-cyan-500/30 font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Official download
                  </a>
                )}
                {tool.installSupport === 4 && (
                  <a
                    {...extLink(tool.officialWebsite)}
                    aria-label={`Open website of ${tool.name}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-cyan-300 border border-cyan-500/30 font-medium"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    Open website
                  </a>
                )}
                {!isInstalled && (tool.installSupport === 1 || tool.installSupport === 2) && (
                  <button
                    onClick={() => handleQueueSelected([tool.id])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-cyan-300 border border-cyan-500/30 font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Prepare Install
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tool Details Modal */}
      {detailItem && (
        <Dialog
          label={`${detailItem.tool.name} details`}
          onClose={() => setDetailItem(null)}
          className="m-auto w-[min(42rem,calc(100vw-2rem))] max-h-[85vh] overflow-y-auto rounded-2xl bg-[#0b1120] border border-slate-700 p-0"
        >
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">{detailItem.tool.name}</h2>
                <p className="text-sm text-slate-400">
                  {detailItem.tool.category} · Level: {detailItem.tool.level} · OS: {detailItem.tool.supportedOs.join(', ')}
                </p>
              </div>
              <button
                onClick={() => setDetailItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-300">{detailItem.tool.whyUseful}</p>
            {detailItem.personalization?.dimensions && (
              <div className="p-3 rounded-lg bg-[#060913] border border-slate-800 space-y-2">
                <div className="text-sm font-semibold text-cyan-300">
                  Recommendation Score Breakdown (Overall: {detailItem.personalization.personalizedScore}/100)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-slate-300">
                  <div>Career Relevance: <strong>{detailItem.personalization.dimensions.careerRelevance}%</strong></div>
                  <div>Hardware Fit: <strong>{detailItem.personalization.dimensions.hardwareCompatibility}%</strong></div>
                  <div>Install Support: <strong>{detailItem.personalization.dimensions.installationAvailability}%</strong></div>
                  <div>Preference Fit: <strong>{detailItem.personalization.dimensions.userPreference}%</strong></div>
                  <div>Experience Fit: <strong>{detailItem.personalization.dimensions.experienceFit}%</strong></div>
                  <div>Learning Value: <strong>{detailItem.personalization.dimensions.learningValue}%</strong></div>
                </div>
                <div className="text-sm text-slate-400">
                  Install Method: {detailItem.personalization.explanation?.installationSupport}
                </div>
                <div className="text-sm text-slate-300">
                  How you get it: <strong>{SUPPORT_TEXT[detailItem.tool.installSupport ?? 4]}</strong>
                  {detailItem.tool.installSupport !== 4 && (
                    <>
                      {' '}·{' '}
                      <a {...extLink(detailItem.tool.downloadUrl)} className="text-cyan-300 underline">Official download page</a>
                    </>
                  )}
                </div>
              </div>
            )}
            <div className="space-y-3 text-sm">
              <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                <div className="font-semibold text-cyan-300 mb-1">Installation Instructions</div>
                <div className="text-slate-300">{detailItem.tool.installInstructions}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                <div className="font-semibold text-cyan-300 mb-1">Configuration</div>
                <div className="text-slate-300">{detailItem.tool.configInstructions}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                <div className="font-semibold text-cyan-300 mb-1">Verification</div>
                <div className="text-slate-300">{detailItem.tool.verifyInstructions}</div>
              </div>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};
