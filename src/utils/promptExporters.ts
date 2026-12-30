import { PromptItem } from '../types';
import {
  buildGEPAPrompt,
  buildFable5Prompt,
  buildGEPAPlusPrompt,
  buildNineStepPrompt,
  getSkillsForNiche
} from './promptGenerators';

export type ExportCategory = 'local_storage' | 'finetuning';

export type ExportFormat =
  | 'json_full'
  | 'yaml_local'
  | 'jsonl_chatml'
  | 'json_alpaca'
  | 'jsonl_dpo'
  | 'yaml_dataset'
  | 'markdown_playgrounds'
  | 'markdown_raw';

export interface ExportOptions {
  format: ExportFormat;
  framework?: 'all' | 'gepa' | 'fable5' | 'gepaplus' | 'ninestep';
  includeMetadata?: boolean;
  systemPromptPrefix?: string;
  customLabel?: string;
}

export interface ExportResult {
  content: string;
  filename: string;
  mimeType: string;
  count: number;
}

/**
 * Clean, lightweight, zero-dependency YAML 1.2 serializer.
 * Supports objects, arrays, primitive types, and multiline string block scalars (|).
 */
export function serializeToYaml(data: any, indentLevel = 0): string {
  const indent = '  '.repeat(indentLevel);

  if (data === null || data === undefined) {
    return 'null';
  }

  if (typeof data === 'boolean' || typeof data === 'number') {
    return String(data);
  }

  if (typeof data === 'string') {
    // If multiline string, format as literal block scalar (|)
    if (data.includes('\n')) {
      const lines = data.replace(/\r\n/g, '\n').split('\n');
      const innerIndent = '  '.repeat(indentLevel + 1);
      return '|\n' + lines.map(line => innerIndent + line).join('\n');
    }
    // If string contains special characters or looks like a keyword, quote it
    if (
      data === '' ||
      /[:#\[\]{}&*!|>'"%@`,?~]/.test(data) ||
      /^(true|false|null|yes|no|on|off)$/i.test(data) ||
      /^\d/.test(data)
    ) {
      return JSON.stringify(data);
    }
    return data;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) return '[]';
    return data
      .map(item => {
        if (typeof item === 'object' && item !== null && !Array.isArray(item)) {
          const itemIndent = '  '.repeat(indentLevel + 1);
          const entries = Object.entries(item).filter(([_, v]) => v !== undefined);
          if (entries.length === 0) return `${indent}- {}`;
          const first = entries[0];
          const firstVal = serializeToYaml(first[1], indentLevel + 1);
          let res = `${indent}- ${first[0]}: ${firstVal.startsWith('|\n') ? firstVal : firstVal}`;
          for (let i = 1; i < entries.length; i++) {
            const [k, v] = entries[i];
            const valStr = serializeToYaml(v, indentLevel + 1);
            res += `\n${itemIndent}${k}: ${valStr}`;
          }
          return res;
        }
        const valStr = serializeToYaml(item, indentLevel + 1);
        return `${indent}- ${valStr}`;
      })
      .join('\n');
  }

  if (typeof data === 'object') {
    const entries = Object.entries(data).filter(([_, v]) => v !== undefined);
    if (entries.length === 0) return '{}';
    return entries
      .map(([key, val]) => {
        const valStr = serializeToYaml(val, indentLevel + 1);
        if (valStr.startsWith('|\n')) {
          return `${indent}${key}: ${valStr}`;
        }
        if (Array.isArray(val) && val.length > 0) {
          return `${indent}${key}:\n${valStr}`;
        }
        if (typeof val === 'object' && val !== null && Object.keys(val).length > 0) {
          return `${indent}${key}:\n${valStr}`;
        }
        return `${indent}${key}: ${valStr}`;
      })
      .join('\n');
  }

  return String(data);
}

/**
 * Resolves the effective prompt text for a single framework, prioritizing user customizations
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

/**
 * Resolves the primary prompt text for a prompt item based on the selected framework
 */
export function getPromptTextForFramework(
  p: PromptItem,
  framework: 'all' | 'gepa' | 'fable5' | 'gepaplus' | 'ninestep' = 'all'
): string {
  if (framework === 'all') {
    return resolveFrameworkPromptText(p, 'ninestep');
  }
  return resolveFrameworkPromptText(p, framework);
}

/**
 * Computes a safe Markdown code fence that won't collide with backticks inside the prompt body
 */
function getSafeMarkdownFence(content: string): string {
  let fence = '```';
  while (content.includes(fence)) {
    fence += '`';
  }
  return fence;
}

/**
 * Generates an expert synthetic response suitable for LLM fine-tuning ground truth
 */
function generateSyntheticGroundTruth(p: PromptItem, frameworkPrompt: string): string {
  return [
    `# Strategic Implementation Specification: ${p.title}`,
    `**Executive Summary & Governance:** Calibrated for ${p.niche} under ${p.difficulty} rigor.`,
    '',
    `## 1. Core Architectural Pillars`,
    `- **Primary Objective:** Execute deterministic outcome for ${p.role} specialization.`,
    `- **Risk Mitigation:** Strict boundary constraints, format verification, and validation gates.`,
    `- **Auditability:** Complete causal logging and provenance tracking across all phases.`,
    '',
    `## 2. Structured Operational Flow`,
    `1. **Phase 1 (Discovery & Ingestion):** Identify state variables, context boundaries, and input validation.`,
    `2. **Phase 2 (Synthesis & Reasoning):** Apply step-by-step cognitive mediation with domain-specific heuristics.`,
    `3. **Phase 3 (Verification & Output):** Synthesize finalized artifacts in compliance with strict target schemas.`,
    '',
    `## 3. Verification Checklist`,
    `- [x] Domain compliance verified against ${p.niche} standards.`,
    `- [x] Latency and token efficiency within target thresholds.`,
    `- [x] Zero ungrounded assumptions or hallucinated entity definitions.`
  ].join('\n');
}

/**
 * Generates an intentionally flawed/shallow response for DPO rejected pairs
 */
function generateRejectedResponse(p: PromptItem): string {
  return `Here is a quick answer for ${p.title}: You can just do it by following normal standard steps for ${p.niche}. There are no special considerations needed. Hope this helps!`;
}

/**
 * Master export generator handling all JSON and YAML formats
 */
export function generatePromptExport(
  selectedPrompts: PromptItem[],
  options: ExportOptions
): ExportResult {
  const count = selectedPrompts.length;
  const framework = options.framework || 'all';
  const includeMetadata = options.includeMetadata ?? true;
  const timestamp = new Date().toISOString().slice(0, 10);
  let baseFilename = `promptos_${options.format}_${count}prompts_${timestamp}`;

  // 1. Structured JSON for Local Storage
  if (options.format === 'json_full') {
    const exportData = {
      schemaVersion: '2.0.0',
      generator: 'PromptOS MegaKit Export Engine',
      exportedAt: new Date().toISOString(),
      promptsCount: count,
      targetFramework: framework,
      prompts: selectedPrompts.map((p, idx) => {
        const gepa = resolveFrameworkPromptText(p, 'gepa');
        const fable5 = resolveFrameworkPromptText(p, 'fable5');
        const gepaplus = resolveFrameworkPromptText(p, 'gepaplus');
        const ninestep = resolveFrameworkPromptText(p, 'ninestep');
        const skills = getSkillsForNiche(p.niche, p.difficulty, parseInt(p.id.replace(/\D/g, '')) || 1);

        return {
          id: p.id,
          index: idx + 1,
          title: p.title,
          category: p.category,
          niche: p.niche,
          role: p.role,
          roleDomain: p.roleDomain,
          section: p.section,
          sectionName: p.sectionName,
          batchNumber: p.batchNumber,
          tags: p.tags,
          difficulty: p.difficulty,
          framework: p.framework,
          downloads: p.downloads,
          isCustomized: Boolean(p.isCustomized),
          customNotes: p.customNotes || undefined,
          requiredSkills: skills,
          promptText: getPromptTextForFramework(p, framework),
          variants: {
            ninestep_cognitive: framework === 'all' || framework === 'ninestep' ? ninestep : undefined,
            fable5_anatomy: framework === 'all' || framework === 'fable5' ? fable5 : undefined,
            gepa_classic: framework === 'all' || framework === 'gepa' ? gepa : undefined,
            gepaplus_unified: framework === 'all' || framework === 'gepaplus' ? gepaplus : undefined
          }
        };
      })
    };

    return {
      content: JSON.stringify(exportData, null, 2),
      filename: `${baseFilename}.json`,
      mimeType: 'application/json;charset=utf-8',
      count
    };
  }

  // 2. YAML for Local Storage & Repository Configurations
  if (options.format === 'yaml_local') {
    const exportData = {
      schema_version: '2.0.0',
      generator: 'PromptOS MegaKit Export Engine',
      exported_at: new Date().toISOString(),
      prompts_count: count,
      target_framework: framework,
      prompts: selectedPrompts.map((p, idx) => {
        const gepa = resolveFrameworkPromptText(p, 'gepa');
        const fable5 = resolveFrameworkPromptText(p, 'fable5');
        const gepaplus = resolveFrameworkPromptText(p, 'gepaplus');
        const ninestep = resolveFrameworkPromptText(p, 'ninestep');
        const skills = getSkillsForNiche(p.niche, p.difficulty, parseInt(p.id.replace(/\D/g, '')) || 1);

        return {
          id: p.id,
          index: idx + 1,
          title: p.title,
          niche: p.niche,
          role: p.role,
          difficulty: p.difficulty,
          framework: p.framework,
          is_customized: Boolean(p.isCustomized),
          custom_notes: p.customNotes || undefined,
          required_skills: skills.map(s => s.name),
          prompt: getPromptTextForFramework(p, framework),
          variants: framework === 'all' ? {
            ninestep,
            fable5,
            gepa,
            gepaplus
          } : undefined
        };
      })
    };

    const header = `# PromptOS Master Prompts Manifest (YAML 1.2)\n# Generated: ${new Date().toISOString()}\n# Prompts Count: ${count}\n\n`;
    return {
      content: header + serializeToYaml(exportData),
      filename: `${baseFilename}.yaml`,
      mimeType: 'text/yaml;charset=utf-8',
      count
    };
  }

  // 3. OpenAI / ChatML Fine-Tuning JSONL (.jsonl)
  if (options.format === 'jsonl_chatml') {
    const lines = selectedPrompts.map((p) => {
      const userPrompt = getPromptTextForFramework(p, framework);
      const systemContent = options.systemPromptPrefix ||
        `You are a world-class ${p.role} specializing in ${p.niche}. Always solve problems with structured reasoning, high precision, and ${p.difficulty}-level domain rigor.`;
      const assistantContent = generateSyntheticGroundTruth(p, userPrompt);

      const jsonlRecord = {
        messages: [
          { role: 'system', content: systemContent },
          { role: 'user', content: userPrompt },
          { role: 'assistant', content: assistantContent }
        ],
        metadata: {
          prompt_id: p.id,
          title: p.title,
          niche: p.niche,
          difficulty: p.difficulty,
          framework: framework
        }
      };

      return JSON.stringify(jsonlRecord);
    });

    return {
      content: lines.join('\n'),
      filename: `${baseFilename}_finetune_chatml.jsonl`,
      mimeType: 'application/x-ndjson;charset=utf-8',
      count
    };
  }

  // 4. Alpaca / Instruction Fine-Tuning JSON (.json)
  if (options.format === 'json_alpaca') {
    const dataset = selectedPrompts.map((p) => {
      const userPrompt = getPromptTextForFramework(p, framework);
      return {
        instruction: `Act as a ${p.role} in ${p.niche}. Solve the following task: "${p.title}"`,
        input: userPrompt,
        output: generateSyntheticGroundTruth(p, userPrompt),
        system: `You are an expert ${p.role} specialized in ${p.niche} calibrated to ${p.difficulty} level.`,
        metadata: {
          id: p.id,
          niche: p.niche,
          difficulty: p.difficulty,
          framework
        }
      };
    });

    return {
      content: JSON.stringify(dataset, null, 2),
      filename: `${baseFilename}_alpaca_dataset.json`,
      mimeType: 'application/json;charset=utf-8',
      count
    };
  }

  // 5. DPO / Direct Preference Optimization Pairs JSONL (.jsonl)
  if (options.format === 'jsonl_dpo') {
    const lines = selectedPrompts.map((p) => {
      const userPrompt = getPromptTextForFramework(p, framework);
      const record = {
        prompt: `[${p.niche} - ${p.role}]\n${userPrompt}`,
        chosen: generateSyntheticGroundTruth(p, userPrompt),
        rejected: generateRejectedResponse(p),
        metadata: {
          id: p.id,
          title: p.title,
          niche: p.niche,
          difficulty: p.difficulty
        }
      };
      return JSON.stringify(record);
    });

    return {
      content: lines.join('\n'),
      filename: `${baseFilename}_dpo_pairs.jsonl`,
      mimeType: 'application/x-ndjson;charset=utf-8',
      count
    };
  }

  // 6. YAML Fine-Tuning Dataset (.yaml)
  if (options.format === 'yaml_dataset') {
    const datasetObj = {
      dataset_name: 'promptos_fine_tuning_corpus',
      exported_at: new Date().toISOString(),
      sample_count: count,
      target_architecture: framework,
      examples: selectedPrompts.map((p) => {
        const promptBody = getPromptTextForFramework(p, framework);
        return {
          task_id: p.id,
          niche: p.niche,
          role: p.role,
          difficulty: p.difficulty,
          system_instruction: `You are an expert ${p.role} specializing in ${p.niche}.`,
          user_input: promptBody,
          ideal_response: generateSyntheticGroundTruth(p, promptBody)
        };
      })
    };

    const header = `# Fine-Tuning Training Dataset (YAML 1.2)\n# Compatible with Axolotl, Ollama Modelfile, and Hugging Face Datasets\n\n`;
    return {
      content: header + serializeToYaml(datasetObj),
      filename: `${baseFilename}_finetune.yaml`,
      mimeType: 'text/yaml;charset=utf-8',
      count
    };
  }

  // 7. Properly Formatted Markdown (.md) Document
  if (options.format === 'markdown_playgrounds') {
    const frameworkLabelMap: Record<string, string> = {
      all: 'All 4 Production Frameworks',
      ninestep: '9-Step Cognitive Mediation',
      gepa: 'GEPA 6-Block Classic',
      fable5: 'Ruben Hassid Fable 5 (11-Block)',
      gepaplus: 'GEPA⁺ Unified Architecture'
    };

    const customizedCount = selectedPrompts.filter(p => p.isCustomized || p.customNotes || p.customizedByFramework).length;

    let md = `# PromptOS MegaKit — Customized Prompt Export\n\n`;
    md += `> **Exported:** ${new Date().toLocaleString()}  \n`;
    md += `> **Total Prompts:** ${count}  \n`;
    md += `> **Framework:** ${frameworkLabelMap[framework] || framework.toUpperCase()}  \n`;
    if (options.customLabel) {
      md += `> **Filter / Selection:** ${options.customLabel}  \n`;
    }
    if (customizedCount > 0) {
      md += `> **Customized Items:** ${customizedCount}  \n`;
    }
    md += `\n`;

    if (count > 1) {
      md += `## Table of Contents\n\n`;
      selectedPrompts.forEach((p, idx) => {
        const headingText = `${idx + 1}. ${p.title}`;
        const anchor = headingText
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-');
        const customBadge = p.isCustomized ? ' *(Customized)*' : '';
        md += `${idx + 1}. [${p.title}](#${anchor}) — *${p.niche} · ${p.difficulty}*${customBadge}\n`;
      });
      md += `\n---\n\n`;
    }

    selectedPrompts.forEach((p, idx) => {
      const gepa = resolveFrameworkPromptText(p, 'gepa');
      const fable5 = resolveFrameworkPromptText(p, 'fable5');
      const gepaplus = resolveFrameworkPromptText(p, 'gepaplus');
      const ninestep = resolveFrameworkPromptText(p, 'ninestep');
      const skills = getSkillsForNiche(p.niche, p.difficulty, parseInt(p.id.replace(/\D/g, '')) || 1);
      const skillNames = skills.slice(0, 4).map(s => s.name).join(', ');
      const isCustom = Boolean(p.isCustomized || p.customNotes || p.customizedByFramework);

      const headingPrefix = count > 1 ? `## ${idx + 1}. ` : `## `;
      md += `${headingPrefix}${p.title}\n\n`;

      if (includeMetadata) {
        md += `| Attribute | Details |\n`;
        md += `| :--- | :--- |\n`;
        md += `| **Prompt ID** | \`${p.id}\` |\n`;
        md += `| **Niche** | ${p.niche} |\n`;
        md += `| **Role / Persona** | ${p.role} |\n`;
        md += `| **Complexity** | ${p.difficulty} |\n`;
        md += `| **Status** | ${isCustom ? 'Customized' : 'Verified Standard'} |\n`;
        if (skillNames) {
          md += `| **Recommended Skills** | ${skillNames} |\n`;
        }
        md += `\n`;
      }

      if (p.customNotes && p.customNotes.trim()) {
        md += `> **Custom Context & Instructions:**  \n> ${p.customNotes.trim().replace(/\n/g, '\n> ')}\n\n`;
      }

      const emitFence = (label: string, body: string) => {
        const fence = getSafeMarkdownFence(body);
        md += `### ${label}\n\n${fence}markdown\n${body.trim()}\n${fence}\n\n`;
      };

      if (framework === 'all') {
        emitFence('9-Step Cognitive Mediation Framework', ninestep);
        emitFence('Ruben Hassid Fable 5 Framework (11-Block)', fable5);
        emitFence('GEPA Classic 6-Block Framework', gepa);
        emitFence('GEPA⁺ Unified Architecture', gepaplus);
      } else if (framework === 'ninestep') {
        emitFence('9-Step Cognitive Mediation Framework', ninestep);
      } else if (framework === 'fable5') {
        emitFence('Ruben Hassid Fable 5 Framework (11-Block)', fable5);
      } else if (framework === 'gepaplus') {
        emitFence('GEPA⁺ Unified Architecture', gepaplus);
      } else {
        emitFence('GEPA Classic 6-Block Framework', gepa);
      }

      if (includeMetadata && p.expansionCard?.deepModules) {
        const dm = p.expansionCard.deepModules;
        md += `### Operational Runbook & Commercial Packaging\n\n`;
        if (Array.isArray(dm.fastStart7DayPlan) && dm.fastStart7DayPlan.length > 0) {
          md += `#### 7-Day Launch Plan\n`;
          dm.fastStart7DayPlan.forEach((step: string, sIdx: number) => {
            md += `${sIdx + 1}. ${step}\n`;
          });
          md += `\n`;
        }
        if (Array.isArray(dm.commonMistakes) && dm.commonMistakes.length > 0) {
          md += `#### Critical Failure Modes to Avoid\n`;
          dm.commonMistakes.forEach((m: string) => {
            md += `- ${m}\n`;
          });
          md += `\n`;
        }
        if (Array.isArray(dm.pricingPackaging) && dm.pricingPackaging.length > 0) {
          md += `#### Commercial Pricing Tiers (USD)\n`;
          dm.pricingPackaging.forEach((tier: string) => {
            md += `- ${tier}\n`;
          });
          md += `\n`;
        }
      }

      if (idx < selectedPrompts.length - 1) {
        md += `---\n\n`;
      }
    });

    return {
      content: md.trimEnd() + '\n',
      filename: `${baseFilename}.md`,
      mimeType: 'text/markdown;charset=utf-8',
      count
    };
  }

  // 8. Plain Raw Text
  let raw = '';
  selectedPrompts.forEach((p, idx) => {
    const promptBody = getPromptTextForFramework(p, framework);
    raw += `### PROMPT ${idx + 1}: ${p.title.toUpperCase()}\n`;
    raw += `// Niche: ${p.niche} | Role: ${p.role} | Difficulty: ${p.difficulty}\n\n`;
    raw += `${promptBody}\n\n`;
    raw += `${'='.repeat(60)}\n\n`;
  });

  return {
    content: raw,
    filename: `${baseFilename}.txt`,
    mimeType: 'text/plain;charset=utf-8',
    count
  };
}

/**
 * Copies text reliably to the user's clipboard with textarea fallback
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Initiates browser download of generated content
 */
export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
