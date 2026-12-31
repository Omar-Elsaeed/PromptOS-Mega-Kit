import React, { useEffect, useState } from 'react';
import {
  Heart,
  Clock,
  Search,
  Trash2,
  Copy,
  X,
  Play,
  Wand2,
  Download,
  FlaskConical,
} from 'lucide-react';
import { PromptItem } from '../types';

interface SavedDrawersProps {
  isOpen: boolean;
  type: 'favorites' | 'history';
  onClose: () => void;
  items: PromptItem[];
  onCopy: (text: string, title: string) => void;
  onRemoveFavorite?: (prompt: PromptItem) => void;
  onClearHistory?: () => void;
  onTestInPlayground?: (prompt: PromptItem) => void;
  onCustomizeInBuilder?: (prompt: PromptItem) => void;
  onEvaluateInLab?: (prompt: PromptItem, promptText: string) => void;
  language?: 'en' | 'ar';
}

export const SavedDrawers: React.FC<SavedDrawersProps> = ({
  isOpen,
  type,
  onClose,
  items,
  onCopy,
  onRemoveFavorite,
  onClearHistory,
  onTestInPlayground,
  onCustomizeInBuilder,
  onEvaluateInLab,
  language = 'en',
}) => {
  const [search, setSearch] = useState('');
  const isAr = language === 'ar';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isFav = type === 'favorites';
  const filtered = items.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.niche.toLowerCase().includes(search.toLowerCase()) ||
      item.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `${type}_prompts_export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-zinc-950/60 dark:bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isFav ? 'Saved Favorites' : 'Recent Activity History'}
      onClick={onClose}
    >
      <div
        className="absolute inset-y-0 end-0 max-w-full flex ps-6 sm:ps-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-screen max-w-md bg-white dark:bg-[#171514] border-s border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col text-zinc-900 dark:text-zinc-100">
          {/* Header */}
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/80 dark:bg-[#141211]">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 ${
                  isFav ? 'bg-rose-600' : 'bg-[#E85D26]'
                }`}
              >
                {isFav ? <Heart className="w-4 h-4 fill-white/20" /> : <Clock className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 truncate">
                  {isFav
                    ? isAr
                      ? 'المطالبات المحفوظة'
                      : 'Saved Favorites'
                    : isAr
                    ? 'النشاط الأخير'
                    : 'Recent Activity History'}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {isAr
                    ? `${items.length} مطالبة محفوظة محلياً`
                    : `${items.length} ${items.length === 1 ? 'prompt' : 'prompts'} stored locally`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search & Actions Bar */}
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? isFav
                      ? 'ابحث في المحفوظات...'
                      : 'ابحث في السجل...'
                    : `Search ${isFav ? 'favorites' : 'history'}...`
                }
                className="w-full ps-9 pe-4 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#E85D26] transition-colors"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
                </button>
              )}

              {!isFav && onClearHistory && items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="px-3 py-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold flex items-center gap-1.5 transition-colors ms-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مسح السجل' : 'Clear History'}</span>
                </button>
              )}
            </div>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filtered.length === 0 ? (
              <div className="py-16 text-center text-zinc-500 dark:text-zinc-400">
                <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mx-auto flex items-center justify-center text-zinc-400 mb-3">
                  {isFav ? <Heart className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  {isAr
                    ? isFav
                      ? 'لا توجد مطالبات محفوظة'
                      : 'لا يوجد نشاط مسجل بعد'
                    : `No ${isFav ? 'favorites' : 'history items'} found`}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto leading-relaxed">
                  {isFav
                    ? isAr
                      ? 'اضغط على زر الحفظ في أي بطاقة مطالبة لإضافتها هنا للوصول السريع.'
                      : 'Click Save on any prompt card to bookmark it for quick access across sessions.'
                    : isAr
                    ? 'ستظهر المطالبات التي تفتحها أو تنسخها تلقائياً هنا.'
                    : 'Prompts you open, copy, customize, or test automatically appear here.'}
                </p>
              </div>
            ) : (
              filtered.map((item) => {
                const textPayload = item.fable || item.gepa || item.prompt;
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-[#E85D26] dark:text-orange-400 block truncate">
                          {item.niche}
                        </span>
                        <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 mt-0.5">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                          {item.role}
                        </p>
                      </div>

                      {isFav && onRemoveFavorite && (
                        <button
                          type="button"
                          onClick={() => onRemoveFavorite(item)}
                          className="text-rose-500 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 cursor-pointer"
                          title="Remove from favorites"
                          aria-label={`Remove ${item.title} from favorites`}
                        >
                          <Heart className="w-4 h-4 fill-rose-500" />
                        </button>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-zinc-100 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => onCopy(textPayload, item.title)}
                        className="flex-1 min-w-[72px] py-1.5 px-2.5 rounded-lg bg-[#E85D26] hover:bg-[#D14C19] text-white font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </button>

                      {onEvaluateInLab && (
                        <button
                          type="button"
                          onClick={() => {
                            onEvaluateInLab(item, textPayload);
                            onClose();
                          }}
                          className="py-1.5 px-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                          title="Evaluate in LLM Evaluation Lab"
                        >
                          <FlaskConical className="w-3 h-3" />
                          <span>{isAr ? 'تقييم' : 'Eval Lab'}</span>
                        </button>
                      )}

                      {onTestInPlayground && (
                        <button
                          type="button"
                          onClick={() => {
                            onTestInPlayground(item);
                            onClose();
                          }}
                          className="py-1.5 px-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                          title="Test in Agent Playground"
                        >
                          <Play className="w-3 h-3" />
                          <span>{isAr ? 'تجربة' : 'Test'}</span>
                        </button>
                      )}

                      {onCustomizeInBuilder && (
                        <button
                          type="button"
                          onClick={() => {
                            onCustomizeInBuilder(item);
                            onClose();
                          }}
                          className="py-1.5 px-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                          title="Customize in Smart Builder"
                        >
                          <Wand2 className="w-3 h-3" />
                          <span>{isAr ? 'بناء' : 'Builder'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
