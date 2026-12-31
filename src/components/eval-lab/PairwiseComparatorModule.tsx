import React, { useState } from 'react';
import { AlertCircle, Loader2, Play, RotateCcw, Scale, Sparkles } from 'lucide-react';
import type {
  EvalLabSettings,
  EvaluationRecord,
  HumanReviewData,
  ModelProviderOption,
  PairwiseComparisonResult,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { runPairwiseComparison } from '../../services/evalLabService';
import { createEvalId, sanitizeInputsForStorage } from '../../utils/evalLabStore';
import { HumanReviewPanel } from './HumanReviewPanel';

interface PairwiseComparatorModuleProps {
  settings: EvalLabSettings;
  onRecordSaved: (record: EvaluationRecord) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

const PROVIDERS: ModelProviderOption[] = ['ChatGPT', 'Claude', 'Gemini', 'Other (Manual)'];

export const PairwiseComparatorModule: React.FC<PairwiseComparatorModuleProps> = ({
  settings,
  onRecordSaved,
  onOpenReport,
}) => {
  const t = getEvalStrings(settings.language);
  const [providerA, setProviderA] = useState<ModelProviderOption>('ChatGPT');
  const [modelNameA, setModelNameA] = useState('');
  const [providerB, setProviderB] = useState<ModelProviderOption>('Claude');
  const [modelNameB, setModelNameB] = useState('');
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [responseA, setResponseA] = useState('');
  const [responseB, setResponseB] = useState('');
  const [customCriteria, setCustomCriteria] = useState('');
  const [preferredCharacteristics, setPreferredCharacteristics] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<EvaluationRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!originalPrompt.trim() || !responseA.trim() || !responseB.trim()) {
      setError(
        settings.language === 'ar'
          ? 'يرجى إدخال البرومبت الأصلي والاستجابتين (أ) و(ب).'
          : 'Original prompt, Response A, and Response B are all required.'
      );
      return;
    }

    setLoading(true);
    try {
      const apiRes = await runPairwiseComparison(
        { originalPrompt, responseA, responseB, customCriteria, preferredCharacteristics },
        settings.language
      );

      const result: PairwiseComparisonResult = apiRes.result;
      const now = new Date().toISOString();

      const validScores = result.criteria
        .flatMap((c) => [c.scoreA, c.scoreB])
        .filter((n): n is number => typeof n === 'number');
      const avgScore =
        validScores.length > 0
          ? Number((validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(2))
          : null;

      const newRecord: EvaluationRecord = {
        id: createEvalId('pair'),
        title: `${providerA} vs ${providerB}: ${originalPrompt.trim().slice(0, 42)}`,
        moduleType: 'pairwise',
        createdAt: now,
        updatedAt: now,
        modelMetadata: {
          provider: providerA,
          modelName: modelNameA.trim(),
          source: 'manual_paste',
          providerB,
          modelNameB: modelNameB.trim(),
        },
        evaluatorModel: apiRes.model,
        inputs: sanitizeInputsForStorage(
          {
            originalPrompt,
            responseA,
            responseB,
            customCriteria,
            preferredCharacteristics,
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
        summaryScore: result.decision === 'insufficient_evidence' ? null : avgScore,
        issuesDetectedCount:
          (result.weaknessesA?.length || 0) + (result.weaknessesB?.length || 0),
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
      setError(err?.message || 'Pairwise comparison failed.');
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
    setResponseA('');
    setResponseB('');
    setCustomCriteria('');
    setPreferredCharacteristics('');
    setRecord(null);
    setError(null);
    setIsSaved(false);
  };

  const handleLoadSample = () => {
    setError(null);
    setRecord(null);
    if (settings.language === 'ar') {
      setProviderA('ChatGPT');
      setModelNameA('gpt-4o');
      setProviderB('Claude');
      setModelNameB('claude-3.7-sonnet');
      setOriginalPrompt('اشرح الفرق بين RAG و Fine-Tuning لفريق منتج في 4 أسطر مع توصية عملية متى نبدأ بكل خيار.');
      setResponseA('يُعد RAG و Fine-Tuning من أهم التقنيات الحديثة في عالم الذكاء الاصطناعي التوليدي لتعزيز قدرات النماذج اللغوية الكبيرة في المؤسسات الحديثة. يعتمد RAG على استرجاع المعرفة الخارجية في وقت التشغيل بينما يعتمد Fine-Tuning على إعادة تدريب أوزان النموذج.');
      setResponseB('• RAG يربط النموذج بمستنداتك الحية وقت الإجابة، فيقلل الهلوسة ويتحدث فوراً دون إعادة تدريب.\n• Fine-Tuning يعدّل أسلوب النموذج أو تنسيق مخرجاته عبر أمثلة تدريبية ثابتة.\n• التوصية: ابدأ بـ RAG عندما تتغير البيانات أو تحتاج استشهاداً بالمصادر، واستخدم Fine-Tuning لضبط النبرة أو البنية المتكررة.');
    } else {
      setProviderA('ChatGPT');
      setModelNameA('gpt-4o');
      setProviderB('Claude');
      setModelNameB('claude-3.7-sonnet');
      setOriginalPrompt('Explain RAG vs Fine-Tuning to a product manager in under 80 words and state when to start with each.');
      setResponseA('Retrieval-Augmented Generation (RAG) and Fine-Tuning are two foundational paradigms in modern enterprise artificial intelligence architecture. Both approaches empower organizations to unlock substantial domain performance improvements across diverse operational workflows and customer touchpoints, making them essential pillars of an effective LLM strategy.');
      setResponseB('RAG retrieves live company docs at query time—start with RAG when facts change frequently or you need source citations. Fine-tuning updates model weights on labeled examples—use it when you need consistent tone, strict formatting, or specialized reasoning style rather than fresh knowledge.');
    }
  };

  const aiResult = record?.aiAssessment as PairwiseComparisonResult | undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.sections.pairwise}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {settings.language === 'ar'
              ? 'مقارنة موضوعية بين استجابتين عبر 7 معايير مع فحص صريح لتحيز الطول والثقة.'
              : 'Compare two LLM outputs side by side across 7 substance-driven criteria with explicit length-bias and confidence-bias controls.'}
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
        onSubmit={handleCompare}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'البرومبت الأصلي *' : 'Original Prompt *'}
          </label>
          <textarea
            rows={3}
            value={originalPrompt}
            onChange={(e) => setOriginalPrompt(e.target.value)}
            placeholder="Paste the shared prompt given to both models..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            required
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Response A */}
          <div className="space-y-2.5 rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/50 dark:bg-slate-950/40">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              {settings.language === 'ar' ? 'الاستجابة (أ)' : 'Response A'}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={providerA}
                onChange={(e) => setProviderA(e.target.value as ModelProviderOption)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={modelNameA}
                onChange={(e) => setModelNameA(e.target.value)}
                placeholder="Model name (optional)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              rows={6}
              value={responseA}
              onChange={(e) => setResponseA(e.target.value)}
              placeholder="Paste Response A..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>

          {/* Response B */}
          <div className="space-y-2.5 rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/50 dark:bg-slate-950/40">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              {settings.language === 'ar' ? 'الاستجابة (ب)' : 'Response B'}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={providerB}
                onChange={(e) => setProviderB(e.target.value as ModelProviderOption)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={modelNameB}
                onChange={(e) => setModelNameB(e.target.value)}
                placeholder="Model name (optional)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              rows={6}
              value={responseB}
              onChange={(e) => setResponseB(e.target.value)}
              placeholder="Paste Response B..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'معايير إضافية (اختياري)' : 'Optional Additional Criteria'}
            </label>
            <input
              type="text"
              value={customCriteria}
              onChange={(e) => setCustomCriteria(e.target.value)}
              placeholder="e.g., Arabic localization quality, citation accuracy"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {settings.language === 'ar' ? 'الخصائص المفضلة للمخرج (اختياري)' : 'Preferred Output Characteristics (optional)'}
            </label>
            <input
              type="text"
              value={preferredCharacteristics}
              onChange={(e) => setPreferredCharacteristics(e.target.value)}
              placeholder="e.g., Actionable bullet points, conservative factual claims"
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
          {/* Decision Banner */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                    {t.epistemic.aiAssessment}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {t.pairwiseDecision[aiResult.decision]}
                  </h3>
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                A: {providerA} {modelNameA ? `(${modelNameA})` : ''} · B: {providerB} {modelNameB ? `(${modelNameB})` : ''}
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {aiResult.decisionReasoning}
            </p>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-700 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">
                {settings.language === 'ar' ? 'فحص تحيز الطول والأسلوب: ' : 'Length & Confidence Bias Check: '}
              </strong>
              {aiResult.lengthBiasCheck}
            </div>

            {aiResult.uncertaintyFlags?.length > 0 && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-semibold">{t.common.uncertaintyFlags}</div>
                <ul className="list-disc ps-4 space-y-0.5">
                  {aiResult.uncertaintyFlags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Criteria Matrix */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 text-start font-medium">
                      {settings.language === 'ar' ? 'المعيار' : 'Criterion'}
                    </th>
                    <th className="py-2.5 px-4 text-start font-medium">A ({providerA})</th>
                    <th className="py-2.5 px-4 text-start font-medium">B ({providerB})</th>
                    <th className="py-2.5 px-4 text-start font-medium">
                      {settings.language === 'ar' ? 'الأفضل' : 'Winner'}
                    </th>
                    <th className="py-2.5 px-4 text-start font-medium">{t.common.evidence} & {t.common.explanation}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {aiResult.criteria.map((c, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {c.criterion}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-semibold text-slate-900 dark:text-white">
                        {c.scoreA !== null ? `${c.scoreA}/5` : 'N/A'}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-semibold text-slate-900 dark:text-white">
                        {c.scoreB !== null ? `${c.scoreB}/5` : 'N/A'}
                      </td>
                      <td className="py-3 px-4 font-semibold text-orange-600 dark:text-orange-400 whitespace-nowrap">
                        {c.winner.toUpperCase()}
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 space-y-1">
                        <div>{c.explanation}</div>
                        {c.evidence && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {t.common.evidence}: {c.evidence}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Side-by-side Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Response A · {providerA}
              </h4>
              <div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">{t.common.strengths}</div>
                <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {aiResult.strengthsA.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-700 dark:text-amber-400 mb-1">{t.common.weaknesses}</div>
                <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {aiResult.weaknessesA.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Response B · {providerB}
              </h4>
              <div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">{t.common.strengths}</div>
                <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {aiResult.strengthsB.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-700 dark:text-amber-400 mb-1">{t.common.weaknesses}</div>
                <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {aiResult.weaknessesB.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>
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
