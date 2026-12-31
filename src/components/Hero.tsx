import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Heart,
  Layers,
  Sliders,
  Wand2,
} from 'lucide-react';
import { PromptItem } from '../types';
import { Button } from './ui/DesignSystem';

interface LightweightEvalRecord {
  title?: string;
  humanReview?: { status?: string };
}

function readEvalLabSummary() {
  try {
    const recordsRaw = localStorage.getItem('promptos_eval_lab_records_v1');
    const rubricsRaw = localStorage.getItem('promptos_eval_lab_rubrics_v1');
    const records: LightweightEvalRecord[] = recordsRaw ? JSON.parse(recordsRaw) : [];
    const rubrics: unknown[] = rubricsRaw ? JSON.parse(rubricsRaw) : [];
    const validRecords = Array.isArray(records) ? records : [];
    const validRubrics = Array.isArray(rubrics) ? rubrics : [];
    const pendingReviews = validRecords.filter((r) => r?.humanReview?.status === 'pending').length;
    return {
      recordsCount: validRecords.length,
      rubricsCount: validRubrics.length,
      pendingReviews,
      latestRecord: validRecords[0] || null,
    };
  } catch {
    return {
      recordsCount: 0,
      rubricsCount: 0,
      pendingReviews: 0,
      latestRecord: null,
    };
  }
}

interface HeroProps {
  onQuickStart: () => void;
  onExploreFable5: () => void;
  onOpenEvalLab?: () => void;
  onOpenTour?: () => void;
  onOpenGrowth?: () => void;
  onSelectNiche?: (niche: string) => void;
  onOpenFavorites?: () => void;
  onOpenHistory?: () => void;
  onSelectRecentPrompt?: (prompt: PromptItem) => void;
  onOpenEvalHistory?: () => void;
  favoritesCount?: number;
  recentPrompts?: PromptItem[];
  language?: 'en' | 'ar';
}

interface PreviewWorkflow {
  id: string;
  label: string;
  niche: string;
  role: string;
  variableLabel: string;
  defaultVar: string;
  promptSnippet: (v: string) => string;
  evalCheck: {
    dimension: string;
    finding: string;
    status: string;
  };
}

const PREVIEW_WORKFLOWS: PreviewWorkflow[] = [
  {
    id: 'saas-churn',
    label: 'SaaS Churn Audit',
    niche: 'Fintech',
    role: 'VP of Customer Retention',
    variableLabel: 'Target Segment',
    defaultVar: 'Mid-market B2B annual plans ($15K–$40K ARR)',
    promptSnippet: (v) =>
      `ROLE: VP of Customer Retention\nGOAL: Diagnose Q3 renewal risk for ${v}.\nCONSTRAINTS:\n- Separate verified usage drop signals from unconfirmed hypotheses.\n- Output a 30-day intervention playbook with owner & metric per step.`,
    evalCheck: {
      dimension: 'Instruction Following & Evidence',
      finding: 'All 3 constraints verified; hypotheses explicitly flagged for CRM validation.',
      status: 'Ready for human sign-off',
    },
  },
  {
    id: 'api-security',
    label: 'API Security Review',
    niche: 'Cybersecurity',
    role: 'Principal AppSec Engineer',
    variableLabel: 'Endpoint Scope',
    defaultVar: 'Multi-tenant OAuth token refresh & webhook verifier',
    promptSnippet: (v) =>
      `ROLE: Principal AppSec Engineer\nGOAL: Audit ${v} against OWASP API Top 10.\nCONSTRAINTS:\n- Cite exact failure vector & remediation code diff.\n- Mark assumptions requiring live penetration testing.`,
    evalCheck: {
      dimension: 'Hallucination & Grounding Check',
      finding: 'Zero fabricated CVEs; external pen-test dependencies listed separately.',
      status: 'Verified against source spec',
    },
  },
  {
    id: 'gtm-brief',
    label: 'MENA Launch Brief',
    niche: 'E-Commerce',
    role: 'Regional Growth Strategist',
    variableLabel: 'Product Launch',
    defaultVar: 'Bilingual Arabic/English B2B analytics workspace',
    promptSnippet: (v) =>
      `ROLE: Regional Growth Strategist\nGOAL: Build a 14-day launch plan for ${v}.\nCONSTRAINTS:\n- Provide English & Arabic positioning copy.\n- Avoid unverified market-size statistics without citation.`,
    evalCheck: {
      dimension: 'Completeness & Clarity',
      finding: 'Bilingual deliverables present; 1 unsupported TAM claim caught and removed.',
      status: 'Approved after edit',
    },
  },
];

const CURATED_VERTICALS = [
  { name: 'AI/ML Tooling & LLMOps', label: 'AI & LLMOps' },
  { name: 'Fintech', label: 'Fintech' },
  { name: 'Cybersecurity', label: 'Cybersecurity' },
  { name: 'HealthTech', label: 'HealthTech' },
  { name: 'E-Commerce', label: 'E-Commerce' },
  { name: 'LegalTech', label: 'LegalTech' },
  { name: 'EdTech', label: 'EdTech' },
  { name: 'Creator-Economy Tooling', label: 'Creator Economy' },
];

export const Hero: React.FC<HeroProps> = ({
  onQuickStart,
  onExploreFable5,
  onOpenEvalLab,
  onSelectNiche,
  onOpenFavorites,
  onOpenHistory,
  onSelectRecentPrompt,
  onOpenEvalHistory,
  favoritesCount = 0,
  recentPrompts = [],
  language = 'en',
}) => {
  const isAr = language === 'ar';
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(PREVIEW_WORKFLOWS[0].id);
  const [previewStage, setPreviewStage] = useState<'customize' | 'evaluate'>('customize');
  const [customVars, setCustomVars] = useState<Record<string, string>>({});

  const activeWorkflow =
    PREVIEW_WORKFLOWS.find((w) => w.id === selectedWorkflowId) || PREVIEW_WORKFLOWS[0];
  const currentVarValue = customVars[activeWorkflow.id] ?? activeWorkflow.defaultVar;

  const evalSummary = useMemo(() => readEvalLabSummary(), []);

  const hasReturningActivity =
    favoritesCount > 0 || recentPrompts.length > 0 || evalSummary.recordsCount > 0;

  const scrollToLibrary = () => {
    const el = document.getElementById('library-search-input');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => (el as HTMLInputElement).focus(), 350);
    }
  };

  return (
    <section className="border-b border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#11100f] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-9 sm:pt-12 sm:pb-11 space-y-8">
        {/* Main Asymmetric Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Proposition & Focused Actions */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E85D26] dark:text-orange-400">
              {isAr ? 'مساحة عمل وتقييم نماذج الذكاء الاصطناعي' : 'AI Workflow & Evaluation Workspace'}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.15]">
              {isAr
                ? 'حوّل مطالبات الذكاء الاصطناعي المبعثرة إلى سير عمل منظم وموثوق.'
                : 'Turn scattered AI prompts into organized, reliable business workflows.'}
            </h1>

            <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
              {isAr
                ? 'ابحث في 150,000 قالب احترافي عبر 300 مجال، خصّص المتغيرات لنماذج ChatGPT وClaude وGemini، وقيّم المخرجات بأدلة موثقة ومراجعة بشرية في مكان واحد.'
                : 'Search 150,000 structured role-based templates across 300 domains, customize variables for ChatGPT, Claude, or Gemini, and audit outputs with evidence-backed human review in one workspace.'}
            </p>

            {/* Primary & Secondary CTAs (Strictly restrained) */}
            <div className="flex items-center flex-wrap gap-3 pt-1">
              <Button variant="primary" size="lg" onClick={scrollToLibrary}>
                <span>{isAr ? 'تصفح مكتبة المطالبات' : 'Explore Prompt Library'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
              {onOpenEvalLab && (
                <Button variant="secondary" size="lg" onClick={onOpenEvalLab}>
                  <FlaskConical className="w-4 h-4 text-[#E85D26] dark:text-orange-400" />
                  <span>{isAr ? 'افتح مختبر التقييم' : 'Open LLM Evaluation Lab'}</span>
                </Button>
              )}
              <button
                type="button"
                onClick={onQuickStart}
                className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-[#E85D26] dark:hover:text-orange-400 px-2 py-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'البناء الذكي' : 'Smart Builder'}</span>
              </button>
            </div>

            {/* Quiet Unboxed Capability Metadata */}
            <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="tabular-nums font-medium text-zinc-700 dark:text-zinc-300">
                {isAr ? '150,000 قالب منظم' : '150,000 structured templates'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isAr ? '300 قطاع تخصصي' : '300 industry verticals'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isAr
                  ? 'مختبر تقييم بـ 7 وحدات (عربي وإنجليزي)'
                  : '7-module LLM Evaluation Lab (EN & العربية)'}
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Product Workflow Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#fafaf9] dark:bg-[#171514] overflow-hidden">
              {/* Preview Window Bar */}
              <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1c1917] flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  {PREVIEW_WORKFLOWS.map((wf) => {
                    const active = wf.id === activeWorkflow.id;
                    return (
                      <button
                        key={wf.id}
                        type="button"
                        onClick={() => setSelectedWorkflowId(wf.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                            : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {wf.label}
                      </button>
                    );
                  })}
                </div>

                {/* Stage Switcher */}
                <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/90 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setPreviewStage('customize')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      previewStage === 'customize'
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-2xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    1. Customize
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewStage('evaluate')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      previewStage === 'evaluate'
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-2xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    2. Audit Output
                  </button>
                </div>
              </div>

              {/* Interactive Stage Body */}
              <div className="p-4 space-y-3.5">
                {previewStage === 'customize' ? (
                  <>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>
                        {activeWorkflow.niche} · {activeWorkflow.role}
                      </span>
                      <span className="font-mono text-zinc-500 dark:text-zinc-400">
                        Live Variable Preview
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor="hero-preview-var"
                        className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                      >
                        {activeWorkflow.variableLabel}
                      </label>
                      <input
                        id="hero-preview-var"
                        type="text"
                        value={currentVarValue}
                        onChange={(e) =>
                          setCustomVars((prev) => ({
                            ...prev,
                            [activeWorkflow.id]: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#E85D26]"
                      />
                    </div>

                    <pre className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
                      {activeWorkflow.promptSnippet(currentVarValue || activeWorkflow.defaultVar)}
                    </pre>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSelectNiche?.(activeWorkflow.niche)}
                        className="text-xs font-semibold text-[#E85D26] dark:text-orange-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Browse {activeWorkflow.niche} templates</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewStage('evaluate')}
                        className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                      >
                        Next: See Evaluation Audit →
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        Transparent Evaluation Workflow
                      </span>
                      <span>AI Finding + Human Sign-Off</span>
                    </div>

                    <div className="rounded-lg border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {activeWorkflow.evalCheck.dimension}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {activeWorkflow.evalCheck.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {activeWorkflow.evalCheck.finding}
                      </p>
                      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span>Distinguishes verified facts from external checks</span>
                        <span className="font-mono">Human Review Final</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPreviewStage('customize')}
                        className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                      >
                        ← Back to Prompt
                      </button>
                      {onOpenEvalLab && (
                        <Button variant="primary" size="sm" onClick={onOpenEvalLab}>
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>Run Real Audit in Eval Lab</span>
                        </Button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Returning-User Workspace Resume Strip OR First-Use Quick Paths (Zero Fake Metrics) */}
        {hasReturningActivity ? (
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#fafaf9] dark:bg-[#171514] px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center flex-wrap gap-x-5 gap-y-2 text-xs">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {isAr ? 'مساحة عملك' : 'Your Workspace'}
              </span>

              <button
                type="button"
                onClick={onOpenFavorites}
                className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-zinc-400" />
                <span className="tabular-nums font-semibold">{favoritesCount}</span>
                <span>{isAr ? 'محفوظة' : 'saved prompts'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                <span className="tabular-nums font-semibold">{recentPrompts.length}</span>
                <span>{isAr ? 'أخيرة' : 'recent views'}</span>
              </button>

              {(onOpenEvalHistory || onOpenEvalLab) && (
                <button
                  type="button"
                  onClick={onOpenEvalHistory || onOpenEvalLab}
                  className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="tabular-nums font-semibold">{evalSummary.recordsCount}</span>
                  <span>
                    {isAr ? 'تقييمات محفوظة' : 'saved evaluations'}
                    {evalSummary.pendingReviews > 0
                      ? isAr
                        ? ` (${evalSummary.pendingReviews} بانتظار المراجعة)`
                        : ` (${evalSummary.pendingReviews} awaiting review)`
                      : ''}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center flex-wrap gap-3">
              {recentPrompts[0] && onSelectRecentPrompt && (
                <button
                  type="button"
                  onClick={() => onSelectRecentPrompt(recentPrompts[0])}
                  className="text-xs font-semibold text-[#E85D26] dark:text-orange-400 hover:underline inline-flex items-center gap-1.5 truncate max-w-xs cursor-pointer"
                >
                  <span className="truncate">
                    {isAr ? `استئناف: ${recentPrompts[0].title}` : `Resume: ${recentPrompts[0].title}`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                </button>
              )}

              {evalSummary.latestRecord && (onOpenEvalHistory || onOpenEvalLab) && (
                <button
                  type="button"
                  onClick={onOpenEvalHistory || onOpenEvalLab}
                  className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#E85D26] dark:hover:text-orange-400 hover:underline inline-flex items-center gap-1.5 truncate max-w-xs cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5 shrink-0 text-[#E85D26] dark:text-orange-400" />
                  <span className="truncate">
                    {isAr
                      ? `آخر تقييم: ${evalSummary.latestRecord.title}`
                      : `Latest Eval: ${evalSummary.latestRecord.title}`}
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={scrollToLibrary}
              className="text-start rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#fafaf9] dark:bg-[#171514] hover:border-zinc-300 dark:hover:border-zinc-700 p-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#E85D26] dark:text-orange-400" />
                  {isAr ? '01. اختر قالب دور متخصص' : '01. Find a Role Template'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180" />
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                {isAr
                  ? 'صفِّ حسب القطاع والدور والإطار ثم عبئ المتغيرات مباشرة وصدّرها.'
                  : 'Filter by industry, role, and framework—then fill variables inline and export.'}
              </p>
            </button>

            <button
              type="button"
              onClick={onQuickStart}
              className="text-start rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#fafaf9] dark:bg-[#171514] hover:border-zinc-300 dark:hover:border-zinc-700 p-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#E85D26] dark:text-orange-400" />
                  {isAr ? '02. خصّص عبر البناء الذكي' : '02. Calibrate in Smart Builder'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180" />
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                {isAr
                  ? 'أنشئ تعليمات مخصصة من 4 حقول أو 11 كتلة Fable 5 لفريقك.'
                  : 'Generate tailored 4-field or 11-block Fable 5 instructions for your team.'}
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenEvalLab || onExploreFable5}
              className="text-start rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#fafaf9] dark:bg-[#171514] hover:border-zinc-300 dark:hover:border-zinc-700 p-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-[#E85D26] dark:text-orange-400" />
                  {isAr ? '03. تحقّق في مختبر التقييم' : '03. Verify in LLM Eval Lab'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180" />
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                {isAr
                  ? 'قيّم المخرجات، افحص الهلوسة، قارن النماذج واعتمد المراجعة البشرية.'
                  : 'Score responses, check hallucinations, compare models, and sign off as a reviewer.'}
              </p>
            </button>
          </div>
        )}

        {/* Quiet Curated Vertical Quick-Jump Strip */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 me-1">
            {isAr ? 'القطاعات الأكثر طلباً:' : 'Popular verticals:'}
          </span>
          {CURATED_VERTICALS.map((v) => (
            <button
              key={v.name}
              type="button"
              onClick={() => onSelectNiche?.(v.name)}
              className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-[#E85D26]/60 hover:text-[#E85D26] dark:hover:text-orange-400 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
