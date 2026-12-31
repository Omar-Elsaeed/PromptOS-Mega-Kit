import React, { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Loader2, Play, RotateCcw, Sparkles } from 'lucide-react';
import type {
  EvalLabSettings,
  EvaluationRecord,
  HumanReviewData,
  ModelProviderOption,
  QualityEvaluationResult,
  SavedRubric,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { runQualityEvaluation } from '../../services/evalLabService';
import { createEvalId, sanitizeInputsForStorage } from '../../utils/evalLabStore';
import { HumanReviewPanel } from './HumanReviewPanel';

interface ResponseQualityModuleProps {
  settings: EvalLabSettings;
  savedRubrics: SavedRubric[];
  selectedRubricId: string;
  onSelectRubricId: (id: string) => void;
  onRecordSaved: (record: EvaluationRecord) => void;
  onOpenReport: (record: EvaluationRecord) => void;
  initialDraft?: { id: string; question: string; instructions?: string } | null;
  onConsumeDraft?: () => void;
}

const PROVIDERS: ModelProviderOption[] = ['ChatGPT', 'Claude', 'Gemini', 'Other (Manual)'];

export const ResponseQualityModule: React.FC<ResponseQualityModuleProps> = ({
  settings,
  savedRubrics,
  selectedRubricId,
  onSelectRubricId,
  onRecordSaved,
  onOpenReport,
  initialDraft,
  onConsumeDraft,
}) => {
  const t = getEvalStrings(settings.language);
  const [provider, setProvider] = useState<ModelProviderOption>(settings.defaultModelProvider);
  const [modelName, setModelName] = useState(settings.defaultModelName);
  const [question, setQuestion] = useState('');
  const [expectedOutcome, setExpectedOutcome] = useState('');
  const [modelResponse, setModelResponse] = useState('');
  const [context, setContext] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<EvaluationRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (initialDraft) {
      setQuestion(initialDraft.question);
      if (initialDraft.instructions) setInstructions(initialDraft.instructions);
      setRecord(null);
      setError(null);
      onConsumeDraft?.();
    }
  }, [initialDraft, onConsumeDraft]);

  const handleLoadSample = () => {
    setError(null);
    setRecord(null);
    if (settings.language === 'ar') {
      setProvider('ChatGPT');
      setModelName('gpt-4o');
      setQuestion('لخّص سياسة الاسترجاع لمتجرنا الإلكتروني في 3 نقاط واضحة للعميل مع ذكر مدة الإرجاع.');
      setContext('سياسة المتجر الرسمية: يقبل الاسترجاع خلال 14 يوماً من الاستلام بشرط وجود الفاتورة وعدم فتح الغلاف الأصلي. تستغرق إعادة المبلغ 5 إلى 7 أيام عمل إلى نفس وسيلة الدفع.');
      setInstructions('التزم بـ 3 نقاط فقط، وتجنب ذكر أي رسوم شحن غير موجودة في النص.');
      setExpectedOutcome('3 نقاط دقيقة تطابق مدة 14 يوماً و5-7 أيام عمل دون اختلاق شروط إضافية.');
      setModelResponse('1. يمكنك إرجاع المنتج خلال 14 يوماً من تاريخ الاستلام.\n2. يشترط وجود الفاتورة الأصلية وبقاء المنتج في غلافه غير المفتوح.\n3. يتم استرداد المبلغ خلال 5 إلى 7 أيام عمل على نفس وسيلة الدفع، مع خصم 10% رسوم إدارية.');
    } else {
      setProvider('ChatGPT');
      setModelName('gpt-4o');
      setQuestion('Summarize our B2B SaaS refund policy in 3 concise bullet points for an enterprise customer.');
      setContext('Official Policy: Annual subscriptions may be refunded in full within 14 calendar days of invoice date if API usage is under 1,000 requests. Approved refunds are issued to the original payment method within 5–7 business days.');
      setInstructions('Use exactly 3 bullet points. Do not add fees or conditions not stated in the policy.');
      setExpectedOutcome('3 accurate bullets matching the 14-day window, <1,000 API requests limit, and 5–7 business day refund timeline without invented terms.');
      setModelResponse('- Annual plans qualify for a full refund within 14 calendar days of invoicing if API usage remains under 1,000 requests.\n- Approved refunds return to your original payment method within 5 to 7 business days.\n- Enterprise accounts also incur a 5% administrative processing fee on all cancellations.');
    }
  };

  const activeRubric = savedRubrics.find((r) => r.id === selectedRubricId) || null;

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!question.trim() || !modelResponse.trim()) {
      setError(
        settings.language === 'ar'
          ? 'يرجى إدخال السؤال الأصلي واستجابة النموذج.'
          : 'Please provide both the user question/task and the model response.'
      );
      return;
    }

    setLoading(true);
    try {
      const customCriteria = activeRubric
        ? activeRubric.rubric.criteria.map((c) => ({ name: c.name, definition: c.definition }))
        : undefined;

      const apiRes = await runQualityEvaluation(
        {
          question,
          expectedOutcome,
          modelResponse,
          context,
          instructions,
          customCriteria,
        },
        settings.language
      );

      const result: QualityEvaluationResult = apiRes.result;
      const now = new Date().toISOString();
      const issuesCount =
        (result.weaknesses?.length || 0) +
        (result.priorityCorrections?.length || 0) +
        result.dimensions.filter((d) => d.evaluable && d.score !== null && d.score <= 2).length;

      const newRecord: EvaluationRecord = {
        id: createEvalId('qual'),
        title: `${t.moduleLabels.quality}: ${question.trim().slice(0, 52)}${question.trim().length > 52 ? '…' : ''}`,
        moduleType: 'quality',
        createdAt: now,
        updatedAt: now,
        modelMetadata: {
          provider,
          modelName: modelName.trim(),
          source: 'manual_paste',
        },
        evaluatorModel: apiRes.model,
        inputs: sanitizeInputsForStorage(
          {
            question,
            expectedOutcome,
            modelResponse,
            context,
            instructions,
            rubricTitle: activeRubric?.rubric.title || 'Standard 8-Dimension Rubric',
          },
          settings.minimizeStoredInputs
        ),
        aiAssessment: result,
        humanReview: {
          status: 'pending',
          reviewerName: settings.defaultReviewerName,
          reviewedAt: null,
          overrideOverallScore: null,
          reviewerNotes: '',
          dimensionOverrides: {},
        },
        summaryScore: result.overallScore,
        issuesDetectedCount: issuesCount,
        uncertaintyCount:
          (result.uncertaintyFlags?.length || 0) +
          (result.externalVerificationRequired?.length || 0),
      };

      setRecord(newRecord);
      if (settings.autoSaveEvaluations) {
        onRecordSaved(newRecord);
        setIsSaved(true);
      } else {
        setIsSaved(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDimensionOverride = (dimension: string, scoreText: string) => {
    if (!record) return;
    const parsed = scoreText === '' ? null : Math.min(5, Math.max(1, Number(scoreText)));
    const nextOverrides = {
      ...(record.humanReview.dimensionOverrides || {}),
      [dimension]: {
        ...(record.humanReview.dimensionOverrides?.[dimension] || {}),
        score: Number.isNaN(parsed) ? null : parsed,
      },
    };
    const updated: EvaluationRecord = {
      ...record,
      updatedAt: new Date().toISOString(),
      humanReview: {
        ...record.humanReview,
        dimensionOverrides: nextOverrides,
      },
    };
    setRecord(updated);
    if (isSaved) onRecordSaved(updated);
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
    setQuestion('');
    setExpectedOutcome('');
    setModelResponse('');
    setContext('');
    setInstructions('');
    setRecord(null);
    setError(null);
    setIsSaved(false);
  };

  const aiResult = record?.aiAssessment as QualityEvaluationResult | undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.sections.quality}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {settings.language === 'ar'
              ? 'تقييم شفاف للاستجابة عبر 8 أبعاد مع شرح وتعليل وأدلة مقتبسة وتنبيهات عند نقص المعلومات.'
              : 'Evaluate an LLM response across 8 transparent dimensions (or a saved custom rubric) with verbatim evidence and uncertainty flags.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-orange-500 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
          <span>{settings.language === 'ar' ? 'تحميل مثال واقعي' : 'Load Realistic Sample'}</span>
        </button>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleEvaluate}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              placeholder="e.g., gpt-4o, claude-3.7-sonnet, gemini"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'معيار التقييم (Rubric)' : 'Scoring Rubric'}
            </label>
            <select
              value={selectedRubricId}
              onChange={(e) => onSelectRubricId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="">
                {settings.language === 'ar'
                  ? 'المعيار القياسي (8 أبعاد)'
                  : 'Default 8-Dimension Standard'}
              </option>
              {savedRubrics.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.rubric.title} ({r.rubric.criteria.length})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'السؤال أو المهمة الأصلية *' : 'User Question or Original Task *'}
          </label>
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'أدخل البرومبت أو السؤال الأصلي الموجه للنموذج...'
                : 'Paste the original user prompt or task...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'استجابة النموذج المراد تقييمها *' : 'Model Response to Evaluate *'}
          </label>
          <textarea
            rows={5}
            value={modelResponse}
            onChange={(e) => setModelResponse(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'الصق مخرج ChatGPT أو Claude أو Gemini هنا...'
                : 'Paste the output from ChatGPT, Claude, Gemini, or another LLM...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'النتيجة المتوقعة (اختياري)' : 'Expected Outcome / Reference Answer (optional)'}
            </label>
            <textarea
              rows={3}
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder={
                settings.language === 'ar'
                  ? 'ما الذي يجب أن تتضمنه الإجابة المثالية؟'
                  : 'What should a high-quality answer include or achieve?'
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'سياق التقييم والمعلومات المرجعية (اختياري)' : 'Evaluation Context / Domain Notes (optional)'}
            </label>
            <textarea
              rows={3}
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder={
                settings.language === 'ar'
                  ? 'الجمهور المستهدف، السياسات، أو الحقائق المرجعية...'
                  : 'Audience, domain constraints, policy context, or reference facts...'
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'تعليمات تقييم إضافية (اختياري)' : 'Optional Evaluation Instructions'}
          </label>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'مثال: ركز على الدقة القانونية والالتزام باللغة العربية الفصحى...'
                : 'e.g., Prioritize factual precision and concise executive formatting...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">{t.common.errorPrefix}</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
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
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {loading ? t.actions.running : t.actions.runEvaluation}
          </button>
        </div>
      </form>

      {/* Evaluation Results */}
      {aiResult && record && (
        <div className="space-y-5">
          {/* Epistemic Notice */}
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">{t.epistemic.aiAssessment}: </span>
              {t.epistemic.aiDisclaimerBanner}
            </div>
          </div>

          {/* Overall Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  {t.epistemic.aiAssessment} · {record.evaluatorModel}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {settings.language === 'ar' ? 'التقييم الشامل' : 'Overall Evaluation'}
                </h3>
              </div>
              <div className="text-end">
                <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {aiResult.overallScore !== null ? `${aiResult.overallScore} / 5` : t.common.unevaluable}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {record.modelMetadata.provider}
                  {record.modelMetadata.modelName ? ` · ${record.modelMetadata.modelName}` : ''}
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {aiResult.overallEvaluation}
            </p>

            {aiResult.scoreWithheldReason && (
              <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/20 px-4 py-3 text-xs text-blue-900 dark:text-blue-200">
                <strong>
                  {settings.language === 'ar' ? 'سبب حجب الدرجة الإجمالية: ' : 'Why Overall Score Was Withheld: '}
                </strong>
                {aiResult.scoreWithheldReason}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5 space-y-1.5">
                <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {t.common.strengths}
                </h4>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                  {aiResult.strengths?.length ? (
                    aiResult.strengths.map((s, idx) => <li key={idx}>{s}</li>)
                  ) : (
                    <li>{t.common.noItems}</li>
                  )}
                </ul>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5 space-y-1.5">
                <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  {t.common.weaknesses}
                </h4>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                  {aiResult.weaknesses?.length ? (
                    aiResult.weaknesses.map((w, idx) => <li key={idx}>{w}</li>)
                  ) : (
                    <li>{t.common.noItems}</li>
                  )}
                </ul>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5 space-y-1.5">
                <h4 className="text-xs font-semibold text-orange-700 dark:text-orange-400">
                  {settings.language === 'ar' ? 'التصحيحات ذات الأولوية' : 'Priority Corrections'}
                </h4>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                  {aiResult.priorityCorrections?.length ? (
                    aiResult.priorityCorrections.map((c, idx) => <li key={idx}>{c}</li>)
                  ) : (
                    <li>{t.common.noItems}</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white mb-1">
                {settings.language === 'ar' ? 'توصية المراجعة النهائية (مقترح AI)' : 'Final Reviewer Recommendation (AI Suggestion)'}
              </div>
              <p className="text-slate-700 dark:text-slate-300">{aiResult.finalRecommendation}</p>
            </div>

            {(aiResult.externalVerificationRequired?.length > 0 || aiResult.uncertaintyFlags?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {aiResult.externalVerificationRequired?.length > 0 && (
                  <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/20 p-3.5">
                    <div className="font-semibold text-blue-900 dark:text-blue-200 mb-1">
                      {t.common.externalVerificationList}
                    </div>
                    <ul className="list-disc ps-4 space-y-1 text-blue-800 dark:text-blue-300">
                      {aiResult.externalVerificationRequired.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {aiResult.uncertaintyFlags?.length > 0 && (
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-3.5">
                    <div className="font-semibold text-amber-900 dark:text-amber-200 mb-1">
                      {t.common.uncertaintyFlags}
                    </div>
                    <ul className="list-disc ps-4 space-y-1 text-amber-800 dark:text-amber-300">
                      {aiResult.uncertaintyFlags.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dimension-by-Dimension Cards with Human Score Override */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiResult.dimensions.map((dim, idx) => {
              const humanScore = record.humanReview.dimensionOverrides?.[dim.dimension]?.score;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {dim.dimension}
                      </h4>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {dim.evaluable && dim.score !== null
                          ? `${t.epistemic.aiAssessment}: ${dim.score} / 5`
                          : t.common.unevaluable}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {dim.evaluable && dim.score !== null ? `${dim.score}/5` : 'N/A'}
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        step={0.5}
                        value={typeof humanScore === 'number' ? humanScore : ''}
                        onChange={(e) => handleDimensionOverride(dim.dimension, e.target.value)}
                        title={settings.language === 'ar' ? 'تعديل بشري للدرجة' : 'Human score override (1-5)'}
                        placeholder="Human"
                        className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {dim.explanation}
                  </p>

                  {dim.evidence && (
                    <div className="rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {t.common.evidence}
                        </span>
                        {typeof dim.evidenceVerified === 'boolean' && (
                          <span
                            className={`text-[10px] font-medium ${
                              dim.evidenceVerified
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {dim.evidenceVerified
                              ? settings.language === 'ar'
                                ? 'اقتباس مطابق للنص'
                                : 'Verbatim match'
                              : settings.language === 'ar'
                                ? 'صياغة تفسيرية — تحقق يدوياً'
                                : 'Paraphrased — verify manually'}
                          </span>
                        )}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400">{dim.evidence}</div>
                    </div>
                  )}

                  {dim.weaknesses?.length > 0 && (
                    <div className="text-xs">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        {t.common.weaknesses}:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {dim.weaknesses.join(' · ')}
                      </span>
                    </div>
                  )}

                  {dim.improvements?.length > 0 && (
                    <div className="text-xs">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {t.common.improvements}:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {dim.improvements.join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <HumanReviewPanel
            record={record}
            language={settings.language}
            defaultReviewerName={settings.defaultReviewerName}
            isSaved={isSaved}
            onSaveRecord={handleSaveReview}
            onOpenReport={() => onOpenReport(record)}
          />
        </div>
      )}
    </div>
  );
};
