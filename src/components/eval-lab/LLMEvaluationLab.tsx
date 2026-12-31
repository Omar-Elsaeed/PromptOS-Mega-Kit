import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  Database,
  FileSearch,
  FlaskConical,
  History,
  Languages,
  LayoutDashboard,
  Scale,
  Settings,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import type {
  EvalLabSection,
  EvalLabSettings,
  EvaluationRecord,
  HumanReviewData,
  SavedRubric,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import {
  clearAllEvalLabStorage,
  loadEvalSettings,
  loadEvaluationRecords,
  loadSavedRubrics,
  saveEvalSettings,
  saveEvaluationRecords,
  saveSavedRubrics,
} from '../../utils/evalLabStore';
import { EvalDashboard } from './EvalDashboard';
import { ResponseQualityModule } from './ResponseQualityModule';
import { HallucinationAuditorModule } from './HallucinationAuditorModule';
import { InstructionFollowingModule } from './InstructionFollowingModule';
import { PairwiseComparatorModule } from './PairwiseComparatorModule';
import { PromptRobustnessModule } from './PromptRobustnessModule';
import { RubricGeneratorModule } from './RubricGeneratorModule';
import { DatasetAuditorModule } from './DatasetAuditorModule';
import { EvalHistoryView } from './EvalHistoryView';
import { EvalSettingsView } from './EvalSettingsView';
import { ReportPreviewModal } from './ReportPreviewModal';

export interface EvalLabQualityDraft {
  id: string;
  question: string;
  instructions?: string;
}

interface LLMEvaluationLabProps {
  onCopy: (text: string) => void;
  initialSection?: EvalLabSection;
  initialQualityDraft?: EvalLabQualityDraft | null;
  onConsumeQualityDraft?: () => void;
  language?: 'en' | 'ar';
  onLanguageChange?: (lang: 'en' | 'ar') => void;
}

const NAV_ITEMS: Array<{
  id: EvalLabSection;
  icon: React.ComponentType<{ className?: string }>;
  group: 'overview' | 'modules' | 'workspace';
}> = [
  { id: 'dashboard', icon: LayoutDashboard, group: 'overview' },
  { id: 'quality', icon: ClipboardCheck, group: 'modules' },
  { id: 'hallucination', icon: FileSearch, group: 'modules' },
  { id: 'instruction', icon: CheckSquare, group: 'modules' },
  { id: 'pairwise', icon: Scale, group: 'modules' },
  { id: 'robustness', icon: ShieldAlert, group: 'modules' },
  { id: 'rubric', icon: Sliders, group: 'modules' },
  { id: 'dataset', icon: Database, group: 'modules' },
  { id: 'history', icon: History, group: 'workspace' },
  { id: 'settings', icon: Settings, group: 'workspace' },
];

export const LLMEvaluationLab: React.FC<LLMEvaluationLabProps> = ({
  onCopy,
  initialSection,
  initialQualityDraft,
  onConsumeQualityDraft,
  language: externalLanguage,
  onLanguageChange,
}) => {
  const [activeSection, setActiveSection] = useState<EvalLabSection>(initialSection || 'dashboard');
  const [settings, setSettings] = useState<EvalLabSettings>(() => {
    const loaded = loadEvalSettings();
    return externalLanguage ? { ...loaded, language: externalLanguage } : loaded;
  });
  const [records, setRecords] = useState<EvaluationRecord[]>(() => loadEvaluationRecords());
  const [rubrics, setRubrics] = useState<SavedRubric[]>(() => loadSavedRubrics());
  const [selectedRubricId, setSelectedRubricId] = useState<string>('');
  const [reportRecord, setReportRecord] = useState<EvaluationRecord | null>(null);

  useEffect(() => {
    if (externalLanguage && externalLanguage !== settings.language) {
      setSettings((prev) => ({ ...prev, language: externalLanguage }));
    }
  }, [externalLanguage]);

  useEffect(() => {
    if (initialSection) {
      setActiveSection(initialSection);
    }
  }, [initialSection]);

  useEffect(() => {
    if (initialQualityDraft) {
      setActiveSection('quality');
    }
  }, [initialQualityDraft]);

  const liveReportRecord = reportRecord
    ? records.find((r) => r.id === reportRecord.id) || reportRecord
    : null;

  const t = getEvalStrings(settings.language);
  const isRtl = settings.language === 'ar';

  useEffect(() => {
    saveEvalSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveEvaluationRecords(records);
  }, [records]);

  useEffect(() => {
    saveSavedRubrics(rubrics);
  }, [rubrics]);

  const handleUpsertRecord = (record: EvaluationRecord) => {
    setRecords((prev) => {
      const idx = prev.findIndex((r) => r.id === record.id);
      if (idx === -1) return [record, ...prev];
      const next = [...prev];
      next[idx] = record;
      return next;
    });
  };

  const handleUpdateRecordReview = (
    id: string,
    title: string,
    review: HumanReviewData
  ) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              title,
              updatedAt: new Date().toISOString(),
              humanReview: review,
            }
          : r
      )
    );
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    if (reportRecord?.id === id) setReportRecord(null);
  };

  const handleSaveRubric = (entry: SavedRubric) => {
    setRubrics((prev) => {
      const idx = prev.findIndex((r) => r.id === entry.id);
      if (idx === -1) return [entry, ...prev];
      const next = [...prev];
      next[idx] = entry;
      return next;
    });
  };

  const handleDeleteRubric = (id: string) => {
    setRubrics((prev) => prev.filter((r) => r.id !== id));
    if (selectedRubricId === id) setSelectedRubricId('');
  };

  const handleUseRubricInQuality = (rubricId: string) => {
    setSelectedRubricId(rubricId);
    setActiveSection('quality');
  };

  const handleImportBackup = (
    importedRecords: EvaluationRecord[],
    importedRubrics: SavedRubric[]
  ) => {
    setRecords((prev) => {
      const map = new Map<string, EvaluationRecord>(prev.map((r) => [r.id, r]));
      importedRecords.forEach((r) => map.set(r.id, r));
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
    setRubrics((prev) => {
      const map = new Map<string, SavedRubric>(prev.map((r) => [r.id, r]));
      importedRubrics.forEach((r) => map.set(r.id, r));
      return Array.from(map.values());
    });
  };

  const handleClearAll = () => {
    clearAllEvalLabStorage();
    setRecords([]);
    setRubrics([]);
    setSelectedRubricId('');
    setReportRecord(null);
  };

  const toggleLanguage = () => {
    const nextLang = settings.language === 'en' ? 'ar' : 'en';
    setSettings((prev) => ({
      ...prev,
      language: nextLang,
    }));
    onLanguageChange?.(nextLang);
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="w-full max-w-[1440px] mx-auto space-y-5">
      {/* Lab Top Header */}
      <header className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-orange-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              {t.labTitle}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t.labSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            title={t.settings.languageLabel}
          >
            <Languages className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
            <span>{settings.language === 'en' ? 'العربية' : 'English'}</span>
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Horizontal Sub-Nav */}
      <nav
        aria-label="LLM Evaluation Lab Sections"
        className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1 print:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.sectionShort[item.id]}</span>
              {item.id === 'history' && records.length > 0 && (
                <span className="tabular-nums opacity-80">({records.length})</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Desktop Two-Column Workspace */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${liveReportRecord ? 'print:hidden' : ''}`}>
        {/* Sticky Left/Right Sub-Navigation Rail */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 sticky top-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 space-y-1 print:hidden">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const showDivider = idx > 0 && NAV_ITEMS[idx - 1].group !== item.group;
            return (
              <React.Fragment key={item.id}>
                {showDivider && (
                  <div className="my-2 border-t border-slate-200 dark:border-slate-800" />
                )}
                <button
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-start ${
                    active
                      ? 'bg-orange-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t.sectionShort[item.id]}</span>
                  </span>
                  {item.id === 'history' && records.length > 0 && (
                    <span className="text-[11px] tabular-nums opacity-80">{records.length}</span>
                  )}
                  {item.id === 'rubric' && rubrics.length > 0 && (
                    <span className="text-[11px] tabular-nums opacity-80">{rubrics.length}</span>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </aside>

        {/* Main Content Stage — Keep all modules mounted via CSS toggle so language switching or tab switching never loses work */}
        <div className="lg:col-span-9 xl:col-span-10 min-w-0">
          <div className={activeSection === 'dashboard' ? 'block' : 'hidden'}>
            <EvalDashboard
              records={records}
              rubricCount={rubrics.length}
              language={settings.language}
              onNavigate={setActiveSection}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'quality' ? 'block' : 'hidden'}>
            <ResponseQualityModule
              settings={settings}
              savedRubrics={rubrics}
              selectedRubricId={selectedRubricId}
              onSelectRubricId={setSelectedRubricId}
              onRecordSaved={handleUpsertRecord}
              onOpenReport={setReportRecord}
              initialDraft={initialQualityDraft}
              onConsumeDraft={onConsumeQualityDraft}
            />
          </div>

          <div className={activeSection === 'hallucination' ? 'block' : 'hidden'}>
            <HallucinationAuditorModule
              settings={settings}
              onRecordSaved={handleUpsertRecord}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'instruction' ? 'block' : 'hidden'}>
            <InstructionFollowingModule
              settings={settings}
              onRecordSaved={handleUpsertRecord}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'pairwise' ? 'block' : 'hidden'}>
            <PairwiseComparatorModule
              settings={settings}
              onRecordSaved={handleUpsertRecord}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'robustness' ? 'block' : 'hidden'}>
            <PromptRobustnessModule
              settings={settings}
              onRecordSaved={handleUpsertRecord}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'rubric' ? 'block' : 'hidden'}>
            <RubricGeneratorModule
              settings={settings}
              savedRubrics={rubrics}
              onSaveRubric={handleSaveRubric}
              onDeleteRubric={handleDeleteRubric}
              onUseRubricInQuality={handleUseRubricInQuality}
            />
          </div>

          <div className={activeSection === 'dataset' ? 'block' : 'hidden'}>
            <DatasetAuditorModule
              settings={settings}
              onRecordSaved={handleUpsertRecord}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'history' ? 'block' : 'hidden'}>
            <EvalHistoryView
              records={records}
              language={settings.language}
              defaultReviewerName={settings.defaultReviewerName}
              onUpdateRecord={handleUpdateRecordReview}
              onDeleteRecord={handleDeleteRecord}
              onOpenReport={setReportRecord}
            />
          </div>

          <div className={activeSection === 'settings' ? 'block' : 'hidden'}>
            <EvalSettingsView
              settings={settings}
              records={records}
              rubrics={rubrics}
              onUpdateSettings={(next) => {
                setSettings(next);
                if (next.language !== settings.language) {
                  onLanguageChange?.(next.language);
                }
              }}
              onImportBackup={handleImportBackup}
              onClearAllData={handleClearAll}
            />
          </div>
        </div>
      </div>

      {/* Report & Export Modal */}
      <ReportPreviewModal
        record={liveReportRecord}
        language={settings.language}
        onClose={() => setReportRecord(null)}
        onCopy={onCopy}
      />
    </div>
  );
};
