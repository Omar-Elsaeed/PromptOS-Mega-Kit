import React, { useMemo, useState } from 'react';
import { FileText, Pencil, Search, Trash2, Check, X } from 'lucide-react';
import type {
  EvalLanguage,
  EvalModuleType,
  EvaluationRecord,
  HumanReviewData,
  ReviewStatus,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { HumanReviewPanel } from './HumanReviewPanel';

interface EvalHistoryViewProps {
  records: EvaluationRecord[];
  language: EvalLanguage;
  defaultReviewerName: string;
  onUpdateRecord: (id: string, title: string, review: HumanReviewData) => void;
  onDeleteRecord: (id: string) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

const MODULE_OPTIONS: EvalModuleType[] = [
  'quality',
  'hallucination',
  'instruction',
  'pairwise',
  'robustness',
  'dataset',
];

const STATUS_OPTIONS: ReviewStatus[] = ['pending', 'approved', 'needs_revision', 'rejected'];

export const EvalHistoryView: React.FC<EvalHistoryViewProps> = ({
  records,
  language,
  defaultReviewerName,
  onUpdateRecord,
  onDeleteRecord,
  onOpenReport,
}) => {
  const t = getEvalStrings(language);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return records.filter((r) => {
      if (moduleFilter !== 'all' && r.moduleType !== moduleFilter) return false;
      if (statusFilter !== 'all' && r.humanReview.status !== statusFilter) return false;
      if (dateFilter !== 'all') {
        const ageDays = (now - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        if (dateFilter === '7d' && ageDays > 7) return false;
        if (dateFilter === '30d' && ageDays > 30) return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.modelMetadata.provider.toLowerCase().includes(q) ||
        (r.modelMetadata.modelName || '').toLowerCase().includes(q) ||
        (r.humanReview.reviewerNotes || '').toLowerCase().includes(q) ||
        (r.humanReview.reviewerName || '').toLowerCase().includes(q)
      );
    });
  }, [records, search, moduleFilter, statusFilter, dateFilter]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) || null,
    [records, selectedId]
  );

  const commitInlineTitle = (rec: EvaluationRecord) => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== rec.title) {
      onUpdateRecord(rec.id, trimmed, rec.humanReview);
    }
    setEditingTitleId(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.history.title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {t.history.subtitle}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="relative md:col-span-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full ps-9 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
        >
          <option value="all">{t.history.allModules}</option>
          {MODULE_OPTIONS.map((m) => (
            <option key={m} value={m}>
              {t.moduleLabels[m]}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
        >
          <option value="all">{t.history.allStatuses}</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {t.reviewStatus[s]}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
        >
          <option value="all">{language === 'ar' ? 'كل التواريخ' : 'All Dates'}</option>
          <option value="7d">{language === 'ar' ? 'آخر 7 أيام' : 'Last 7 Days'}</option>
          <option value="30d">{language === 'ar' ? 'آخر 30 يوماً' : 'Last 30 Days'}</option>
        </select>
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        {filtered.length} {t.history.recordsCount}
      </div>

      {/* Records List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.history.emptyTitle}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {t.history.emptyBody}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((rec) => {
            const isSelected = selectedId === rec.id;
            const effScore =
              typeof rec.humanReview.overrideOverallScore === 'number'
                ? rec.humanReview.overrideOverallScore
                : rec.summaryScore;
            return (
              <div
                key={rec.id}
                className={`rounded-xl border transition-colors bg-white dark:bg-slate-900 p-4 ${
                  isSelected
                    ? 'border-orange-500 dark:border-orange-500'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    {editingTitleId === rec.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && commitInlineTitle(rec)}
                          className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-sm text-slate-900 dark:text-white"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => commitInlineTitle(rec)}
                          className="p-1.5 rounded-md bg-orange-600 text-white"
                          aria-label={t.actions.save}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTitleId(null)}
                          className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                          aria-label={t.actions.cancel}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {rec.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTitleId(rec.id);
                            setDraftTitle(rec.title);
                          }}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          title={t.actions.edit}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {t.moduleLabels[rec.moduleType]}
                      </span>
                      <span>·</span>
                      <span>
                        {rec.modelMetadata.provider}
                        {rec.modelMetadata.modelName ? ` (${rec.modelMetadata.modelName})` : ''}
                      </span>
                      <span>·</span>
                      <span>{t.reviewStatus[rec.humanReview.status]}</span>
                      <span>·</span>
                      <span>{effScore !== null ? `${effScore}/5` : 'No numeric score'}</span>
                      <span>·</span>
                      <span>{new Date(rec.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedId(isSelected ? null : rec.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      {isSelected ? t.actions.close : t.actions.reopen}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenReport(rec)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {t.actions.openReport}
                    </button>
                    {confirmDeleteId === rec.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteRecord(rec.id);
                            if (selectedId === rec.id) setSelectedId(null);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium whitespace-nowrap shrink-0"
                        >
                          {t.actions.confirmDelete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
                        >
                          {t.actions.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rec.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        aria-label={t.actions.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Inline Inspection & Human Review */}
                {isSelected && selectedRecord && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                    <HumanReviewPanel
                      record={selectedRecord}
                      language={language}
                      defaultReviewerName={defaultReviewerName}
                      isSaved={true}
                      onSaveRecord={(newTitle, newReview) =>
                        onUpdateRecord(selectedRecord.id, newTitle, newReview)
                      }
                      onOpenReport={() => onOpenReport(selectedRecord)}
                    />
                    <details className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
                      <summary className="cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.epistemic.aiAssessment} (Raw JSON Snapshot)
                      </summary>
                      <pre className="mt-3 overflow-x-auto text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {JSON.stringify(selectedRecord.aiAssessment, null, 2)}
                      </pre>
                    </details>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
