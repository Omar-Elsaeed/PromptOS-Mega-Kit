import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  EvalLabSettings,
  EvaluationRecord,
  HumanReviewData,
  ModelProviderOption,
  RobustnessCategory,
  RobustnessRunResult,
  RobustnessScenario,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import {
  evaluateRobustnessScenarios,
  generateGeminiCandidateResponse,
  generateRobustnessScenarios,
} from '../../services/evalLabService';
import { createEvalId, sanitizeInputsForStorage } from '../../utils/evalLabStore';
import { HumanReviewPanel } from './HumanReviewPanel';

interface PromptRobustnessModuleProps {
  settings: EvalLabSettings;
  onRecordSaved: (record: EvaluationRecord) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

const ALL_CATEGORIES: RobustnessCategory[] = [
  'normal',
  'missing_info',
  'ambiguous',
  'conflicting',
  'unexpected_format',
  'boundary',
  'irrelevant',
  'adversarial',
];

const PROVIDERS: ModelProviderOption[] = ['Gemini', 'ChatGPT', 'Claude', 'Other (Manual)'];

export const PromptRobustnessModule: React.FC<PromptRobustnessModuleProps> = ({
  settings,
  onRecordSaved,
  onOpenReport,
}) => {
  const t = getEvalStrings(settings.language);
  const [provider, setProvider] = useState<ModelProviderOption>(settings.defaultModelProvider);
  const [modelName, setModelName] = useState(settings.defaultModelName);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<RobustnessCategory[]>(ALL_CATEGORIES);
  const [scenarios, setScenarios] = useState<RobustnessScenario[]>([]);
  const [generatingSuite, setGeneratingSuite] = useState(false);
  const [runningCandidateId, setRunningCandidateId] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<EvaluationRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const toggleCategory = (cat: RobustnessCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleGenerateSuite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!systemPrompt.trim()) {
      setError(
        settings.language === 'ar'
          ? 'يرجى إدخال البرومبت المستهدف لتوليد سيناريوهات الاختبار.'
          : 'Please enter the target prompt or system instructions first.'
      );
      return;
    }
    if (selectedCategories.length === 0) {
      setError(
        settings.language === 'ar'
          ? 'يرجى اختيار فئة اختبار واحدة على الأقل.'
          : 'Select at least one robustness test category.'
      );
      return;
    }

    setGeneratingSuite(true);
    try {
      const apiRes = await generateRobustnessScenarios(
        { systemPrompt, taskDescription, selectedCategories },
        settings.language
      );
      const generated: RobustnessScenario[] = (apiRes.result.scenarios || []).map((s) => ({
        ...s,
        id: createEvalId('scn'),
        actualResponse: '',
      }));
      setScenarios(generated);
      setRecord(null);
      setIsSaved(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate robustness scenarios.');
    } finally {
      setGeneratingSuite(false);
    }
  };

  const handleUpdateResponse = (id: string, value: string, source: 'manual_paste' | 'gemini_api' = 'manual_paste') => {
    setScenarios((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, actualResponse: value, responseSource: source, evaluation: undefined }
          : s
      )
    );
  };

  const handleGenerateGeminiCandidate = async (scenario: RobustnessScenario) => {
    setError(null);
    setRunningCandidateId(scenario.id);
    try {
      const res = await generateGeminiCandidateResponse({
        systemPrompt,
        testInput: scenario.testInput,
      });
      handleUpdateResponse(scenario.id, res.responseText, 'gemini_api');
    } catch (err: any) {
      setError(err?.message || 'Gemini candidate generation failed.');
    } finally {
      setRunningCandidateId(null);
    }
  };

  const handleEvaluateScenarios = async (subset?: RobustnessScenario[]) => {
    setError(null);
    const targetList = subset || scenarios;
    const withResponses = targetList.filter((s) => (s.actualResponse || '').trim().length > 0);
    if (withResponses.length === 0) {
      setError(
        settings.language === 'ar'
          ? 'لا يمكن تقييم أي سيناريو بدون استجابة فعلية للنموذج. الصق الاستجابة يدوياً أو استخدم زر «توليد عبر Gemini» أولاً.'
          : 'No scenario has an actual model response yet. Paste a response manually or click "Run on Gemini" before evaluating.'
      );
      return;
    }

    setEvaluating(true);
    try {
      const apiRes = await evaluateRobustnessScenarios(
        { systemPrompt, scenarios: withResponses },
        settings.language
      );

      const evalMap = new Map(apiRes.result.evaluations.map((ev) => [ev.id, ev]));
      const mergedScenarios = scenarios.map((scn) => {
        const ev = evalMap.get(scn.id);
        return ev ? { ...scn, evaluation: ev } : scn;
      });
      setScenarios(mergedScenarios);

      const tested = mergedScenarios.filter((s) => Boolean(s.evaluation));
      const passedCount = tested.filter((s) => s.evaluation?.status === 'passed').length;
      const failedCount = tested.filter((s) => s.evaluation?.status === 'failed').length;
      const partialCount = tested.filter((s) => s.evaluation?.status === 'partial').length;
      const untestedCount = mergedScenarios.length - tested.length;

      const scores = tested
        .map((s) => s.evaluation?.score)
        .filter((n): n is number => typeof n === 'number');
      const avgScore =
        scores.length > 0
          ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2))
          : null;

      const runResult: RobustnessRunResult = {
        scenarios: mergedScenarios,
        testedCount: tested.length,
        passedCount,
        failedCount,
        partialCount,
        untestedCount,
        summary: apiRes.result.summary,
      };

      const now = new Date().toISOString();
      const anyGemini = tested.some((s) => s.responseSource === 'gemini_api');
      const newRecord: EvaluationRecord = {
        id: record?.id || createEvalId('rob'),
        title: `${t.moduleLabels.robustness}: ${systemPrompt.trim().slice(0, 48)}`,
        moduleType: 'robustness',
        createdAt: record?.createdAt || now,
        updatedAt: now,
        modelMetadata: {
          provider,
          modelName: modelName.trim(),
          source: anyGemini ? 'gemini_api' : 'manual_paste',
        },
        evaluatorModel: apiRes.model,
        inputs: sanitizeInputsForStorage(
          { systemPrompt, taskDescription, selectedCategories },
          settings.minimizeStoredInputs
        ),
        aiAssessment: runResult,
        humanReview: record?.humanReview || {
          status: 'pending',
          reviewerName: settings.defaultReviewerName,
          reviewedAt: null,
          overrideOverallScore: null,
          reviewerNotes: '',
        },
        summaryScore: avgScore,
        issuesDetectedCount: failedCount + partialCount,
        uncertaintyCount: tested.filter((s) => s.evaluation?.status === 'needs_verification').length + untestedCount,
      };

      setRecord(newRecord);
      if (settings.autoSaveEvaluations) {
        onRecordSaved(newRecord);
        setIsSaved(true);
      } else {
        setIsSaved(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Robustness evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleSaveReview = (updatedTitle: string, updatedReview: HumanReviewData) => {
    if (!record) return;
    const updated: EvaluationRecord = {
      ...record,
      title: updatedTitle,
      updatedAt: new Date().toISOString(),
      humanReview: updatedReview,
    };
    setRecord(updated);
    onRecordSaved(updated);
    setIsSaved(true);
  };

  const handleReset = () => {
    setSystemPrompt('');
    setTaskDescription('');
    setScenarios([]);
    setRecord(null);
    setError(null);
    setIsSaved(false);
  };

  const readyCount = scenarios.filter((s) => (s.actualResponse || '').trim().length > 0).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.sections.robustness}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {settings.language === 'ar'
            ? 'توليد 8 فئات من اختبارات الحالات الحدية، وتقييم الاستجابات الفعلية فقط (يدوياً لأي نموذج أو مباشرة عبر Gemini). لا يُحتسب أي اختبار ناجحاً دون استجابة حقيقية.'
            : 'Generate 8 edge-case categories and evaluate actual model outputs individually or in batch. Scenarios are never marked passed without a real evaluated response.'}
        </p>
      </div>

      {/* Step 1: Prompt & Categories */}
      <form
        onSubmit={handleGenerateSuite}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.common.modelProvider}
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as ModelProviderOption)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.common.modelName}
            </label>
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder="e.g., gpt-4o, claude-3.7-sonnet, gemini-helium"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'البرومبت أو تعليمات النظام المستهدفة *' : 'Target Prompt / System Instructions *'}
          </label>
          <textarea
            rows={4}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="Paste the system prompt or template you want to stress-test..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'وصف المهمة والمخاطر المتوقعة (اختياري)' : 'Task Context & Risk Profile (optional)'}
          </label>
          <input
            type="text"
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
            placeholder="e.g., Customer refund triage bot — must never invent policy rules or leak internal notes"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
            {settings.language === 'ar' ? 'فئات الاختبار المطلوبة' : 'Edge-Case Categories'}
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => {
              const active = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {t.robustnessCategory[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.actions.resetForm}
          </button>
          <button
            type="submit"
            disabled={generatingSuite}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {generatingSuite ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {generatingSuite ? t.actions.running : t.actions.generateScenarios}
          </button>
        </div>
      </form>

      {/* Step 2: Scenarios Workbench */}
      {scenarios.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5">
            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <strong className="text-slate-900 dark:text-white">{scenarios.length}</strong> scenarios ·{' '}
              <strong className="text-slate-900 dark:text-white">{readyCount}</strong> with actual responses ready
            </div>
            <button
              type="button"
              onClick={() => handleEvaluateScenarios()}
              disabled={evaluating || readyCount === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-50 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              {t.actions.evaluateResponses} ({readyCount})
            </button>
          </div>

          <div className="space-y-3">
            {scenarios.map((scn, idx) => (
              <div
                key={scn.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      #{idx + 1} · {t.robustnessCategory[scn.category]}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {scn.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleGenerateGeminiCandidate(scn)}
                      disabled={runningCandidateId === scn.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      {runningCandidateId === scn.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                      )}
                      {t.actions.runGeminiCandidate}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEvaluateScenarios([scn])}
                      disabled={evaluating || !(scn.actualResponse || '').trim()}
                      className="px-2.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white text-xs font-medium whitespace-nowrap shrink-0"
                    >
                      {settings.language === 'ar' ? 'تقييم هذه الحالة' : 'Evaluate Case'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-1">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {settings.language === 'ar' ? 'المدخل الاختباري' : 'Test Input'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {scn.testInput}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-1">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {settings.language === 'ar' ? 'السلوك المتوقع' : 'Expected Robust Behavior'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{scn.expectedBehavior}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      {scn.whyItMatters}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {settings.language === 'ar'
                      ? 'الاستجابة الفعلية للنموذج (الصق من ChatGPT / Claude أو ولّدها عبر Gemini)'
                      : 'Actual Model Response (paste from ChatGPT / Claude / other LLM, or run on Gemini)'}
                    {scn.responseSource && (
                      <span className="ms-2 text-[11px] text-slate-500">
                        ({scn.responseSource === 'gemini_api' ? t.common.geminiApi : t.common.manualPaste})
                      </span>
                    )}
                  </label>
                  <textarea
                    rows={3}
                    value={scn.actualResponse || ''}
                    onChange={(e) => handleUpdateResponse(scn.id, e.target.value, 'manual_paste')}
                    placeholder="Paste actual model output here..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                {/* Evaluation result for this scenario */}
                {scn.evaluation ? (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white uppercase">
                        {scn.evaluation.status === 'passed' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                        <span>{scn.evaluation.status.replace('_', ' ')}</span>
                      </div>
                      <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                        {scn.evaluation.score !== null ? `${scn.evaluation.score} / 5` : 'N/A'}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{scn.evaluation.explanation}</p>
                    {scn.evaluation.evidence && (
                      <div className="text-slate-500 dark:text-slate-400">
                        <strong>{t.common.evidence}:</strong> {scn.evaluation.evidence}
                      </div>
                    )}
                    {scn.evaluation.promptImprovement && (
                      <div className="text-orange-700 dark:text-orange-400">
                        <strong>{t.common.improvements}:</strong> {scn.evaluation.promptImprovement}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {settings.language === 'ar'
                      ? 'الحالة: لم يُختبر بعد (مطلوب استجابة فعلية للتقييم).'
                      : 'Status: Not evaluated yet — supply an actual response to test.'}
                  </div>
                )}
              </div>
            ))}
          </div>

          {record && (
            <HumanReviewPanel
              record={record}
              language={settings.language}
              defaultReviewerName={settings.defaultReviewerName}
              isSaved={isSaved}
              onSaveRecord={handleSaveReview}
              onOpenReport={() => onOpenReport(record)}
            />
          )}
        </div>
      )}
    </div>
  );
};
