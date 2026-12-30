import React, { useState, useMemo, useEffect } from 'react';
import {
  Wand2,
  Copy,
  Check,
  Download,
  FileText,
  Printer,
  Lock,
  Unlock,
  Loader2,
  ChevronRight,
  ChevronLeft,
  Trash2,
  CreditCard,
  AlertCircle,
  Bookmark,
} from 'lucide-react';
import { NICHES_LIST, getNicheMeta } from '../../data/niches';
import {
  generateCustomizedPromptKit,
  CustomizedKitSpec,
  CustomizeKitRequest,
} from '../../utils/api';
import { triggerFileDownload } from '../../utils/promptExporters';

interface SavedCustomKit {
  id: string;
  createdAt: string;
  config: CustomizeKitRequest;
  kit: CustomizedKitSpec;
  model: string;
}

interface AiCustomizerPathProps {
  onCopy: (text: string, title: string) => void;
  onMarkChecklistItem?: (id: string) => void;
}

const STORAGE_KEY_KITS = 'promptos_path1_custom_kits_v1';
const STORAGE_KEY_STRIPE = 'promptos_path1_stripe_config_v1';

const WORKFLOW_OPTIONS = [
  'Lead Generation & Cold Outreach',
  'Sales Copy & Landing Pages',
  'Client Delivery & SOP Automation',
  'Social Carousels & Content Engine',
  'Product Strategy & Roadmaps',
  'Code Generation & QA Audits',
  'Visual & Image Prompt Direction',
  'Customer Onboarding & Support',
];

const MODEL_OPTIONS = [
  'Claude 3.7 Sonnet',
  'Gemini',
  'ChatGPT-4o',
  'Midjourney v6.1 / Flux',
];

const FRAMEWORK_OPTIONS = [
  'GEPA 6-Block',
  'Ruben Fable 5 (11-Block)',
  '9-Step Cognitive Mediation',
  'GEPA+ Unified',
];

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPlainTextKit(kit: CustomizedKitSpec, config: CustomizeKitRequest): string {
  const lines = [
    `${kit.kitTitle.toUpperCase()}`,
    `Personalized for: ${config.brandName} | Niche: ${config.niche} | Role: ${config.role}`,
    `Audience: ${config.targetAudience} | Region/Language: ${config.regionLanguage}`,
    `Framework: ${config.framework} | Models: ${config.targetModels.join(', ')}`,
    '='.repeat(72),
    '',
    'EXECUTIVE SUMMARY',
    kit.executiveSummary,
    '',
    'BRAND VOICE & GUARDRAILS',
    ...kit.brandVoiceRules.map((rule, i) => `${i + 1}. ${rule}`),
    '',
    '='.repeat(72),
    '',
  ];

  kit.prompts.forEach((p, idx) => {
    lines.push(`PROMPT ${idx + 1}: ${p.title}`);
    lines.push(`Workflow: ${p.workflow} | Role: ${p.role} | Level: ${p.difficulty} | Best Model: ${p.bestModel}`);
    lines.push(`Expected Outcome: ${p.expectedOutcome}`);
    if (p.variables.length > 0) {
      lines.push(`Variables: ${p.variables.join(', ')}`);
    }
    lines.push('-'.repeat(56));
    lines.push(p.promptBody);
    lines.push('');
    lines.push('='.repeat(72));
    lines.push('');
  });

  return lines.join('\n');
}

function buildMarkdownKit(kit: CustomizedKitSpec, config: CustomizeKitRequest): string {
  const lines = [
    `# ${kit.kitTitle}`,
    '',
    `- **Brand:** ${config.brandName}`,
    `- **Niche:** ${config.niche}`,
    `- **Persona:** ${config.role}`,
    `- **Target Audience:** ${config.targetAudience}`,
    `- **Language & Market:** ${config.regionLanguage}`,
    `- **Framework:** ${config.framework}`,
    '',
    '## Executive Summary',
    kit.executiveSummary,
    '',
    '## Brand Voice Rules',
    ...kit.brandVoiceRules.map((r) => `- ${r}`),
    '',
    '---',
    '',
  ];

  kit.prompts.forEach((p, idx) => {
    lines.push(`## ${idx + 1}. ${p.title}`);
    lines.push(`**Workflow:** ${p.workflow} · **Role:** ${p.role} · **Difficulty:** ${p.difficulty} · **Recommended Model:** ${p.bestModel}`);
    lines.push('');
    lines.push(`> **Expected Outcome:** ${p.expectedOutcome}`);
    lines.push('');
    if (p.variables.length > 0) {
      lines.push(`**Context Variables:** ${p.variables.map((v) => `\`${v}\``).join(', ')}`);
      lines.push('');
    }
    lines.push('```markdown');
    lines.push(p.promptBody);
    lines.push('```');
    lines.push('');
  });

  return lines.join('\n');
}

function printKitAsPdf(kit: CustomizedKitSpec, config: CustomizeKitRequest): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  const promptSections = kit.prompts
    .map(
      (p, idx) => `
      <section class="prompt-block">
        <div class="meta-line">Prompt ${idx + 1} · ${escapeHtml(p.workflow)} · ${escapeHtml(p.role)} · ${escapeHtml(p.difficulty)}</div>
        <h2>${escapeHtml(p.title)}</h2>
        <p class="outcome"><strong>Expected outcome:</strong> ${escapeHtml(p.expectedOutcome)}</p>
        <pre>${escapeHtml(p.promptBody)}</pre>
      </section>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(kit.kitTitle)}</title>
  <style>
    @page { margin: 18mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.5; font-size: 11pt; }
    header { border-bottom: 2px solid #e85d26; padding-bottom: 12px; margin-bottom: 18px; }
    .kicker { font-size: 9pt; color: #e85d26; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
    h1 { margin: 4px 0 6px; font-size: 20pt; }
    .sub { color: #475569; font-size: 9.5pt; margin: 0; }
    .summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; margin-bottom: 18px; }
    .rules { margin: 8px 0 0 18px; padding: 0; font-size: 9.5pt; color: #334155; }
    .prompt-block { page-break-inside: avoid; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-bottom: 14px; }
    .meta-line { font-size: 8.5pt; color: #64748b; margin-bottom: 4px; }
    h2 { margin: 0 0 6px; font-size: 13pt; color: #0f172a; }
    .outcome { font-size: 9.5pt; color: #334155; margin: 0 0 10px; }
    pre { white-space: pre-wrap; word-break: break-word; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8.5pt; background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; margin: 0; }
  </style>
</head>
<body>
  <header>
    <div class="kicker">PromptOS Personalized SaaS Deliverable</div>
    <h1>${escapeHtml(kit.kitTitle)}</h1>
    <p class="sub">${escapeHtml(config.brandName)} · ${escapeHtml(config.niche)} · ${escapeHtml(config.role)} · ${escapeHtml(config.framework)}</p>
  </header>
  <div class="summary">
    <strong>Executive Summary</strong>
    <p style="margin: 4px 0 8px;">${escapeHtml(kit.executiveSummary)}</p>
    <strong>Brand Voice Guardrails</strong>
    <ul class="rules">${kit.brandVoiceRules.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
  </div>
  ${promptSections}
</body>
</html>`;

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  }, 250);
}

export const AiCustomizerPath: React.FC<AiCustomizerPathProps> = ({
  onCopy,
  onMarkChecklistItem,
}) => {
  const [step, setStep] = useState<number>(1);
  const [nicheSearch, setNicheSearch] = useState('');

  // 5-Question Setup Wizard State
  const [niche, setNiche] = useState('AI Micro-SaaS & Indie Hacking');
  const [role, setRole] = useState('Solo SaaS Founder & Growth Architect');
  const [brandName, setBrandName] = useState('PromptOS Studio');
  const [targetAudience, setTargetAudience] = useState(
    'B2B creators, solopreneurs, and MENA tech founders scaling AI workflows'
  );
  const [regionLanguage, setRegionLanguage] = useState('Bilingual (English + Arabic MENA)');
  const [workflows, setWorkflows] = useState<string[]>([
    'Lead Generation & Cold Outreach',
    'Sales Copy & Landing Pages',
    'Social Carousels & Content Engine',
  ]);
  const [tone, setTone] = useState('Expert-but-accessible, direct, practical, zero fluff');
  const [forbiddenStyle, setForbiddenStyle] = useState(
    'No generic hype, no unverified metrics, no robotic intros or buzzwords'
  );
  const [framework, setFramework] = useState('GEPA 6-Block');
  const [targetModels, setTargetModels] = useState<string[]>(['Claude 3.7 Sonnet', 'Gemini']);
  const [promptCount, setPromptCount] = useState<number>(6);

  // Generation & Paywall Preview State
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeKit, setActiveKit] = useState<SavedCustomKit | null>(null);
  const [viewMode, setViewMode] = useState<'creator' | 'paywall-preview'>('creator');
  const [isSubscriberUnlocked, setIsSubscriberUnlocked] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Stripe SaaS Paywall Configurator (persisted locally)
  const [stripeConfig, setStripeConfig] = useState<{
    monthlyPrice: number;
    lifetimePrice: number;
    stripeCheckoutUrl: string;
    freePreviewCount: number;
    activeSubscribersGoal: number;
  }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STRIPE);
      if (saved) return JSON.parse(saved);
    } catch {
      // default
    }
    return {
      monthlyPrice: 29,
      lifetimePrice: 97,
      stripeCheckoutUrl: 'https://buy.stripe.com/your-29mo-customizer-link',
      freePreviewCount: 2,
      activeSubscribersGoal: 100,
    };
  });

  // Saved Custom Kits History
  const [savedKits, setSavedKits] = useState<SavedCustomKit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_KITS);
      if (saved) return JSON.parse(saved);
    } catch {
      // default
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STRIPE, JSON.stringify(stripeConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [stripeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_KITS, JSON.stringify(savedKits.slice(0, 15)));
    } catch {
      // ignore
    }
  }, [savedKits]);

  const filteredNiches = useMemo(() => {
    const q = nicheSearch.trim().toLowerCase();
    if (!q) return NICHES_LIST;
    return NICHES_LIST.filter((n) => n.toLowerCase().includes(q));
  }, [nicheSearch]);

  const nicheRoles = useMemo(() => getNicheMeta(niche).roles, [niche]);

  const toggleWorkflow = (wf: string) => {
    setWorkflows((prev) =>
      prev.includes(wf)
        ? prev.length > 1
          ? prev.filter((item) => item !== wf)
          : prev
        : prev.length < 5
          ? [...prev, wf]
          : prev
    );
  };

  const toggleModel = (m: string) => {
    setTargetModels((prev) =>
      prev.includes(m)
        ? prev.length > 1
          ? prev.filter((item) => item !== m)
          : prev
        : [...prev, m]
    );
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    const config: CustomizeKitRequest = {
      niche,
      role,
      brandName: brandName.trim(),
      targetAudience: targetAudience.trim(),
      regionLanguage,
      workflows,
      tone,
      forbiddenStyle,
      framework,
      targetModels,
      promptCount,
    };

    try {
      const { kit, model } = await generateCustomizedPromptKit(config);
      const record: SavedCustomKit = {
        id: `kit-${Date.now()}`,
        createdAt: new Date().toLocaleString(),
        config,
        kit,
        model,
      };
      setActiveKit(record);
      setSavedKits((prev) => [record, ...prev].slice(0, 15));
      onMarkChecklistItem?.('p1-wizard');
      onMarkChecklistItem?.('p1-api');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate personalized prompt kit.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = (text: string, id: string, title: string) => {
    onCopy(text, title);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleExportTxt = () => {
    if (!activeKit) return;
    const txt = buildPlainTextKit(activeKit.kit, activeKit.config);
    const slug = activeKit.config.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerFileDownload(txt, `${slug}-personalized-kit.txt`, 'text/plain;charset=utf-8');
    onMarkChecklistItem?.('p1-export');
  };

  const handleExportMd = () => {
    if (!activeKit) return;
    const md = buildMarkdownKit(activeKit.kit, activeKit.config);
    const slug = activeKit.config.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerFileDownload(md, `${slug}-personalized-kit.md`, 'text/markdown;charset=utf-8');
    onMarkChecklistItem?.('p1-export');
  };

  const handleExportPdf = () => {
    if (!activeKit) return;
    printKitAsPdf(activeKit.kit, activeKit.config);
    onMarkChecklistItem?.('p1-export');
  };

  const projectedMrr = stripeConfig.monthlyPrice * stripeConfig.activeSubscribersGoal;
  const projectedArr = projectedMrr * 12;

  const wizardSteps = [
    { num: 1, label: 'Niche & Role' },
    { num: 2, label: 'Brand & Market' },
    { num: 3, label: 'Workflows' },
    { num: 4, label: 'Voice & Format' },
    { num: 5, label: 'Models & Paywall' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Path 01 · Month 2–3 · SaaS Recurring Moat
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            AI-Powered Prompt Kit Customizer
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Turn a static prompt library into a personalized $29/mo subscription engine that outputs brand-locked prompts impossible to screenshot-copy.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 text-right">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Projected MRR</div>
            <div className="text-xl font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400">
              ${projectedMrr.toLocaleString()}/mo
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Annual Run Rate</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              ${projectedArr.toLocaleString()}/yr
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 5-Question Setup Wizard */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              5-Question Setup Wizard
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Step {step} of 5
            </span>
          </div>

          {/* Step Selector Strip */}
          <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {wizardSteps.map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`py-1.5 px-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                  step === s.num
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={`${s.num}. ${s.label}`}
              >
                {s.num}. {s.label.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Step 1: Niche & Role */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Q1. Filter & select target industry ({NICHES_LIST.length} niches)
                </label>
                <input
                  type="text"
                  value={nicheSearch}
                  onChange={(e) => setNicheSearch(e.target.value)}
                  placeholder="Search niches (e.g., SaaS, Dental, Midjourney, MENA)..."
                  className="w-full px-3 py-2 mb-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
                <select
                  value={niche}
                  onChange={(e) => {
                    const nextNiche = e.target.value;
                    setNiche(nextNiche);
                    const roles = getNicheMeta(nextNiche).roles;
                    if (roles.length > 0) setRole(roles[0]);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                >
                  {filteredNiches.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Specialist role inside {niche}
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {nicheRoles.slice(0, 6).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        role === r
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Brand & Audience */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Q2. Brand, company, or creator name
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., NileAI Agency, PromptOS Studio"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Ideal customer profile & pain point
                </label>
                <textarea
                  rows={3}
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Region & output language
                </label>
                <select
                  value={regionLanguage}
                  onChange={(e) => setRegionLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="English (Global / US & UK)">English (Global / US & UK)</option>
                  <option value="Bilingual (English + Arabic MENA)">Bilingual (English + Arabic MENA)</option>
                  <option value="Arabic (Modern Standard + Gulf/Egyptian Business)">
                    Arabic (Modern Standard + MENA Business)
                  </option>
                  <option value="European Enterprise (GDPR-ready English)">
                    European Enterprise (GDPR-ready English)
                  </option>
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Priority Daily Workflows */}
          {step === 3 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Q3. Select 1–5 priority workflows
                </label>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {workflows.length} selected
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {WORKFLOW_OPTIONS.map((wf) => {
                  const active = workflows.includes(wf);
                  return (
                    <button
                      key={wf}
                      type="button"
                      onClick={() => toggleWorkflow(wf)}
                      className={`px-3 py-2.5 rounded-lg border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <span>{wf}</span>
                      {active && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Brand Voice & Prompt Framework */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Q4. Brand voice & tone calibration
                </label>
                <input
                  type="text"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Strict guardrails (what AI must never do)
                </label>
                <textarea
                  rows={2}
                  value={forbiddenStyle}
                  onChange={(e) => setForbiddenStyle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Prompt architecture standard
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {FRAMEWORK_OPTIONS.map((fw) => (
                    <button
                      key={fw}
                      type="button"
                      onClick={() => setFramework(fw)}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                        framework === fw
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {fw}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Models, Pack Size & Stripe Paywall */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Q5. Target AI models
                </label>
                <div className="flex flex-wrap gap-2">
                  {MODEL_OPTIONS.map((m) => {
                    const active = targetModels.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleModel(m)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Prompts to personalize in this kit</span>
                  <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
                    {promptCount} prompts
                  </span>
                </label>
                <input
                  type="range"
                  min={3}
                  max={10}
                  value={promptCount}
                  onChange={(e) => setPromptCount(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                  <span>SaaS Subscription Paywall Settings</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Monthly Plan ($/mo)
                    </label>
                    <input
                      type="number"
                      min={9}
                      max={299}
                      value={stripeConfig.monthlyPrice}
                      onChange={(e) => {
                        setStripeConfig((prev) => ({
                          ...prev,
                          monthlyPrice: Math.max(1, Number(e.target.value) || 29),
                        }));
                        onMarkChecklistItem?.('p1-stripe');
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Target Paying Users
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={stripeConfig.activeSubscribersGoal}
                      onChange={(e) =>
                        setStripeConfig((prev) => ({
                          ...prev,
                          activeSubscribersGoal: Math.max(1, Number(e.target.value) || 100),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Stripe Payment Link URL
                  </label>
                  <input
                    type="url"
                    value={stripeConfig.stripeCheckoutUrl}
                    onChange={(e) => {
                      setStripeConfig((prev) => ({ ...prev, stripeCheckoutUrl: e.target.value }));
                      onMarkChecklistItem?.('p1-stripe');
                    }}
                    placeholder="https://buy.stripe.com/..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2">
              {step < 5 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(5, s + 1))}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 flex items-center gap-1 cursor-pointer"
                >
                  <span>Next Question</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating || !brandName.trim()}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isGenerating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                <span>{isGenerating ? 'Personalizing...' : 'Generate Personalized Kit'}</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Saved Custom Kits History */}
          {savedKits.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                  <span>Saved Customer Kits ({savedKits.length})</span>
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-44 overflow-y-auto">
                {savedKits.map((item) => (
                  <div
                    key={item.id}
                    className="py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveKit(item)}
                      className="text-left min-w-0 flex-1 hover:text-blue-600 cursor-pointer"
                    >
                      <div className="font-semibold text-slate-900 dark:text-white truncate">
                        {item.config.brandName} · {item.config.niche}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.kit.prompts.length} prompts · {item.createdAt}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSavedKits((prev) => prev.filter((k) => k.id !== item.id));
                        if (activeKit?.id === item.id) setActiveKit(null);
                      }}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Delete ${item.config.brandName} kit`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Personalized Deliverable + Paywall Preview + Export Controls */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setViewMode('creator')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'creator'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Creator View (Full)
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('paywall-preview');
                  setIsSubscriberUnlocked(false);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'paywall-preview'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Subscriber Paywall (${stripeConfig.monthlyPrice}/mo)
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleExportTxt}
                disabled={!activeKit}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export .txt</span>
              </button>
              <button
                type="button"
                onClick={handleExportMd}
                disabled={!activeKit}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .md</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={!activeKit}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Loading Skeleton */}
          {isGenerating && (
            <div className="space-y-4 py-6">
              <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
              <div className="space-y-3 pt-2">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 animate-pulse"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!isGenerating && !activeKit && (
            <div className="py-12 text-center space-y-3">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                No Personalized Prompt Kit Generated Yet
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Complete the 5-question setup wizard on the left and generate a brand-calibrated prompt pack with live AI personalization, subscriber paywall gating, and one-click Text / Markdown / PDF export.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Generate Kit for {brandName || 'Your Brand'}
                </button>
              </div>
            </div>
          )}

          {/* Active Personalized Kit */}
          {!isGenerating && activeKit && (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {activeKit.config.brandName} · {activeKit.config.niche} · {activeKit.config.framework} · {activeKit.kit.prompts.length} prompts
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeKit.kit.kitTitle}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeKit.kit.executiveSummary}
                </p>
                {activeKit.kit.brandVoiceRules.length > 0 && (
                  <ul className="pt-1 space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                    {activeKit.kit.brandVoiceRules.map((rule, i) => (
                      <li key={i}>{rule}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Prompts List */}
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                {activeKit.kit.prompts.map((entry, idx) => {
                  const isLocked =
                    viewMode === 'paywall-preview' &&
                    !isSubscriberUnlocked &&
                    idx >= stripeConfig.freePreviewCount;
                  const copyKey = `${activeKit.id}-${idx}`;

                  return (
                    <div key={copyKey} className="py-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {String(idx + 1).padStart(2, '0')} · {entry.workflow} · {entry.role} · {entry.difficulty} · {entry.bestModel}
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {entry.title}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            Outcome: {entry.expectedOutcome}
                          </p>
                        </div>

                        {!isLocked && (
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(entry.promptBody, copyKey, entry.title)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            {copiedId === copyKey ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedId === copyKey ? 'Copied' : 'Copy'}</span>
                          </button>
                        )}
                      </div>

                      {isLocked ? (
                        <div className="relative rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 overflow-hidden">
                          <div className="blur-xs select-none pointer-events-none font-mono text-xs text-slate-500 line-clamp-3">
                            {entry.promptBody}
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                              <Lock className="w-3.5 h-3.5 text-blue-600" />
                              <span>
                                Locked for Pro subscribers (${stripeConfig.monthlyPrice}/mo)
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setIsSubscriberUnlocked(true)}
                                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Simulate Subscribe (${stripeConfig.monthlyPrice}/mo)</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-72">
                          {entry.promptBody}
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Plan Comparison Table (SaaS Pricing Architecture) */}
              {viewMode === 'paywall-preview' && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      SaaS Paywall Comparison Matrix
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyPrompt(
                          stripeConfig.stripeCheckoutUrl,
                          'stripe-url',
                          'Stripe Checkout Link'
                        )
                      }
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      {copiedId === 'stripe-url' ? 'Copied Stripe Link' : 'Copy Stripe Link'}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                          <th className="py-2 pr-4 font-semibold">Capability</th>
                          <th className="py-2 px-3 font-semibold">Free Preview</th>
                          <th className="py-2 px-3 font-semibold text-blue-700 dark:text-blue-400">
                            Pro SaaS (${stripeConfig.monthlyPrice}/mo)
                          </th>
                          <th className="py-2 pl-3 font-semibold">
                            Lifetime (${stripeConfig.lifetimePrice})
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        <tr>
                          <td className="py-2 pr-4 font-medium">Personalized prompts/kit</td>
                          <td className="py-2 px-3 font-mono tabular-nums">{stripeConfig.freePreviewCount} prompts</td>
                          <td className="py-2 px-3 font-mono tabular-nums font-semibold">Unlimited (up to 10/run)</td>
                          <td className="py-2 pl-3 font-mono tabular-nums">Unlimited + 150K vault</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-4 font-medium">Exports (TXT / MD / PDF)</td>
                          <td className="py-2 px-3">Copy only</td>
                          <td className="py-2 px-3 font-semibold">Full TXT, MD & PDF</td>
                          <td className="py-2 pl-3">Full TXT, MD, PDF, JSON</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-4 font-medium">Weekly GEPA Drops</td>
                          <td className="py-2 px-3">None</td>
                          <td className="py-2 px-3 font-semibold">10 prompts/niche/week</td>
                          <td className="py-2 pl-3">All future v2/v3 drops</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
