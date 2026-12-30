import React, { useState, useEffect } from 'react';
import { CheckCircle2, FileText, Save, ShieldCheck, UserCheck } from 'lucide-react';
import type { EvalLanguage, EvaluationRecord, HumanReviewData, ReviewStatus } from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';

interface HumanReviewPanelProps {
  record: EvaluationRecord | null;
  language: EvalLanguage;
  defaultReviewerName: string;
  isSaved: boolean;
  onSaveRecord: (updatedTitle: string, updatedReview: HumanReviewData) => void;
  onOpenReport: () => void;
}

const STATUS_OPTIONS: ReviewStatus[] = ['pending', 'approved', 'needs_revision', 'rejected'];

export const HumanReviewPanel: React.FC<HumanReviewPanelProps> = ({
  record,
  language,
  defaultReviewerName,
  isSaved,
  onSaveRecord,
  onOpenReport,
}) => {
  const t = getEvalStrings(language);
  const [title, setTitle] = useState(record?.title || '');
  const [status, setStatus] = useState<ReviewStatus>(record?.humanReview.status || 'pending');
  const [reviewerName, setReviewerName] = useState(
    record?.humanReview.reviewerName || defaultReviewerName || ''
  );
  const [overrideScore, setOverrideScore] = useState<string>(
    typeof record?.humanReview.overrideOverallScore === 'number'
      ? String(record.humanReview.overrideOverallScore)
      : ''
  );
  const [notes, setNotes] = useState(record?.humanReview.reviewerNotes || '');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!record) return;
    setTitle(record.title);
    setStatus(record.humanReview.status);
    setReviewerName(record.humanReview.reviewerName || defaultReviewerName || '');
    setOverrideScore(
      typeof record.humanReview.overrideOverallScore === 'number'
        ? String(record.humanReview.overrideOverallScore)
        : ''
    );
    setNotes(record.humanReview.reviewerNotes || '');
  }, [record?.id, record?.updatedAt, defaultReviewerName]);

  if (!record) return null;

  const buildUpdatedReview = (): HumanReviewData => {
    const parsedOverride =
      overrideScore.trim() === ''
        ? null
        : Math.min(5, Math.max(0, Number(overrideScore)));
    return {
      ...record.humanReview,
      status,
      reviewerName: reviewerName.trim(),
      reviewedAt:
        status !== 'pending' || notes.trim().length > 0
          ? new Date().toISOString()
          : record.humanReview.reviewedAt,
      overrideOverallScore: Number.isNaN(parsedOverride) ? null : parsedOverride,
      reviewerNotes: notes.trim(),
    };
  };

  const handleSave = () => {
    onSaveRecord(title.trim() || record.title, buildUpdatedReview());
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const handleOpenReportSynced = () => {
    onSaveRecord(title.trim() || record.title, buildUpdatedReview());
    onOpenReport();
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <UserCheck className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.review.panelTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.review.immutableNotice}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenReportSynced}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            {t.actions.openReport}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {justSaved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {justSaved ? t.actions.saved : isSaved ? t.actions.updateRecord : t.actions.saveToHistory}
          </button>
        </div>
      </div>

      {/* Epistemic separation bar: Original AI Score vs Human Override */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2.5">
          <div className="text-slate-500 dark:text-slate-400 font-medium">{t.review.originalAiScore}</div>
          <div className="mt-1 text-base font-semibold text-slate-900 dark:text-white tabular-nums">
            {record.summaryScore !== null ? `${record.summaryScore} ${t.common.scoreOutOf5}` : 'N/A'}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {t.epistemic.aiAssessment} · {record.evaluatorModel}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2.5">
          <label className="block text-slate-500 dark:text-slate-400 font-medium mb-1">
            {t.review.overrideScore}
          </label>
          <input
            type="number"
            min={0}
            max={5}
            step={0.1}
            value={overrideScore}
            onChange={(e) => setOverrideScore(e.target.value)}
            placeholder={record.summaryScore !== null ? String(record.summaryScore) : '0.0 – 5.0'}
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {t.epistemic.humanDecision}
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
            {t.reviewStatus[status]}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {record.humanReview.reviewedAt
              ? `${t.review.lastReviewed}: ${new Date(record.humanReview.reviewedAt).toLocaleString()}`
              : t.review.notReviewedYet}
          </div>
        </div>
      </div>

      {/* Review controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.review.titleLabel}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.review.reviewerName}
          </label>
          <input
            type="text"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder="e.g., Omar / QA Lead"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          {t.review.statusLabel}
        </label>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((opt) => {
            const active = status === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setStatus(opt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {t.reviewStatus[opt]}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
          {t.review.notesLabel}
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.review.notesPlaceholder}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
        />
      </div>
    </section>
  );
};
