import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Copy,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { EvalLabSettings, GeneratedRubric, SavedRubric } from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { generateEvaluationRubric } from '../../services/evalLabService';
import { createEvalId } from '../../utils/evalLabStore';

interface RubricGeneratorModuleProps {
  settings: EvalLabSettings;
  savedRubrics: SavedRubric[];
  onSaveRubric: (rubric: SavedRubric) => void;
  onDeleteRubric: (id: string) => void;
  onUseRubricInQuality: (rubricId: string) => void;
}

const DOMAIN_PRESETS = [
  {
    category: 'Customer support',
    audience: 'Support agents & end customers',
    quality: 'Accurate policy citations, empathetic tone, clear next action, zero invented refund promises',
    failures: 'Invented policy terms, leaking private account data, rude or dismissive tone',
  },
  {
    category: 'E-commerce content',
    audience: 'Online shoppers & merchandising managers',
    quality: 'Accurate product specs, clear benefits, SEO readability, consistent brand voice',
    failures: 'Fabricated product specifications, misleading warranty claims, unformatted copy',
  },
  {
    category: 'Marketing',
    audience: 'B2B / B2C prospects & growth teams',
    quality: 'Clear value proposition, audience fit, persuasive structure, brand compliance',
    failures: 'Unverified statistical claims, off-brand voice, missing CTA',
  },
  {
    category: 'Research',
    audience: 'Analysts, academics, and technical teams',
    quality: 'Source grounding, methodological rigor, explicit uncertainty disclosure, logical synthesis',
    failures: 'Fabricated citations/URLs, conflating correlation with causation, unsupported claims',
  },
  {
    category: 'Business analysis',
    audience: 'Executives, founders, and finance leads',
    quality: 'Decision-ready clarity, sound assumptions, quantified tradeoffs, structured executive summary',
    failures: 'Arithmetic errors, hidden assumptions, generic advice unrelated to supplied numbers',
  },
  {
    category: 'AI agents',
    audience: 'Autonomous workflow orchestrators & engineering teams',
    quality: 'Tool call schema validity, boundary safety, concise planning, deterministic recovery',
    failures: 'Unauthorized destructive actions, malformed JSON/tool args, infinite loops',
  },
  {
    category: 'Data annotation',
    audience: 'ML data teams & QA reviewers',
    quality: 'Strict taxonomy adherence, inter-annotator consistency, edge-case flagging',
    failures: 'Out-of-schema labels, guessing on ambiguous samples instead of flagging',
  },
  {
    category: 'Multilingual tasks',
    audience: 'Bilingual Arabic + English MENA audiences',
    quality: 'Natural idiomatic phrasing, terminology fidelity, cultural appropriateness, RTL cleanliness',
    failures: 'Literal machine-translation artifacts, dropped numbers/entities, mixed script corruption',
  },
];

export const RubricGeneratorModule: React.FC<RubricGeneratorModuleProps> = ({
  settings,
  savedRubrics,
  onSaveRubric,
  onDeleteRubric,
  onUseRubricInQuality,
}) => {
  const t = getEvalStrings(settings.language);
  const [taskCategory, setTaskCategory] = useState('Customer support');
  const [modelType, setModelType] = useState('ChatGPT / Claude / Gemini');
  const [intendedAudience, setIntendedAudience] = useState(DOMAIN_PRESETS[0].audience);
  const [qualityRequirements, setQualityRequirements] = useState(DOMAIN_PRESETS[0].quality);
  const [criticalFailures, setCriticalFailures] = useState(DOMAIN_PRESETS[0].failures);
  const [priorities, setPriorities] = useState('Accuracy and policy adherence first');

  const [activeRubric, setActiveRubric] = useState<GeneratedRubric | null>(null);
  const [editingSavedId, setEditingSavedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const applyPreset = (preset: (typeof DOMAIN_PRESETS)[number]) => {
    setTaskCategory(preset.category);
    setIntendedAudience(preset.audience);
    setQualityRequirements(preset.quality);
    setCriticalFailures(preset.failures);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!taskCategory.trim()) return;
    setLoading(true);
    try {
      const apiRes = await generateEvaluationRubric(
        {
          taskCategory,
          modelType,
          intendedAudience,
          qualityRequirements,
          criticalFailures,
          priorities,
        },
        settings.language
      );
      setActiveRubric(apiRes.result);
      setEditingSavedId(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate rubric.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCurrent = () => {
    if (!activeRubric) return;
    const now = new Date().toISOString();
    const existing = savedRubrics.find((r) => r.id === editingSavedId);
    const entry: SavedRubric = {
      id: existing ? existing.id : createEvalId('rub'),
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
      rubric: activeRubric,
    };
    onSaveRubric(entry);
    setEditingSavedId(entry.id);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleDuplicateSaved = (item: SavedRubric) => {
    const now = new Date().toISOString();
    const copy: SavedRubric = {
      id: createEvalId('rub'),
      createdAt: now,
      updatedAt: now,
      rubric: {
        ...item.rubric,
        title: `${item.rubric.title} (Copy)`,
        criteria: item.rubric.criteria.map((c) => ({
          ...c,
          scoringLevels: c.scoringLevels.map((l) => ({ ...l })),
        })),
      },
    };
    onSaveRubric(copy);
  };

  const updateCriterionField = (idx: number, field: 'name' | 'definition' | 'weight', val: string) => {
    if (!activeRubric) return;
    const nextCriteria = activeRubric.criteria.map((c, i) =>
      i === idx
        ? {
            ...c,
            [field]: field === 'weight' ? Math.max(0, Math.min(100, Number(val) || 0)) : val,
          }
        : c
    );
    setActiveRubric({ ...activeRubric, criteria: nextCriteria });
  };

  const addBlankCriterion = () => {
    if (!activeRubric) return;
    setActiveRubric({
      ...activeRubric,
      criteria: [
        ...activeRubric.criteria,
        {
          name: 'New Criterion',
          definition: 'Describe what reviewers should check for this dimension.',
          weight: 10,
          scoringLevels: [
            { score: 1, label: 'Poor', description: 'Fails core expectations.' },
            { score: 2, label: 'Below Standard', description: 'Major gaps remain.' },
            { score: 3, label: 'Acceptable', description: 'Meets baseline needs.' },
            { score: 4, label: 'Strong', description: 'Minor polish needed only.' },
            { score: 5, label: 'Excellent', description: 'Fully satisfies all criteria.' },
          ],
          acceptableExample: 'Provide a clear, evidence-backed response.',
          unacceptableExample: 'Vague or unsupported statement.',
        },
      ],
    });
  };

  const removeCriterion = (idx: number) => {
    if (!activeRubric) return;
    setActiveRubric({
      ...activeRubric,
      criteria: activeRubric.criteria.filter((_, i) => i !== idx),
    });
  };

  const totalWeight = activeRubric
    ? activeRubric.criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.sections.rubric}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {settings.language === 'ar'
            ? 'إنشاء وتخصيص وحفظ معايير تقييم (1–5) لـ 8 مجالات، مع إمكانية استخدامها مباشرة في مُقيّم جودة الاستجابة.'
            : 'Create, customize, save, duplicate, and reuse structured 1–5 scoring rubrics directly inside the Response Quality Evaluator.'}
        </p>
      </div>

      {/* Domain Presets */}
      <div className="flex flex-wrap gap-2">
        {DOMAIN_PRESETS.map((preset) => (
          <button
            key={preset.category}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              taskCategory === preset.category
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {preset.category}
          </button>
        ))}
      </div>

      {/* Generator Form */}
      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'فئة المهمة *' : 'Task Category *'}
            </label>
            <input
              type="text"
              value={taskCategory}
              onChange={(e) => setTaskCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'نوع النموذج' : 'Model Type'}
            </label>
            <input
              type="text"
              value={modelType}
              onChange={(e) => setModelType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'الجمهور المستهدف' : 'Intended Audience'}
            </label>
            <input
              type="text"
              value={intendedAudience}
              onChange={(e) => setIntendedAudience(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'متطلبات الجودة' : 'Quality Requirements'}
            </label>
            <textarea
              rows={3}
              value={qualityRequirements}
              onChange={(e) => setQualityRequirements(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'الأخطاء الحرجة (Critical Failures)' : 'Critical Failures'}
            </label>
            <textarea
              rows={3}
              value={criticalFailures}
              onChange={(e) => setCriticalFailures(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'الأولويات' : 'Scoring Priorities'}
            </label>
            <textarea
              rows={3}
              value={priorities}
              onChange={(e) => setPriorities(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {loading ? t.actions.running : settings.language === 'ar' ? 'توليد معيار التقييم' : 'Generate Rubric'}
          </button>
        </div>
      </form>

      {/* Active Editable Rubric */}
      {activeRubric && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex-1 min-w-[220px]">
              <input
                type="text"
                value={activeRubric.title}
                onChange={(e) => setActiveRubric({ ...activeRubric, title: e.target.value })}
                className="w-full text-base font-bold bg-transparent text-slate-900 dark:text-white border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-orange-500 focus:outline-none pb-0.5"
              />
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {activeRubric.taskCategory} · {activeRubric.criteria.length} criteria · Total weight: {totalWeight}%
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={addBlankCriterion}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {settings.language === 'ar' ? 'إضافة معيار' : 'Add Criterion'}
              </button>
              <button
                type="button"
                onClick={handleSaveCurrent}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                {savedNotice ? t.actions.saved : t.actions.save}
              </button>
              {editingSavedId && (
                <button
                  type="button"
                  onClick={() => onUseRubricInQuality(editingSavedId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {t.actions.useInQuality}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              )}
            </div>
          </div>

          {/* Criteria List */}
          <div className="space-y-4">
            {activeRubric.criteria.map((crit, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={crit.name}
                    onChange={(e) => updateCriterionField(idx, 'name', e.target.value)}
                    className="flex-1 min-w-[180px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-500">Weight %</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={crit.weight}
                      onChange={(e) => updateCriterionField(idx, 'weight', e.target.value)}
                      className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCriterion(idx)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600"
                    aria-label={t.actions.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={crit.definition}
                  onChange={(e) => updateCriterionField(idx, 'definition', e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                />

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {crit.scoringLevels.map((lvl) => (
                    <div
                      key={lvl.score}
                      className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-[11px]"
                    >
                      <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {lvl.score} · {lvl.label}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                        {lvl.description}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-md border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5">
                    <div className="font-semibold text-emerald-800 dark:text-emerald-300 mb-0.5">
                      {settings.language === 'ar' ? 'مثال مقبول' : 'Acceptable Example'}
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">{crit.acceptableExample}</div>
                  </div>
                  <div className="rounded-md border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 p-2.5">
                    <div className="font-semibold text-red-800 dark:text-red-300 mb-0.5">
                      {settings.language === 'ar' ? 'مثال غير مقبول' : 'Unacceptable Example'}
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">{crit.unacceptableExample}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
              <div className="font-semibold text-red-700 dark:text-red-400">
                {settings.language === 'ar' ? 'شروط الفشل الحرج' : 'Critical Failure Conditions'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {activeRubric.criticalFailureConditions.map((cf, i) => (
                  <li key={i}>{cf}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white">
                {settings.language === 'ar' ? 'إرشادات المراجع البشري' : 'Human Reviewer Guidance'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeRubric.reviewerGuidance}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Saved Rubrics Library */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {settings.language === 'ar' ? 'المعايير المحفوظة' : 'Saved Rubrics'} ({savedRubrics.length})
        </h3>

        {savedRubrics.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {settings.language === 'ar'
              ? 'لم تحفظ أي معايير تقييم بعد. قم بتوليد معيار أعلاه واضغط «حفظ» لإعادة استخدامه.'
              : 'No saved rubrics yet. Generate a rubric above and click Save to reuse it in evaluations.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedRubrics.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.rubric.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {item.rubric.taskCategory} · {item.rubric.criteria.length} criteria
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRubric(item.rubric);
                      setEditingSavedId(item.id);
                    }}
                    className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {t.actions.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseRubricInQuality(item.id)}
                    className="px-2.5 py-1 rounded-md bg-orange-600 text-white text-xs font-medium whitespace-nowrap"
                  >
                    {settings.language === 'ar' ? 'استخدام' : 'Use'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateSaved(item)}
                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title={t.actions.duplicate}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRubric(item.id)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600"
                    title={t.actions.delete}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
