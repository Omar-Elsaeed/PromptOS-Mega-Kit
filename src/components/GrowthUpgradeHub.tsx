import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Square,
  ArrowRight,
  AlertTriangle,
  Compass,
  Wand2,
  Layers,
  Globe,
  RotateCcw,
} from 'lucide-react';
import { AiCustomizerPath } from './growth/AiCustomizerPath';
import { NicheExpansionPath } from './growth/NicheExpansionPath';
import { MultiPlatformPath } from './growth/MultiPlatformPath';

interface GrowthUpgradeHubProps {
  onCopy: (text: string, title: string) => void;
  initialSubTab?: 'overview' | 'path1' | 'path2' | 'path3';
}

type GrowthSubTab = 'overview' | 'path1' | 'path2' | 'path3';

interface ChecklistItem {
  id: string;
  path: 'path1' | 'path2' | 'path3';
  label: string;
}

const STORAGE_KEY_CHECKLIST = 'promptos_3paths_checklist_v1';

const ROADMAP_MILESTONES = [
  {
    stage: 'Now',
    revenue: '$200–500/mo',
    channel: 'PromptBase + social posts',
  },
  {
    stage: 'Month 1',
    revenue: '$500–2K/mo',
    channel: 'Gumroad bundle $17 / $37 / $97',
  },
  {
    stage: 'Month 2',
    revenue: '$2K–5K/mo',
    channel: 'SaaS customizer + $29/mo',
  },
  {
    stage: 'Month 4+',
    revenue: '$5K–20K/mo',
    channel: 'AppSumo + affiliate + agency',
  },
];

const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Path 01: AI-Powered Customizer
  { id: 'p1-wizard', path: 'path1', label: 'Setup wizard (5-question form)' },
  { id: 'p1-api', path: 'path1', label: 'Live AI API personalization' },
  { id: 'p1-stripe', path: 'path1', label: 'Stripe subscription paywall ($29/mo)' },
  { id: 'p1-export', path: 'path1', label: 'Export to Text / Markdown / PDF feature' },
  // Path 02: Niche Expansion Engine
  { id: 'p2-gepa', path: 'path2', label: 'Add 10 GEPA prompts/niche/week' },
  { id: 'p2-versions', path: 'path2', label: 'Release v2 at $47, v3 at $57' },
  { id: 'p2-email', path: 'path2', label: 'Email list for version announcements' },
  { id: 'p2-lifetime', path: 'path2', label: 'Lifetime tier packaged at $97' },
  // Path 03: Multi-Platform Distribution
  { id: 'p3-gumroad', path: 'path3', label: 'Gumroad store listing this week' },
  { id: 'p3-etsy', path: 'path3', label: 'Etsy digital download setup + PDF card' },
  { id: 'p3-landing', path: 'path3', label: 'Own landing page + day-1 email capture' },
  { id: 'p3-affiliate', path: 'path3', label: 'Affiliate program (30% commission)' },
];

const ANTI_PATTERNS = [
  {
    title: 'Adding more static prompts before building the customizer',
    fix: 'Use Path 01 to turn your vault into a personalized $29/mo SaaS that cannot be screenshot-copied.',
  },
  {
    title: 'Competing on price (lower prices reduce value perception)',
    fix: 'Anchor with $47 v2, $57 v3, and $97 Lifetime tiers instead of discounting to $5.',
  },
  {
    title: 'Selling only on a single platform (existential platform risk)',
    fix: 'Distribute across all 6 channels in Path 03 simultaneously from one product profile.',
  },
  {
    title: 'Not collecting emails from day 1',
    fix: 'Capture leads with the Path 03 Landing Page form so every Path 02 weekly drop becomes a sales event.',
  },
];

export const GrowthUpgradeHub: React.FC<GrowthUpgradeHubProps> = ({
  onCopy,
  initialSubTab = 'overview',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<GrowthSubTab>(initialSubTab);

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CHECKLIST);
      if (saved) return JSON.parse(saved);
    } catch {
      // default
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHECKLIST, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  const toggleChecklistItem = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const markChecklistItem = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const totalCompleted = completedIds.length;
  const totalTasks = CHECKLIST_ITEMS.length;
  const progressPct = Math.round((totalCompleted / totalTasks) * 100);

  const countForPath = (path: 'path1' | 'path2' | 'path3') =>
    CHECKLIST_ITEMS.filter((c) => c.path === path && completedIds.includes(c.id)).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Blueprint Header & Revenue Trajectory */}
      <header className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-orange-700 dark:text-orange-400">
              PromptOS MegaKit 2026 · Strategic Development Upgrade
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              3 Paths to <span className="text-amber-600 dark:text-amber-400 font-mono tabular-nums">$50K/yr</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Three working growth engines built directly into your workspace — each one compounding in value and harder to copy than the last.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-xs text-slate-500 dark:text-slate-400">Execution Progress</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {totalCompleted}/{totalTasks} milestones ({progressPct}%)
              </div>
            </div>
            {totalCompleted > 0 && (
              <button
                type="button"
                onClick={() => setCompletedIds([])}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                title="Reset milestone progress"
                aria-label="Reset milestone progress"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 4-Stage Revenue Milestones Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {ROADMAP_MILESTONES.map((m) => (
            <div key={m.stage} className="p-4 space-y-0.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {m.stage}
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {m.revenue}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{m.channel}</div>
            </div>
          ))}
        </div>

        {/* Segmented Path Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveSubTab('overview')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSubTab === 'overview'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>3-Path Blueprint & Checklist</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('path1')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSubTab === 'path1'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Path 01 · AI Customizer SaaS</span>
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({countForPath('path1')}/4)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('path2')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSubTab === 'path2'
                ? 'bg-white dark:bg-slate-900 text-orange-700 dark:text-orange-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Path 02 · Niche Expansion</span>
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({countForPath('path2')}/4)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('path3')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSubTab === 'path3'
                ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Path 03 · 6+ Platforms</span>
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({countForPath('path3')}/4)
            </span>
          </button>
        </div>
      </header>

      {/* OVERVIEW TAB: Exact 3-Path Interactive Command Board */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* PATH 01 CARD */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-1 w-full bg-blue-600" />
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-blue-700 dark:text-blue-400">Path 01</span>
                    <span>Month 2–3</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      AI-Powered Customizer
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Turn static kit into $29/mo SaaS
                    </p>
                  </div>

                  <div className="py-3 px-4 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/60">
                    <div className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                      Revenue Potential
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-blue-800 dark:text-blue-300 mt-0.5">
                      $2,900/mo @ 100 users
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Key Advantages
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                      <li>Live AI API personalization engine</li>
                      <li>Impossible to screenshot-copy</li>
                      <li>Recurring $29/mo subscription model</li>
                      <li>User config produces brand-locked output</li>
                    </ul>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Build Checklist ({countForPath('path1')}/4)
                    </div>
                    <div className="space-y-1.5">
                      {CHECKLIST_ITEMS.filter((i) => i.path === 'path1').map((item) => {
                        const checked = completedIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleChecklistItem(item.id)}
                            className="w-full flex items-center gap-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className={checked ? 'line-through text-slate-400' : ''}>
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('path1')}
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Open AI Customizer SaaS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>

            {/* PATH 02 CARD */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-1 w-full bg-orange-600" />
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-orange-700 dark:text-orange-400">Path 02</span>
                    <span>Month 1–2</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Niche Expansion Engine
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Weekly new prompts = compounding value
                    </p>
                  </div>

                  <div className="py-3 px-4 rounded-lg bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200/70 dark:border-orange-900/60">
                    <div className="text-[11px] font-medium text-orange-700 dark:text-orange-400">
                      Revenue Potential
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-orange-800 dark:text-orange-300 mt-0.5">
                      $37–$97 per version
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Key Advantages
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                      <li>Version updates create new sales events</li>
                      <li>Existing buyers upgrade for $10</li>
                      <li>Weekly cadence builds loyal audience</li>
                      <li>300-niche pipeline ready to package</li>
                    </ul>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Build Checklist ({countForPath('path2')}/4)
                    </div>
                    <div className="space-y-1.5">
                      {CHECKLIST_ITEMS.filter((i) => i.path === 'path2').map((item) => {
                        const checked = completedIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleChecklistItem(item.id)}
                            className="w-full flex items-center gap-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-orange-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className={checked ? 'line-through text-slate-400' : ''}>
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('path2')}
                  className="w-full py-2.5 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Open Niche Expansion Engine</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>

            {/* PATH 03 CARD */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-1 w-full bg-emerald-600" />
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">Path 03</span>
                    <span>Month 1–4</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Multi-Platform Distribution
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Sell on 6+ platforms simultaneously
                    </p>
                  </div>

                  <div className="py-3 px-4 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60">
                    <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      Revenue Potential
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300 mt-0.5">
                      $3K–$8K/mo combined
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Key Advantages
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                      <li>Own email list from day 1</li>
                      <li>AppSumo LTD = $5K–$20K launch event</li>
                      <li>30% affiliate partner commissions</li>
                      <li>Zero extra work per channel</li>
                    </ul>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Build Checklist ({countForPath('path3')}/4)
                    </div>
                    <div className="space-y-1.5">
                      {CHECKLIST_ITEMS.filter((i) => i.path === 'path3').map((item) => {
                        const checked = completedIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleChecklistItem(item.id)}
                            className="w-full flex items-center gap-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className={checked ? 'line-through text-slate-400' : ''}>
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('path3')}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Open Multi-Platform Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          </div>

          {/* Dependency Rule + Anti-Patterns Guardrails */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="h-1 w-full bg-amber-500" />
              <div className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Execution Dependency Rule
                </h3>
                <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-decimal pl-4">
                  <li>
                    <strong>Path 02 (Niche Expansion)</strong> has zero dependencies — start today by generating your Week 1 drop of 10 GEPA prompts.
                  </li>
                  <li>
                    <strong>Path 03 (Multi-Platform Distribution)</strong> has zero dependencies — publish Gumroad, Etsy PDF card, and email capture landing page this week.
                  </li>
                  <li>
                    <strong>Path 01 (AI Customizer SaaS)</strong> is now live in this app — connect your Stripe Payment Link in Step 5 to launch $29/mo recurring plans.
                  </li>
                </ol>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="h-1 w-full bg-red-600" />
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Anti-Patterns — What Not To Do
                  </h3>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ANTI_PATTERNS.map((ap, i) => (
                    <div key={i} className="py-2 first:pt-0 last:pb-0 text-xs">
                      <div className="font-semibold text-red-700 dark:text-red-400">{ap.title}</div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5">{ap.fix}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PATH 01 LIVE ENGINE */}
      {activeSubTab === 'path1' && (
        <AiCustomizerPath onCopy={onCopy} onMarkChecklistItem={markChecklistItem} />
      )}

      {/* PATH 02 LIVE ENGINE */}
      {activeSubTab === 'path2' && (
        <NicheExpansionPath onCopy={onCopy} onMarkChecklistItem={markChecklistItem} />
      )}

      {/* PATH 03 LIVE ENGINE */}
      {activeSubTab === 'path3' && (
        <MultiPlatformPath onCopy={onCopy} onMarkChecklistItem={markChecklistItem} />
      )}
    </div>
  );
};
