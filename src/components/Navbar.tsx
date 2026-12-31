import React from 'react';
import {
  Clock,
  FlaskConical,
  Heart,
  Languages,
  Moon,
  PanelLeft,
  Search,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import { PromptItem } from '../types';
import { KbdShortcut } from './ui/DesignSystem';

export interface NavbarProps {
  activeTab: string;
  setActiveTab?: (tab: string) => void;
  onSelectTab?: (tab: string) => void;
  darkMode?: boolean;
  setDarkMode?: (val: boolean) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  language?: 'en' | 'ar';
  onToggleLanguage?: () => void;
  onOpenSettings?: () => void;
  onStartTour?: () => void;
  onOpenTour?: () => void;
  onOpenFavorites?: () => void;
  onOpenHistory?: () => void;
  onOpenCommandPalette?: () => void;
  favoritesCount: number;
  historyCount: number;
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onSelectPrompt?: (prompt: PromptItem) => void;
  onCopy?: (text: string, title: string) => void;
  onTestInPlayground?: (prompt: PromptItem) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onSelectTab,
  darkMode,
  setDarkMode,
  theme,
  onToggleTheme,
  language = 'en',
  onToggleLanguage,
  onOpenFavorites,
  onOpenHistory,
  onOpenSettings,
  onOpenCommandPalette,
  favoritesCount,
  historyCount,
  onToggleSidebar,
  isSidebarOpen,
  searchQuery,
}) => {
  const isAr = language === 'ar';

  const handleSelectTab = (tab: string) => {
    if (onSelectTab) onSelectTab(tab);
    else if (setActiveTab) setActiveTab(tab);
  };

  const isDark = theme ? theme === 'dark' : darkMode ?? false;
  const toggleDark = () => {
    if (onToggleTheme) onToggleTheme();
    else if (setDarkMode) setDarkMode(!isDark);
  };

  return (
    <header className="sticky top-0 z-40 w-full h-14 border-b border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-[#141211]/95 backdrop-blur-md transition-colors">
      <div className="w-full h-full px-2.5 sm:px-5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Start: Sidebar Toggle + Clean Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className={`h-9 w-9 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
                isSidebarOpen
                  ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100'
                  : 'bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
              title={isAr ? 'فتح أو إغلاق القائمة الجانبية' : 'Toggle navigation sidebar'}
              aria-label={isAr ? 'فتح أو إغلاق القائمة الجانبية' : 'Toggle navigation sidebar'}
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelectTab('library')}
            className="flex items-center gap-2 shrink-0 cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-[#E85D26] flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50 hidden xs:inline sm:inline">
              Prompt<span className="text-[#E85D26] dark:text-orange-400">OS</span>
            </span>
          </button>
        </div>

        {/* Center: Global Command & Prompt Search Trigger */}
        <button
          type="button"
          onClick={() => onOpenCommandPalette?.()}
          className="flex-1 max-w-md h-9 px-2.5 sm:px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/90 hover:border-zinc-300 dark:hover:border-zinc-700 text-start flex items-center justify-between gap-2 transition-colors cursor-pointer min-w-0"
          aria-label={isAr ? 'فتح لوحة الأوامر والبحث' : 'Open command palette and search'}
        >
          <span className="flex items-center gap-2 min-w-0 text-xs text-zinc-500 dark:text-zinc-400 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {searchQuery?.trim()
                ? isAr
                  ? `بحث: "${searchQuery}"`
                  : `Searching "${searchQuery}"...`
                : isAr
                ? 'ابحث في المطالبات أو الأدوات...'
                : 'Search prompts, workspaces, or actions...'}
            </span>
          </span>
          <KbdShortcut className="hidden sm:inline-flex shrink-0">⌘K</KbdShortcut>
        </button>

        {/* End: Concise High-Signal Workspace Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Quick Switch to LLM Evaluation Lab */}
          <button
            type="button"
            onClick={() => handleSelectTab('eval-lab')}
            className={`hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'eval-lab'
                ? 'bg-[#E85D26] text-white border-[#E85D26]'
                : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 shrink-0" />
            <span>{isAr ? 'مختبر التقييم' : 'Eval Lab'}</span>
          </button>

          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              className="h-9 px-2 rounded-lg text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer shrink-0"
              title={isAr ? 'Switch interface to English' : 'التبديل إلى اللغة العربية'}
              aria-label={isAr ? 'Switch interface to English' : 'Switch interface to Arabic'}
            >
              <Languages className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400 shrink-0" />
              <span className="hidden sm:inline">{isAr ? 'EN' : 'عربي'}</span>
            </button>
          )}

          {onOpenFavorites && (
            <button
              type="button"
              onClick={onOpenFavorites}
              className="relative h-9 px-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center gap-1 cursor-pointer"
              title={isAr ? 'المطالبات المحفوظة' : 'Saved Prompts'}
              aria-label={isAr ? 'المطالبات المحفوظة' : 'Saved Prompts'}
            >
              <Heart className="w-4 h-4" />
              {favoritesCount > 0 && (
                <span className="text-[11px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                  {favoritesCount > 99 ? '99+' : favoritesCount}
                </span>
              )}
            </button>
          )}

          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="hidden sm:flex relative h-9 px-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors items-center gap-1 cursor-pointer"
              title={isAr ? 'النشاط الأخير' : 'Recent Activity'}
              aria-label={isAr ? 'النشاط الأخير' : 'Recent Activity'}
            >
              <Clock className="w-4 h-4" />
              {historyCount > 0 && (
                <span className="text-[11px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                  {historyCount > 99 ? '99+' : historyCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={toggleDark}
            className="h-9 w-9 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-center cursor-pointer"
            title={
              isDark
                ? isAr
                  ? 'التبديل إلى الوضع الفاتح'
                  : 'Switch to Light Mode'
                : isAr
                ? 'التبديل إلى الوضع الداكن'
                : 'Switch to Dark Mode'
            }
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4 text-orange-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="h-9 w-9 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-center cursor-pointer"
              title={isAr ? 'إعدادات مساحة العمل' : 'Workspace Settings'}
              aria-label={isAr ? 'إعدادات مساحة العمل' : 'Workspace Settings'}
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
