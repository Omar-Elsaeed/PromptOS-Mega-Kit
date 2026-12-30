import React from 'react';
import { Copy, Download, Printer, X } from 'lucide-react';
import type { EvalLanguage, EvaluationRecord } from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import {
  buildEvaluationMarkdown,
  buildStandaloneHtmlReport,
  downloadTextFile,
} from '../../utils/evalLabReports';

interface ReportPreviewModalProps {
  record: EvaluationRecord | null;
  language: EvalLanguage;
  onClose: () => void;
  onCopy: (text: string) => void;
}

export const ReportPreviewModal: React.FC<ReportPreviewModalProps> = ({
  record,
  language,
  onClose,
  onCopy,
}) => {
  if (!record) return null;
  const t = getEvalStrings(language);
  const markdown = buildEvaluationMarkdown(record, language);
  const slug = record.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'evaluation-report';

  const handleDownloadMarkdown = () => {
    downloadTextFile(`${slug}.md`, markdown, 'text/markdown;charset=utf-8');
  };

  const handleDownloadJson = () => {
    downloadTextFile(
      `${slug}.json`,
      JSON.stringify(record, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleDownloadHtml = () => {
    downloadTextFile(
      `${slug}.html`,
      buildStandaloneHtmlReport(record, language),
      'text/html;charset=utf-8'
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden print:max-h-none print:border-0 print:shadow-none">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 print:hidden">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {record.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.moduleLabels[record.moduleType]} · {t.reviewStatus[record.humanReview.status]} · {new Date(record.createdAt).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t.actions.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.actions.printReport}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {t.actions.exportMarkdown}
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {t.actions.exportJson}
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {t.actions.exportHtml}
          </button>
          <button
            type="button"
            onClick={() => onCopy(markdown)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
            {t.actions.copyMarkdown}
          </button>
        </div>

        {/* Printable Report Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 eval-lab-print-area">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              PromptOS · {t.labTitle}
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {record.title}
            </h1>
            <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              {t.moduleLabels[record.moduleType]} · {record.modelMetadata.provider}
              {record.modelMetadata.modelName ? ` (${record.modelMetadata.modelName})` : ''} ·{' '}
              {t.epistemic.humanDecision}: {t.reviewStatus[record.humanReview.status]}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            <strong>{t.epistemic.aiAssessment} vs {t.epistemic.humanDecision}:</strong>{' '}
            {t.epistemic.aiDisclaimerBanner}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white">{t.epistemic.humanDecision}</div>
              <div className="text-slate-600 dark:text-slate-300">
                {t.review.statusLabel}: <strong className="text-slate-900 dark:text-white">{t.reviewStatus[record.humanReview.status]}</strong>
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {t.review.reviewerName}: {record.humanReview.reviewerName || '—'}
              </div>
              {typeof record.humanReview.overrideOverallScore === 'number' && (
                <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                  {t.review.overrideScore}: <strong>{record.humanReview.overrideOverallScore} / 5</strong>
                </div>
              )}
              {record.humanReview.reviewerNotes && (
                <div className="pt-1 text-slate-700 dark:text-slate-300">
                  {record.humanReview.reviewerNotes}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white">{t.epistemic.aiAssessment}</div>
              <div className="text-slate-600 dark:text-slate-300">
                Engine: {record.evaluatorModel}
              </div>
              <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                {t.review.originalAiScore}: {record.summaryScore !== null ? `${record.summaryScore} / 5` : 'N/A'}
              </div>
              <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                {t.dashboard.detectedIssues}: {record.issuesDetectedCount}
              </div>
              <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                {t.common.uncertaintyFlags}: {record.uncertaintyCount}
              </div>
            </div>
          </div>

          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-slate-800 dark:text-slate-200">
            {markdown}
          </pre>
        </div>
      </div>
    </div>
  );
};
