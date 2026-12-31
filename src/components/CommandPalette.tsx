import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckSquare,
  ClipboardCheck,
  Clock,
  Cloud,
  Code2,
  Compass,
  Copy,
  Database,
  FileSearch,
  FileText,
  Flame,
  FlaskConical,
  Globe,
  Heart,
  HelpCircle,
  History,
  Languages,
  Layers,
  LayoutDashboard,
  Moon,
  Play,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Sliders,
  SlidersHorizontal,
  Smartphone,
  Stethoscope,
  Sun,
  TrendingUp,
  Users2,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { PromptItem, TabType } from '../types';
import type { EvalLabSection } from '../types/evalLab';
import { buildGEPAPrompt, searchLibraryPrompts } from '../utils/promptGenerators';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: TabType;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  language?: 'en' | 'ar';
  onToggleLanguage?: () => void;
  onSelectTab: (tab: TabType) => void;
  onOpenEvalLabSection: (section: EvalLabSection) => void;
  onOpenFavorites: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  onOpenTour: () => void;
  onSelectPrompt: (prompt: PromptItem) => void;
  onCopy: (text: string, title: string) => void;
  onTestInPlayground: (prompt: PromptItem) => void;
  onEvaluatePrompt: (prompt: PromptItem, promptText: string) => void;
}

interface CommandEntry {
  id: string;
  group: 'Workspaces' | 'LLM Evaluation Lab' | 'Quick Actions';
  label: string;
  description: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  language = 'en',
  onToggleLanguage,
  onSelectTab,
  onOpenEvalLabSection,
  onOpenFavorites,
  onOpenHistory,
  onOpenSettings,
  onOpenTour,
  onSelectPrompt,
  onCopy,
  onTestInPlayground,
  onEvaluatePrompt,
}) => {
  const isAr = language === 'ar';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const commands = useMemo<CommandEntry[]>(
    () => [
      // Core Workspaces
      {
        id: 'tab-library',
        group: 'Workspaces',
        label: 'Prompt Library',
        description: 'Browse, filter, and customize 150,000 structured prompts',
        keywords: 'library prompts vault search templates niches roles',
        icon: BookOpen,
        onSelect: () => onSelectTab('library'),
      },
      {
        id: 'tab-eval-lab',
        group: 'Workspaces',
        label: 'LLM Evaluation Lab',
        description: 'Audit quality, hallucinations, instructions, pairwise, robustness, datasets',
        keywords: 'eval lab evaluation audit hallucination fact check rubric dataset',
        icon: FlaskConical,
        onSelect: () => onSelectTab('eval-lab'),
      },
      {
        id: 'tab-builder',
        group: 'Workspaces',
        label: 'Smart Builder Wizard',
        description: 'Build customized 4-field and 11-block production prompts',
        keywords: 'builder wizard generator customize create prompt',
        icon: Wand2,
        onSelect: () => onSelectTab('builder'),
      },
      {
        id: 'tab-fable5',
        group: 'Workspaces',
        label: 'Fable 5 Anatomy',
        description: '11-block delegation architecture reference guide',
        keywords: 'fable5 anatomy ruben hassid framework',
        icon: Flame,
        onSelect: () => onSelectTab('fable5'),
      },
      {
        id: 'tab-compare',
        group: 'Workspaces',
        label: 'Model Arena',
        description: 'Side-by-side LLM comparison and benchmarking',
        keywords: 'compare arena benchmark models',
        icon: Scale,
        onSelect: () => onSelectTab('compare'),
      },
      {
        id: 'tab-playground',
        group: 'Workspaces',
        label: 'Agent Playground',
        description: 'Interactive execution sandbox for prompts',
        keywords: 'playground test run sandbox',
        icon: Bot,
        onSelect: () => onSelectTab('playground'),
      },
      {
        id: 'tab-bedrock',
        group: 'Workspaces',
        label: 'Amazon Bedrock Agents',
        description: 'AWS Bedrock AgentCore, OpenAPI & Boto3 code generator',
        keywords: 'bedrock aws boto3 openapi iac',
        icon: Cloud,
        onSelect: () => onSelectTab('bedrock'),
      },
      {
        id: 'tab-langchain',
        group: 'Workspaces',
        label: 'LangChain & LangGraph Studio',
        description: 'LCEL chains and stateful graph generator',
        keywords: 'langchain langgraph lcel python',
        icon: Layers,
        onSelect: () => onSelectTab('langchain'),
      },
      {
        id: 'tab-crewai',
        group: 'Workspaces',
        label: 'CrewAI Studio',
        description: 'Multi-agent team orchestrator and YAML exporter',
        keywords: 'crewai multi agent yaml python',
        icon: Users2,
        onSelect: () => onSelectTab('crewai'),
      },
      {
        id: 'tab-agents',
        group: 'Workspaces',
        label: 'Agent Blueprint Builder',
        description: 'Enterprise autonomous architectures and WebMCP specs',
        keywords: 'agent blueprint webmcp architecture',
        icon: Stethoscope,
        onSelect: () => onSelectTab('agents'),
      },
      {
        id: 'tab-skills',
        group: 'Workspaces',
        label: 'Claude Skills Studio',
        description: 'Convert prompts into structured SKILL.md tool definitions',
        keywords: 'claude skills xml tool skill.md',
        icon: Code2,
        onSelect: () => onSelectTab('skills'),
      },
      {
        id: 'tab-evals',
        group: 'Workspaces',
        label: 'Evals & Metrics Code',
        description: 'DeepEval and Promptfoo configuration generator',
        keywords: 'deepeval promptfoo metrics code',
        icon: FlaskConical,
        onSelect: () => onSelectTab('evals'),
      },
      {
        id: 'tab-finetuning',
        group: 'Workspaces',
        label: 'Fine-Tuning Studio',
        description: 'Synthetic JSONL and Alpaca dataset builder',
        keywords: 'finetuning jsonl alpaca dataset training',
        icon: SlidersHorizontal,
        onSelect: () => onSelectTab('finetuning'),
      },
      {
        id: 'tab-automation',
        group: 'Workspaces',
        label: 'Automations (n8n & Make)',
        description: 'Production webhook and workflow templates',
        keywords: 'automation n8n make webhook workflow',
        icon: Zap,
        onSelect: () => onSelectTab('automation'),
      },
      {
        id: 'tab-growth',
        group: 'Workspaces',
        label: '3-Path Growth Engine',
        description: 'Customizer, weekly drops, and multi-platform distribution',
        keywords: 'growth revenue paths monetization',
        icon: TrendingUp,
        onSelect: () => onSelectTab('growth'),
      },
      {
        id: 'tab-carousel',
        group: 'Workspaces',
        label: 'Viral Carousel Studio',
        description: '1080×1080 and 4:5 educational slide designer',
        keywords: 'carousel slides social design',
        icon: Smartphone,
        onSelect: () => onSelectTab('carousel'),
      },
      {
        id: 'tab-knowledge',
        group: 'Workspaces',
        label: 'Knowledge Portal',
        description: 'Prompt engineering guides and architecture documentation',
        keywords: 'knowledge docs guides research',
        icon: FileText,
        onSelect: () => onSelectTab('knowledge'),
      },
      {
        id: 'tab-community',
        group: 'Workspaces',
        label: 'Community Hub',
        description: 'Shared prompt recipes and workflow patterns',
        keywords: 'community recipes share',
        icon: Globe,
        onSelect: () => onSelectTab('community'),
      },
      {
        id: 'tab-store',
        group: 'Workspaces',
        label: 'Prompt Store',
        description: 'Curated workflow bundles and enterprise packages',
        keywords: 'store marketplace packages',
        icon: ShoppingBag,
        onSelect: () => onSelectTab('store'),
      },
      {
        id: 'tab-blueprint',
        group: 'Workspaces',
        label: 'Strategic Blueprint',
        description: 'Executive AI adoption and rollout plan',
        keywords: 'blueprint roadmap strategy',
        icon: HelpCircle,
        onSelect: () => onSelectTab('blueprint'),
      },

      // Direct Eval Lab Module Jumps
      {
        id: 'eval-dashboard',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Dashboard Overview',
        description: 'Summary metrics, recent runs, and pending human reviews',
        keywords: 'eval dashboard overview metrics',
        icon: LayoutDashboard,
        onSelect: () => onOpenEvalLabSection('dashboard'),
      },
      {
        id: 'eval-quality',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Response Quality Evaluator',
        description: 'Score an AI output across 8 dimensions with verbatim evidence',
        keywords: 'quality evaluator score accuracy rubric',
        icon: ClipboardCheck,
        onSelect: () => onOpenEvalLabSection('quality'),
      },
      {
        id: 'eval-hallucination',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Hallucination & Fact-Checking Auditor',
        description: 'Extract claims and verify against source text',
        keywords: 'hallucination fact check claims verification',
        icon: FileSearch,
        onSelect: () => onOpenEvalLabSection('hallucination'),
      },
      {
        id: 'eval-instruction',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Instruction Following Tester',
        description: 'Check every constraint, format rule, and forbidden requirement',
        keywords: 'instruction following constraints compliance checklist',
        icon: CheckSquare,
        onSelect: () => onOpenEvalLabSection('instruction'),
      },
      {
        id: 'eval-pairwise',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: AI Response Pairwise Comparator',
        description: 'Compare Model A vs Model B side-by-side with evidence',
        keywords: 'pairwise comparator compare a b winner',
        icon: Scale,
        onSelect: () => onOpenEvalLabSection('pairwise'),
      },
      {
        id: 'eval-robustness',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Prompt Robustness & Edge Case Tester',
        description: 'Stress-test prompts against ambiguity, injection, and edge cases',
        keywords: 'robustness edge case adversarial stress test',
        icon: ShieldAlert,
        onSelect: () => onOpenEvalLabSection('robustness'),
      },
      {
        id: 'eval-rubric',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Evaluation Rubric Generator',
        description: 'Build reusable domain scoring rubrics with 1–5 anchors',
        keywords: 'rubric generator criteria scoring guide',
        icon: Sliders,
        onSelect: () => onOpenEvalLabSection('rubric'),
      },
      {
        id: 'eval-dataset',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: AI Dataset Quality Auditor',
        description: 'Audit JSONL/CSV evaluation sets for duplicates and leakage',
        keywords: 'dataset auditor jsonl csv duplicates leakage',
        icon: Database,
        onSelect: () => onOpenEvalLabSection('dataset'),
      },
      {
        id: 'eval-history',
        group: 'LLM Evaluation Lab',
        label: 'Eval Lab: Saved History & Reports',
        description: 'Review past evaluations, edit human sign-off, export Markdown/JSON',
        keywords: 'eval history saved reports export',
        icon: History,
        onSelect: () => onOpenEvalLabSection('history'),
      },

      // Quick Actions
      {
        id: 'action-theme',
        group: 'Quick Actions',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        description: 'Toggle workspace appearance between light and dark themes',
        keywords: 'theme dark light mode appearance',
        icon: theme === 'dark' ? Sun : Moon,
        onSelect: onToggleTheme,
      },
      ...(onToggleLanguage
        ? [
            {
              id: 'action-language',
              group: 'Quick Actions' as const,
              label: isAr ? 'Switch to English (LTR)' : 'Switch to Arabic (العربية · RTL)',
              description: isAr
                ? 'تبديل واجهة PromptOS ومختبر التقييم إلى اللغة الإنجليزية'
                : 'Switch PromptOS workspace and Eval Lab to Arabic RTL layout',
              keywords: 'language arabic english rtl ltr عربي لغة',
              icon: Languages,
              onSelect: onToggleLanguage,
            },
          ]
        : []),
      {
        id: 'action-favorites',
        group: 'Quick Actions',
        label: 'Open Saved Favorites',
        description: 'View bookmarked prompts saved in this browser',
        keywords: 'favorites saved bookmarks hearts',
        icon: Heart,
        onSelect: onOpenFavorites,
      },
      {
        id: 'action-history',
        group: 'Quick Actions',
        label: 'Open Recent Activity',
        description: 'Jump back into recently inspected prompts',
        keywords: 'history recent prompts log',
        icon: Clock,
        onSelect: onOpenHistory,
      },
      {
        id: 'action-settings',
        group: 'Quick Actions',
        label: 'Open Workspace Settings',
        description: 'Manage preferences, theme, and local workspace data',
        keywords: 'settings preferences storage backup',
        icon: Settings,
        onSelect: onOpenSettings,
      },
      {
        id: 'action-tour',
        group: 'Quick Actions',
        label: 'Launch Interactive Feature Tour',
        description: 'Step-by-step walkthrough of PromptOS workspaces',
        keywords: 'tour onboarding walkthrough guide help',
        icon: Compass,
        onSelect: onOpenTour,
      },
    ],
    [
      theme,
      isAr,
      onToggleTheme,
      onToggleLanguage,
      onSelectTab,
      onOpenEvalLabSection,
      onOpenFavorites,
      onOpenHistory,
      onOpenSettings,
      onOpenTour,
    ]
  );

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Curated high-utility default set before typing
      return [
        ...commands.filter((c) =>
          [
            'tab-library',
            'tab-eval-lab',
            'tab-builder',
            'tab-playground',
            'eval-quality',
            'eval-hallucination',
            'eval-pairwise',
            'action-theme',
            'action-language',
            'action-favorites',
            'action-settings',
          ].includes(c.id)
        ),
      ];
    }
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const promptMatches = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return { results: [] as PromptItem[], totalEstimatedMatches: 0 };
    return searchLibraryPrompts(q, 6);
  }, [query]);

  // Flat navigable list for keyboard ArrowUp/ArrowDown/Enter
  const navigableItems = useMemo(() => {
    const list: Array<{ type: 'command'; item: CommandEntry } | { type: 'prompt'; item: PromptItem }> = [];
    promptMatches.results.forEach((p) => list.push({ type: 'prompt', item: p }));
    filteredCommands.forEach((c) => list.push({ type: 'command', item: c }));
    return list;
  }, [promptMatches.results, filteredCommands]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          navigableItems.length === 0 ? 0 : (prev + 1) % navigableItems.length
        );
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          navigableItems.length === 0
            ? 0
            : (prev - 1 + navigableItems.length) % navigableItems.length
        );
        return;
      }
      if (e.key === 'Enter' && navigableItems[selectedIndex]) {
        e.preventDefault();
        const chosen = navigableItems[selectedIndex];
        if (chosen.type === 'command') {
          chosen.item.onSelect();
          onClose();
        } else {
          onSelectPrompt(chosen.item);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, navigableItems, selectedIndex, onClose, onSelectPrompt]);

  if (!isOpen) return null;

  const groupedCommands = (['Workspaces', 'LLM Evaluation Lab', 'Quick Actions'] as const)
    .map((group) => ({
      group,
      items: filteredCommands.filter((c) => c.group === group),
    }))
    .filter((g) => g.items.length > 0);

  let runningIndex = promptMatches.results.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-zinc-950/50 dark:bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="PromptOS Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#171514] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث في المطالبات أو مساحات العمل أو أدوات التقييم...'
                : 'Search prompts, workspaces, Eval Lab tools, or actions...'
            }
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {/* Prompt Search Results */}
          {promptMatches.results.length > 0 && (
            <div>
              <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                <span>Matching Prompts</span>
                <span className="tabular-nums">
                  {promptMatches.totalEstimatedMatches.toLocaleString()} indexed matches
                </span>
              </div>
              <div className="space-y-0.5">
                {promptMatches.results.map((p, idx) => {
                  const isSelected = selectedIndex === idx;
                  const promptText = buildGEPAPrompt(p.title, p.niche, p.role, p.difficulty);
                  return (
                    <div
                      key={p.id}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        onSelectPrompt(p);
                        onClose();
                      }}
                      className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-50'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{p.title}</div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                          {p.niche} · {p.role} · {p.difficulty}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCopy(promptText, p.title);
                            setCopiedId(p.id);
                            setTimeout(() => setCopiedId(null), 1500);
                          }}
                          className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26]"
                          title="Copy prompt"
                        >
                          {copiedId === p.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEvaluatePrompt(p, promptText);
                            onClose();
                          }}
                          className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26]"
                          title="Evaluate in LLM Evaluation Lab"
                        >
                          <FlaskConical className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTestInPlayground(p);
                            onClose();
                          }}
                          className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26]"
                          title="Test in Playground"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Command Groups */}
          {groupedCommands.map(({ group, items }) => (
            <div key={group}>
              <div className="px-2.5 py-1.5 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                {group}
              </div>
              <div className="space-y-0.5">
                {items.map((cmd) => {
                  const idx = runningIndex++;
                  const isSelected = selectedIndex === idx;
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        cmd.onSelect();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-50'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-center shrink-0 text-zinc-600 dark:text-zinc-300">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{cmd.label}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {cmd.description}
                          </div>
                        </div>
                      </div>
                      {isSelected && <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {navigableItems.length === 0 && (
            <div className="py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No workspaces or prompts matched "{query}". Try searching "SaaS", "Hallucination", or "LangChain".
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 font-mono text-[10px]">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 font-mono text-[10px]">
                ↵
              </kbd>
              Open
            </span>
          </div>
          <span>PromptOS Quick Command</span>
        </div>
      </div>
    </div>
  );
};
