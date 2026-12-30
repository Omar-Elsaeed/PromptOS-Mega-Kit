import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Download,
  Loader2,
  Play,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type {
  DatasetAuditResult,
  DatasetCorrectionProposal,
  EvalLabSettings,
  EvaluationRecord,
  HumanReviewData,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { runDatasetSemanticAudit } from '../../services/evalLabService';
import {
  buildApprovedDatasetCopy,
  createEvalId,
  parseDatasetInput,
  sanitizeInputsForStorage,
  serializeDatasetToCsv,
} from '../../utils/evalLabStore';
import { downloadTextFile } from '../../utils/evalLabReports';
import { HumanReviewPanel } from './HumanReviewPanel';

interface DatasetAuditorModuleProps {
  settings: EvalLabSettings;
  onRecordSaved: (record: EvaluationRecord) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

export const DatasetAuditorModule: React.FC<DatasetAuditorModuleProps> = ({
  settings,
  onRecordSaved,
  onOpenReport,
}) => {
  const t = getEvalStrings(settings.language);
  const [rawDataset, setRawDataset] = useState('');
  const [auditInstructions, setAuditInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<DatasetAuditResult | null>(null);
  const [record, setRecord] = useState<EvaluationRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => parseDatasetInput(rawDataset), [rawDataset]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawDataset(String(reader.result || ''));
      setAuditResult(null);
      setRecord(null);
      setError(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (parsed.records.length === 0) {
      setError(
        settings.language === 'ar'
          ? 'لم يتم التعرف على سجلات صالحة. الصق بيانات بصيغة JSONL أو JSON Array أو CSV.'
          : 'No valid records parsed. Paste or upload valid JSONL, JSON array, or CSV data.'
      );
      return;
    }

    setLoading(true);
    try {
      const deterministicStats = {
        format: parsed.format,
        totalRecordsParsed: parsed.records.length,
        malformedLines: parsed.malformedLines,
        exactDuplicateGroups: parsed.duplicateGroups,
        missingFieldCounts: parsed.missingFieldCounts,
        labelField: parsed.labelField,
        labelDistribution: parsed.labelDistribution,
      };

      const apiRes = await runDatasetSemanticAudit(
        {
          sampleRecords: parsed.records,
          deterministicStats,
          auditInstructions,
        },
        settings.language
      );

      const issues = (apiRes.result.issues || []).map((iss) => ({
        ...iss,
        id: createEvalId('diss'),
      }));

      // Always append deterministic malformed-line & exact-duplicate findings if Gemini omitted them
      if (parsed.malformedLines.length > 0 && !issues.some((i) => i.issueType === 'inconsistent_formatting')) {
        issues.unshift({
          id: createEvalId('diss'),
          issueType: 'inconsistent_formatting',
          severity: 'high',
          affectedRecords: parsed.malformedLines,
          description: `Deterministic parser detected ${parsed.malformedLines.length} malformed line(s) that could not be parsed cleanly.`,
          evidence: `Lines: ${parsed.malformedLines.join(', ')}`,
          humanReviewRecommendation: 'Inspect and repair malformed rows before training or evaluation.',
        });
      }

      if (parsed.duplicateGroups.length > 0 && !issues.some((i) => i.issueType === 'duplicate_record')) {
        issues.unshift({
          id: createEvalId('diss'),
          issueType: 'duplicate_record',
          severity: 'medium',
          affectedRecords: parsed.duplicateGroups.flat(),
          description: `Deterministic check found ${parsed.duplicateGroups.length} exact duplicate group(s).`,
          evidence: parsed.duplicateGroups.map((g) => `[${g.join(', ')}]`).join(' ; '),
          humanReviewRecommendation: 'Verify whether repeated samples cause train/test leakage before deduplicating.',
        });
      }

      const corrections: DatasetCorrectionProposal[] = (apiRes.result.corrections || []).map((c) => ({
        ...c,
        action: c.action === 'remove_record' ? 'remove_record' : 'update_field',
        id: createEvalId('corr'),
        decision: 'pending',
      }));

      const fullResult: DatasetAuditResult = {
        totalRecordsAnalyzed: parsed.records.length,
        semanticSampledCount: apiRes.result.semanticSampledCount ?? Math.min(parsed.records.length, 60),
        validJsonRecords: parsed.records.length,
        malformedLines: parsed.malformedLines,
        summary: apiRes.result.summary,
        statisticalLimitationNotice: apiRes.result.statisticalLimitationNotice,
        issues,
        corrections,
        humanReviewRecommendations: apiRes.result.humanReviewRecommendations || [],
        uncertaintyFlags: apiRes.result.uncertaintyFlags || [],
        labelDistribution: parsed.labelDistribution,
      };

      setAuditResult(fullResult);

      const criticalAndHigh = issues.filter((i) => i.severity === 'critical' || i.severity === 'high').length;
      // Withhold a numeric health score on tiny clean samples (< 10 records) so small samples don't claim statistically validated perfection
      const summaryScore =
        parsed.records.length < 10 && issues.length === 0
          ? null
          : Number(
              Math.max(1, Math.min(5, 5 - criticalAndHigh * 0.7 - (issues.length - criticalAndHigh) * 0.25)).toFixed(2)
            );

      const now = new Date().toISOString();
      const newRecord: EvaluationRecord = {
        id: createEvalId('data'),
        title: `${t.moduleLabels.dataset}: ${parsed.records.length} ${parsed.format.toUpperCase()} records`,
        moduleType: 'dataset',
        createdAt: now,
        updatedAt: now,
        modelMetadata: {
          provider: 'Other (Manual)',
          modelName: `Dataset (${parsed.format.toUpperCase()})`,
          source: 'manual_paste',
        },
        evaluatorModel: apiRes.model,
        inputs: sanitizeInputsForStorage(
          {
            format: parsed.format,
            recordCount: parsed.records.length,
            auditInstructions,
            samplePreview: rawDataset.slice(0, 600),
          },
          settings.minimizeStoredInputs
        ),
        aiAssessment: fullResult,
        humanReview: {
          status: 'pending',
          reviewerName: settings.defaultReviewerName,
          reviewedAt: null,
          overrideOverallScore: null,
          reviewerNotes: '',
        },
        summaryScore,
        issuesDetectedCount: issues.length,
        uncertaintyCount: fullResult.uncertaintyFlags.length,
      };

      setRecord(newRecord);
      if (settings.autoSaveEvaluations) {
        onRecordSaved(newRecord);
        setIsSaved(true);
      } else {
        setIsSaved(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Dataset audit failed.');
    } finally {
      setLoading(false);
    }
  };

  const setCorrectionDecision = (id: string, decision: 'approved' | 'rejected') => {
    if (!auditResult || !record) return;
    const nextCorrections = auditResult.corrections.map((c) =>
      c.id === id ? { ...c, decision: c.decision === decision ? 'pending' : decision } : c
    );
    const nextResult = { ...auditResult, corrections: nextCorrections };
    setAuditResult(nextResult);
    const updated: EvaluationRecord = {
      ...record,
      updatedAt: new Date().toISOString(),
      aiAssessment: nextResult,
    };
    setRecord(updated);
    if (isSaved) onRecordSaved(updated);
  };

  const handleExportApprovedCopy = () => {
    if (!auditResult) return;
    const approvedCopy = buildApprovedDatasetCopy(parsed.records, auditResult.corrections);
    if (parsed.format === 'csv') {
      downloadTextFile(
        'audited-dataset-approved-copy.csv',
        serializeDatasetToCsv(approvedCopy),
        'text/csv;charset=utf-8'
      );
      return;
    }
    const content =
      parsed.format === 'jsonl'
        ? approvedCopy.map((r) => JSON.stringify(r)).join('\n')
        : JSON.stringify(approvedCopy, null, 2);
    const ext = parsed.format === 'jsonl' ? 'jsonl' : 'json';
    downloadTextFile(
      `audited-dataset-approved-copy.${ext}`,
      content,
      'application/json;charset=utf-8'
    );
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
    setRawDataset('');
    setAuditInstructions('');
    setAuditResult(null);
    setRecord(null);
    setError(null);
    setIsSaved(false);
  };

  const approvedCount = auditResult
    ? auditResult.corrections.filter((c) => c.decision === 'approved').length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.sections.dataset}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {settings.language === 'ar'
            ? 'فحص بنيوي ودلالي لمجموعات بيانات JSONL وJSON وCSV دون تعديل السجلات الأصلية تلقائياً — جميع التصحيحات تتطلب موافقة بشرية.'
            : 'Combine deterministic structural parsing with semantic LLM auditing on JSONL, JSON, or CSV datasets. Original records are never modified silently.'}
        </p>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleRunAudit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {settings.language === 'ar'
              ? 'البيانات الخام (JSONL أو JSON Array أو CSV) *'
              : 'Dataset Input (JSONL, JSON Array, or CSV) *'}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              {t.actions.uploadFile}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".jsonl,.json,.csv,text/csv,application/json"
              onChange={handleUpload}
              className="hidden"
            />
          </div>
        </div>

        <textarea
          rows={7}
          value={rawDataset}
          onChange={(e) => setRawDataset(e.target.value)}
          placeholder={'{"prompt": "Summarize refund policy", "response": "...", "label": "helpful"}\n{"prompt": "Summarize refund policy", "response": "...", "label": "unhelpful"}'}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
          required
        />

        {/* Live Deterministic Pre-Check Strip */}
        {rawDataset.trim().length > 0 && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            <span>
              {settings.language === 'ar' ? 'الصيغة:' : 'Format:'}{' '}
              <strong className="uppercase text-slate-900 dark:text-white">{parsed.format}</strong>
            </span>
            <span>
              {settings.language === 'ar' ? 'السجلات المقروءة:' : 'Parsed records:'}{' '}
              <strong className="text-slate-900 dark:text-white">{parsed.records.length}</strong>
            </span>
            <span>
              {settings.language === 'ar' ? 'الأسطر التالفة:' : 'Malformed lines:'}{' '}
              <strong className={parsed.malformedLines.length > 0 ? 'text-red-600' : 'text-slate-900 dark:text-white'}>{parsed.malformedLines.length}</strong>
            </span>
            <span>
              {settings.language === 'ar' ? 'مجموعات التكرار المطابق:' : 'Exact duplicate groups:'}{' '}
              <strong className="text-slate-900 dark:text-white">{parsed.duplicateGroups.length}</strong>
            </span>
            <span>
              {settings.language === 'ar' ? 'الحقول:' : 'Fields:'}{' '}
              <strong className="text-slate-900 dark:text-white">{parsed.allKeys.join(', ') || '—'}</strong>
            </span>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {settings.language === 'ar' ? 'تعليمات التدقيق (اختياري)' : 'Optional Audit Focus'}
          </label>
          <input
            type="text"
            value={auditInstructions}
            onChange={(e) => setAuditInstructions(e.target.value)}
            placeholder="e.g., Check Arabic/English language mixing, conflicting sentiment labels, and missing ground-truth fields"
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
            disabled={loading || parsed.records.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {loading ? t.actions.running : t.actions.runEvaluation}
          </button>
        </div>
      </form>

      {/* Audit Results */}
      {auditResult && record && (
        <div className="space-y-5">
          {/* Statistical Limitation Banner */}
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>{settings.language === 'ar' ? 'تنبيه التمثيل الإحصائي: ' : 'Statistical Scope Notice: '}</strong>
              {auditResult.statisticalLimitationNotice}
            </div>
          </div>

          {/* Summary & Label Distribution */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              {t.epistemic.aiAssessment} + Deterministic Structural Audit
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {auditResult.summary}
            </p>

            {Object.keys(auditResult.labelDistribution).length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {settings.language === 'ar' ? 'توزيع الفئات (Label Distribution)' : 'Detected Label Distribution'}
                </div>
                <div className="flex flex-wrap gap-3 text-xs tabular-nums">
                  {Object.entries(auditResult.labelDistribution).map(([lbl, cnt]) => (
                    <div
                      key={lbl}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-1.5"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200">{lbl}:</span>{' '}
                      <span className="font-bold text-orange-600 dark:text-orange-400">{cnt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Detected Issues */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {settings.language === 'ar' ? 'المشكلات المرصودة' : 'Detected Issues'} ({auditResult.issues.length})
            </h3>
            {auditResult.issues.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.common.noItems}</p>
            ) : (
              <div className="space-y-2.5">
                {auditResult.issues.map((iss) => (
                  <div
                    key={iss.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white uppercase">
                        [{iss.severity}] {iss.issueType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        Records: {iss.affectedRecords.length > 0 ? iss.affectedRecords.join(', ') : 'Global'}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{iss.description}</p>
                    {iss.evidence && (
                      <div className="text-slate-500 dark:text-slate-400">
                        <strong>{t.common.evidence}:</strong> {iss.evidence}
                      </div>
                    )}
                    <div className="text-orange-700 dark:text-orange-400">
                      <strong>{t.common.recommendedAction}:</strong> {iss.humanReviewRecommendation}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviewable Suggested Corrections (Never silently modifies original records) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {settings.language === 'ar'
                    ? 'مقترحات التصحيح القابلة للمراجعة (لا تُعدِّل الأصل تلقائياً)'
                    : 'Reviewable Correction Proposals (Original Records Remain Untouched)'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {approvedCount} / {auditResult.corrections.length}{' '}
                  {settings.language === 'ar' ? 'معتمد للتصدير' : 'approved for export copy'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportApprovedCopy}
                disabled={approvedCount === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-40 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {t.actions.exportApprovedDataset} ({approvedCount})
              </button>
            </div>

            {auditResult.corrections.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.common.noItems}</p>
            ) : (
              <div className="space-y-2.5">
                {auditResult.corrections.map((corr) => (
                  <div
                    key={corr.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {settings.language === 'ar' ? `السجل #${corr.recordIndex}` : `Record #${corr.recordIndex}`} ·{' '}
                        {corr.action === 'remove_record' ? (
                          <span className="text-red-700 dark:text-red-400">
                            {settings.language === 'ar' ? 'مقترح حذف السجل المكرر/التالف' : 'Propose Row Removal'}
                          </span>
                        ) : (
                          <>
                            {settings.language === 'ar' ? 'الحقل:' : 'Field:'}{' '}
                            <code className="font-mono">{corr.field}</code>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCorrectionDecision(corr.id, 'approved')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                            corr.decision === 'approved'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {t.actions.approve}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCorrectionDecision(corr.id, 'rejected')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                            corr.decision === 'rejected'
                              ? 'bg-red-600 text-white border-red-600'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                          {t.actions.reject}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-[11px]">
                      <div className="rounded bg-red-50/70 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-2 text-red-900 dark:text-red-200">
                        <div className="font-sans font-semibold mb-0.5">
                          {settings.language === 'ar' ? 'الأصلي (دون تعديل)' : 'Original (Unchanged)'}
                        </div>
                        {corr.currentValue}
                      </div>
                      <div className="rounded bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 p-2 text-emerald-900 dark:text-emerald-200">
                        <div className="font-sans font-semibold mb-0.5">
                          {settings.language === 'ar' ? 'المقترح' : 'Suggested'}
                        </div>
                        {corr.suggestedValue}
                      </div>
                    </div>

                    <div className="text-slate-600 dark:text-slate-400">{corr.rationale}</div>
                  </div>
                ))}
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
