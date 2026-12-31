import React, { useState, useEffect, lazy, Suspense } from 'react';
import { TabType, PromptItem } from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { Sidebar } from './components/Sidebar';
import { BreadcrumbNav } from './components/BreadcrumbNav';
import { CheckCircle2 } from 'lucide-react';
import type { PromptToSkillPayload } from './components/ClaudeSkillStudio';
import type { EvalLabQualityDraft } from './components/eval-lab/LLMEvaluationLab';
import type { EvalLabSection } from './types/evalLab';
import { SkeletonLine, WorkspaceErrorBoundary } from './components/ui/DesignSystem';
import { Analytics } from '@vercel/analytics/react';

// Code-split all 20 workspaces so initial JS shell stays lean (~60 kB) and deep-links (/?tab=...) never download unrelated datasets
const PromptLibrary = lazy(() => import('./components/PromptLibrary').then((m) => ({ default: m.PromptLibrary })));
const Fable5Guide = lazy(() => import('./components/Fable5Guide').then((m) => ({ default: m.Fable5Guide })));
const LangChainStudio = lazy(() => import('./components/LangChainStudio').then((m) => ({ default: m.LangChainStudio })));
const CrewAIStudio = lazy(() => import('./components/CrewAIStudio').then((m) => ({ default: m.CrewAIStudio })));
const EvalsStudio = lazy(() => import('./components/EvalsStudio').then((m) => ({ default: m.EvalsStudio })));
const FineTuningStudio = lazy(() => import('./components/FineTuningStudio').then((m) => ({ default: m.FineTuningStudio })));
const AutomationBuilder = lazy(() => import('./components/AutomationBuilder').then((m) => ({ default: m.AutomationBuilder })));
const AgentBlueprintBuilder = lazy(() => import('./components/AgentBlueprintBuilder').then((m) => ({ default: m.AgentBlueprintBuilder })));
const ClaudeSkillStudio = lazy(() => import('./components/ClaudeSkillStudio').then((m) => ({ default: m.ClaudeSkillStudio })));
const ModelCompareStudio = lazy(() => import('./components/ModelCompareStudio').then((m) => ({ default: m.ModelCompareStudio })));
const AgentPlayground = lazy(() => import('./components/AgentPlayground').then((m) => ({ default: m.AgentPlayground })));
const CommunityHub = lazy(() => import('./components/CommunityHub').then((m) => ({ default: m.CommunityHub })));
const KnowledgePortal = lazy(() => import('./components/KnowledgePortal').then((m) => ({ default: m.KnowledgePortal })));
const PromptStore = lazy(() => import('./components/PromptStore').then((m) => ({ default: m.PromptStore })));
const StrategicBlueprint = lazy(() => import('./components/StrategicBlueprint').then((m) => ({ default: m.StrategicBlueprint })));
const SmartBuilderWizard = lazy(() => import('./components/SmartBuilderWizard').then((m) => ({ default: m.SmartBuilderWizard })));
const BedrockAgentStudio = lazy(() => import('./components/BedrockAgentStudio').then((m) => ({ default: m.BedrockAgentStudio })));
const CarouselStudio = lazy(() => import('./components/CarouselStudio').then((m) => ({ default: m.CarouselStudio })));
const GrowthUpgradeHub = lazy(() => import('./components/GrowthUpgradeHub').then((m) => ({ default: m.GrowthUpgradeHub })));
const LLMEvaluationLab = lazy(() =>
  import('./components/eval-lab/LLMEvaluationLab').then((m) => ({ default: m.LLMEvaluationLab }))
);

// Code-split secondary drawers and modals (mounted only when opened)
const SavedDrawers = lazy(() => import('./components/SavedDrawers').then((m) => ({ default: m.SavedDrawers })));
const OnboardingTour = lazy(() => import('./components/OnboardingTour').then((m) => ({ default: m.OnboardingTour })));
const AnalyzeWebsiteModal = lazy(() =>
  import('./components/AnalyzeWebsiteModal').then((m) => ({ default: m.AnalyzeWebsiteModal }))
);
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
const CommandPalette = lazy(() => import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })));

const VALID_TABS: TabType[] = [
  'library', 'fable5', 'builder', 'bedrock', 'langchain', 'crewai',
  'evals', 'eval-lab', 'finetuning', 'automation', 'agents', 'skills', 'compare',
  'playground', 'community', 'knowledge', 'store', 'blueprint', 'carousel', 'growth'
];

const WorkspaceLoadingFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5" role="status" aria-label="Loading workspace">
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] p-6 space-y-3">
      <SkeletonLine className="w-40 h-4" />
      <SkeletonLine className="w-2/3 h-6" />
      <SkeletonLine className="w-full max-w-xl h-3.5" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] p-5 space-y-3">
        <SkeletonLine className="w-24 h-4" />
        <SkeletonLine className="w-full h-16" />
      </div>
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] p-5 space-y-3">
        <SkeletonLine className="w-28 h-4" />
        <SkeletonLine className="w-full h-16" />
      </div>
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] p-5 space-y-3">
        <SkeletonLine className="w-20 h-4" />
        <SkeletonLine className="w-full h-16" />
      </div>
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    try {
      const searchParam = new URLSearchParams(window.location.search).get('tab');
      if (searchParam && VALID_TABS.includes(searchParam as TabType)) {
        return searchParam as TabType;
      }
      const pathParam = window.location.pathname.replace(/^\/+|\/+$/g, '');
      if (pathParam && VALID_TABS.includes(pathParam as TabType)) {
        return pathParam as TabType;
      }
    } catch {
      // Fallback to library
    }
    return 'library';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('promptos_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [language, setLanguage] = useState<'en' | 'ar'>(() => {
    try {
      const savedLang = localStorage.getItem('promptos_language');
      if (savedLang === 'ar' || savedLang === 'en') return savedLang;
      const evalSettingsRaw = localStorage.getItem('promptos_eval_lab_settings_v1');
      if (evalSettingsRaw) {
        const parsed = JSON.parse(evalSettingsRaw);
        if (parsed?.language === 'ar' || parsed?.language === 'en') return parsed.language;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  // Favorites & History state
  const [favorites, setFavorites] = useState<PromptItem[]>(() => {
    try {
      const saved = localStorage.getItem('ai_precision_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [history, setHistory] = useState<PromptItem[]>(() => {
    try {
      const saved = localStorage.getItem('ai_precision_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Drawer state
  const [savedDrawerType, setSavedDrawerType] = useState<'favorites' | 'history' | null>(null);

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Cross-component handoff states
  const [targetPromptForPlayground, setTargetPromptForPlayground] = useState<PromptItem | null>(null);
  const [targetPromptForSkill, setTargetPromptForSkill] = useState<PromptToSkillPayload | null>(null);
  const [targetSkillId, setTargetSkillId] = useState<string | undefined>(undefined);
  const [builderInitialNiche, setBuilderInitialNiche] = useState<string>('AI Engineering');
  const [builderMode, setBuilderMode] = useState<'quick' | 'pro'>('quick');
  const [evalLabSection, setEvalLabSection] = useState<EvalLabSection>('dashboard');
  const [evalLabQualityDraft, setEvalLabQualityDraft] = useState<EvalLabQualityDraft | null>(null);
  const [focusLibraryPromptId, setFocusLibraryPromptId] = useState<string | null>(null);

  // Global search & command palette state
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [selectedLibraryNiche, setSelectedLibraryNiche] = useState<string>('all');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Onboarding Feature Tour Modal state (opt-in rather than interrupting first-time load)
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Floating Quick Action Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAnalyzeWebsiteOpen, setIsAnalyzeWebsiteOpen] = useState(false);

  // Sidebar state (mobile slide-over & desktop collapse)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Global Cmd+K / Ctrl+K listener for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync theme with document element & persist
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('promptos_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Sync global language + RTL/LTR direction across entire workspace and Eval Lab settings
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    try {
      localStorage.setItem('promptos_language', language);
      const raw = localStorage.getItem('promptos_eval_lab_settings_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.language !== language) {
          localStorage.setItem(
            'promptos_eval_lab_settings_v1',
            JSON.stringify({ ...parsed, language })
          );
        }
      }
    } catch {
      // ignore
    }
  }, [language]);

  // Sync activeTab with URL history
  useEffect(() => {
    try {
      const currentUrl = new URL(window.location.href);
      if (activeTab === 'library') {
        currentUrl.searchParams.delete('tab');
      } else {
        currentUrl.searchParams.set('tab', activeTab);
      }
      window.history.replaceState({ tab: activeTab }, '', currentUrl.pathname + currentUrl.search);
    } catch (e) {
      console.error(e);
    }
  }, [activeTab]);

  // Listen to popstate (back/forward navigation)
  useEffect(() => {
    const handlePopState = () => {
      const searchParam = new URLSearchParams(window.location.search).get('tab');
      if (searchParam && VALID_TABS.includes(searchParam as TabType)) {
        setActiveTab(searchParam as TabType);
        return;
      }
      const pathParam = window.location.pathname.replace(/^\/+|\/+$/g, '');
      if (pathParam && VALID_TABS.includes(pathParam as TabType)) {
        setActiveTab(pathParam as TabType);
        return;
      }
      setActiveTab('library');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('ai_precision_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.error(e);
    }
  }, [favorites]);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('ai_precision_history', JSON.stringify(history.slice(0, 50)));
    } catch (e) {
      console.error(e);
    }
  }, [history]);

  // Toast trigger
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleToggleLanguage = () => {
    const next = language === 'en' ? 'ar' : 'en';
    setLanguage(next);
    showToast(next === 'ar' ? 'تم التبديل إلى العربية (RTL)' : 'Switched interface to English (LTR)');
  };

  const handleCopy = async (text: string, title: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    showToast(`Copied: ${title}`);
  };

  const toggleFavorite = (prompt: PromptItem) => {
    setFavorites((prev) => {
      const exists = prev.some((p) => p.id === prompt.id);
      if (exists) {
        showToast(`Removed from Saved: ${prompt.title}`);
        return prev.filter((p) => p.id !== prompt.id);
      } else {
        showToast(`Saved to Favorites: ${prompt.title}`);
        return [prompt, ...prev];
      }
    });
  };

  const isFavorite = (id: string) => favorites.some((p) => p.id === id);

  const addToHistory = (prompt: PromptItem) => {
    setHistory((prev) => {
      const filtered = prev.filter((p) => p.id !== prompt.id);
      return [prompt, ...filtered];
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Recent history cleared');
  };

  const handleOpenAndExpandPrompt = (prompt: PromptItem) => {
    setGlobalSearchQuery(prompt.title);
    setFocusLibraryPromptId(prompt.id);
    setActiveTab('library');
    setTimeout(() => {
      const el = document.getElementById('library-search-input') || document.getElementById('prompt-library-grid');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Cross-Navigation handlers
  const handleCustomizeInBuilder = (prompt: PromptItem) => {
    setBuilderInitialNiche(prompt.niche);
    setBuilderMode('quick');
    setActiveTab('builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseInAutomation = (_prompt: PromptItem) => {
    setActiveTab('automation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestInPlayground = (prompt: PromptItem) => {
    setTargetPromptForPlayground(prompt);
    setActiveTab('playground');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSkill = (skillId: string) => {
    setTargetSkillId(skillId);
    setActiveTab('skills');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateSkillFromPrompt = (payload: PromptToSkillPayload) => {
    setTargetPromptForSkill(payload);
    setActiveTab('skills');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEvaluatePromptInLab = (prompt: PromptItem, promptText: string) => {
    setEvalLabQualityDraft({
      id: `${prompt.id}-${Date.now()}`,
      question: `${prompt.title} (${prompt.niche} · ${prompt.role})`,
      instructions: promptText,
    });
    setEvalLabSection('quality');
    setActiveTab('eval-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Loaded "${prompt.title}" into LLM Evaluation Lab`);
  };

  const handleOpenEvalLabSection = (section: EvalLabSection) => {
    setEvalLabSection(section);
    setActiveTab('eval-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#fafaf9] dark:bg-[#0c0a09] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200 selection:bg-orange-500/20 selection:text-orange-900 dark:selection:text-orange-200 overflow-x-clip"
    >
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab as TabType);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleSidebar={() => {
          if (window.innerWidth < 1024) {
            setIsSidebarOpen(!isSidebarOpen);
          } else {
            setIsSidebarCollapsed(!isSidebarCollapsed);
          }
        }}
        isSidebarOpen={isSidebarOpen}
        favoritesCount={favorites.length}
        historyCount={history.length}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        onOpenFavorites={() => setSavedDrawerType('favorites')}
        onOpenHistory={() => setSavedDrawerType('history')}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onStartTour={() => setIsTourOpen(true)}
        onOpenTour={() => setIsTourOpen(true)}
        searchQuery={globalSearchQuery}
        onSearchChange={setGlobalSearchQuery}
        onSelectPrompt={handleOpenAndExpandPrompt}
        onCopy={handleCopy}
        onTestInPlayground={handleTestInPlayground}
      />

      {/* Main Content Layout with Sidebar Navigation */}
      <div className="flex-1 flex w-full relative min-w-0">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab as TabType);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onStartTour={() => setIsTourOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenAnalyzeWebsite={() => setIsAnalyzeWebsiteOpen(true)}
          onNewAgentBlueprint={() => {
            setActiveTab('agents');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          favoritesCount={favorites.length}
          historyCount={history.length}
          language={language}
        />

        {/* Center / Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Breadcrumb Navigation Trail */}
          <BreadcrumbNav
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            builderMode={builderMode}
            builderNiche={builderInitialNiche}
            targetSkillId={targetSkillId}
            searchQuery={globalSearchQuery}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenTour={() => setIsTourOpen(true)}
            onCopyNotice={(msg) => showToast(msg)}
            language={language}
          />

          <main className="flex-1 min-w-0 promptos-studio-canvas">
            <WorkspaceErrorBoundary resetKey={activeTab}>
              {/* Primary Workspace: Hero paints immediately while PromptLibrary loads in its own split chunk */}
              {activeTab === 'library' && (
                <>
                  <Hero
                    onQuickStart={() => {
                      setBuilderMode('quick');
                      setActiveTab('builder');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onExploreFable5={() => {
                      setActiveTab('fable5');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenEvalLab={() => handleOpenEvalLabSection('dashboard')}
                    onOpenEvalHistory={() => handleOpenEvalLabSection('history')}
                    onOpenTour={() => setIsTourOpen(true)}
                    onOpenGrowth={() => {
                      setActiveTab('growth');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onSelectNiche={(niche) => {
                      setSelectedLibraryNiche(niche);
                      const el = document.getElementById('library-search-input');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    onOpenFavorites={() => setSavedDrawerType('favorites')}
                    onOpenHistory={() => setSavedDrawerType('history')}
                    onSelectRecentPrompt={handleOpenAndExpandPrompt}
                    favoritesCount={favorites.length}
                    recentPrompts={history}
                    language={language}
                  />
                  <Suspense fallback={<WorkspaceLoadingFallback />}>
                    <PromptLibrary
                      onCopy={handleCopy}
                      onSaveFavorite={toggleFavorite}
                      isFavorite={isFavorite}
                      onAddToHistory={addToHistory}
                      onCustomizeInBuilder={handleCustomizeInBuilder}
                      onUseInAutomation={handleUseInAutomation}
                      onTestInPlayground={handleTestInPlayground}
                      onSelectSkill={handleSelectSkill}
                      onGenerateSkill={handleGenerateSkillFromPrompt}
                      onEvaluateInLab={handleEvaluatePromptInLab}
                      searchQuery={globalSearchQuery}
                      onSearchChange={setGlobalSearchQuery}
                      selectedNiche={selectedLibraryNiche}
                      onSelectNiche={setSelectedLibraryNiche}
                      focusPromptId={focusLibraryPromptId}
                      onConsumeFocusPrompt={() => setFocusLibraryPromptId(null)}
                      language={language}
                      onNavigateToFineTuning={() => {
                        setActiveTab('finetuning');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  </Suspense>
                </>
              )}

              {/* Code-split Secondary Workspaces */}
              {activeTab !== 'library' && (
                <Suspense fallback={<WorkspaceLoadingFallback />}>
                {activeTab === 'fable5' && (
                  <Fable5Guide
                    onOpenQuickBuild={() => {
                      setBuilderMode('quick');
                      setActiveTab('builder');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenProBuild={() => {
                      setBuilderMode('pro');
                      setActiveTab('builder');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onCopy={handleCopy}
                  />
                )}

                {activeTab === 'builder' && (
                  <SmartBuilderWizard
                    onCopy={handleCopy}
                    initialNiche={builderInitialNiche}
                    initialMode={builderMode}
                    onOpenTour={() => setIsTourOpen(true)}
                  />
                )}

                {activeTab === 'bedrock' && <BedrockAgentStudio onCopy={handleCopy} />}
                {activeTab === 'langchain' && <LangChainStudio onCopy={handleCopy} />}
                {activeTab === 'crewai' && <CrewAIStudio onCopy={handleCopy} />}
                {activeTab === 'evals' && <EvalsStudio onCopy={handleCopy} />}
                {activeTab === 'eval-lab' && (
                  <div className="px-4 sm:px-6 py-6">
                    <LLMEvaluationLab
                      onCopy={(text) => handleCopy(text, 'Evaluation Report')}
                      initialSection={evalLabSection}
                      initialQualityDraft={evalLabQualityDraft}
                      onConsumeQualityDraft={() => setEvalLabQualityDraft(null)}
                      language={language}
                      onLanguageChange={setLanguage}
                    />
                  </div>
                )}
                {activeTab === 'finetuning' && <FineTuningStudio onCopy={handleCopy} />}
                {activeTab === 'automation' && <AutomationBuilder onCopy={handleCopy} />}
                {activeTab === 'agents' && <AgentBlueprintBuilder onCopy={handleCopy} />}
                {activeTab === 'skills' && (
                  <ClaudeSkillStudio
                    onCopy={handleCopy}
                    onNotify={showToast}
                    initialSkillId={targetSkillId}
                    initialPrompt={targetPromptForSkill}
                    onClearInitialPrompt={() => setTargetPromptForSkill(null)}
                  />
                )}
                {activeTab === 'compare' && (
                  <ModelCompareStudio
                    onCopy={handleCopy}
                    onOpenTour={() => setIsTourOpen(true)}
                  />
                )}
                {activeTab === 'playground' && (
                  <AgentPlayground onCopy={handleCopy} initialPrompt={targetPromptForPlayground} />
                )}
                {activeTab === 'community' && <CommunityHub onCopy={handleCopy} />}
                {activeTab === 'knowledge' && <KnowledgePortal onCopy={handleCopy} />}
                {activeTab === 'store' && <PromptStore onCopy={handleCopy} />}
                {activeTab === 'blueprint' && (
                  <StrategicBlueprint
                    onCopy={handleCopy}
                    onOpenGrowth={() => {
                      setActiveTab('growth');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                )}
                {activeTab === 'carousel' && <CarouselStudio onCopy={handleCopy} />}
                {activeTab === 'growth' && <GrowthUpgradeHub onCopy={handleCopy} />}
              </Suspense>
            )}
            </WorkspaceErrorBoundary>
          </main>

          {/* Footer */}
          <Footer
            language={language}
            onNavigate={(tab) => {
              setActiveTab(tab as TabType);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      </div>

      {/* Lazy-Loaded Drawers & Modals */}
      <Suspense fallback={null}>
        {savedDrawerType !== null && (
          <SavedDrawers
            isOpen={true}
            type={savedDrawerType}
            onClose={() => setSavedDrawerType(null)}
            items={savedDrawerType === 'favorites' ? favorites : history}
            onCopy={handleCopy}
            onRemoveFavorite={toggleFavorite}
            onClearHistory={handleClearHistory}
            onTestInPlayground={handleTestInPlayground}
            onCustomizeInBuilder={handleCustomizeInBuilder}
            onEvaluateInLab={handleEvaluatePromptInLab}
            language={language}
          />
        )}

        {isTourOpen && (
          <OnboardingTour
            isOpen={isTourOpen}
            onClose={() => setIsTourOpen(false)}
            onNavigateToTab={(tab) => {
              setActiveTab(tab as TabType);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {isAnalyzeWebsiteOpen && (
          <AnalyzeWebsiteModal
            isOpen={isAnalyzeWebsiteOpen}
            onClose={() => setIsAnalyzeWebsiteOpen(false)}
            onCustomizeInBuilder={(prompt) => {
              handleCustomizeInBuilder({
                id: 'analyzed-website-intel',
                title: 'Website Intelligence & Reverse-Engineered Prompt',
                niche: 'Software Architecture',
                role: 'Principal Platform Architect',
                difficulty: 'Expert',
                framework: 'Ruben Fable 5',
                downloads: 1,
                price: 0,
                icon: '🌐',
                prompt,
              });
            }}
            onCopy={handleCopy}
          />
        )}

        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            theme={theme}
            onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            language={language}
            onToggleLanguage={handleToggleLanguage}
            onResetTour={() => setIsTourOpen(true)}
            onClearHistory={handleClearHistory}
            onClearFavorites={() => {
              setFavorites([]);
              try {
                localStorage.setItem('ai_precision_favorites', '[]');
              } catch (e) {
                console.error(e);
              }
              showToast('Saved favorites cleared');
            }}
            favoritesCount={favorites.length}
            historyCount={history.length}
          />
        )}

        {isCommandPaletteOpen && (
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            activeTab={activeTab}
            theme={theme}
            onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            language={language}
            onToggleLanguage={handleToggleLanguage}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenEvalLabSection={handleOpenEvalLabSection}
            onOpenFavorites={() => setSavedDrawerType('favorites')}
            onOpenHistory={() => setSavedDrawerType('history')}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenTour={() => setIsTourOpen(true)}
            onSelectPrompt={handleOpenAndExpandPrompt}
            onCopy={handleCopy}
            onTestInPlayground={handleTestInPlayground}
            onEvaluatePrompt={handleEvaluatePromptInLab}
          />
        )}
      </Suspense>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 end-6 z-50">
          <div className="px-4 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold shadow-xl flex items-center gap-2.5 border border-zinc-800 dark:border-zinc-200">
            <CheckCircle2 className="w-4 h-4 text-[#E85D26] shrink-0" />
            <span className="truncate max-w-xs sm:max-w-sm">{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Vercel Analytics */}
      <Analytics />
    </div>
  );
}
