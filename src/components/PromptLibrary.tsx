import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  Sparkles,
  Heart,
  X,
  Copy,
  Check,
  Download,
  Wand2,
  Zap,
  Bot,
  Layers,
  ArrowUpDown,
  Code2,
  CheckSquare,
  Square,
  Package,
  FileJson,
  FileCode,
  Cpu,
  Sliders,
  BookOpen,
  DollarSign,
  AlertTriangle,
  Calendar,
  Share2,
  FileText,
  Edit3,
  RotateCcw
} from 'lucide-react';
import { PromptItem, DifficultyLevel, FrameworkType } from '../types';
import { NICHES_LIST, getNicheMeta } from '../data/niches';
import { VIBE_AGENTS_CONFIG } from '../data/templates';
import { BatchExportModal } from './BatchExportModal';
import { EnterpriseAppendixModal } from './EnterpriseAppendixModal';
import { MasterIndexModal } from './MasterIndexModal';
import { ComplexityBadge, getComplexityMeta } from './ComplexityBadge';
import { PromptToSkillPayload } from './ClaudeSkillStudio';
import { CURATED_150K_FLAGSHIP_PROMPTS } from '../data/curatedNewPrompts150k';
import { NEW_50_NICHES } from '../data/nicheCatalog300';
import {
  TOTAL_PROMPTS_150K,
  PROMPTS_PER_NICHE,
  PROMPT_SECTIONS,
  UNDERSERVED_NICHES_14,
} from '../data/libraryExpansion150k';
import {
  EXPANSION_NICHES,
  ALL_EXPANSION_CARDS,
  ExpandedRolePromptCard
} from '../data/nichesExpansion';
import {
  generatePromptExport,
  triggerFileDownload,
  resolveFrameworkPromptText,
  ExportFormat
} from '../utils/promptExporters';
import {
  getPromptByIndex,
  getSkillsForNiche
} from '../utils/promptGenerators';

interface PromptLibraryProps {
  onCopy: (text: string, title: string) => void;
  onSaveFavorite: (prompt: PromptItem) => void;
  isFavorite: (id: string) => boolean;
  onAddToHistory: (prompt: PromptItem) => void;
  onCustomizeInBuilder: (prompt: PromptItem) => void;
  onUseInAutomation: (prompt: PromptItem) => void;
  onTestInPlayground: (prompt: PromptItem) => void;
  onSelectSkill: (skillId: string) => void;
  onGenerateSkill?: (payload: PromptToSkillPayload) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onNavigateToFineTuning?: () => void;
  selectedNiche?: string;
  onSelectNiche?: (niche: string) => void;
}

const ITEMS_PER_PAGE = 30;
const TOTAL_VIRTUAL_PROMPTS = TOTAL_PROMPTS_150K;

export const PromptLibrary: React.FC<PromptLibraryProps> = ({
  onCopy,
  onSaveFavorite,
  isFavorite,
  onAddToHistory,
  onCustomizeInBuilder,
  onUseInAutomation,
  onTestInPlayground,
  onSelectSkill,
  onGenerateSkill,
  searchQuery: externalSearchQuery,
  onSearchChange,
  onNavigateToFineTuning,
  selectedNiche: externalSelectedNiche,
  onSelectNiche,
}) => {
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;

  const setSearchQuery = (val: string) => {
    setInternalSearchQuery(val);
    if (onSearchChange) {
      onSearchChange(val);
    }
  };

  const [internalSelectedNiche, setInternalSelectedNiche] = useState('all');
  const selectedNiche = externalSelectedNiche !== undefined ? externalSelectedNiche : internalSelectedNiche;

  const setSelectedNiche = (val: string) => {
    setInternalSelectedNiche(val);
    if (onSelectNiche) {
      onSelectNiche(val);
    }
  };

  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [jumpPageInput, setJumpPageInput] = useState<string>('');
  const [selectedFramework, setSelectedFramework] = useState<string>('all');
  const [selectedVibeAgent, setSelectedVibeAgent] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'downloads' | 'price-asc' | 'price-desc' | 'default'>('default');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [activeFwTab, setActiveFwTab] = useState<Record<string, 'gepa' | 'fable5' | 'gepaplus' | 'ninestep'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedMdId, setCopiedMdId] = useState<string | null>(null);
  const [copiedBatchMd, setCopiedBatchMd] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [customOverrides, setCustomOverrides] = useState<
    Record<
      string,
      {
        title?: string;
        role?: string;
        notes?: string;
        texts?: Partial<Record<'gepa' | 'fable5' | 'gepaplus' | 'ninestep', string>>;
      }
    >
  >({});
  const [isAppendixModalOpen, setIsAppendixModalOpen] = useState(false);
  const [isMasterIndexOpen, setIsMasterIndexOpen] = useState(false);
  const [deepModuleTab, setDeepModuleTab] = useState<Record<string, 'plan' | 'mistakes' | 'pricing' | 'pillars'>>({});
  const [expandedPillarIdx, setExpandedPillarIdx] = useState<Record<string, number | null>>({});

  // Reset page & role filter when search or niche changes externally
  useEffect(() => {
    setCurrentPage(1);
    setSelectedRole('all');
  }, [externalSearchQuery, externalSelectedNiche]);

  // Convert the 48 expansion cards into rich PromptItem objects
  const expansionPromptItems = useMemo<PromptItem[]>(() => {
    return ALL_EXPANSION_CARDS.map((card) => {
      const iconMap: Record<number, string> = {
        205: '🤖',
        206: '🥽',
        207: '🎬',
        208: '📈',
        209: '🧬',
        210: '🌱'
      };
      return {
        id: card.cardId,
        title: card.title,
        niche: card.nicheTag,
        role: card.roleTag,
        difficulty: card.difficulty,
        framework: 'GEPA⁺ Unified' as FrameworkType,
        downloads: 8800 + (card.nicheId * 31) % 950,
        price: 47,
        icon: iconMap[card.nicheId] || '✦',
        gepa: card.frameworks.gepa6Block,
        fable: card.frameworks.rubenFales5,
        gepaplus: card.frameworks.gepaPlus,
        ninestep: card.frameworks.nineStep,
        prompt: card.frameworks.gepaPlus,
        expansionCard: card
      };
    });
  }, []);

  // Batch Export selection state
  const [selectedPromptMap, setSelectedPromptMap] = useState<Record<string, PromptItem>>({});
  const [isBatchExportOpen, setIsBatchExportOpen] = useState(false);
  const [exportDropdownPromptId, setExportDropdownPromptId] = useState<string | null>(null);

  // Close card export dropdown on click outside
  useEffect(() => {
    if (!exportDropdownPromptId) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.export-menu-container')) {
        setExportDropdownPromptId(null);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [exportDropdownPromptId]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('library-search-input')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Smooth niche bar scrolling
  const scrollNiches = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Slice generation for selected niche / search filter
  const promptsPool = useMemo(() => {
    const pool: PromptItem[] = [];

    // Filter expansion prompts if applicable
    const isExpansionNicheFilter =
      selectedNiche === 'expansion' ||
      [
        'autonomous ai',
        'spatial computing',
        'generative video',
        'fractional ai',
        'longevity',
        'circular economy'
      ].some(k => selectedNiche.toLowerCase().includes(k));

    const matchesComplexityFilter = (difficulty: DifficultyLevel, filter: string) => {
      if (filter === 'all') return true;
      if (filter === 'Easy') return difficulty === 'Beginner';
      if (filter === 'Medium') return difficulty === 'Intermediate';
      if (filter === 'Expert') return difficulty === 'Advanced' || difficulty === 'Expert';
      return difficulty === filter;
    };

    if (isExpansionNicheFilter) {
      const filteredExp = expansionPromptItems.filter(p => {
        if (selectedNiche !== 'expansion') {
          const matchNiche =
            p.niche.toLowerCase().includes(selectedNiche.toLowerCase()) ||
            selectedNiche.toLowerCase().includes(p.niche.toLowerCase());
          if (!matchNiche) return false;
        }
        if (!matchesComplexityFilter(p.difficulty, selectedDifficulty)) return false;
        if (selectedFramework !== 'all' && p.framework !== selectedFramework) return false;
        if (showSavedOnly && !isFavorite(p.id)) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            p.title.toLowerCase().includes(q) ||
            p.niche.toLowerCase().includes(q) ||
            p.role.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });

      pool.push(...filteredExp);
      return pool;
    }

    // Prepend hand-crafted 150K flagship prompts (authentic AI Image Gen, Portrait Art, Fintech, HealthTech, Cybersecurity, LegalTech, etc.)
    const matchingFlagships = CURATED_150K_FLAGSHIP_PROMPTS.filter((p) => {
      if (selectedNiche === 'underserved') {
        if (!UNDERSERVED_NICHES_14.includes(p.niche)) return false;
      } else if (selectedNiche === 'new50') {
        if (!NEW_50_NICHES.includes(p.niche)) return false;
      } else if (selectedNiche !== 'all') {
        const target = selectedNiche.trim().toLowerCase();
        const pn = p.niche.toLowerCase();
        if (pn !== target && !pn.includes(target) && !target.includes(pn)) return false;
      }
      if (selectedSection !== 'all' && p.section !== selectedSection) return false;
      if (selectedRole !== 'all' && p.role.toLowerCase() !== selectedRole.toLowerCase()) return false;
      if (!matchesComplexityFilter(p.difficulty, selectedDifficulty)) return false;
      if (selectedFramework !== 'all' && p.framework !== selectedFramework) return false;
      if (showSavedOnly && !isFavorite(p.id)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.niche.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          (p.sectionName && p.sectionName.toLowerCase().includes(q)) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)));
        if (!match) return false;
      }
      return true;
    });
    pool.push(...matchingFlagships);

    // When viewing 'all' with no section/role filter, also include the 48 deep enterprise expansion cards
    if (selectedNiche === 'all' && selectedSection === 'all' && selectedRole === 'all') {
      const matchingExp = expansionPromptItems.filter(p => {
        if (!matchesComplexityFilter(p.difficulty, selectedDifficulty)) return false;
        if (selectedFramework !== 'all' && p.framework !== selectedFramework) return false;
        if (showSavedOnly && !isFavorite(p.id)) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            p.title.toLowerCase().includes(q) ||
            p.niche.toLowerCase().includes(q) ||
            p.role.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });
      pool.push(...matchingExp);
    }

    // Standard 150,000-prompt deterministic pool generation (300 niches × 500 unique prompts/niche)
    const resolveNicheIndices = (target: string): number[] => {
      if (target === 'all') return NICHES_LIST.map((_, i) => i);
      if (target === 'underserved') {
        return UNDERSERVED_NICHES_14.map((n) => NICHES_LIST.indexOf(n)).filter((i) => i >= 0);
      }
      if (target === 'new50') {
        return NEW_50_NICHES.map((n) => NICHES_LIST.indexOf(n)).filter((i) => i >= 0);
      }
      const exactIdx = NICHES_LIST.indexOf(target);
      if (exactIdx >= 0) return [exactIdx];
      const lower = target.trim().toLowerCase();
      const ciIdx = NICHES_LIST.findIndex((n) => n.toLowerCase() === lower);
      if (ciIdx >= 0) return [ciIdx];
      const fuzzyMatches = NICHES_LIST.reduce<number[]>((acc, n, i) => {
        const nl = n.toLowerCase();
        if (nl.includes(lower) || lower.includes(nl)) acc.push(i);
        return acc;
      }, []);
      return fuzzyMatches;
    };
    const nicheIndices = resolveNicheIndices(selectedNiche);

    if (nicheIndices.length === 0) return pool;

    // Fast-path virtual modes skip eager array materialization so all 150,000 prompts page cleanly in O(1)
    const canUseVirtualMode =
      (selectedNiche === 'all' || selectedNiche === 'new50' || selectedNiche === 'underserved') &&
      selectedSection === 'all' &&
      selectedRole === 'all' &&
      selectedDifficulty === 'all' &&
      selectedFramework === 'all' &&
      !showSavedOnly &&
      !searchQuery.trim() &&
      sortBy === 'default';

    if (canUseVirtualMode) {
      return pool;
    }

    const maxScan = nicheIndices.length === 1 ? PROMPTS_PER_NICHE : 12000;
    let idCounter = 0;

    for (let i = 0; i < maxScan; i++) {
      const nIdx = nicheIndices[i % nicheIndices.length];
      const localSlot = Math.floor(i / nicheIndices.length);
      if (localSlot >= PROMPTS_PER_NICHE) break;

      const globalIdx = nIdx * PROMPTS_PER_NICHE + localSlot;
      const prompt = getPromptByIndex(globalIdx);

      // Check filters
      if (selectedSection !== 'all' && prompt.section !== selectedSection) continue;
      if (selectedRole !== 'all' && prompt.role.toLowerCase() !== selectedRole.toLowerCase()) continue;
      if (!matchesComplexityFilter(prompt.difficulty, selectedDifficulty)) continue;
      if (selectedFramework !== 'all' && prompt.framework !== selectedFramework) continue;
      if (showSavedOnly && !isFavorite(prompt.id)) continue;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          prompt.title.toLowerCase().includes(q) ||
          prompt.niche.toLowerCase().includes(q) ||
          prompt.role.toLowerCase().includes(q) ||
          (prompt.sectionName && prompt.sectionName.toLowerCase().includes(q)) ||
          (prompt.category && prompt.category.toLowerCase().includes(q));
        if (!match) continue;
      }

      pool.push(prompt);
      idCounter++;
      if (idCounter >= 1500) break;
    }

    // Sort pool
    if (sortBy === 'downloads') {
      pool.sort((a, b) => b.downloads - a.downloads);
    } else if (sortBy === 'price-asc') {
      pool.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      pool.sort((a, b) => b.price - a.price);
    }

    return pool;
  }, [
    selectedNiche,
    selectedSection,
    selectedRole,
    selectedDifficulty,
    selectedFramework,
    searchQuery,
    sortBy,
    showSavedOnly,
    isFavorite,
    expansionPromptItems
  ]);

  // Specialist roles available for the currently selected niche (8–10 roles per niche)
  const activeNicheRoles = useMemo<string[]>(() => {
    if (
      selectedNiche === 'all' ||
      selectedNiche === 'underserved' ||
      selectedNiche === 'new50' ||
      selectedNiche === 'expansion'
    ) {
      return [];
    }
    const exact = NICHES_LIST.find((n) => n.toLowerCase() === selectedNiche.trim().toLowerCase());
    if (!exact) return [];
    return getNicheMeta(exact).roles;
  }, [selectedNiche]);

  // True virtual 150K paging when browsing All (150,000), New 50 Niches (25,000), or 14 Priority Niches (7,000)
  const isVirtualCatalogMode =
    (selectedNiche === 'all' || selectedNiche === 'new50' || selectedNiche === 'underserved') &&
    selectedSection === 'all' &&
    selectedRole === 'all' &&
    selectedDifficulty === 'all' &&
    selectedFramework === 'all' &&
    !showSavedOnly &&
    !searchQuery.trim() &&
    sortBy === 'default';

  const virtualNicheIndices = useMemo<number[]>(() => {
    if (!isVirtualCatalogMode) return [];
    if (selectedNiche === 'new50') {
      return NEW_50_NICHES.map((n) => NICHES_LIST.indexOf(n)).filter((i) => i >= 0);
    }
    if (selectedNiche === 'underserved') {
      return UNDERSERVED_NICHES_14.map((n) => NICHES_LIST.indexOf(n)).filter((i) => i >= 0);
    }
    return NICHES_LIST.map((_, i) => i);
  }, [isVirtualCatalogMode, selectedNiche]);

  const totalMatchingCount = isVirtualCatalogMode
    ? selectedNiche === 'all'
      ? TOTAL_PROMPTS_150K
      : virtualNicheIndices.length * PROMPTS_PER_NICHE
    : promptsPool.length;

  const totalPages = Math.max(1, Math.ceil(totalMatchingCount / ITEMS_PER_PAGE));

  const currentPagePrompts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    if (!isVirtualCatalogMode) {
      return promptsPool.slice(start, start + ITEMS_PER_PAGE);
    }

    const items: PromptItem[] = [];
    const curatedCount = promptsPool.length;
    const nCount = virtualNicheIndices.length;
    if (nCount === 0) return items;

    for (let offset = 0; offset < ITEMS_PER_PAGE; offset++) {
      const virtualPos = start + offset;
      if (virtualPos >= totalMatchingCount) break;

      if (virtualPos < curatedCount) {
        items.push(promptsPool[virtualPos]);
      } else {
        const genPos = virtualPos - curatedCount;
        // Interleave across niches so early pages showcase rich diversity while covering all 150,000 items uniquely
        const nIdx = virtualNicheIndices[genPos % nCount];
        const localSlot = Math.floor(genPos / nCount) % PROMPTS_PER_NICHE;
        const globalIdx = nIdx * PROMPTS_PER_NICHE + localSlot;
        items.push(getPromptByIndex(globalIdx));
      }
    }
    return items;
  }, [promptsPool, currentPage, isVirtualCatalogMode, virtualNicheIndices, totalMatchingCount]);

  const handleCardExpand = (prompt: PromptItem) => {
    const isCurrentlyOpen = expandedCardId === prompt.id;
    if (isCurrentlyOpen) {
      setExpandedCardId(null);
    } else {
      setExpandedCardId(prompt.id);
      onAddToHistory(prompt);
      if (!activeFwTab[prompt.id]) {
        setActiveFwTab(prev => ({ ...prev, [prompt.id]: 'gepa' }));
      }
    }
  };

  const getEffectivePrompt = (prompt: PromptItem): PromptItem => {
    const ov = customOverrides[prompt.id];
    if (!ov) return prompt;
    const hasTitle = Boolean(ov.title && ov.title.trim() && ov.title !== prompt.title);
    const hasRole = Boolean(ov.role && ov.role.trim() && ov.role !== prompt.role);
    const hasNotes = Boolean(ov.notes && ov.notes.trim());
    const hasTexts = Boolean(ov.texts && Object.values(ov.texts).some(v => v !== undefined));
    const isCustomized = hasTitle || hasRole || hasNotes || hasTexts;

    if (!isCustomized) return prompt;

    return {
      ...prompt,
      title: hasTitle ? ov.title! : prompt.title,
      role: hasRole ? ov.role! : prompt.role,
      customNotes: hasNotes ? ov.notes : undefined,
      isCustomized: true,
      customizedByFramework: ov.texts
    };
  };

  const resetCustomPrompt = (promptId: string) => {
    setCustomOverrides(prev => {
      const next = { ...prev };
      delete next[promptId];
      return next;
    });
  };

  const handleCopyPrompt = (prompt: PromptItem, format: 'gepa' | 'fable5' | 'gepaplus' | 'ninestep') => {
    const effective = getEffectivePrompt(prompt);
    const text = resolveFrameworkPromptText(effective, format);
    const withNotes = effective.customNotes
      ? `${text}\n\n# Custom Context & Instructions\n${effective.customNotes}`
      : text;

    onCopy(withNotes, `${effective.title} (${format.toUpperCase()})`);
    setCopiedId(prompt.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAsMarkdown = (
    promptsToExport: PromptItem[],
    frameworkFilter: 'all' | 'gepa' | 'fable5' | 'gepaplus' | 'ninestep',
    label?: string,
    singleCardId?: string
  ) => {
    if (promptsToExport.length === 0) return;
    const effectiveList = promptsToExport.map(getEffectivePrompt);
    effectiveList.forEach(p => onAddToHistory(p));

    const result = generatePromptExport(effectiveList, {
      format: 'markdown_playgrounds',
      framework: frameworkFilter,
      includeMetadata: true,
      customLabel: label
    });

    const toastTitle = singleCardId
      ? `${effectiveList[0].title} (.md)`
      : `${effectiveList.length} Customized Prompts (.md)`;

    onCopy(result.content, toastTitle);

    if (singleCardId) {
      setCopiedMdId(singleCardId);
      setTimeout(() => setCopiedMdId(null), 2000);
    } else {
      setCopiedBatchMd(true);
      setTimeout(() => setCopiedBatchMd(false), 2000);
    }
  };

  const handleQuickExportPrompt = (
    prompt: PromptItem,
    exportFormat: ExportFormat,
    frameworkTab?: 'gepa' | 'fable5' | 'gepaplus' | 'ninestep'
  ) => {
    const effective = getEffectivePrompt(prompt);
    onAddToHistory(effective);
    const result = generatePromptExport([effective], {
      format: exportFormat,
      framework: frameworkTab || 'ninestep',
      includeMetadata: true
    });
    triggerFileDownload(result.content, result.filename, result.mimeType);
    setExportDropdownPromptId(null);
  };

  const handleExportPrompt = (prompt: PromptItem, frameworkTab?: 'gepa' | 'fable5' | 'gepaplus' | 'ninestep') => {
    handleQuickExportPrompt(prompt, 'yaml_local', frameworkTab);
  };

  // Toggle selection for a single prompt
  const handleToggleSelectPrompt = (prompt: PromptItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedPromptMap(prev => {
      const next = { ...prev };
      if (next[prompt.id]) {
        delete next[prompt.id];
      } else {
        next[prompt.id] = prompt;
      }
      return next;
    });
  };

  // Select all or deselect all prompts on current page
  const handleToggleSelectCurrentPage = () => {
    const allPageSelected = currentPagePrompts.length > 0 && currentPagePrompts.every(p => !!selectedPromptMap[p.id]);
    setSelectedPromptMap(prev => {
      const next = { ...prev };
      if (allPageSelected) {
        currentPagePrompts.forEach(p => delete next[p.id]);
      } else {
        currentPagePrompts.forEach(p => {
          next[p.id] = p;
        });
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedPromptMap({});
  };

  const selectedPromptsList = Object.values(selectedPromptMap).map(getEffectivePrompt);
  const selectedCount = selectedPromptsList.length;
  const isAllCurrentPageSelected = currentPagePrompts.length > 0 && currentPagePrompts.every(p => !!selectedPromptMap[p.id]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedNiche('all');
    setSelectedSection('all');
    setSelectedRole('all');
    setSelectedDifficulty('all');
    setSelectedFramework('all');
    setSelectedVibeAgent('all');
    setShowSavedOnly(false);
    setSortBy('default');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery ||
    selectedNiche !== 'all' ||
    selectedSection !== 'all' ||
    selectedRole !== 'all' ||
    selectedDifficulty !== 'all' ||
    selectedFramework !== 'all' ||
    showSavedOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Search & Action Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-4">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
          <input
            id="library-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Search 150,000 prompts by title, role, section, or niche... (Ctrl+K)"
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort selector & filters */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <div className="relative flex items-center">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer shadow-xs hover:border-orange-300"
            >
              <option value="default">Sort: Default</option>
              <option value="downloads">Most Downloads</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
          </div>

          {/* Section filter (20 Organizational Sections) */}
          <select
            value={selectedSection}
            onChange={(e) => { setSelectedSection(e.target.value); setCurrentPage(1); }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer shadow-xs hover:border-orange-300"
            title="Filter by organizational section"
          >
            <option value="all">All 20 Sections</option>
            {PROMPT_SECTIONS.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.emoji} {sec.name}
              </option>
            ))}
          </select>

          {/* Framework filter */}
          <select
            value={selectedFramework}
            onChange={(e) => { setSelectedFramework(e.target.value); setCurrentPage(1); }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer shadow-xs hover:border-orange-300"
          >
            <option value="all">All Frameworks</option>
            <option value="9-Step Cognitive Mediation">🧠 9-Step Mediation</option>
            <option value="Ruben Fable 5">✦ Ruben Fable 5</option>
            <option value="GEPA Classic">📋 GEPA Classic</option>
            <option value="GEPA⁺ Unified">⚡ GEPA⁺ Unified</option>
          </select>

          {/* Complexity / Depth filter */}
          <select
            value={selectedDifficulty}
            onChange={(e) => { setSelectedDifficulty(e.target.value); setCurrentPage(1); }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer shadow-xs hover:border-orange-300"
            title="Filter prompts by complexity depth"
          >
            <option value="all">All Complexities</option>
            <option value="Easy">🟢 Easy (Quick Execution)</option>
            <option value="Medium">🟡 Medium (Multi-Step)</option>
            <option value="Expert">🔴 Expert (Deep Architecture)</option>
          </select>

          {/* Favorites filter button */}
          <button
            onClick={() => { setShowSavedOnly(!showSavedOnly); setCurrentPage(1); }}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs ${
              showSavedOnly
                ? 'bg-gradient-to-r from-red-500 to-rose-600 border-red-500 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:text-red-600 hover:border-red-200'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-current' : 'text-red-500'}`} />
            <span>Saved</span>
          </button>

          {/* Master Index & 150 Batches Button */}
          <button
            onClick={() => setIsMasterIndexOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-900 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Open 150K Master Index, 300 Niches, 20 Sections, 2,400+ Specialist Roles, and Sequential 1,000-Prompt Batch Exporter"
          >
            <Layers className="w-3.5 h-3.5 text-orange-400" />
            <span>Master Index (150K)</span>
          </button>

          {/* Batch Export Button */}
          <button
            onClick={() => {
              if (selectedCount === 0) {
                handleToggleSelectCurrentPage();
              }
              setIsBatchExportOpen(true);
            }}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
              selectedCount > 0
                ? 'bg-gradient-to-r from-orange-500 to-amber-600 border-orange-500 text-white shadow-xs ring-2 ring-orange-500/20'
                : 'border-slate-200 bg-white text-slate-700 hover:text-orange-600 hover:border-orange-300'
            }`}
            title="Batch Export Selected Prompts"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export {selectedCount > 0 ? `(${selectedCount})` : 'Batch'}</span>
          </button>

          {/* Enterprise Appendix button */}
          <button
            onClick={() => setIsAppendixModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-900 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Open Global Enterprise Appendix with Outreach, Pricing, and Contract Blueprints"
          >
            <BookOpen className="w-3.5 h-3.5 text-orange-600" />
            <span>Enterprise Appendix</span>
          </button>

          {/* Clear filters button */}
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* 300 Niche Navigation Bar */}
      <div className="relative flex items-center gap-2 mb-4 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs">
        <button
          onClick={() => scrollNiches('left')}
          className="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-orange-50 text-slate-600 hover:text-orange-600 flex items-center justify-center shrink-0 z-10 shadow-xs transition-colors"
          title="Scroll Left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollContainerRef}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-1 flex-1"
        >
          {/* All category pill */}
          <button
            onClick={() => { setSelectedNiche('all'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
              selectedNiche === 'all'
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-xs'
                : 'border border-slate-200 text-slate-600 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'
            }`}
          >
            <span>✦ All 300 Niches</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${selectedNiche === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
              150K
            </span>
          </button>

          {/* 50 Brand-New High-Demand Niches pill */}
          <button
            onClick={() => { setSelectedNiche('new50'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
              selectedNiche === 'new50'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs font-black'
                : 'border border-emerald-300 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100'
            }`}
          >
            <span>🆕 50 New Niches</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${selectedNiche === 'new50' ? 'bg-white/20 text-white' : 'bg-emerald-200/80 text-emerald-900 font-bold'}`}>
              25K
            </span>
          </button>

          {/* 14 Underserved Priority Niches pill */}
          <button
            onClick={() => { setSelectedNiche('underserved'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
              selectedNiche === 'underserved'
                ? 'bg-gradient-to-r from-slate-900 to-slate-700 text-white shadow-xs font-black'
                : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
            }`}
          >
            <span>🚀 14 Priority Niches</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${selectedNiche === 'underserved' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800 font-bold'}`}>
              7K
            </span>
          </button>

          {/* 6 Enterprise Expansion Niches quick pill */}
          <button
            onClick={() => { setSelectedNiche('expansion'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
              selectedNiche === 'expansion'
                ? 'bg-gradient-to-r from-orange-600 via-red-600 to-rose-600 text-white shadow-xs font-black'
                : 'border border-orange-300 bg-orange-50/70 text-orange-900 hover:bg-orange-100 hover:border-orange-400'
            }`}
          >
            <span>✨ 6 Enterprise Niches (205–210)</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${selectedNiche === 'expansion' ? 'bg-white/20 text-white' : 'bg-orange-200/80 text-orange-900 font-bold'}`}>
              48 Cards
            </span>
          </button>

          {NICHES_LIST.map((nicheName) => {
            const meta = getNicheMeta(nicheName);
            const isSelected = selectedNiche === nicheName;
            return (
              <button
                key={nicheName}
                onClick={() => { setSelectedNiche(nicheName); setSelectedRole('all'); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-xs font-bold'
                    : 'border border-slate-200 text-slate-600 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'
                }`}
              >
                <span>{meta.emoji}</span>
                <span>{nicheName}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => scrollNiches('right')}
          className="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-orange-50 text-slate-600 hover:text-orange-600 flex items-center justify-center shrink-0 z-10 shadow-xs transition-colors"
          title="Scroll Right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Dynamic Niche Specialist Roles Bar (shows all 8–10 tailored roles whenever a niche is selected) */}
      {activeNicheRoles.length > 0 && (
        <div className="mb-5 p-3 rounded-2xl bg-gradient-to-r from-slate-50 via-white to-orange-50/40 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2 px-1 flex-wrap gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <span>👤 Specialist Roles in {selectedNiche} ({activeNicheRoles.length} Roles):</span>
            </span>
            {selectedRole !== 'all' && (
              <button
                onClick={() => { setSelectedRole('all'); setCurrentPage(1); }}
                className="text-[11px] font-bold text-orange-600 hover:text-orange-700 underline"
              >
                Show all {activeNicheRoles.length} roles
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => { setSelectedRole('all'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                selectedRole === 'all'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-orange-300 hover:text-orange-700'
              }`}
            >
              All {activeNicheRoles.length} Roles
            </button>
            {activeNicheRoles.map((roleTitle) => (
              <button
                key={roleTitle}
                onClick={() => { setSelectedRole(roleTitle); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  selectedRole === roleTitle
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-2xs font-bold'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-orange-300 hover:bg-orange-50/60 hover:text-orange-700'
                }`}
              >
                {roleTitle}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results Header Info with Select All Page control */}
      <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-4 px-1 flex-wrap gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            Showing <strong className="text-slate-900 font-bold">{totalMatchingCount.toLocaleString()}</strong> prompts
            {selectedNiche === 'all' && <span> across <strong className="text-orange-600 font-bold">300 Niches</strong> · <strong className="text-slate-700">2,400+ Roles</strong></span>}
            {selectedNiche === 'new50' && <span> in <strong className="text-emerald-600 font-bold">50 Brand-New Niches</strong></span>}
            {selectedNiche === 'underserved' && <span> in <strong className="text-orange-600 font-bold">14 Priority Underserved Niches</strong></span>}
            {selectedNiche !== 'all' && selectedNiche !== 'new50' && selectedNiche !== 'underserved' && (
              <span> in <strong className="text-orange-600 font-bold">{selectedNiche}</strong></span>
            )}
            {selectedRole !== 'all' && (
              <span> · Role: <strong className="text-slate-900 font-bold">{selectedRole}</strong></span>
            )}
            {searchQuery && (
              <span className="ml-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100/70 text-orange-800 text-[11px] font-bold">
                matching "{searchQuery}"
                <button
                  onClick={() => setSearchQuery('')}
                  className="hover:text-red-700 ml-0.5 text-xs font-bold leading-none"
                  title="Clear search filter"
                >
                  ✕
                </button>
              </span>
            )}
          </div>

          {currentPagePrompts.length > 0 && (
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <button
                onClick={handleToggleSelectCurrentPage}
                className="flex items-center gap-1.5 font-bold text-slate-700 hover:text-orange-600 transition-colors"
              >
                {isAllCurrentPageSelected ? (
                  <CheckSquare className="w-3.5 h-3.5 text-orange-600" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>Select Page ({currentPagePrompts.length})</span>
              </button>

              {selectedCount > 0 && (
                <button
                  onClick={handleClearSelection}
                  className="text-[11px] text-rose-500 hover:text-rose-700 underline font-medium"
                >
                  Clear ({selectedCount})
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(selectedCount > 0 || currentPagePrompts.length > 0) && (() => {
            const fwFilterMap: Record<string, 'all' | 'gepa' | 'fable5' | 'gepaplus' | 'ninestep'> = {
              all: 'all',
              '9-Step Cognitive Mediation': 'ninestep',
              'GEPA Classic': 'gepa',
              'Ruben Fable 5': 'fable5',
              'GEPA⁺ Unified': 'gepaplus'
            };
            const targetFw = fwFilterMap[selectedFramework] || 'all';
            const targetPrompts = selectedCount > 0 ? selectedPromptsList : currentPagePrompts;
            const filterSummary = [
              selectedNiche !== 'all' ? `Niche: ${selectedNiche}` : 'All Niches',
              selectedDifficulty !== 'all' ? `Difficulty: ${selectedDifficulty}` : null,
              searchQuery.trim() ? `Search: "${searchQuery.trim()}"` : null
            ]
              .filter(Boolean)
              .join(' | ');

            return (
              <button
                onClick={() => handleCopyAsMarkdown(targetPrompts, targetFw, filterSummary)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                  copiedBatchMd
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-white border-orange-200 hover:bg-orange-50 hover:border-orange-400 text-orange-700'
                }`}
                title="Export customized prompt results as formatted Markdown (.md) directly to clipboard"
              >
                {copiedBatchMd ? <Check className="w-3 h-3 text-emerald-600" /> : <FileText className="w-3 h-3 text-orange-600" />}
                <span>
                  {copiedBatchMd
                    ? 'Copied .md to Clipboard!'
                    : selectedCount > 0
                    ? `Copy Selected as .md (${selectedCount})`
                    : `Copy Results as .md (${currentPagePrompts.length})`}
                </span>
              </button>
            );
          })()}

          {selectedCount > 0 && (
            <button
              onClick={() => setIsBatchExportOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <Download className="w-3 h-3 text-orange-600" />
              <span>Export {selectedCount} Selected</span>
            </button>
          )}
          <span>Page {currentPage} of {totalPages}</span>
        </div>
      </div>

      {/* Prompts Cards Grid */}
      {currentPagePrompts.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-3 text-xl border border-orange-200">
            🔍
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">No prompts found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            Try adjusting your search query, difficulty filter, or clearing filters.
          </p>
          <button
            onClick={clearAllFilters}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold hover:from-orange-600 hover:to-red-600 transition-colors shadow-md shadow-orange-500/20"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {currentPagePrompts.map((prompt) => {
            const effectivePrompt = getEffectivePrompt(prompt);
            const isExpanded = expandedCardId === prompt.id;
            const isEditing = editingCardId === prompt.id;
            const nicheMeta = getNicheMeta(prompt.niche);
            const activeTab = activeFwTab[prompt.id] || 'gepa';
            const activePromptText = resolveFrameworkPromptText(effectivePrompt, activeTab);
            const skills = getSkillsForNiche(prompt.niche, prompt.difficulty, parseInt(prompt.id.replace(/\D/g, '')) || 1);

            return (
              <div
                key={prompt.id}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden bg-white ${
                  isExpanded
                    ? 'border-orange-500 shadow-xl ring-2 ring-orange-500/15 col-span-1 md:col-span-2 lg:col-span-3'
                    : 'border-slate-200/90 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-500/5'
                }`}
              >
                {/* Card Header */}
                <div
                  onClick={() => handleCardExpand(prompt)}
                  className="p-4 cursor-pointer select-none flex items-start justify-between gap-3 hover:bg-orange-50/20 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Checkbox for batch selection */}
                    <div
                      onClick={(e) => handleToggleSelectPrompt(prompt, e)}
                      className="pt-1 text-slate-400 hover:text-orange-600 transition-colors"
                      title={selectedPromptMap[prompt.id] ? 'Deselect prompt' : 'Select for batch export'}
                    >
                      {selectedPromptMap[prompt.id] ? (
                        <CheckSquare className="w-4 h-4 text-orange-600" />
                      ) : (
                        <Square className="w-4 h-4 hover:border-orange-400" />
                      )}
                    </div>

                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 border"
                      style={{ backgroundColor: `${nicheMeta.color}15`, color: nicheMeta.color, borderColor: `${nicheMeta.color}30` }}
                    >
                      {nicheMeta.emoji}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-2">
                        <h3 className="text-sm font-bold text-slate-900 leading-tight truncate">
                          {effectivePrompt.title}
                        </h3>
                        {prompt.id.startsWith('new150k-') && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-gradient-to-r from-orange-500 to-rose-500 text-white shrink-0">
                            ✨ NEW 150K
                          </span>
                        )}
                        {effectivePrompt.isCustomized && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                            Customized
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-lg border"
                          style={{
                            backgroundColor: `${nicheMeta.color}15`,
                            color: nicheMeta.color,
                            borderColor: `${nicheMeta.color}30`
                          }}
                        >
                          {prompt.niche}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 truncate max-w-[140px]">
                          {effectivePrompt.role}
                        </span>
                        {prompt.sectionName && (
                          <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200/80 text-indigo-700 truncate max-w-[145px]">
                            {prompt.sectionName}
                          </span>
                        )}
                        <ComplexityBadge difficulty={prompt.difficulty} />
                      </div>
                    </div>
                  </div>

                  {/* Card Right Info */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-xs font-black text-orange-600">
                      ${prompt.price}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      ↓ {prompt.downloads.toLocaleString()}
                    </span>
                    <div className={`text-slate-400 transition-transform text-xs mt-1 ${isExpanded ? 'rotate-180 text-orange-500 font-bold' : ''}`}>
                      ▼
                    </div>
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-orange-50/20">
                    {/* Prompt Depth Profile Bar */}
                    <div className="mb-2.5 px-3 py-2 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-600">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                          Prompt Depth:
                        </span>
                        <ComplexityBadge difficulty={prompt.difficulty} showDepthDetail />
                      </div>
                      <span className="text-slate-500 font-medium">
                        {getComplexityMeta(prompt.difficulty).description}
                      </span>
                    </div>

                    {/* Framework Tabs Selector & Inline Customize Toggle */}
                    <div className="flex items-center justify-between gap-2 mb-3 flex-wrap pt-2">
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        <button
                          onClick={() => setActiveFwTab(prev => ({ ...prev, [prompt.id]: 'ninestep' }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            activeTab === 'ninestep'
                              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white shadow-xs'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-purple-300'
                          }`}
                        >
                          🧠 9-Step Mediation
                        </button>
                        <button
                          onClick={() => setActiveFwTab(prev => ({ ...prev, [prompt.id]: 'gepa' }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            activeTab === 'gepa'
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-orange-300'
                          }`}
                        >
                          {prompt.section === 'visual-prompt-direction' ||
                          prompt.section === 'ai-image-prompts' ||
                          prompt.section === 'portrait-photography'
                            ? '🎨 Master Image Prompt'
                            : '📋 GEPA 6-Block'}
                        </button>
                        <button
                          onClick={() => setActiveFwTab(prev => ({ ...prev, [prompt.id]: 'fable5' }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            activeTab === 'fable5'
                              ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-xs'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-orange-300'
                          }`}
                        >
                          ✦ Ruben Fable 5 (11-Block)
                        </button>
                        <button
                          onClick={() => setActiveFwTab(prev => ({ ...prev, [prompt.id]: 'gepaplus' }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            activeTab === 'gepaplus'
                              ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-xs'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-orange-300'
                          }`}
                        >
                          ⚡ GEPA⁺ Unified
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {effectivePrompt.isCustomized && (
                          <button
                            onClick={() => resetCustomPrompt(prompt.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-rose-300 text-rose-600 text-[11px] font-bold flex items-center gap-1 transition-colors"
                            title="Reset customizations back to original prompt"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset</span>
                          </button>
                        )}
                        <button
                          onClick={() => setEditingCardId(isEditing ? null : prompt.id)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                            isEditing
                              ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-orange-400 hover:text-orange-600'
                          }`}
                          title="Customize title, role, context notes, or edit prompt text before copying as .md"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditing ? 'Done Customizing' : 'Customize Inline'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline Customizer Panel */}
                    {isEditing && (
                      <div className="mb-3 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/90 space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10.5px] font-bold uppercase tracking-wider text-amber-900 mb-1">
                              Custom Deliverable Title
                            </label>
                            <input
                              type="text"
                              value={customOverrides[prompt.id]?.title ?? prompt.title}
                              onChange={(e) =>
                                setCustomOverrides(prev => ({
                                  ...prev,
                                  [prompt.id]: { ...prev[prompt.id], title: e.target.value }
                                }))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-orange-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10.5px] font-bold uppercase tracking-wider text-amber-900 mb-1">
                              Custom Role / Persona
                            </label>
                            <input
                              type="text"
                              value={customOverrides[prompt.id]?.role ?? prompt.role}
                              onChange={(e) =>
                                setCustomOverrides(prev => ({
                                  ...prev,
                                  [prompt.id]: { ...prev[prompt.id], role: e.target.value }
                                }))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-orange-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-bold uppercase tracking-wider text-amber-900 mb-1">
                            Custom Context / Variables / Brand Voice Notes (Included in .md Export)
                          </label>
                          <input
                            type="text"
                            value={customOverrides[prompt.id]?.notes ?? ''}
                            onChange={(e) =>
                              setCustomOverrides(prev => ({
                                ...prev,
                                [prompt.id]: { ...prev[prompt.id], notes: e.target.value }
                              }))
                            }
                            placeholder="e.g. Target market: MENA fintech SaaS, Tone: Executive, Output language: English..."
                            className="w-full px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-bold uppercase tracking-wider text-amber-900 mb-1">
                            Edit Prompt Body ({activeTab.toUpperCase()})
                          </label>
                          <textarea
                            rows={7}
                            value={activePromptText}
                            onChange={(e) => {
                              const newText = e.target.value;
                              setCustomOverrides(prev => ({
                                ...prev,
                                [prompt.id]: {
                                  ...prev[prompt.id],
                                  texts: {
                                    ...prev[prompt.id]?.texts,
                                    [activeTab]: newText
                                  }
                                }
                              }));
                            }}
                            className="w-full p-3 rounded-lg border border-amber-200 bg-white font-mono text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>
                    )}

                    {/* Prompt Box (Read-only preview when not editing) */}
                    {!isEditing && (
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-800 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto shadow-inner mb-3">
                        {effectivePrompt.customNotes && (
                          <div className="mb-2.5 pb-2 border-b border-amber-200/80 text-amber-900 bg-amber-50/70 px-2.5 py-1.5 rounded-lg font-sans text-[11px]">
                            <strong>Custom Context:</strong> {effectivePrompt.customNotes}
                          </div>
                        )}
                        {activePromptText}
                      </div>
                    )}

                    {/* Deep Operational Modules (If Expansion Card) */}
                    {prompt.expansionCard && (
                      <div className="mb-4 rounded-2xl bg-white border border-orange-200/90 p-3.5 shadow-xs">
                        <div className="flex items-center justify-between mb-3 flex-wrap gap-2 pb-2 border-b border-orange-100">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-600 to-red-600 text-white">
                              Deep Operational Module
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              Production Runbook & Revenue Architecture
                            </span>
                          </div>
                          <button
                            onClick={() => setIsAppendixModalOpen(true)}
                            className="text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>View Enterprise Appendix</span>
                          </button>
                        </div>

                        {/* Module Sub-Tabs */}
                        <div className="flex items-center gap-1.5 mb-3 overflow-x-auto no-scrollbar">
                          {[
                            { key: 'plan', label: '📅 7-Day Plan', count: prompt.expansionCard.deepModules.fastStart7DayPlan.length },
                            { key: 'mistakes', label: '⚠️ 5 Costly Mistakes', count: prompt.expansionCard.deepModules.commonMistakes.length },
                            { key: 'pricing', label: '💰 Pricing (USD)', count: prompt.expansionCard.deepModules.pricingPackaging.length },
                            { key: 'pillars', label: '🚀 5 Content Pillars', count: '50 Examples' }
                          ].map((t) => {
                            const curTab = deepModuleTab[prompt.id] || 'plan';
                            const isActive = curTab === t.key;
                            return (
                              <button
                                key={t.key}
                                onClick={() => setDeepModuleTab(prev => ({ ...prev, [prompt.id]: t.key as any }))}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                                  isActive
                                    ? 'bg-orange-600 text-white shadow-xs'
                                    : 'bg-slate-50 text-slate-700 hover:bg-orange-50 hover:text-orange-600 border border-slate-200'
                                }`}
                              >
                                <span>{t.label}</span>
                                <span className={`text-[10px] ml-1.5 px-1.5 py-0.2 rounded-md ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-slate-600'}`}>
                                  {t.count}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Sub-Tab 1: 7-Day Plan */}
                        {(deepModuleTab[prompt.id] || 'plan') === 'plan' && (
                          <div className="space-y-2 text-xs">
                            {prompt.expansionCard.deepModules.fastStart7DayPlan.map((step: string, sIdx: number) => (
                              <div key={sIdx} className="p-2 rounded-xl bg-orange-50/40 border border-orange-100 flex items-start gap-2 text-slate-800">
                                <span className="w-5 h-5 rounded-full bg-orange-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                  {sIdx + 1}
                                </span>
                                <span className="leading-relaxed">{step}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Sub-Tab 2: 5 Common Mistakes */}
                        {(deepModuleTab[prompt.id] || 'plan') === 'mistakes' && (
                          <div className="space-y-2 text-xs">
                            {prompt.expansionCard.deepModules.commonMistakes.map((mistake: string, mIdx: number) => (
                              <div key={mIdx} className="p-2.5 rounded-xl bg-rose-50/50 border border-rose-200/80 flex items-start gap-2 text-rose-950">
                                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                <span className="leading-relaxed font-medium">{mistake}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Sub-Tab 3: Pricing & Packaging */}
                        {(deepModuleTab[prompt.id] || 'plan') === 'pricing' && (
                          <div className="space-y-2 text-xs">
                            {prompt.expansionCard.deepModules.pricingPackaging.map((tier: string, tIdx: number) => (
                              <div key={tIdx} className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/80 flex items-start gap-2.5 text-emerald-950">
                                <DollarSign className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <div className="leading-relaxed font-mono font-medium">{tier}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Sub-Tab 4: Content Pillars & 50 Viral Examples */}
                        {(deepModuleTab[prompt.id] || 'plan') === 'pillars' && (
                          <div className="space-y-2 text-xs">
                            {prompt.expansionCard.deepModules.contentPillars.map((pillar: any, pIdx: number) => {
                              const isPillarOpen = expandedPillarIdx[prompt.id] === pIdx;
                              return (
                                <div key={pIdx} className="rounded-xl border border-slate-200 overflow-hidden">
                                  <button
                                    onClick={() => setExpandedPillarIdx(prev => ({ ...prev, [prompt.id]: isPillarOpen ? null : pIdx }))}
                                    className="w-full p-2.5 bg-slate-50 hover:bg-orange-50/60 flex items-center justify-between text-left font-bold text-slate-800 transition-colors cursor-pointer"
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <span className="text-orange-600">✦</span>
                                      <span>{pillar.pillarName}</span>
                                    </span>
                                    <span className="text-[11px] font-mono text-slate-500">
                                      {pillar.examples.length} Hooks {isPillarOpen ? '▲' : '▼'}
                                    </span>
                                  </button>
                                  {isPillarOpen && (
                                    <div className="p-2.5 bg-white space-y-1.5 border-t border-slate-200">
                                      {pillar.examples.map((ex: string, exIdx: number) => (
                                        <div key={exIdx} className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-slate-50 text-slate-700">
                                          <span className="leading-relaxed">• {ex}</span>
                                          <button
                                            onClick={() => onCopy(ex, `${pillar.pillarName} Hook`)}
                                            className="px-2 py-0.5 rounded bg-orange-100 hover:bg-orange-200 text-orange-800 text-[10px] font-bold shrink-0 transition-colors cursor-pointer"
                                          >
                                            Copy
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Required Skills Section */}
                    <div className="mb-3">
                      <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 flex items-center gap-1">
                        <span>🎓 Required AI Capabilities & Skills</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {skills.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => onSelectSkill(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-700 hover:border-orange-400 hover:text-orange-600 transition-colors shadow-2xs"
                          >
                            <span>{s.icon}</span>
                            <span>{s.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons Toolbar */}
                    <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleCopyPrompt(prompt, activeTab)}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-orange-500/25 transition-all"
                        >
                          {copiedId === prompt.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === prompt.id ? 'Copied!' : 'Copy Prompt'}</span>
                        </button>

                        <button
                          onClick={() =>
                            handleCopyAsMarkdown(
                              [prompt],
                              activeTab,
                              `Single Prompt (${activeTab.toUpperCase()})`,
                              prompt.id
                            )
                          }
                          className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer ${
                            copiedMdId === prompt.id
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                              : 'bg-orange-50/80 border-orange-300 text-orange-800 hover:bg-orange-100 hover:border-orange-400'
                          }`}
                          title="Copy this customized prompt formatted as a .md Markdown file directly to clipboard"
                        >
                          {copiedMdId === prompt.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <FileText className="w-3.5 h-3.5 text-orange-600" />}
                          <span>{copiedMdId === prompt.id ? 'Copied .md!' : 'Copy as .md'}</span>
                        </button>

                        <button
                          onClick={() => onSaveFavorite(effectivePrompt)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                            isFavorite(prompt.id)
                              ? 'bg-red-50 border-red-300 text-red-600'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-600'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorite(prompt.id) ? 'fill-current text-red-500' : 'text-red-500'}`} />
                          <span>{isFavorite(prompt.id) ? 'Saved' : 'Save'}</span>
                        </button>

                        {/* Export Menu Dropdown */}
                        <div className="relative export-menu-container">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setExportDropdownPromptId(exportDropdownPromptId === prompt.id ? null : prompt.id);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-orange-400 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1.5 transition-colors shadow-2xs"
                            title="Export prompt to Markdown, JSON, or YAML"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export</span>
                          </button>

                          {exportDropdownPromptId === prompt.id && (
                            <div className="absolute left-0 sm:left-auto sm:right-0 bottom-full mb-1.5 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-1.5 z-40 animate-in fade-in zoom-in-95 duration-100 text-xs">
                              <div className="px-2 py-1 text-[10px] font-black uppercase text-orange-600 tracking-wider">
                                Markdown (.md)
                              </div>
                              <button
                                onClick={() => {
                                  handleCopyAsMarkdown(
                                    [prompt],
                                    activeTab,
                                    `Single Prompt (${activeTab.toUpperCase()})`,
                                    prompt.id
                                  );
                                  setExportDropdownPromptId(null);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <Copy className="w-3.5 h-3.5 text-orange-600" />
                                <div>
                                  <div className="font-bold">Copy .md to Clipboard</div>
                                  <div className="text-[10px] text-slate-400">Formatted Markdown (active tab)</div>
                                </div>
                              </button>
                              <button
                                onClick={() => {
                                  handleCopyAsMarkdown([prompt], 'all', 'All 4 Frameworks', prompt.id);
                                  setExportDropdownPromptId(null);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <FileText className="w-3.5 h-3.5 text-amber-600" />
                                <div>
                                  <div className="font-bold">Copy All Frameworks .md</div>
                                  <div className="text-[10px] text-slate-400">Full 4-framework Markdown bundle</div>
                                </div>
                              </button>
                              <button
                                onClick={() => handleQuickExportPrompt(prompt, 'markdown_playgrounds', activeTab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <Download className="w-3.5 h-3.5 text-orange-500" />
                                <div>
                                  <div className="font-bold">Download Markdown (.md)</div>
                                  <div className="text-[10px] text-slate-400">Save .md file locally</div>
                                </div>
                              </button>

                              <div className="px-2 py-1 text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mt-1 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                                Local Storage & Configs
                              </div>
                              <button
                                onClick={() => handleQuickExportPrompt(prompt, 'json_full', activeTab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <FileJson className="w-3.5 h-3.5 text-blue-500" />
                                <div>
                                  <div className="font-bold">Export JSON (.json)</div>
                                  <div className="text-[10px] text-slate-400">Structured prompt object</div>
                                </div>
                              </button>
                              <button
                                onClick={() => handleQuickExportPrompt(prompt, 'yaml_local', activeTab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <FileCode className="w-3.5 h-3.5 text-emerald-500" />
                                <div>
                                  <div className="font-bold">Export YAML (.yaml)</div>
                                  <div className="text-[10px] text-slate-400">Clean YAML 1.2 manifest</div>
                                </div>
                              </button>

                              <div className="px-2 py-1 text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mt-1 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                                LLM Fine-Tuning Datasets
                              </div>
                              <button
                                onClick={() => handleQuickExportPrompt(prompt, 'jsonl_chatml', activeTab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                <div>
                                  <div className="font-bold">ChatML / OpenAI (.jsonl)</div>
                                  <div className="text-[10px] text-slate-400">System/User/Assistant turn</div>
                                </div>
                              </button>
                              <button
                                onClick={() => handleQuickExportPrompt(prompt, 'json_alpaca', activeTab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <Cpu className="w-3.5 h-3.5 text-purple-500" />
                                <div>
                                  <div className="font-bold">Alpaca Dataset (.json)</div>
                                  <div className="text-[10px] text-slate-400">Instruction-Input-Output</div>
                                </div>
                              </button>
                              <button
                                onClick={() => handleQuickExportPrompt(prompt, 'yaml_dataset', activeTab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors text-left"
                              >
                                <FileCode className="w-3.5 h-3.5 text-purple-400" />
                                <div>
                                  <div className="font-bold">Fine-Tuning YAML (.yaml)</div>
                                  <div className="text-[10px] text-slate-400">Axolotl / Ollama format</div>
                                </div>
                              </button>

                              <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                              <button
                                onClick={() => {
                                  setSelectedPromptMap((prev) => ({ ...prev, [prompt.id]: prompt }));
                                  setIsBatchExportOpen(true);
                                  setExportDropdownPromptId(null);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-orange-100/70 dark:hover:bg-orange-950/50 text-orange-700 dark:text-orange-400 font-bold transition-colors text-left"
                              >
                                <Sliders className="w-3.5 h-3.5 text-orange-600" />
                                <span>Batch / Custom Export...</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Advanced Tool Shortcuts */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {onGenerateSkill && (
                          <button
                            onClick={() =>
                              onGenerateSkill({
                                title: effectivePrompt.title,
                                content: effectivePrompt.customNotes
                                  ? `Custom Context:\n${effectivePrompt.customNotes}\n\n${activePromptText}`
                                  : activePromptText,
                                niche: effectivePrompt.niche,
                                role: effectivePrompt.role,
                                difficulty: effectivePrompt.difficulty,
                                framework: activeTab.toUpperCase(),
                              })
                            }
                            className="px-2.5 py-1.5 rounded-xl bg-orange-50/90 border border-orange-300 text-[11px] font-bold text-orange-800 hover:bg-orange-100 hover:border-orange-400 flex items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                            title="Convert this prompt into an installable Claude SKILL.md"
                          >
                            <Code2 className="w-3 h-3 text-orange-600" />
                            <span>To Skill</span>
                          </button>
                        )}

                        <button
                          onClick={() => onCustomizeInBuilder(effectivePrompt)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-orange-600 hover:border-orange-300 flex items-center gap-1 transition-colors shadow-2xs"
                          title="Open in Smart Builder Wizard"
                        >
                          <Wand2 className="w-3 h-3 text-orange-500" />
                          <span>Customize</span>
                        </button>

                        <button
                          onClick={() => onUseInAutomation(effectivePrompt)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-emerald-600 hover:border-emerald-300 flex items-center gap-1 transition-colors shadow-2xs"
                          title="Generate n8n/Make Workflow"
                        >
                          <Zap className="w-3 h-3 text-emerald-500" />
                          <span>Automate</span>
                        </button>

                        <button
                          onClick={() => onTestInPlayground(effectivePrompt)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-purple-600 hover:border-purple-300 flex items-center gap-1 transition-colors shadow-2xs"
                          title="Test Live in Agent Playground"
                        >
                          <Bot className="w-3 h-3 text-purple-500" />
                          <span>Playground</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls with Direct Page Jump across all 150,000 Prompts */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 py-4 flex-wrap">
          <button
            onClick={() => { setCurrentPage(prev => Math.max(1, prev - 1)); window.scrollTo({ top: 400, behavior: 'smooth' }); }}
            disabled={currentPage === 1}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:border-orange-400 hover:text-orange-600 transition-colors shadow-2xs"
          >
            ← Prev
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
              let pageNum = i + 1;
              if (totalPages > 7) {
                if (currentPage > 4) {
                  pageNum = currentPage - 3 + i;
                  if (pageNum > totalPages) pageNum = totalPages - (6 - i);
                }
              }
              const isActive = currentPage === pageNum;
              return (
                <button
                  key={pageNum}
                  onClick={() => { setCurrentPage(pageNum); window.scrollTo({ top: 400, behavior: 'smooth' }); }}
                  className={`min-w-8 px-2 h-8 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md shadow-orange-500/20'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-orange-50 hover:text-orange-600'
                  }`}
                >
                  {pageNum.toLocaleString()}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => { setCurrentPage(prev => Math.min(totalPages, prev + 1)); window.scrollTo({ top: 400, behavior: 'smooth' }); }}
            disabled={currentPage === totalPages}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:border-orange-400 hover:text-orange-600 transition-colors shadow-2xs"
          >
            Next →
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = parseInt(jumpPageInput, 10);
              if (!Number.isNaN(parsed)) {
                setCurrentPage(Math.max(1, Math.min(totalPages, parsed)));
                setJumpPageInput('');
                window.scrollTo({ top: 400, behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-1.5 pl-2 ml-1 border-l border-slate-200 text-xs text-slate-500"
          >
            <span>Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpPageInput}
              onChange={(e) => setJumpPageInput(e.target.value)}
              placeholder="Jump..."
              className="w-20 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors"
            >
              Go
            </button>
          </form>
        </div>
      )}

      {/* Batch Export Modal */}
      <BatchExportModal
        isOpen={isBatchExportOpen}
        onClose={() => setIsBatchExportOpen(false)}
        selectedPrompts={selectedPromptsList}
        onClearSelection={handleClearSelection}
        onSelectAllPage={handleToggleSelectCurrentPage}
        isAllPageSelected={isAllCurrentPageSelected}
        totalPagePromptsCount={currentPagePrompts.length}
        onNavigateToFineTuning={onNavigateToFineTuning}
      />

      {/* Global Enterprise Appendix Modal */}
      <EnterpriseAppendixModal
        isOpen={isAppendixModalOpen}
        onClose={() => setIsAppendixModalOpen(false)}
        onCopy={onCopy}
      />

      {/* 150K Master Index, Schema, 120 Roles, 15 Sections & 150 Sequential Batches Modal */}
      <MasterIndexModal
        isOpen={isMasterIndexOpen}
        onClose={() => setIsMasterIndexOpen(false)}
        onCopy={onCopy}
        onSelectNiche={(n) => {
          setSelectedNiche(n);
          setCurrentPage(1);
        }}
        onSelectSection={(s) => {
          setSelectedSection(s);
          setCurrentPage(1);
        }}
      />
    </div>
  );
};
