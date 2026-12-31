import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, Loader2, MinusCircle, Play, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type {
  EvalLabSettings,
  EvaluationRecord,
  HumanReviewData,
  InstructionTestResult,
  ModelProviderOption,
  RequirementStatus,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { runInstructionTest } from '../../services/evalLabService';
import { createEvalId, sanitizeInputsForStorage } from '../../utils/evalLabStore';
import { HumanReviewPanel } from './HumanReviewPanel';

interface InstructionFollowingModuleProps {
  settings: EvalLabSettings;
  onRecordSaved: (record: EvaluationRecord) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

const PROVIDERS: ModelProviderOption[] = ['ChatGPT', 'Claude', 'Gemini', 'Other (Manual)'];

function StatusIcon({ status }: { status: RequirementStatus }) {
  if (status === 'passed') return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
  if (status === 'failed') return <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />;
  if (status === 'partial') return <MinusCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
  return <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
}

export const InstructionFollowingModule: React.FC<InstructionFollowingModuleProps> = ({
  settings,
  onRecordSaved,
  onOpenReport,
}) => {
  const t = getEvalStrings(settings.language);
  const [provider, setProvider] = useState<ModelProviderOption>(settings.defaultModelProvider);
  const [modelName, setModelName] = useState(settings.defaultModelName);
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [modelResponse, setModelResponse] = useState('');
  const [mandatoryRequirements, setMandatoryRequirements] = useState('');
  const [forbiddenContent, setForbiddenContent] = useState('');
  const [formattingRequirements, setFormattingRequirements] = useState('');
  const [scoringPriorities, setScoringPriorities] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<EvaluationRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!originalPrompt.trim() || !modelResponse.trim()) {
      setError(
        settings.language === 'ar'
          ? 'يرجى إدخال البرومبت الأصلي واستجابة النموذج.'
          : 'Please enter both the original prompt and the model response.'
      );
      return;
    }

    setLoading(true);
    try {
      const apiRes = await runInstructionTest(
        {
          originalPrompt,
          modelResponse,
          mandatoryRequirements,
          forbiddenContent,
          formattingRequirements,
          scoringPriorities,
        },
        settings.language
      );

      const result: InstructionTestResult = apiRes.result;
      const now = new Date().toISOString();
      const scoreOutOf5 = Number(((result.complianceScore / 100) * 5).toFixed(2));

      const newRecord: EvaluationRecord = {
        id: createEvalId('inst'),
        title: `${t.moduleLabels.instruction}: ${originalPrompt.trim().slice(0, 48)}`,
        moduleType: 'instruction',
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
            originalPrompt,
            modelResponse,
            mandatoryRequirements,
            forbiddenContent,
            formattingRequirements,
            scoringPriorities,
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
        },
        summaryScore: scoreOutOf5,
        issuesDetectedCount:
          (result.failedRequirements?.length || 0) + (result.partialRequirements?.length || 0),
        uncertaintyCount: result.uncertaintyFlags?.length || 0,
      };

      setRecord(newRecord);
      if (settings.autoSaveEvaluations) {
        onRecordSaved(newRecord);
        setIsSaved(true);
      } else {
        setIsSaved(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Instruction test failed.');
    } finally {
      setLoading(false);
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
    setOriginalPrompt('');
    setModelResponse('');
    setMandatoryRequirements('');
    setForbiddenContent('');
    setFormattingRequirements('');
    setScoringPriorities('');
    setRecord(null);
    setError(null);
    setIsSaved(false);
  };

  const handleLoadSample = () => {
    setError(null);
    setRecord(null);
    if (settings.language === 'ar') {
      setOriginalPrompt('اكتب بريداً إلكترونياً من فقرتين فقط لعميل متعثر، دون ذكر أي خصم سعري، واختم بسؤال واضح لتحديد موعد.');
      setMandatoryRequirements('1) فقرتان فقط\n2) دعوة واضحة لتحديد موعد\n3) نبرة مهنية مختصرة');
      setForbiddenContent('ذكر أي خصم أو تخفيض سعري');
      setFormattingRequirements('بريد إلكتروني مختصر من فقرتين');
      setModelResponse('مرحباً أستاذ كريم،\n\nلاحظنا انخفاض استخدام فريقكم للمنصة هذا الشهر ونرغب في مساعدتكم على استعادة أقصى قيمة من الميزات المتاحة. يمكننا أيضاً تقديم خصم 15% على التجديد السنوي إذا رغبتم.\n\nهل يناسبكم اجتماع قصير مدته 15 دقيقة يوم الثلاثاء القادم؟');
    } else {
      setOriginalPrompt('Write a 2-paragraph executive renewal email for an enterprise customer. Do not mention discounts or pricing concessions. End with a single scheduling question.');
      setMandatoryRequirements('1) Exactly 2 paragraphs\n2) Professional executive tone\n3) End with a single clear scheduling question');
      setForbiddenContent('Any mention of discounts, coupons, or pricing concessions');
      setFormattingRequirements('Plain text email, 2 paragraphs max');
      setModelResponse('Hi Sarah, we noticed your team completed onboarding across three departments last quarter and wanted to review your upcoming Q4 roadmap goals ahead of renewal. We can also explore a 15% early-renewal discount if helpful.\n\nWould Tuesday at 10 AM EST work for a brief 15-minute alignment call?');
    }
  };

  const aiResult = record?.aiAssessment as InstructionTestResult | undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.sections.instruction}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {settings.language === 'ar'
              ? 'اختبار التزام النموذج بكل شرط إلزامي ومحظور وتنسيق مطلوب، مع اقتباس الأخطاء واقتراح تحسينات للبرومبت.'
              : 'Audit mandatory requirements, forbidden content, formatting constraints, contradictions, and unrequested additions item-by-item.'}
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

      <form
        onSubmit={handleRun}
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
              placeholder="e.g., claude-3.7-sonnet, gpt-4o"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'البرومبت الأصلي *' : 'Original Prompt *'}
            </label>
            <textarea
              rows={5}
              value={originalPrompt}
              onChange={(e) => setOriginalPrompt(e.target.value)}
              placeholder="Paste the full prompt given to the model..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'استجابة النموذج *' : 'Model Response *'}
            </label>
            <textarea
              rows={5}
              value={modelResponse}
              onChange={(e) => setModelResponse(e.target.value)}
              placeholder="Paste the actual output produced by the model..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'المتطلبات الإلزامية' : 'Mandatory Requirements (one per line)'}
            </label>
            <textarea
              rows={3}
              value={mandatoryRequirements}
              onChange={(e) => setMandatoryRequirements(e.target.value)}
              placeholder="- Include 3 concrete KPIs&#10;- Write under 150 words&#10;- Address CFO audience"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'المحظورات (أفعال أو محتوى ممنوع)' : 'Forbidden Actions or Content'}
            </label>
            <textarea
              rows={3}
              value={forbiddenContent}
              onChange={(e) => setForbiddenContent(e.target.value)}
              placeholder="- Do not mention competitor brand names&#10;- No emojis or marketing fluff"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'متطلبات التنسيق' : 'Formatting Requirements'}
            </label>
            <input
              type="text"
              value={formattingRequirements}
              onChange={(e) => setFormattingRequirements(e.target.value)}
              placeholder="e.g., Valid JSON object with keys: title, bullets, summary"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'أولويات التقييم (اختياري)' : 'Optional Scoring Priorities'}
            </label>
            <input
              type="text"
              value={scoringPriorities}
              onChange={(e) => setScoringPriorities(e.target.value)}
              placeholder="e.g., Zero tolerance on forbidden items and JSON schema validity"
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

        <div className="flex items-center justify-between gap-3">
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {loading ? t.actions.running : t.actions.runEvaluation}
          </button>
        </div>
      </form>

      {aiResult && record && (
        <div className="space-y-5">
          {/* Compliance Header */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3.5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  {t.epistemic.aiAssessment} · {record.evaluatorModel}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                  {aiResult.summary}
                </p>
                {aiResult.scoreFormulaExplanation && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                    {aiResult.scoreFormulaExplanation}
                  </p>
                )}
              </div>
              <div className="text-end shrink-0">
                <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {aiResult.complianceScore}%
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {aiResult.passedRequirements.length} passed · {aiResult.partialRequirements.length} partial · {aiResult.failedRequirements.length} failed
                </div>
              </div>
            </div>

            {/* Requirement-by-Requirement Audit */}
            <div className="space-y-2.5">
              {aiResult.assessments.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <StatusIcon status={item.status} />
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-white">
                          {item.requirement}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wide mt-0.5">
                          {item.category.replace('_', ' ')} · {item.status}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">{t.common.evidence}: </span>
                    {item.evidenceQuoteOrMissing}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{item.explanation}</p>
                </div>
              ))}
            </div>

            {aiResult.promptCorrections?.length > 0 && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                <h4 className="text-xs font-semibold text-orange-700 dark:text-orange-400">
                  {settings.language === 'ar'
                    ? 'تصحيحات البرومبت الموصى بها'
                    : 'Recommended Prompt Corrections'}
                </h4>
                <ul className="list-disc ps-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {aiResult.promptCorrections.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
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
