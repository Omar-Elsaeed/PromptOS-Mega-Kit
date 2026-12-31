import React, { useState, useMemo, useRef, useEffect, lazy, Suspense } from 'react';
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
  RotateCcw,
  FlaskConical,
  Loader2
} from 'lucide-react';
import { PromptItem, DifficultyLevel, FrameworkType } from '../types';
import { NICHES_LIST, getNicheMeta } from '../data/niches';
import { VIBE_AGENTS_CONFIG } from '../data/vibeAgents';
import { ComplexityBadge, getComplexityMeta } from './ComplexityBadge';
import type { PromptToSkillPayload } from './ClaudeSkillStudio';
import { NEW_50_NICHES } from '../data/nicheCatalog300';
import {
  TOTAL_PROMPTS_150K,
  PROMPTS_PER_NICHE,
  PROMPT_SECTIONS,
  UNDERSERVED_NICHES_14,
} from '../data/libraryExpansion150k';
import type { ExpandedRolePromptCard } from '../data/nichesExpansion';

const BatchExportModal = lazy(() =>
  import('./BatchExportModal').then((m) => ({ default: m.BatchExportModal }))
);
const EnterpriseAppendixModal = lazy(() =>
  import('./EnterpriseAppendixModal').then((m) => ({ default: m.EnterpriseAppendixModal }))
);
const MasterIndexModal = lazy(() =>
  import('./MasterIndexModal').then((m) => ({ default: m.MasterIndexModal }))
);
import { resolveFrameworkPromptText } from '../utils/promptResolver';
import type { ExportFormat } from '../utils/promptExporters';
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
  onEvaluateInLab?: (prompt: PromptItem, promptText: string) => void;
  selectedNiche?: string;
  onSelectNiche?: (niche: string) => void;
  focusPromptId?: string | null;
  onConsumeFocusPrompt?: () => void;
  language?: 'en' | 'ar';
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
  onEvaluateInLab,
  selectedNiche: externalSelectedNiche,
  onSelectNiche,
  focusPromptId,
  onConsumeFocusPrompt,
  language = 'en',
}) => {
  const isAr = language === 'ar';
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
  const [promptVariables, setPromptVariables] = useState<Record<string, Record<string, string>>>({});

  const extractVariables = (text: string): string[] => {
    const matches = new Set<string>();
    const regex = /\[([A-Za-z][A-Za-z0-9 _/-]{1,36})\]|\{\{([A-Za-z][A-Za-z0-9 _/-]{1,36})\}\}/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const token = (m[1] || m[2] || '').trim();
      if (token && !/^(BLOCK|STEP|PHASE|SECTION|NOTE|OPTIONAL)/i.test(token)) {
        matches.add(token);
      }
      if (matches.size >= 6) break;
    }
    return Array.from(matches);
  };

  const applyVariables = (promptId: string, text: string): string => {
    const vals = promptVariables[promptId];
    if (!vals) return text;
    let out = text;
    (Object.entries(vals) as Array<[string, string]>).forEach(([key, val]) => {
      if (!val || !val.trim()) return;
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(`\\[${escaped}\\]|\\{\\{${escaped}\\}\\}`, 'g'), val);
    });
    return out;
  };

  // Auto-expand focused prompt when opened from Hero Resume Strip or Command Palette
  useEffect(() => {
    if (focusPromptId) {
      setExpandedCardId(focusPromptId);
      setActiveFwTab((prev) => ({ ...prev, [focusPromptId]: prev[focusPromptId] || 'gepa' }));
      onConsumeFocusPrompt?.();
    }
  }, [focusPromptId, onConsumeFocusPrompt]);

  // Reset page & role filter when search or niche changes externally
  useEffect(() => {
    setCurrentPage(1);
    setSelectedRole('all');
  }, [externalSearchQuery, externalSelectedNiche]);

  // Lazily load the ~70 KB curated flagship prompts right after mount so initial chunk stays slim
  const [curatedFlagships, setCuratedFlagships] = useState<PromptItem[]>([]);
  useEffect(() => {
    let cancelled = false;
    import('../data/curatedNewPrompts150k')
      .then((mod) => {
        if (!cancelled) setCuratedFlagships(mod.CURATED_150K_FLAGSHIP_PROMPTS);
      })
      .catch((err) => {
        console.error('Failed to load curated flagship prompts:', err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Lazily load the ~1.47 MB nichesExpansion dataset only when the user visits Enterprise Expansion niches
  const [loadedExpansionCards, setLoadedExpansionCards] = useState<ExpandedRolePromptCard[] | null>(null);
  const [isLoadingExpansion, setIsLoadingExpansion] = useState(false);
  const [expansionLoadError, setExpansionLoadError] = useState<string | null>(null);

  const isExpansionNicheRequested =
    selectedNiche === 'expansion' ||
    [
      'autonomous ai',
      'spatial computing',
      'generative video',
      'fractional ai',
      'longevity',
      'circular economy',
    ].some((k) => selectedNiche.toLowerCase().includes(k));

  useEffect(() => {
    if (!isExpansionNicheRequested || loadedExpansionCards !== null) return;
    let cancelled = false;
    setIsLoadingExpansion(true);
    setExpansionLoadError(null);
    import('../data/nichesExpansion')
      .then((mod) => {
        if (!cancelled) {
          setLoadedExpansionCards(mod.ALL_EXPANSION_CARDS);
          setIsLoadingExpansion(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load expansion prompts:', err);
        if (!cancelled) {
          setExpansionLoadError('Could not load enterprise expansion blueprints. Please try again.');
          setIsLoadingExpansion(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isExpansionNicheRequested, loadedExpansionCards]);

  // Convert loaded expansion cards into rich PromptItem objects
  const expansionPromptItems = useMemo<PromptItem[]>(() => {
    if (!loadedExpansionCards || loadedExpansionCards.length === 0) return [];
    const iconMap: Record<number, string> = {
      205: '🤖',
      206: '🥽',
      207: '🎬',
      208: '📈',
      209: '🧬',
      210: '🌱',
    };
    return loadedExpansionCards.map((card) => ({
      id: card.cardId,
      title: card.title,
      niche: card.nicheTag,
      role: card.roleTag,
      difficulty: card.difficulty,
      framework: 'GEPA⁺ Unified' as FrameworkType,
      downloads: 8800 + ((card.nicheId * 31) % 950),
      price: 47,
      icon: iconMap[card.nicheId] || '✦',
      gepa: card.frameworks.gepa6Block,
      fable: card.frameworks.rubenFales5,
      gepaplus: card.frameworks.gepaPlus,
      ninestep: card.frameworks.nineStep,
      prompt: card.frameworks.gepaPlus,
      expansionCard: card,
    }));
  }, [loadedExpansionCards]);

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

  // Keyboard shortcut '/' for focusing library search (Cmd/Ctrl+K is reserved for global Command Palette)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag || '')) {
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
    const matchingFlagships = curatedFlagships.filter((p) => {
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
    expansionPromptItems,
    curatedFlagships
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
    const text = applyVariables(prompt.id, resolveFrameworkPromptText(effective, format));
    const withNotes = effective.customNotes
      ? `${text}\n\n# Custom Context & Instructions\n${effective.customNotes}`
      : text;

    onCopy(withNotes, `${effective.title} (${format.toUpperCase()})`);
    setCopiedId(prompt.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAsMarkdown = async (
    promptsToExport: PromptItem[],
    frameworkFilter: 'all' | 'gepa' | 'fable5' | 'gepaplus' | 'ninestep',
    label?: string,
    singleCardId?: string
  ) => {
    if (promptsToExport.length === 0) return;
    const effectiveList = promptsToExport.map(getEffectivePrompt);
    effectiveList.forEach(p => onAddToHistory(p));

    const { generatePromptExport } = await import('../utils/promptExporters');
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

  const handleQuickExportPrompt = async (
    prompt: PromptItem,
    exportFormat: ExportFormat,
    frameworkTab?: 'gepa' | 'fable5' | 'gepaplus' | 'ninestep'
  ) => {
    const effective = getEffectivePrompt(prompt);
    onAddToHistory(effective);
    const { generatePromptExport, triggerFileDownload } = await import('../utils/promptExporters');
    const result = generatePromptExport([effective], {
      format: exportFormat,
      framework: frameworkTab || 'ninestep',
      includeMetadata: true
    });
    triggerFileDownload(result.content, result.filename, result.mimeType);
    setExportDropdownPromptId(null);
  };

  const handleExportPrompt = (prompt: PromptItem, frameworkTab?: 'gepa' | 'fable5' | 'gepaplus' | 'ninestep') => {
    void handleQuickExportPrompt(prompt, 'yaml_local', frameworkTab);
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
    <div id="prompt-library-grid" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Search & Action Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-3">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input
            id="library-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder={
              isAr
                ? 'ابحث في 150,000 مطالبة بالعنوان أو الدور أو القسم أو القطاع... (اضغط /)'
                : 'Search 150,000 prompts by title, role, section, or vertical... (Press /)'
            }
            className="w-full ps-10 pe-10 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20 focus:border-[#E85D26] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute end-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 p-0.5 cursor-pointer"
              aria-label={isAr ? 'مسح البحث' : 'Clear search'}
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
              className="appearance-none ps-3 pe-8 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-[#E85D26] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700"
            >
              <option value="default">{isAr ? 'الترتيب: الافتراضي' : 'Sort: Default'}</option>
              <option value="downloads">{isAr ? 'الأكثر تحميلاً' : 'Most Downloads'}</option>
              <option value="price-asc">{isAr ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}</option>
              <option value="price-desc">{isAr ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}</option>
            </select>
            <ArrowUpDown className="absolute end-3 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-400 pointer-events-none" />
          </div>

          {/* Section filter (20 Organizational Sections) */}
          <select
            value={selectedSection}
            onChange={(e) => { setSelectedSection(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-[#E85D26] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 max-w-full"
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
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-[#E85D26] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700"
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
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-[#E85D26] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700"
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
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showSavedOnly
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-zinc-700 dark:text-zinc-200 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-800'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-current' : 'text-rose-500'}`} />
            <span>Saved</span>
          </button>

          {/* Master Index & 150 Batches Button */}
          <button
            onClick={() => setIsMasterIndexOpen(true)}
            className="px-3 py-2 rounded-xl border border-zinc-900 dark:border-zinc-200 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Open 150K Master Index, 300 Niches, 20 Sections, 2,400+ Specialist Roles, and Sequential 1,000-Prompt Batch Exporter"
          >
            <Layers className="w-3.5 h-3.5 text-[#E85D26]" />
            <span>Master Index</span>
          </button>

          {/* Batch Export Button */}
          <button
            onClick={() => {
              if (selectedCount === 0) {
                handleToggleSelectCurrentPage();
              }
              setIsBatchExportOpen(true);
            }}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              selectedCount > 0
                ? 'bg-[#E85D26] border-[#E85D26] text-white'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-zinc-700 dark:text-zinc-200 hover:text-[#E85D26] hover:border-[#E85D26]/50'
            }`}
            title="Batch Export Selected Prompts"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export {selectedCount > 0 ? `(${selectedCount})` : 'Batch'}</span>
          </button>

          {/* Enterprise Appendix button */}
          <button
            onClick={() => setIsAppendixModalOpen(true)}
            className="px-3 py-2 rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50 dark:bg-orange-950/30 hover:bg-orange-100 dark:hover:bg-orange-950/60 text-orange-900 dark:text-orange-300 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Open Global Enterprise Appendix with Outreach, Pricing, and Contract Blueprints"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#E85D26] dark:text-orange-400" />
            <span>Appendix</span>
          </button>

          {/* Clear filters button */}
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Search Suggestions */}
      {!searchQuery && (
        <div className="flex items-center gap-1.5 flex-wrap mb-4 text-xs">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 me-1">
            {isAr ? 'جرّب البحث عن:' : 'Try searching:'}
          </span>
          {['SaaS Onboarding', 'RAG Architecture', 'Security Audit', 'Executive Memo', 'SQL Optimization'].map(
            (suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setSearchQuery(suggestion);
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-[#E85D26]/60 hover:text-[#E85D26] dark:hover:text-orange-400 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                {suggestion}
              </button>
            )
          )}
        </div>
      )}

      {/* 300 Niche Navigation Bar */}
      <div className="relative flex items-center gap-2 mb-4 bg-white dark:bg-[#171514] p-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90">
        <button
          onClick={() => scrollNiches('left')}
          className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-orange-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26] flex items-center justify-center shrink-0 z-10 transition-colors cursor-pointer"
          title="Scroll Left"
          aria-label="Scroll verticals left"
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
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              selectedNiche === 'all'
                ? 'bg-[#E85D26] text-white'
                : 'border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-[#E85D26]/50 hover:text-[#E85D26] dark:hover:text-orange-400'
            }`}
          >
            <span>All 300 Niches</span>
            <span className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded ${selectedNiche === 'all' ? 'bg-white/20 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}>
              150K
            </span>
          </button>

          {/* 50 Brand-New High-Demand Niches pill */}
          <button
            onClick={() => { setSelectedNiche('new50'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              selectedNiche === 'new50'
                ? 'bg-emerald-600 text-white'
                : 'border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
            }`}
          >
            <span>50 New Niches</span>
            <span className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded ${selectedNiche === 'new50' ? 'bg-white/20 text-white' : 'bg-emerald-200/70 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200'}`}>
              25K
            </span>
          </button>

          {/* 14 Underserved Priority Niches pill */}
          <button
            onClick={() => { setSelectedNiche('underserved'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              selectedNiche === 'underserved'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                : 'border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <span>14 Priority Niches</span>
            <span className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded ${selectedNiche === 'underserved' ? 'bg-white/20 dark:bg-black/15' : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'}`}>
              7K
            </span>
          </button>

          {/* 6 Enterprise Expansion Niches quick pill */}
          <button
            onClick={() => { setSelectedNiche('expansion'); setSelectedRole('all'); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              selectedNiche === 'expansion'
                ? 'bg-[#E85D26] text-white'
                : 'border border-orange-200 dark:border-orange-900/60 bg-orange-50/70 dark:bg-orange-950/30 text-orange-900 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-950/50'
            }`}
          >
            <span>6 Enterprise Niches</span>
            <span className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded ${selectedNiche === 'expansion' ? 'bg-white/20 text-white' : 'bg-orange-200/70 dark:bg-orange-900/50 text-orange-900 dark:text-orange-200'}`}>
              48
            </span>
          </button>

          {NICHES_LIST.map((nicheName) => {
            const meta = getNicheMeta(nicheName);
            const isSelected = selectedNiche === nicheName;
            return (
              <button
                key={nicheName}
                onClick={() => { setSelectedNiche(nicheName); setSelectedRole('all'); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#E85D26] text-white font-semibold'
                    : 'border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-[#E85D26]/50 hover:text-[#E85D26] dark:hover:text-orange-400'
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
          className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-orange-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-[#E85D26] flex items-center justify-center shrink-0 z-10 transition-colors cursor-pointer"
          title="Scroll Right"
          aria-label="Scroll verticals right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Dynamic Niche Specialist Roles Bar */}
      {activeNicheRoles.length > 0 && (
        <div className="mb-5 p-3 rounded-xl bg-zinc-50 dark:bg-[#171514] border border-zinc-200/90 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-2 px-1 flex-wrap gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Specialist Roles in {selectedNiche} ({activeNicheRoles.length})
            </span>
            {selectedRole !== 'all' && (
              <button
                onClick={() => { setSelectedRole('all'); setCurrentPage(1); }}
                className="text-[11px] font-semibold text-[#E85D26] dark:text-orange-400 hover:underline cursor-pointer"
              >
                Show all {activeNicheRoles.length} roles
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => { setSelectedRole('all'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedRole === 'all'
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                  : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-[#E85D26]/60'
              }`}
            >
              All {activeNicheRoles.length} Roles
            </button>
            {activeNicheRoles.map((roleTitle) => (
              <button
                key={roleTitle}
                onClick={() => { setSelectedRole(roleTitle); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedRole === roleTitle
                    ? 'bg-[#E85D26] text-white font-semibold'
                    : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-[#E85D26]/60 hover:text-[#E85D26] dark:hover:text-orange-400'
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
      {isLoadingExpansion ? (
        <div className="text-center py-16 px-4 rounded-xl bg-white dark:bg-[#171514] border border-zinc-200 dark:border-zinc-800 space-y-3" role="status">
          <Loader2 className="w-6 h-6 text-[#E85D26] animate-spin mx-auto" />
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Loading Enterprise Expansion Modules...
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Fetching 48 deep operational playbooks on demand for fast initial load.
          </p>
        </div>
      ) : expansionLoadError ? (
        <div className="text-center py-12 px-4 rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-3" role="alert">
          <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 mx-auto" />
          <p className="text-sm font-semibold text-red-900 dark:text-red-200">{expansionLoadError}</p>
          <button
            type="button"
            onClick={() => {
              setExpansionLoadError(null);
              setLoadedExpansionCards(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Load</span>
          </button>
        </div>
      ) : currentPagePrompts.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-xl bg-white dark:bg-[#171514] border border-zinc-200 dark:border-zinc-800">
          <div className="w-11 h-11 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 flex items-center justify-center mx-auto mb-3 border border-zinc-200 dark:border-zinc-800">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1">No prompts found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-4">
            Try adjusting your search query, difficulty filter, or resetting active filters.
          </p>
          <button
            onClick={clearAllFilters}
            className="px-4 py-2 rounded-lg bg-[#E85D26] hover:bg-[#D14C19] text-white text-xs font-semibold transition-colors cursor-pointer"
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
            const rawPromptText = resolveFrameworkPromptText(effectivePrompt, activeTab);
            const activePromptText = applyVariables(prompt.id, rawPromptText);
            const detectedVars = isExpanded ? extractVariables(rawPromptText) : [];
            const skills = getSkillsForNiche(prompt.niche, prompt.difficulty, parseInt(prompt.id.replace(/\D/g, '')) || 1);

            return (
              <div
                key={prompt.id}
                className={`rounded-xl border transition-colors overflow-hidden bg-white dark:bg-[#171514] ${
                  isExpanded
                    ? 'border-[#E85D26] ring-1 ring-[#E85D26]/20 col-span-1 md:col-span-2 lg:col-span-3'
                    : 'border-zinc-200/90 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                {/* Card Header */}
                <div
                  onClick={() => handleCardExpand(prompt)}
                  className="p-4 cursor-pointer select-none flex items-start justify-between gap-3 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/50 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Checkbox for batch selection */}
                    <div
                      onClick={(e) => handleToggleSelectPrompt(prompt, e)}
                      className="pt-0.5 text-zinc-400 hover:text-[#E85D26] transition-colors"
                      title={selectedPromptMap[prompt.id] ? 'Deselect prompt' : 'Select for batch export'}
                    >
                      {selectedPromptMap[prompt.id] ? (
                        <CheckSquare className="w-4 h-4 text-[#E85D26]" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </div>

                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0 border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                    >
                      {nicheMeta.emoji}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug truncate">
                          {effectivePrompt.title}
                        </h3>
                        {effectivePrompt.isCustomized && (
                          <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                            Edited
                          </span>
                        )}
                      </div>

                      {/* Quiet Unboxed Metadata Line (Zero Pill Soup) */}
                      <div className="flex items-center gap-1.5 flex-wrap text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[140px]">
                          {prompt.niche}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[150px]">{effectivePrompt.role}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium">{prompt.difficulty}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Right Info */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {prompt.downloads.toLocaleString()} uses
                    </span>
                    <div className={`text-zinc-400 transition-transform text-[10px] mt-1 ${isExpanded ? 'rotate-180 text-[#E85D26]' : ''}`}>
                      ▼
                    </div>
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40">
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

                    {/* Live Variable Substitution Bar (Auto-detected placeholders) */}
                    {!isEditing && detectedVars.length > 0 && (
                      <div className="mb-3 p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                            Quick Variables ({detectedVars.length} detected)
                          </span>
                          <span className="text-zinc-500 dark:text-zinc-400">
                            Type below to fill placeholders live before copying
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {detectedVars.map((varName) => (
                            <div key={varName}>
                              <label className="block text-[10px] font-mono text-zinc-500 dark:text-zinc-400 mb-0.5 truncate">
                                {varName}
                              </label>
                              <input
                                type="text"
                                value={promptVariables[prompt.id]?.[varName] || ''}
                                onChange={(e) =>
                                  setPromptVariables((prev) => ({
                                    ...prev,
                                    [prompt.id]: {
                                      ...(prev[prompt.id] || {}),
                                      [varName]: e.target.value,
                                    },
                                  }))
                                }
                                placeholder={`Enter ${varName}...`}
                                className="w-full px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#E85D26]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Prompt Box (Read-only preview when not editing) */}
                    {!isEditing && (
                      <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto mb-3">
                        {effectivePrompt.customNotes && (
                          <div className="mb-2.5 pb-2 border-b border-amber-200/80 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-1.5 rounded-lg font-sans text-[11px]">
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
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-400 flex items-center gap-1 transition-colors cursor-pointer"
                          title="Generate n8n/Make Workflow"
                        >
                          <Zap className="w-3 h-3 text-emerald-500" />
                          <span>Automate</span>
                        </button>

                        <button
                          onClick={() => onTestInPlayground(effectivePrompt)}
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 hover:border-[#E85D26] hover:text-[#E85D26] flex items-center gap-1 transition-colors cursor-pointer"
                          title="Test Live in Agent Playground"
                        >
                          <Bot className="w-3 h-3" />
                          <span>Playground</span>
                        </button>

                        {onEvaluateInLab && (
                          <button
                            onClick={() => onEvaluateInLab(effectivePrompt, activePromptText)}
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-[#E85D26] dark:hover:bg-[#E85D26] text-white dark:text-zinc-900 dark:hover:text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Send this prompt into the LLM Evaluation Lab to audit model outputs"
                          >
                            <FlaskConical className="w-3 h-3" />
                            <span>Evaluate in Lab</span>
                          </button>
                        )}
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
            className="px-3.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-xs font-semibold text-zinc-700 dark:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#E85D26] hover:text-[#E85D26] transition-colors cursor-pointer"
          >
            ← Prev
          </button>

          <div className="flex items-center gap-1 flex-wrap justify-center">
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
                  className={`min-w-8 px-2 h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E85D26] text-white'
                      : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-zinc-700 dark:text-zinc-300 hover:border-[#E85D26] hover:text-[#E85D26]'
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
            className="px-3.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#171514] text-xs font-semibold text-zinc-700 dark:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#E85D26] hover:text-[#E85D26] transition-colors cursor-pointer"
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
            className="flex items-center gap-1.5 ps-2 ms-1 border-s border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400"
          >
            <span className="tabular-nums">
              {isAr
                ? `صفحة ${currentPage.toLocaleString()} من ${totalPages.toLocaleString()}`
                : `Page ${currentPage.toLocaleString()} of ${totalPages.toLocaleString()}`}
            </span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpPageInput}
              onChange={(e) => setJumpPageInput(e.target.value)}
              placeholder="Jump..."
              className="w-20 px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-[#E85D26]"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Go
            </button>
          </form>
        </div>
      )}

      {/* Lazy-loaded Modals (mounted only when opened to keep initial bundle lean) */}
      <Suspense fallback={null}>
        {isBatchExportOpen && (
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
        )}

        {isAppendixModalOpen && (
          <EnterpriseAppendixModal
            isOpen={isAppendixModalOpen}
            onClose={() => setIsAppendixModalOpen(false)}
            onCopy={onCopy}
          />
        )}

        {isMasterIndexOpen && (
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
        )}
      </Suspense>
    </div>
  );
};
