import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  EvalLabSettings,
  EvalLanguage,
  EvaluationRecord,
  ModelProviderOption,
  SavedRubric,
} from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';
import { checkEvalServerHealth, type ServerHealthStatus } from '../../services/evalLabService';
import { downloadTextFile } from '../../utils/evalLabReports';

interface EvalSettingsViewProps {
  settings: EvalLabSettings;
  records: EvaluationRecord[];
  rubrics: SavedRubric[];
  onUpdateSettings: (next: EvalLabSettings) => void;
  onImportBackup: (records: EvaluationRecord[], rubrics: SavedRubric[]) => void;
  onClearAllData: () => void;
}

const PROVIDERS: ModelProviderOption[] = ['ChatGPT', 'Claude', 'Gemini', 'Other (Manual)'];

export const EvalSettingsView: React.FC<EvalSettingsViewProps> = ({
  settings,
  records,
  rubrics,
  onUpdateSettings,
  onImportBackup,
  onClearAllData,
}) => {
  const t = getEvalStrings(settings.language);
  const [health, setHealth] = useState<ServerHealthStatus | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importMessage, setImportMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshHealth = async () => {
    setCheckingHealth(true);
    try {
      const h = await checkEvalServerHealth();
      setHealth(h);
    } catch {
      setHealth({ status: 'unreachable', hasGeminiKey: false });
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      records,
      rubrics,
    };
    downloadTextFile(
      `promptos-eval-lab-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!Array.isArray(parsed.records) && !Array.isArray(parsed.rubrics)) {
          throw new Error('Missing records/rubrics arrays');
        }
        onImportBackup(
          Array.isArray(parsed.records) ? parsed.records : [],
          Array.isArray(parsed.rubrics) ? parsed.rubrics : []
        );
        setImportMessage({ type: 'ok', text: t.settings.importSuccess });
      } catch {
        setImportMessage({ type: 'err', text: t.settings.importError });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.settings.title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Preferences */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t.settings.languageLabel}
            </label>
            <div className="flex gap-2">
              {(
                [
                  ['en', 'English (LTR)'],
                  ['ar', 'العربية (RTL)'],
                ] as Array<[EvalLanguage, string]>
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, language: code })}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    settings.language === code
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t.settings.defaultReviewerLabel}
            </label>
            <input
              type="text"
              value={settings.defaultReviewerName}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultReviewerName: e.target.value })
              }
              placeholder="e.g., Omar"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t.settings.defaultProviderLabel}
            </label>
            <select
              value={settings.defaultModelProvider}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultModelProvider: e.target.value as ModelProviderOption,
                })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t.settings.defaultModelNameLabel}
            </label>
            <input
              type="text"
              value={settings.defaultModelName}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultModelName: e.target.value })
              }
              placeholder="gpt-4o / claude-3.7-sonnet / gemini"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoSaveEvaluations}
              onChange={(e) =>
                onUpdateSettings({ ...settings, autoSaveEvaluations: e.target.checked })
              }
              className="mt-1 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                {t.settings.autoSaveLabel}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.autoSaveDesc}
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.minimizeStoredInputs}
              onChange={(e) =>
                onUpdateSettings({ ...settings, minimizeStoredInputs: e.target.checked })
              }
              className="mt-1 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                {t.settings.minimizeInputsLabel}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.minimizeInputsDesc}
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* API Provider Status */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.settings.apiStatusTitle}
          </h3>
          <button
            type="button"
            onClick={refreshHealth}
            disabled={checkingHealth}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
            {settings.language === 'ar' ? 'تحديث' : 'Refresh'}
          </button>
        </div>

        <div className="flex items-center gap-2.5 text-sm">
          {health?.hasGeminiKey ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-slate-800 dark:text-slate-200">
                {t.settings.geminiConnected}
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="text-slate-800 dark:text-slate-200">
                {t.settings.geminiMissing}
              </span>
            </>
          )}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          {t.settings.externalProvidersNote}
        </p>
      </div>

      {/* Storage & Backup */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.settings.storageTitle}
          </h3>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.settings.storageLimitationNote}
        </p>

        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {records.length} {t.history.recordsCount} · {rubrics.length} {t.sectionShort.rubric}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {t.settings.exportBackup}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            {t.settings.importBackup}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-600 dark:text-red-400">
                {t.settings.clearConfirmText}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  setConfirmClear(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium whitespace-nowrap shrink-0"
              >
                {t.actions.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
              >
                {t.actions.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-300 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.settings.clearAllData}
            </button>
          )}
        </div>

        {importMessage && (
          <div
            className={`text-xs px-3 py-2 rounded-lg border ${
              importMessage.type === 'ok'
                ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                : 'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200'
            }`}
          >
            {importMessage.text}
          </div>
        )}
      </div>
    </div>
  );
};
