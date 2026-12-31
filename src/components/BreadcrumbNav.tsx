import React, { useState } from 'react';
import {
  Home,
  ChevronRight,
  Wand2,
  BookOpen,
  Flame,
  Cloud,
  Layers,
  Users2,
  Stethoscope,
  Code2,
  Scale,
  FlaskConical,
  SlidersHorizontal,
  Bot,
  Zap,
  Globe,
  FileText,
  ShoppingBag,
  HelpCircle,
  Copy,
  Check,
  Sparkles,
  Compass,
  Sliders,
  Share2,
  Smartphone,
  TrendingUp
} from 'lucide-react';
import { TabType } from '../types';

interface BreadcrumbNavProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  builderMode?: 'quick' | 'pro';
  builderNiche?: string;
  targetSkillId?: string;
  searchQuery?: string;
  onOpenSettings?: () => void;
  onOpenTour?: () => void;
  onCopyNotice?: (msg: string) => void;
  language?: 'en' | 'ar';
}

interface TabMeta {
  categoryId: string;
  categoryLabel: string;
  categoryIcon: any;
  label: string;
  icon: any;
  badge?: string;
  subCategoryDefault: string;
}

const TAB_METADATA: Record<TabType, TabMeta> = {
  library: {
    categoryId: 'synthesis',
    categoryLabel: 'Prompt Synthesis',
    categoryIcon: Wand2,
    label: 'Prompts Vault',
    icon: BookOpen,
    badge: '150K',
    subCategoryDefault: '300 Niches · 20 Sections · 2,400+ Roles'
  },
  builder: {
    categoryId: 'synthesis',
    categoryLabel: 'Prompt Synthesis',
    categoryIcon: Wand2,
    label: 'Smart Wizard',
    icon: Wand2,
    badge: 'PRO',
    subCategoryDefault: '11-Block Calibrator'
  },
  fable5: {
    categoryId: 'synthesis',
    categoryLabel: 'Prompt Synthesis',
    categoryIcon: Wand2,
    label: 'Fable 5 Anatomy',
    icon: Flame,
    badge: '11-BLOCK',
    subCategoryDefault: 'Delegation Architecture'
  },
  bedrock: {
    categoryId: 'agentic',
    categoryLabel: 'Agentic Frameworks',
    categoryIcon: Cloud,
    label: 'Bedrock Agents',
    icon: Cloud,
    badge: 'AWS',
    subCategoryDefault: 'Action Groups & OpenAPI'
  },
  langchain: {
    categoryId: 'agentic',
    categoryLabel: 'Agentic Frameworks',
    categoryIcon: Cloud,
    label: 'LangChain Studio',
    icon: Layers,
    subCategoryDefault: 'LCEL & Composable Chains'
  },
  crewai: {
    categoryId: 'agentic',
    categoryLabel: 'Agentic Frameworks',
    categoryIcon: Cloud,
    label: 'CrewAI Studio',
    icon: Users2,
    subCategoryDefault: 'Autonomous Multi-Agent Crews'
  },
  agents: {
    categoryId: 'agentic',
    categoryLabel: 'Agentic Frameworks',
    categoryIcon: Cloud,
    label: 'Agent Blueprint',
    icon: Stethoscope,
    badge: 'DNS-AID',
    subCategoryDefault: 'WebMCP & Orchestration'
  },
  skills: {
    categoryId: 'agentic',
    categoryLabel: 'Agentic Frameworks',
    categoryIcon: Cloud,
    label: 'Claude Skills',
    icon: Code2,
    subCategoryDefault: 'Custom Tools & XML Schema'
  },
  compare: {
    categoryId: 'reasoning',
    categoryLabel: 'AI Arena & Evals',
    categoryIcon: Scale,
    label: 'Model Arena',
    icon: Scale,
    badge: 'LIVE',
    subCategoryDefault: 'Concurrent LLM Benchmark'
  },
  'eval-lab': {
    categoryId: 'reasoning',
    categoryLabel: 'AI Arena & Evals',
    categoryIcon: Scale,
    label: 'LLM Evaluation Lab',
    icon: FlaskConical,
    badge: 'LAB',
    subCategoryDefault: 'Quality · Fact-Check · Pairwise · Robustness · Datasets'
  },
  evals: {
    categoryId: 'reasoning',
    categoryLabel: 'AI Arena & Evals',
    categoryIcon: Scale,
    label: 'Evals & Metrics',
    icon: FlaskConical,
    subCategoryDefault: 'DeepEval & Promptfoo Scoring'
  },
  finetuning: {
    categoryId: 'reasoning',
    categoryLabel: 'AI Arena & Evals',
    categoryIcon: Scale,
    label: 'Fine-Tuning Studio',
    icon: SlidersHorizontal,
    subCategoryDefault: 'Synthetic JSONL Generator'
  },
  playground: {
    categoryId: 'reasoning',
    categoryLabel: 'AI Arena & Evals',
    categoryIcon: Scale,
    label: 'Agent Playground',
    icon: Bot,
    subCategoryDefault: 'Interactive Sandbox'
  },
  automation: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: 'Automations',
    icon: Zap,
    subCategoryDefault: 'n8n & Webhook Workflows'
  },
  community: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: 'Community Hub',
    icon: Globe,
    subCategoryDefault: 'Shared Prompt Recipes'
  },
  knowledge: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: 'Knowledge Portal',
    icon: FileText,
    subCategoryDefault: 'Framework Docs & Research'
  },
  store: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: 'Prompt Store',
    icon: ShoppingBag,
    subCategoryDefault: 'Enterprise Packages'
  },
  blueprint: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: 'Strategic Blueprint',
    icon: HelpCircle,
    subCategoryDefault: 'AI Adoption Roadmap'
  },
  carousel: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: 'Viral Carousels',
    icon: Smartphone,
    subCategoryDefault: '1080×1080 Slide Designer'
  },
  growth: {
    categoryId: 'ecosystem',
    categoryLabel: 'Ecosystem & Ops',
    categoryIcon: Globe,
    label: '3-Path Growth Engine',
    icon: TrendingUp,
    badge: '$50K',
    subCategoryDefault: 'AI Customizer · Weekly Drops · 6+ Platforms'
  }
};

const SIBLING_TABS: Record<string, { id: TabType; label: string }[]> = {
  synthesis: [
    { id: 'library', label: 'Prompts Vault' },
    { id: 'builder', label: 'Smart Wizard' },
    { id: 'fable5', label: 'Fable 5 Anatomy' }
  ],
  agentic: [
    { id: 'bedrock', label: 'Bedrock Agents' },
    { id: 'langchain', label: 'LangChain Studio' },
    { id: 'crewai', label: 'CrewAI Studio' },
    { id: 'agents', label: 'Agent Blueprint' },
    { id: 'skills', label: 'Claude Skills' }
  ],
  reasoning: [
    { id: 'eval-lab', label: 'LLM Evaluation Lab' },
    { id: 'compare', label: 'Model Arena' },
    { id: 'evals', label: 'Evals & Metrics' },
    { id: 'finetuning', label: 'Fine-Tuning Studio' },
    { id: 'playground', label: 'Agent Playground' }
  ],
  ecosystem: [
    { id: 'growth', label: '3-Path Growth Engine' },
    { id: 'automation', label: 'Automations' },
    { id: 'community', label: 'Community Hub' },
    { id: 'knowledge', label: 'Knowledge Portal' },
    { id: 'store', label: 'Prompt Store' },
    { id: 'blueprint', label: 'Strategic Blueprint' },
    { id: 'carousel', label: 'Viral Carousels' }
  ]
};

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  activeTab,
  onSelectTab,
  builderMode = 'quick',
  builderNiche = 'AI Engineering',
  targetSkillId,
  searchQuery = '',
  onOpenSettings,
  onOpenTour,
  onCopyNotice,
  language = 'en',
}) => {
  const isAr = language === 'ar';
  const [copiedShare, setCopiedShare] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);

  const meta = TAB_METADATA[activeTab] || TAB_METADATA.library;
  const CategoryIcon = meta.categoryIcon;
  const StudioIcon = meta.icon;

  // Determine dynamic sub-category based on app state
  let subCategoryText = meta.subCategoryDefault;
  if (activeTab === 'builder') {
    subCategoryText =
      builderMode === 'pro'
        ? `Pro 11-Block Calibration (${builderNiche})`
        : `Quick 4-Field Synthesis (${builderNiche})`;
  } else if (activeTab === 'library' && searchQuery.trim()) {
    subCategoryText = `Filter: "${searchQuery.slice(0, 24)}${searchQuery.length > 24 ? '...' : ''}"`;
  } else if (activeTab === 'skills' && targetSkillId) {
    subCategoryText = `Skill: ${targetSkillId}`;
  }

  const handleShareView = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    navigator.clipboard.writeText(url.toString());
    setCopiedShare(true);
    if (onCopyNotice) {
      onCopyNotice(`Copied link to ${meta.label}`);
    }
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const siblings = SIBLING_TABS[meta.categoryId] || [];

  return (
    <nav
      aria-label="Breadcrumb"
      className="sticky top-14 z-20 w-full bg-white/90 dark:bg-[#141211]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 px-4 sm:px-6 py-2 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Breadcrumb Trail */}
        <ol className="flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 min-w-0 overflow-x-auto no-scrollbar py-0.5">
          {/* Level 1: Home / Hub */}
          <li className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => onSelectTab('library')}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors group cursor-pointer"
              title="Return to Prompt Library"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-semibold">PromptOS</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 shrink-0 rtl:rotate-180" />
          </li>

          {/* Level 2: Category with Quick-Jump Dropdown */}
          <li className="relative flex items-center gap-1.5 shrink-0">
            <div className="relative">
              <button
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                onBlur={() => setTimeout(() => setCategoryDropdownOpen(false), 200)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors font-medium cursor-pointer"
                title={`Switch studio in ${meta.categoryLabel}`}
              >
                <CategoryIcon className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400" />
                <span className="truncate max-w-[120px] sm:max-w-none">{meta.categoryLabel}</span>
              </button>

              {/* Quick Jump Category Menu */}
              {categoryDropdownOpen && (
                <div className="absolute top-full start-0 mt-1 w-52 rounded-xl bg-white dark:bg-[#171514] border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-50">
                  <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {meta.categoryLabel}
                  </div>
                  {siblings.map((sib) => (
                    <button
                      key={sib.id}
                      onClick={() => {
                        onSelectTab(sib.id);
                        setCategoryDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        activeTab === sib.id
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-[#E85D26] dark:text-orange-400 font-semibold'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <span>{sib.label}</span>
                      {activeTab === sib.id && <span className="w-1.5 h-1.5 rounded-full bg-[#E85D26]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 shrink-0 rtl:rotate-180" />
          </li>

          {/* Level 3: Active Studio */}
          <li className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-zinc-900 dark:text-zinc-100 font-semibold">
              <StudioIcon className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400" />
              <span>{meta.label}</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 shrink-0 rtl:rotate-180" />
          </li>

          {/* Level 4: Current Sub-Category / Workflow State */}
          <li className="shrink-0 min-w-0">
            <span
              className="text-zinc-500 dark:text-zinc-400 font-normal truncate inline-block max-w-[150px] sm:max-w-[260px] md:max-w-md"
              title={subCategoryText}
            >
              {subCategoryText}
            </span>
          </li>
        </ol>

        {/* Right: Quick Action Shortcuts */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Share / Copy Deep Link */}
          <button
            onClick={handleShareView}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
            title={isAr ? 'نسخ رابط الصفحة' : 'Copy view link'}
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-zinc-400" />
            )}
            <span className="hidden md:inline">
              {copiedShare ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'مشاركة' : 'Share'}
            </span>
          </button>

          {/* Guided Tour Trigger */}
          {onOpenTour && (
            <button
              onClick={onOpenTour}
              className="flex items-center gap-1 px-2 py-1 rounded-lg border border-orange-200 dark:border-orange-900/60 bg-orange-50/60 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 text-xs font-semibold hover:bg-orange-100 dark:hover:bg-orange-950/60 transition-colors cursor-pointer"
              title={isAr ? 'بدء الجولة التعريفية' : 'Launch feature tour'}
            >
              <Compass className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400" />
              <span className="hidden lg:inline">{isAr ? 'جولة' : 'Tour'}</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
