import { PromptItem } from '../types';
import {
  buildGEPAPrompt,
  buildFable5Prompt,
  buildGEPAPlusPrompt,
  buildNineStepPrompt,
} from './promptGenerators';

/**
 * Resolves the effective text for a specific framework tab, prioritizing user customizations
 * and authored expansion card templates over procedural fallbacks.
 */
export function resolveFrameworkPromptText(
  p: PromptItem,
  fw: 'gepa' | 'fable5' | 'gepaplus' | 'ninestep'
): string {
  const customOverride = p.customizedByFramework?.[fw];
  if (customOverride && customOverride.trim()) {
    return customOverride;
  }

  if (p.expansionCard?.frameworks) {
    if (fw === 'gepa' && p.expansionCard.frameworks.gepa6Block) return p.expansionCard.frameworks.gepa6Block;
    if (fw === 'fable5' && p.expansionCard.frameworks.rubenFales5) return p.expansionCard.frameworks.rubenFales5;
    if (fw === 'gepaplus' && p.expansionCard.frameworks.gepaPlus) return p.expansionCard.frameworks.gepaPlus;
    if (fw === 'ninestep' && p.expansionCard.frameworks.nineStep) return p.expansionCard.frameworks.nineStep;
  }

  // Return hand-authored curated flagship prompt text verbatim on the primary prompt tab
  if (fw === 'gepa' && p.prompt && p.prompt.trim()) {
    return p.prompt;
  }

  const ctx = {
    category: p.category,
    section: p.section,
    sectionName: p.sectionName,
    roleDomain: p.roleDomain,
    roleResponsibilities: p.roleResponsibilities,
    contextVariables: p.contextVariables,
    outputFormatSpec: p.outputFormatSpec,
    constraints: p.constraints,
  };

  switch (fw) {
    case 'gepa':
      return buildGEPAPrompt(p.title, p.niche, p.role, p.difficulty, ctx);
    case 'fable5':
      return buildFable5Prompt(p.title, p.niche, p.role, p.difficulty, ctx);
    case 'gepaplus':
      return buildGEPAPlusPrompt(p.title, p.niche, p.role, p.difficulty, ctx);
    case 'ninestep':
    default:
      return buildNineStepPrompt(p.title, p.niche, p.role, p.difficulty, ctx);
  }
}
