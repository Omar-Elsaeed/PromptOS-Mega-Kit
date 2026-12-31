import React, { useState, useEffect } from 'react';
import {
  Settings,
  X,
  Check,
  RotateCcw,
  Download,
  Trash2,
  Moon,
  Sun,
  Cpu,
  Layers,
  Database,
  Languages,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  language?: 'en' | 'ar';
  onToggleLanguage?: () => void;
  onResetTour?: () => void;
  onClearHistory?: () => void;
  onClearFavorites?: () => void;
  favoritesCount?: number;
  historyCount?: number;
}

const STORAGE_SETTINGS_KEY = 'promptos_user_settings_v1';

const safeReadJson = (key: string, fallback: unknown) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  theme = 'light',
  onToggleTheme,
  language = 'en',
  onToggleLanguage,
  onResetTour,
  onClearHistory,
  onClearFavorites,
  favoritesCount = 0,
  historyCount = 0,
}) => {
  const [defaultFramework, setDefaultFramework] = useState('fable5');
  const [defaultModel, setDefaultModel] = useState('gemini-2.5-flash');
  const [strictJson, setStrictJson] = useState(true);
  const [autoSaveRevisions, setAutoSaveRevisions] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const isAr = language === 'ar';

  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.defaultFramework) setDefaultFramework(parsed.defaultFramework);
        if (parsed.defaultModel) setDefaultModel(parsed.defaultModel);
        if (parsed.strictJson !== undefined) setStrictJson(parsed.strictJson);
        if (parsed.autoSaveRevisions !== undefined) setAutoSaveRevisions(parsed.autoSaveRevisions);
      }
    } catch {
      // ignore malformed storage
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    const config = {
      defaultFramework,
      defaultModel,
      strictJson,
      autoSaveRevisions,
    };
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(config));
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 650);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportBackup = () => {
    const backupData = {
      app: 'PromptOS',
      exportedAt: new Date().toISOString(),
      theme,
      language,
      preferences: safeReadJson(STORAGE_SETTINGS_KEY, {}),
      favorites: safeReadJson('ai_precision_favorites', []),
      history: safeReadJson('ai_precision_history', []),
      smartBuilderVersions: safeReadJson('promptos_smart_builder_versions_v1', []),
      evalLabRecords: safeReadJson('promptos_eval_lab_records_v1', []),
      evalLabRubrics: safeReadJson('promptos_eval_lab_rubrics_v1', []),
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `promptos_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-zinc-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Workspace Settings"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#171514] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden text-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-[#141211] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 tracking-tight truncate">
                {isAr ? 'إعدادات مساحة العمل PromptOS' : 'PromptOS Preferences & Settings'}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {isAr
                  ? 'المظهر، اللغة، النماذج الافتراضية، والنسخ الاحتياطي المحلي'
                  : 'Appearance, language, framework presets, and local workspace backup'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Appearance & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {onToggleTheme && (
              <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {isAr ? 'المظهر' : 'Appearance'}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {theme === 'dark'
                      ? isAr
                        ? 'الوضع الداكن مفعل'
                        : 'Dark mode active'
                      : isAr
                      ? 'الوضع الفاتح مفعل'
                      : 'Light mode active'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-100 hover:border-[#E85D26] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-orange-400" />
                      <span>{isAr ? 'فاتح' : 'Light'}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" />
                      <span>{isAr ? 'داكن' : 'Dark'}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {onToggleLanguage && (
              <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {isAr ? 'لغة الواجهة' : 'Interface Language'}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {isAr ? 'العربية (من اليمين لليسار)' : 'English (LTR)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-100 hover:border-[#E85D26] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400" />
                  <span>{isAr ? 'English' : 'العربية'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Framework Defaults */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400" />
              <span>{isAr ? 'إطار العمل الافتراضي' : 'Default Prompt Architecture'}</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                { id: 'fable5', name: 'Ruben Hassid Fable 5', desc: '11-block agentic delegation' },
                { id: 'ninestep', name: '9-Step Mediation', desc: 'Causal governance & counterfactuals' },
                { id: 'gepa', name: 'GEPA Classic', desc: '6-block goal & expectation' },
                { id: 'gepaplus', name: 'GEPA⁺ Unified', desc: '8-block hybrid with reflection' },
              ].map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => setDefaultFramework(fw.id)}
                  className={`p-3 rounded-xl border text-start transition-colors cursor-pointer ${
                    defaultFramework === fw.id
                      ? 'bg-orange-50/70 border-[#E85D26] text-orange-950 dark:bg-orange-950/35 dark:border-orange-500 dark:text-orange-200'
                      : 'bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <strong className="block text-xs">{fw.name}</strong>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{fw.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Model Engine Defaults */}
          <div className="space-y-2.5">
            <label
              htmlFor="settings-default-model"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5"
            >
              <Cpu className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>{isAr ? 'النموذج الافتراضي للمقارنة' : 'Default LLM Benchmark Candidate'}</span>
            </label>
            <select
              id="settings-default-model"
              value={defaultModel}
              onChange={(e) => setDefaultModel(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#E85D26]"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fast Structured Reasoning)</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Reasoning)</option>
              <option value="claude-3.7-sonnet">Claude 3.7 Sonnet (Hybrid Thinking)</option>
              <option value="gpt-4o">OpenAI GPT-4o (Multimodal)</option>
              <option value="deepseek-r1">DeepSeek R1 (Open Reasoning)</option>
            </select>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {isAr ? 'خيارات التنفيذ والحفظ' : 'Execution & Guardrails'}
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <strong className="block text-xs text-zinc-900 dark:text-zinc-100">
                  {isAr ? 'التحقق الصارم من JSON' : 'Strict JSON Schema Validation'}
                </strong>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {isAr
                    ? 'فرض مخرجات منظمة دون تسريب تنسيق Markdown'
                    : 'Prefer structured JSON output schemas in supported studios'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={strictJson}
                onChange={(e) => setStrictJson(e.target.checked)}
                className="rounded text-[#E85D26] focus:ring-[#E85D26] w-4 h-4 shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <strong className="block text-xs text-zinc-900 dark:text-zinc-100">
                  {isAr ? 'الحفظ التلقائي لإصدارات المطالبات' : 'Auto-Save Prompt Revisions'}
                </strong>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {isAr
                    ? 'حفظ لقطات التعديل تلقائياً في المتصفح للمقارنة'
                    : 'Preserve version snapshots in browser localStorage for diff comparison'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoSaveRevisions}
                onChange={(e) => setAutoSaveRevisions(e.target.checked)}
                className="rounded text-[#E85D26] focus:ring-[#E85D26] w-4 h-4 shrink-0"
              />
            </label>
          </div>

          {/* Data & Backup Management */}
          <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{isAr ? 'البيانات والنسخ الاحتياطي' : 'Local Data & Backup'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={handleExportBackup}
                className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-600 text-zinc-800 dark:text-zinc-200 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold">
                    {isAr ? 'تصدير نسخة احتياطية كاملة' : 'Export Full Backup'}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">JSON</span>
              </button>

              {onResetTour && (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem('promptos_onboarding_completed');
                    } catch {
                      // ignore
                    }
                    onResetTour();
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-[#E85D26] text-zinc-800 dark:text-zinc-200 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-[#E85D26] dark:text-orange-400" />
                    <span className="font-semibold">
                      {isAr ? 'إعادة الجولة التعريفية' : 'Replay Feature Tour'}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400">8 Steps</span>
                </button>
              )}

              {onClearFavorites && (
                <button
                  type="button"
                  disabled={favoritesCount === 0}
                  onClick={onClearFavorites}
                  className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-rose-400 disabled:opacity-45 disabled:cursor-not-allowed text-zinc-800 dark:text-zinc-200 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span className="font-semibold">
                      {isAr ? 'مسح المحفوظات' : 'Clear Saved Favorites'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {favoritesCount}
                  </span>
                </button>
              )}

              {onClearHistory && (
                <button
                  type="button"
                  disabled={historyCount === 0}
                  onClick={onClearHistory}
                  className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-rose-400 disabled:opacity-45 disabled:cursor-not-allowed text-zinc-800 dark:text-zinc-200 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span className="font-semibold">
                      {isAr ? 'مسح سجل النشاط' : 'Clear Recent History'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {historyCount}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141211] flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {savedSuccess
              ? isAr
                ? 'تم حفظ الإعدادات بنجاح'
                : 'Settings saved locally.'
              : isAr
              ? 'تُحفظ الإعدادات محلياً في متصفحك فقط.'
              : 'Stored locally in your browser.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-[#E85D26] hover:bg-[#D14C19] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isAr ? 'حفظ' : 'Save Preferences'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
