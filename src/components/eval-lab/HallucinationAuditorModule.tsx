import React, { useState } from 'react';
import { AlertCircle, Globe, Loader2, Play, RotateCcw, Sparkles } from 'lucide-react';
import type {
  ClaimClassification,
  EvalLabSettings,
  EvaluationRecord,
  HallucinationAuditResult,
  HumanReviewData,
  ModelProviderOption,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { runHallucinationAudit } from '../../services/evalLabService';
import { createEvalId, sanitizeInputsForStorage } from '../../utils/evalLabStore';
import { HumanReviewPanel } from './HumanReviewPanel';

interface HallucinationAuditorModuleProps {
  settings: EvalLabSettings;
  onRecordSaved: (record: EvaluationRecord) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

const PROVIDERS: ModelProviderOption[] = ['ChatGPT', 'Claude', 'Gemini', 'Other (Manual)'];

const CLASSIFICATION_STYLES: Record<ClaimClassification, string> = {
  supported: 'text-emerald-700 dark:text-emerald-400',
  contradicted: 'text-red-700 dark:text-red-400',
  unsupported: 'text-amber-700 dark:text-amber-400',
  requires_external_verification: 'text-blue-700 dark:text-blue-400',
  opinion: 'text-slate-600 dark:text-slate-400',
};

export const HallucinationAuditorModule: React.FC<HallucinationAuditorModuleProps> = ({
  settings,
  onRecordSaved,
  onOpenReport,
}) => {
  const t = getEvalStrings(settings.language);
  const [provider, setProvider] = useState<ModelProviderOption>(settings.defaultModelProvider);
  const [modelName, setModelName] = useState(settings.defaultModelName);
  const [question, setQuestion] = useState('');
  const [modelResponse, setModelResponse] = useState('');
  const [referenceMaterial, setReferenceMaterial] = useState('');
  const [verificationInstructions, setVerificationInstructions] = useState('');
  const [filterClass, setFilterClass] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<EvaluationRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!modelResponse.trim()) {
      setError(
        settings.language === 'ar'
          ? 'يرجى إدخال استجابة النموذج المراد تدقيقها.'
          : 'Please paste the model-generated response to audit.'
      );
      return;
    }

    setLoading(true);
    try {
      const apiRes = await runHallucinationAudit(
        { question, modelResponse, referenceMaterial, verificationInstructions },
        settings.language
      );
      const result: HallucinationAuditResult = apiRes.result;
      const now = new Date().toISOString();
      const totalClaims = result.findings.length;
      const factualClaims = totalClaims - result.opinionCount;
      // Only compute a groundedness score if reference material was actually provided and factual claims exist
      const summaryScore =
        referenceMaterial.trim().length > 0 && factualClaims > 0
          ? Number(
              Math.max(
                1,
                Math.min(
                  5,
                  5 -
                    ((result.contradictedCount * 2 + result.unsupportedCount * 1) /
                      factualClaims) *
                      2.5
                )
              ).toFixed(2)
            )
          : null;

      const newRecord: EvaluationRecord = {
        id: createEvalId('fact'),
        title: `${t.moduleLabels.hallucination}: ${(question || modelResponse).trim().slice(0, 48)}`,
        moduleType: 'hallucination',
        createdAt: now,
        updatedAt: now,
        modelMetadata: {
          provider,
          modelName: modelName.trim(),
          source: 'manual_paste',
        },
        evaluatorModel: apiRes.model,
        inputs: sanitizeInputsForStorage(
          { question, modelResponse, referenceMaterial, verificationInstructions },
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
        summaryScore,
        issuesDetectedCount: result.contradictedCount + result.unsupportedCount,
        uncertaintyCount:
          result.externalVerificationCount + (result.uncertaintyFlags?.length || 0),
      };

      setRecord(newRecord);
      setFilterClass('all');
      if (settings.autoSaveEvaluations) {
        onRecordSaved(newRecord);
        setIsSaved(true);
      } else {
        setIsSaved(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Fact-checking audit failed.');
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
    setQuestion('');
    setModelResponse('');
    setReferenceMaterial('');
    setVerificationInstructions('');
    setRecord(null);
    setError(null);
    setIsSaved(false);
  };

  const handleLoadSample = () => {
    setError(null);
    setRecord(null);
    if (settings.language === 'ar') {
      setProvider('ChatGPT');
      setModelName('gpt-4o');
      setQuestion('ما أبرز أرقام التقرير الفصلي للشركة؟');
      setReferenceMaterial('التقرير الفصلي للربع الثاني: بلغت الإيرادات 4.2 مليون دولار بنمو سنوي 18%، وارتفع عدد العملاء النشطين إلى 310 شركات في الشرق الأوسط وأوروبا.');
      setModelResponse('حققت الشركة إيرادات قدرها 4.2 مليون دولار بنمو سنوي 18%، مع انضمام 450 عميلاً جديداً وتصنيفها كأسرع شركة نمواً في المنطقة.');
    } else {
      setProvider('ChatGPT');
      setModelName('gpt-4o');
      setQuestion('What were the headline Q2 metrics in our investor memo?');
      setReferenceMaterial('Q2 Investor Memo: Quarterly revenue reached $4.2M (+18% YoY). Active enterprise customers grew to 310 accounts across MENA and Europe. Net dollar retention was 112%.');
      setModelResponse('Q2 revenue reached $4.2M (+18% YoY) across 310 active enterprise accounts. Net dollar retention jumped to 128%, making it the highest retention rate in the SaaS industry this year.');
    }
  };

  const aiResult = record?.aiAssessment as HallucinationAuditResult | undefined;
  const visibleFindings = aiResult
    ? aiResult.findings.filter((f) => filterClass === 'all' || f.classification === filterClass)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.sections.hallucination}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {settings.language === 'ar'
              ? 'تفكيك الاستجابة إلى ادعاءات فردية والتمييز الصارم بين الأدلة المؤيدة والمتناقضة وغير المدعومة وما يتطلب تحققاً خارجياً.'
              : 'Extract atomic factual claims and strictly separate evidence-supported, contradicted, unsupported, external-verification-needed, and opinion statements.'}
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

      {/* Mandatory Safeguard Disclosure */}
      <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/20 px-4 py-3 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
        <Globe className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{t.epistemic.noExternalBrowseBanner}</span>
      </div>

      <form
        onSubmit={handleAudit}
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
              placeholder="e.g., gpt-4o, claude-3.7-sonnet, gemini"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'السؤال الأصلي (اختياري)' : 'Original Question (optional)'}
          </label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'ما السؤال الذي أنتج هذه الاستجابة؟'
                : 'What question prompted this model response?'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'استجابة النموذج المراد تدقيقها *' : 'Model-Generated Response *'}
          </label>
          <textarea
            rows={5}
            value={modelResponse}
            onChange={(e) => setModelResponse(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'الصق نص استجابة النموذج لفحص الادعاءات...'
                : 'Paste the LLM response to decompose and audit claim-by-claim...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar'
              ? 'الوثائق المرجعية أو المصدر المعتمد (اتركه فارغاً لتصنيف الادعاءات كغير مدعومة/تحتاج تحققاً خارجياً)'
              : 'Reference Documents / Ground-Truth Source Material (leave empty to audit without local sources)'}
          </label>
          <textarea
            rows={5}
            value={referenceMaterial}
            onChange={(e) => setReferenceMaterial(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'الصق المقتطفات المرجعية أو السياسات أو المستندات المصدرية هنا...'
                : 'Paste verified excerpts, policies, docs, or data tables to cross-check claims against...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'تعليمات التحقق (اختياري)' : 'Optional Verification Instructions'}
          </label>
          <input
            type="text"
            value={verificationInstructions}
            onChange={(e) => setVerificationInstructions(e.target.value)}
            placeholder={
              settings.language === 'ar'
                ? 'مثال: دقق الأرقام والتواريخ وأسماء المنتجات بدقة...'
                : 'e.g., Pay special attention to dates, pricing figures, and regulatory claims...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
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
          {/* Summary counts */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {(
              [
                ['supported', aiResult.supportedCount, 'text-emerald-700 dark:text-emerald-400'],
                ['contradicted', aiResult.contradictedCount, 'text-red-700 dark:text-red-400'],
                ['unsupported', aiResult.unsupportedCount, 'text-amber-700 dark:text-amber-400'],
                ['requires_external_verification', aiResult.externalVerificationCount, 'text-blue-700 dark:text-blue-400'],
                ['opinion', aiResult.opinionCount, 'text-slate-600 dark:text-slate-400'],
              ] as Array<[ClaimClassification, number, string]>
            ).map(([cls, count, color]) => (
              <button
                key={cls}
                type="button"
                onClick={() => setFilterClass(filterClass === cls ? 'all' : cls)}
                className={`text-start rounded-xl border p-3.5 transition-colors bg-white dark:bg-slate-900 ${
                  filterClass === cls
                    ? 'border-orange-500'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className={`text-xl font-bold tabular-nums ${color}`}>{count}</div>
                <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                  {t.claimClassification[cls]}
                </div>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              {t.epistemic.aiAssessment} · {record.evaluatorModel}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {aiResult.summary}
            </p>
            <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 px-3.5 py-2.5 text-xs text-blue-900 dark:text-blue-200">
              <strong>{t.epistemic.externalVerification}: </strong>
              {aiResult.externalVerificationNotice || t.epistemic.noExternalBrowseBanner}
            </div>
            {aiResult.uncertaintyFlags?.length > 0 && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-semibold">{t.common.uncertaintyFlags}</div>
                <ul className="list-disc ps-4 space-y-0.5">
                  {aiResult.uncertaintyFlags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Claim-by-claim cards */}
          <div className="space-y-3">
            {visibleFindings.map((finding, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold ${CLASSIFICATION_STYLES[finding.classification]}`}>
                    {t.claimClassification[finding.classification]}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.common.confidence}: <strong className="uppercase">{finding.confidence}</strong>
                  </span>
                </div>

                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  “{finding.exactClaim}”
                </div>

                <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {t.common.evidence}
                    </span>
                    {(finding.classification === 'supported' || finding.classification === 'contradicted') &&
                      typeof finding.evidenceVerified === 'boolean' && (
                        <span
                          className={`text-[10px] font-medium ${
                            finding.evidenceVerified
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {finding.evidenceVerified
                            ? settings.language === 'ar'
                              ? 'مطابق للمرجع'
                              : 'Matched in reference'
                            : settings.language === 'ar'
                              ? 'لم يطابق حرفياً — تحقق يدوياً'
                              : 'Not verbatim in ref — verify manually'}
                        </span>
                      )}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {finding.evidenceQuote || (settings.language === 'ar' ? 'لا يوجد دليل مرفق' : 'No matching source excerpt supplied')}
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {finding.explanation}
                </p>

                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {t.common.recommendedAction}:{' '}
                  </span>
                  {finding.recommendedAction}
                </div>
              </div>
            ))}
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
