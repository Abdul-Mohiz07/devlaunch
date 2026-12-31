import React, { useState } from 'react';
import { Cpu, Sparkles, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import type { HardwareProfile } from '@devlaunch/shared';
import { api } from '../lib/api';

interface OnboardingWizardProps {
  fields: any[];
  onComplete: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ fields, onComplete }) => {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [primaryFieldId, setPrimaryFieldId] = useState('data-science');
  const [additionalFieldIds, setAdditionalFieldIds] = useState<string[]>([]);
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [status, setStatus] = useState('student');
  const [primaryGoal, setPrimaryGoal] = useState('university');
  const [budgetPreference, setBudgetPreference] = useState('free_only');
  const [toolPreference, setToolPreference] = useState('balanced');

  const [hardware, setHardware] = useState<Omit<HardwareProfile, 'id' | 'userId' | 'updatedAt'>>({
    os: 'windows',
    osVersion: '11',
    cpuModel: 'AMD Ryzen 5',
    cpuCores: 6,
    cpuArch: 'x64',
    ramGb: 16,
    gpuModel: 'Integrated Graphics',
    gpuType: 'integrated',
    vramGb: 0,
    freeStorageGb: 80,
    totalStorageGb: 512,
    detectedAutomatically: false,
  });

  const [detecting, setDetecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDetectHardware = async () => {
    setDetecting(true);
    setError(null);
    try {
      const detected = await api.detectHardware();
      setHardware(detected);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDetecting(false);
    }
  };

  const toggleAdditionalField = (id: string) => {
    if (id === primaryFieldId) return;
    setAdditionalFieldIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async () => {
    if (!username.trim()) {
      setError('Please enter your name or preferred username.');
      setStep(1);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.submitOnboarding({
        username: username.trim(),
        primaryFieldId,
        additionalFieldIds,
        experienceLevel,
        status,
        primaryGoal,
        budgetPreference,
        toolPreference,
        hardware,
      });
      onComplete();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#060913] flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-[#0b1120] border border-slate-800/90 shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold">
              DL
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-100">Welcome to DevLaunch</h1>
              <p className="text-sm text-slate-400">Step {step} of 3 — Personalize your career & hardware profile</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-1.5 w-8 rounded-full ${n <= step ? 'bg-cyan-400' : 'bg-slate-800'}`}
              />
            ))}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-sm text-cyan-100 space-y-1">
                <div className="font-semibold text-cyan-300">What DevLaunch Does</div>
                <p className="text-slate-300">
                  DevLaunch analyzes your hardware, recommends the right tools for your discipline, installs them only with your explicit approval, diagnoses PATH/runtime issues, and guides you with structured roadmaps. No AI API key is required for core features.
                </p>
              </div>
              <div>
                <label htmlFor="onboardingwizard-name-or-preferred-username" className="block text-sm font-medium text-slate-300 mb-1.5">Name or Preferred Username</label>
                <input
                  id="onboardingwizard-name-or-preferred-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Ayesha, Alex, DevStudent"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onboardingwizard-primary-technical-field" className="block text-sm font-medium text-slate-300 mb-1.5">Primary Technical Field</label>
                  <select
                    id="onboardingwizard-primary-technical-field"
                    value={primaryFieldId}
                    onChange={(e) => setPrimaryFieldId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    {fields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.category === 'cs_it' ? 'CS & IT' : 'Engineering'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="onboardingwizard-experience-level" className="block text-sm font-medium text-slate-300 mb-1.5">Experience Level</label>
                  <select
                    id="onboardingwizard-experience-level"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100"
                  >
                    <option value="beginner">Beginner (Just starting)</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <div id="additional-fields-label" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Additional Fields of Interest (Optional)
                </div>
                <div role="group" aria-labelledby="additional-fields-label" className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-2 rounded-lg bg-[#060913] border border-slate-800">
                  {fields.slice(0, 18).map((f) => {
                    const selected = additionalFieldIds.includes(f.id);
                    return (
                      <button
                        type="button"
                        key={f.id}
                        disabled={f.id === primaryFieldId}
                        onClick={() => toggleAdditionalField(f.id)}
                        className={`px-2.5 py-1 rounded-md text-sm border transition-colors ${
                          f.id === primaryFieldId
                            ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-200 opacity-60 cursor-not-allowed'
                            : selected
                            ? 'bg-violet-500/20 border-violet-500/40 text-violet-200'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-sm text-slate-300">
                <strong className="text-cyan-300">How Toolkits Work:</strong> Based on your field and preferences, DevLaunch builds a personalized toolkit separating Essential tools from Optional and Cloud alternatives. Your field catalog, roadmaps, and diagnostics all work <strong>offline</strong>.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onboardingwizard-current-status" className="block text-sm font-medium text-slate-300 mb-1.5">Current Status</label>
                  <select
                    id="onboardingwizard-current-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100"
                  >
                    <option value="student">University / College Student</option>
                    <option value="graduate">Recent Graduate</option>
                    <option value="professional">Working Professional</option>
                    <option value="career_switcher">Career Switcher</option>
                    <option value="hobbyist">Self-Learner / Hobbyist</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="onboardingwizard-primary-goal" className="block text-sm font-medium text-slate-300 mb-1.5">Primary Goal</label>
                  <select
                    id="onboardingwizard-primary-goal"
                    value={primaryGoal}
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100"
                  >
                    <option value="university">University Coursework & Labs</option>
                    <option value="employment">Career & Employment Readiness</option>
                    <option value="freelancing">Freelancing</option>
                    <option value="research">Academic / Applied Research</option>
                    <option value="entrepreneurship">Building a Startup / Product</option>
                    <option value="personal">Personal Development</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="onboardingwizard-software-budget-preference" className="block text-sm font-medium text-slate-300 mb-1.5">Software Budget Preference</label>
                  <select
                    id="onboardingwizard-software-budget-preference"
                    value={budgetPreference}
                    onChange={(e) => setBudgetPreference(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100"
                  >
                    <option value="free_only">Free & Open-Source Only</option>
                    <option value="freemium">Free + Student/Freemium Tiers</option>
                    <option value="paid_ok">Paid Industry Tools Allowed</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="onboardingwizard-tool-footprint-preference" className="block text-sm font-medium text-slate-300 mb-1.5">Tool Footprint Preference</label>
                  <select
                    id="onboardingwizard-tool-footprint-preference"
                    value={toolPreference}
                    onChange={(e) => setToolPreference(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-slate-100"
                  >
                    <option value="lightweight">Lightweight (Fast, low RAM)</option>
                    <option value="balanced">Balanced (Recommended)</option>
                    <option value="industry_standard">Industry-Standard (Full IDEs)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-start gap-2.5">
                  <Cpu className="w-5 h-5 mt-0.5 shrink-0 text-cyan-400" />
                  <div>
                    <div className="text-sm font-medium text-slate-200">Hardware Compatibility Profile</div>
                    <div className="text-sm text-slate-400">
                      Auto-detect your machine so DevLaunch avoids recommending tools too heavy for your RAM/GPU. Software installs always require your explicit approval, and Environment Doctor checks PATH &amp; runtimes.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDetectHardware}
                  disabled={detecting}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30"
                >
                  {detecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {detecting ? 'Detecting...' : 'Auto-Detect Hardware'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="onboardingwizard-operating-system" className="block text-sm text-slate-400 mb-1">Operating System</label>
                  <select
                    id="onboardingwizard-operating-system"
                    value={hardware.os}
                    onChange={(e) => setHardware({ ...hardware, os: e.target.value as HardwareProfile['os'] })}
                    className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                  >
                    <option value="windows">Windows</option>
                    <option value="linux">Linux</option>
                    <option value="macos">macOS</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="onboardingwizard-processor-cpu" className="block text-sm text-slate-400 mb-1">Processor (CPU)</label>
                  <input
                    id="onboardingwizard-processor-cpu"
                    type="text"
                    value={hardware.cpuModel}
                    onChange={(e) => setHardware({ ...hardware, cpuModel: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="onboardingwizard-ram-gb" className="block text-sm text-slate-400 mb-1">RAM (GB)</label>
                  <input
                    id="onboardingwizard-ram-gb"
                    type="number"
                    value={hardware.ramGb}
                    onChange={(e) => setHardware({ ...hardware, ramGb: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="onboardingwizard-gpu-model" className="block text-sm text-slate-400 mb-1">GPU Model</label>
                  <input
                    id="onboardingwizard-gpu-model"
                    type="text"
                    value={hardware.gpuModel}
                    onChange={(e) => setHardware({ ...hardware, gpuModel: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="onboardingwizard-gpu-type" className="block text-sm text-slate-400 mb-1">GPU Type</label>
                  <select
                    id="onboardingwizard-gpu-type"
                    value={hardware.gpuType}
                    onChange={(e) => setHardware({ ...hardware, gpuType: e.target.value as HardwareProfile['gpuType'] })}
                    className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                  >
                    <option value="integrated">Integrated Graphics</option>
                    <option value="dedicated">Dedicated GPU</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
                <div>
                  <div className="text-sm text-slate-400 mb-1">Graphics Memory (GB) and Free Storage (GB)</div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={hardware.vramGb}
                      onChange={(e) => setHardware({ ...hardware, vramGb: Number(e.target.value) })}
                      aria-label="Graphics memory (GB)"
                      placeholder="VRAM"
                      className="w-1/2 px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                    />
                    <input
                      type="number"
                      value={hardware.freeStorageGb}
                      onChange={(e) => setHardware({ ...hardware, freeStorageGb: Number(e.target.value) })}
                      aria-label="Free storage (GB)"
                      placeholder="Free GB"
                      className="w-1/2 px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
                    />
                  </div>
                </div>
              </div>
              {hardware.gpus && hardware.gpus.length > 0 && (
                <div role="status" className="p-3 rounded-lg bg-[#060913] border border-slate-800 text-sm text-slate-300 space-y-1">
                  <div className="font-medium text-slate-200">Graphics found on this PC</div>
                  {hardware.gpus.map((gpu, i) => (
                    <div key={`${gpu.name}-${i}`}>
                      {gpu.name} ({gpu.type === 'unknown' ? 'type unknown' : gpu.type},{' '}
                      {gpu.vramSource === 'unknown'
                        ? 'memory unknown'
                        : `${gpu.vramSource === 'at_least' ? 'at least ' : ''}${gpu.vramGb} GB`}
                      ){i === 0 && hardware.gpus!.length > 1 ? ' — used for recommendations' : ''}
                    </div>
                  ))}
                  {hardware.gpus[0].vramSource === 'at_least' && (
                    <div className="text-amber-300">Windows does not report the exact size of this card. Enter it above if you know it.</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#090e1a] border-t border-slate-800 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-cyan-700 hover:bg-cyan-800 text-white"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              {submitting ? 'Building Profile...' : 'Launch DevLaunch'}
            </button>
          )}
        </div>
      </div>
    </main>
  );
};
