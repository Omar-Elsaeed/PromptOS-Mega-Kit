import React from 'react';
import { DifficultyLevel } from '../types';

export type ComplexityTier = 'Easy' | 'Medium' | 'Expert';

export interface ComplexityMeta {
  tier: ComplexityTier;
  level: 1 | 2 | 3;
  depthLabel: string;
  wordEstimate: string;
  description: string;
  pillClasses: string;
  activeBarClasses: string[];
  inactiveBarClass: string;
}

export function getComplexityMeta(difficulty: DifficultyLevel): ComplexityMeta {
  if (difficulty === 'Beginner') {
    return {
      tier: 'Easy',
      level: 1,
      depthLabel: 'Quick Execution',
      wordEstimate: '400–800w',
      description: 'Single-pass directive with straightforward constraints and fast output.',
      pillClasses: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
      activeBarClasses: ['bg-emerald-500'],
      inactiveBarClass: 'bg-emerald-200/80'
    };
  }

  if (difficulty === 'Intermediate') {
    return {
      tier: 'Medium',
      level: 2,
      depthLabel: 'Multi-Step Depth',
      wordEstimate: '800–1,500w',
      description: 'Structured reasoning workflow with domain heuristics and validation checks.',
      pillClasses: 'bg-amber-50 text-amber-800 border-amber-200/90',
      activeBarClasses: ['bg-amber-500', 'bg-amber-500'],
      inactiveBarClass: 'bg-amber-200/80'
    };
  }

  // Advanced & Expert map to Expert complexity depth
  return {
    tier: 'Expert',
    level: 3,
    depthLabel: difficulty === 'Expert' ? 'Peak Architecture' : 'Deep Enterprise',
    wordEstimate: '1,500–3,000w',
    description: 'High-rigor orchestration, edge-case hardening, and strict invariant guardrails.',
    pillClasses: 'bg-rose-50 text-rose-800 border-rose-200/90',
    activeBarClasses: ['bg-rose-500', 'bg-rose-500', 'bg-rose-600'],
    inactiveBarClass: 'bg-rose-200/80'
  };
}

interface ComplexityBadgeProps {
  difficulty: DifficultyLevel;
  showDepthDetail?: boolean;
}

export const ComplexityBadge: React.FC<ComplexityBadgeProps> = ({
  difficulty,
  showDepthDetail = false
}) => {
  const meta = getComplexityMeta(difficulty);
  const barHeights = ['h-1.5', 'h-2.5', 'h-3.5'];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2 py-0.5 rounded-lg border transition-colors ${meta.pillClasses}`}
      title={`Complexity: ${meta.tier} (${difficulty}) — ${meta.depthLabel} · ${meta.wordEstimate}. ${meta.description}`}
      aria-label={`Complexity: ${meta.tier}`}
    >
      {/* 3-Bar Visual Depth Meter */}
      <span className="inline-flex items-end gap-[2px] h-3.5 pb-[1px]" aria-hidden="true">
        {barHeights.map((heightClass, idx) => {
          const isActive = idx < meta.level;
          const colorClass = isActive
            ? meta.activeBarClasses[idx] || meta.activeBarClasses[0]
            : meta.inactiveBarClass;
          return (
            <span
              key={idx}
              className={`w-[3px] rounded-full ${heightClass} ${colorClass}`}
            />
          );
        })}
      </span>

      <span>{meta.tier}</span>

      {showDepthDetail && (
        <span className="text-[10px] font-medium opacity-80 border-l border-current/20 pl-1.5 ml-0.5">
          {meta.depthLabel} · {meta.wordEstimate}
        </span>
      )}
    </span>
  );
};
