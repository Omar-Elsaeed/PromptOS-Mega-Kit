import {
  PromptItem,
  DifficultyLevel,
  FrameworkType,
  PromptQualityScore,
  PromptSectionId,
  RoleDefinition,
  SectionDefinition,
} from '../types';
import { NICHES_LIST, getNicheMeta } from '../data/niches';
import { ALL_SKILLS } from '../data/skills';
import {
  TOTAL_PROMPTS_150K,
  PROMPTS_PER_NICHE,
  INTENTS_PER_SECTION,
  BATCH_SIZE,
  PROMPT_SECTIONS,
  SECTION_BY_ID,
  PROFESSIONAL_ROLES,
  ROLE_BY_TITLE,
} from '../data/libraryExpansion150k';

const DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const FRAMEWORKS: FrameworkType[] = [
  'GEPA Classic',
  'Ruben Fable 5',
  'GEPA⁺ Unified',
  '9-Step Cognitive Mediation',
];

// Deterministic pseudo-random based on seed
export function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

// Resolve a full RoleDefinition grounded in the niche's own 8–10 specialist roles
export function getRoleDefinitionForPrompt(
  niche: string,
  section: SectionDefinition,
  seed: number
): RoleDefinition {
  const nicheMeta = getNicheMeta(niche);
  const nicheRoles = nicheMeta.roles && nicheMeta.roles.length > 0 ? nicheMeta.roles : [];

  if (nicheRoles.length > 0) {
    // Rotate evenly across ALL 8–10 specialist roles defined for this niche
    const roleIdx = Math.abs(seed) % nicheRoles.length;
    const roleTitle = nicheRoles[roleIdx];
    const exactKnown = ROLE_BY_TITLE[roleTitle.toLowerCase()];
    if (exactKnown) {
      return exactKnown;
    }

    const slug = roleTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 36);

    return {
      id: `niche-role-${slug}`,
      title: roleTitle,
      category: section.category,
      domainExpertise: `Senior ${roleTitle} specializing in ${niche}, ${section.name.toLowerCase()}, and production-grade operational execution`,
      responsibilities: [
        `Architect high-impact ${section.name.toLowerCase()} deliverables tailored for ${niche}`,
        `Enforce measurable quality standards, risk controls, and domain-authentic precision in ${niche}`,
        `Translate strategic objectives into immediately executable playbooks and assets`,
      ],
      primaryNiches: [niche],
      primarySections: [section.id],
    };
  }

  return PROFESSIONAL_ROLES[Math.abs(seed) % PROFESSIONAL_ROLES.length];
}

const ALL_SECTION_IDS: PromptSectionId[] = PROMPT_SECTIONS.map((s) => s.id);

function buildSectionPermutation(priorityIds: PromptSectionId[]): SectionDefinition[] {
  const orderedIds: PromptSectionId[] = [];
  for (const id of priorityIds) {
    if (SECTION_BY_ID[id] && !orderedIds.includes(id)) {
      orderedIds.push(id);
    }
  }
  for (const id of ALL_SECTION_IDS) {
    if (!orderedIds.includes(id)) {
      orderedIds.push(id);
    }
  }
  return orderedIds.map((id) => SECTION_BY_ID[id]);
}

/**
 * Returns a deterministic permutation of all 20 sections ordered by relevance to the niche.
 * Every niche contains all 20 sections × 25 unique intents = 500 unique prompts,
 * so 300 niches × 500 prompts = 150,000 exact unique prompts while every niche opens
 * with its most authentic, domain-native prompts first.
 */
export function getOrderedSectionsForNiche(niche: string): SectionDefinition[] {
  const n = niche.toLowerCase();

  // Portrait & Editorial Photography niches
  if (/portrait|photography|fashion|editorial|wedding|street photo|headshot/.test(n)) {
    return buildSectionPermutation([
      'portrait-photography',
      'ai-image-prompts',
      'visual-prompt-direction',
      'copywriting-viral-content',
      'growth-monetization',
      'product-ux-strategy',
    ]);
  }

  // AI Image, Midjourney, Flux, ComfyUI, Concept Art, Packaging, ArchViz, 3D, VFX, Illustration
  if (
    /image|midjourney|flux|comfyui|diffusion|art|illustrat|character|architectural visual|packaging|mockup|3d|vfx|graphic|brand design|typography|animation|motion|interior|landscape|video|cinema|visual|spatial|visionos|museum|gallery/.test(n)
  ) {
    return buildSectionPermutation([
      'ai-image-prompts',
      'visual-prompt-direction',
      'portrait-photography',
      'copywriting-viral-content',
      'agentic-automation',
      'growth-monetization',
    ]);
  }

  // Agentic, n8n, No-Code, Automation, Support AI, Solopreneur OS, Voice AI
  if (/n8n|no-code|automation|agentops|support ai|solopreneur|voice|dubbing|rpa|workflow/.test(n)) {
    return buildSectionPermutation([
      'agentic-automation',
      'api-design',
      'code-generation',
      'growth-monetization',
      'product-ux-strategy',
      'technical-documentation',
    ]);
  }

  // Cybersecurity, DevSecOps, DeFi Security, Privacy Tech, Threat Intel
  if (/cyber|security|devsecops|threat|zero-knowledge|cryptography|defi|privacy|homomorphic/.test(n)) {
    return buildSectionPermutation([
      'security-audits',
      'cicd-pipelines',
      'deployment-devops',
      'compliance-governance',
      'code-review',
      'architecture-decisions',
    ]);
  }

  // Legal, Compliance, EU AI Act, RegTech, GovTech, Accounting, M&A, ESG/Carbon
  if (/legal|law|compliance|regtech|e-discovery|contract|govtech|government|tax|estate|carbon|climate|green tech|sustainability|circular|esg|ai act|accounting|cpa|m&a|due diligence/.test(n)) {
    return buildSectionPermutation([
      'compliance-governance',
      'security-audits',
      'product-ux-strategy',
      'agentic-automation',
      'technical-documentation',
      'architecture-decisions',
    ]);
  }

  // DevOps, Kubernetes, Cloud, SRE, Observability, IoT, Robotics, Drones, Satellite, Energy
  if (/devops|kubernetes|cloud|observability|sre|platform|idp|iot|firmware|embedded|edge|robotics|humanoid|drone|aerospace|satellite|orbital|autonomous|grid|energy|cold chain/.test(n)) {
    return buildSectionPermutation([
      'deployment-devops',
      'cicd-pipelines',
      'architecture-decisions',
      'debugging-refactoring',
      'security-audits',
      'code-generation',
    ]);
  }

  // Databases, Data Engineering, Vector DB, PropTech, Low-Latency Trading, Analytics
  if (/database|vector|data engineering|data science|proptech|mls|real estate|analytics|knowledge graph|bioinformatics|trading|rag ops|enterprise search/.test(n)) {
    return buildSectionPermutation([
      'database-optimization',
      'architecture-decisions',
      'code-generation',
      'api-design',
      'debugging-refactoring',
      'test-generation',
    ]);
  }

  // Legacy Modernization & Enterprise Migration
  if (/legacy|mainframe|migration/.test(n)) {
    return buildSectionPermutation([
      'legacy-code-migration',
      'architecture-decisions',
      'debugging-refactoring',
      'test-generation',
      'database-optimization',
      'code-review',
    ]);
  }

  // API Platform, Fintech, Billing, HealthTech, Clinical AI, Dental, Vet
  if (/api|fintech|banking|payment|billing|health|clinical|medtech|therapeutics|telemedicine|pharma|insurtech|biotech|longevity|dental|medspa|veterinary/.test(n)) {
    return buildSectionPermutation([
      'api-design',
      'compliance-governance',
      'growth-monetization',
      'agentic-automation',
      'security-audits',
      'database-optimization',
    ]);
  }

  // AI/ML Tooling, LLMOps, Synthetic Data, Evals, QA, Testing
  if (/llmops|ai\/ml|synthetic data|eval|quality assurance|inference|nlp|computer vision|quantum|generative ai|prompt engineering/.test(n)) {
    return buildSectionPermutation([
      'test-generation',
      'agentic-automation',
      'code-generation',
      'architecture-decisions',
      'api-design',
      'debugging-refactoring',
    ]);
  }

  // Product, UX, PLG, Micro-SaaS, Indie Hacking, EdTech, Cohort Courses, Fractional CTO
  if (/product|ux|plg|micro-saas|indie|edtech|education|cohort|learning|fractional cto|revops|attribution|localization|mena expansion/.test(n)) {
    return buildSectionPermutation([
      'product-ux-strategy',
      'growth-monetization',
      'copywriting-viral-content',
      'agentic-automation',
      'architecture-decisions',
      'code-generation',
    ]);
  }

  // Marketing, Sales, Copywriting, Creator Economy, E-Commerce, LinkedIn, YouTube, Gumroad, Beauty, Luxury, Hospitality, Restaurants, Fitness
  if (
    /marketing|sales|copywriting|seo|content|social|email|advertising|branding|e-commerce|ecommerce|shopify|dropship|amazon|tiktok|creator|arabic|mena|linkedin|youtube|gumroad|agency|podcast|newsletter|growth|community|pr |writing|publishing|coaching|fitness|startup|saas|web3|dao|esports|gaming|beauty|skincare|luxury|jewelry|hotel|hospitality|restaurant|kitchen|music|audio/.test(n)
  ) {
    return buildSectionPermutation([
      'copywriting-viral-content',
      'growth-monetization',
      'ai-image-prompts',
      'agentic-automation',
      'product-ux-strategy',
      'visual-prompt-direction',
    ]);
  }

  // Software & General Technical default
  return buildSectionPermutation([
    'code-generation',
    'debugging-refactoring',
    'api-design',
    'database-optimization',
    'cicd-pipelines',
    'security-audits',
    'code-review',
    'test-generation',
    'deployment-devops',
    'architecture-decisions',
    'legacy-code-migration',
    'technical-documentation',
  ]);
}

export function getRoleForNiche(niche: string, seed: number): string {
  const ordered = getOrderedSectionsForNiche(niche);
  const sec = ordered[seed % ordered.length];
  return getRoleDefinitionForPrompt(niche, sec, seed).title;
}

export function generatePromptTitle(
  niche: string,
  localIndex: number,
  sectionOverride?: SectionDefinition
): string {
  const orderedSections = getOrderedSectionsForNiche(niche);
  const sectionSlot = Math.floor(localIndex / INTENTS_PER_SECTION) % orderedSections.length;
  const section = sectionOverride || orderedSections[sectionSlot];
  const intentIdx = localIndex % INTENTS_PER_SECTION;
  const intent = section.intents[intentIdx % section.intents.length];

  const meta = getNicheMeta(niche);
  const topics = meta.topics && meta.topics.length > 0 ? meta.topics : [`${niche} Systems`];
  const topic = topics[(intentIdx + sectionSlot) % topics.length];

  // Combine unique section deliverable intent + niche-grounded domain topic for 0 collisions across all 150,000 prompts
  return `${intent} for ${topic}`;
}

export function getSkillsForNiche(
  _niche: string,
  difficulty: DifficultyLevel,
  seed: number
) {
  const count =
    difficulty === 'Expert' ? 5 : difficulty === 'Advanced' ? 4 : difficulty === 'Intermediate' ? 3 : 2;
  const shuffled = [...ALL_SKILLS].sort(
    (a, b) =>
      seededRandom(seed * 13 + a.name.charCodeAt(0)) -
      seededRandom(seed * 17 + b.name.charCodeAt(0))
  );
  return shuffled.slice(0, count);
}

export interface PromptBuildContext {
  category?: string;
  section?: PromptSectionId;
  sectionName?: string;
  roleDomain?: string;
  roleResponsibilities?: string[];
  contextVariables?: string[];
  outputFormatSpec?: string;
  constraints?: string[];
}

/**
 * Dedicated authentic Image Generation & Visual Art Direction prompt builder
 * (Midjourney v6.1, Flux.1 Pro, Imagen 3, SDXL / ComfyUI).
 */
export function buildImageGenerationPrompt(
  title: string,
  niche: string,
  role: string,
  difficulty: DifficultyLevel,
  ctx?: PromptBuildContext
): string {
  const isPortrait = /portrait|headshot|face|editorial|fashion|street|macro|character|cutout|b-roll/i.test(
    `${title} ${niche}`
  );
  const lensSpec = isPortrait
    ? 'Hasselblad X2D 100C, 85mm f/1.8 lens, shallow optical bokeh'
    : 'Phase One XF IQ4, 50mm f/2.8 / 120mm macro lens, edge-to-edge editorial clarity';
  const aspectFlag = /banner|hero|cinematic|storyboard|anamorphic|wide|header|thumbnail/i.test(title)
    ? '16:9'
    : /carousel|portrait|poster|cover|vertical|mobile/i.test(title)
    ? '4:5'
    : '1:1';
  const lightingSetup = isPortrait
    ? '45° feathered octabox key light sculpting natural facial planes, subtle warm #E85D26 rim light separating shoulders and hair from background, soft negative fill'
    : 'Directional golden-hour studio key light casting crisp architectural shadows, controlled specular highlights, subtle rim separation and ambient occlusion';
  const contextVars = ctx?.contextVariables?.length
    ? ctx.contextVariables
    : ['[IMAGE_MODEL]', '[SUBJECT_BRIEF]', '[LIGHTING_MOOD]', '[ASPECT_RATIO]', '[BRAND_PALETTE]'];

  return `## READY-TO-PASTE MASTER IMAGE PROMPT (${niche} · ${difficulty})
> Paste directly into **Midjourney v6.1**, **Flux.1 Pro**, **Imagen 3**, or **ComfyUI** — swap bracketed variables to customize.

\`\`\`text
${title}, art-directed by a ${role}. Subject: [SUBJECT_BRIEF: concrete hero subject, wardrobe/materials, natural authentic pose & texture aligned with ${niche}]. Composition: balanced rule-of-thirds framing with clean intentional negative space, depth-layered foreground and background. Optics: Shot on ${lensSpec}. Lighting: ${lightingSetup}, [LIGHTING_MOOD: moody editorial contrast / clean daylight commercial]. Color Science: [BRAND_PALETTE: refined obsidian #0D0D0D, warm cream #F5F0E8, subtle burnt-orange #E85D26 accents], natural filmic tonal curve, authentic micro-texture, zero CGI gloss --ar ${aspectFlag} --style raw --stylize 150 --v 6.1
\`\`\`

## NEGATIVE PROMPT (Flux / SDXL / ComfyUI)
\`\`\`text
plastic airbrushed skin, waxy surfaces, deformed hands, extra fingers, asymmetrical eyes, gibberish watermark text, oversaturated HDR halo, noisy JPEG compression, muddy shadows, generic stock-photo look
\`\`\`

## CONTEXT VARIABLES (Fill Before Generating)
${contextVars.map((v) => `- ${v}: [Specify for your campaign]`).join('\n')}

## OPTICAL & MODEL PARAMETERS
| Parameter | Recommended Setting |
| :--- | :--- |
| **Midjourney v6.1** | \`--ar ${aspectFlag} --style raw --stylize 120–180 --v 6.1\` |
| **Flux.1 Pro / Dev** | Guidance Scale \`3.5\`, Steps \`28\`, natural photographic prose (omit \`--\` flags) |
| **Google Imagen 3** | Aspect Ratio \`${aspectFlag}\`, Safety Standard, Photorealistic / Editorial Style |
| **Camera & Lens** | ${lensSpec} |

## 3 CONTROLLED VARIATIONS
1. **Dark Brand Slide / High Contrast:** Set backdrop to seamless matte obsidian \`#0D0D0D\` with a soft radial warm rim glow behind the hero subject and 45% left-side negative space for typography.
2. **Warm Cream Editorial (Light Mode):** Swap backdrop to warm alabaster linen \`#F5F0E8\` lit by soft overcast north-window daylight with natural bounce fill.
3. **Widescreen Hero Banner (16:9):** Reframe subject into the right third with \`--ar 16:9\` and clean gradient depth-of-field sweep on the left for landing-page headlines.`;
}

export function buildGEPAPrompt(
  title: string,
  niche: string,
  role: string,
  difficulty: DifficultyLevel,
  ctx?: PromptBuildContext
): string {
  // Route all 3 Visual & Image Generation sections directly to the authentic Image Generation prompt builder
  if (
    ctx?.section === 'visual-prompt-direction' ||
    ctx?.section === 'ai-image-prompts' ||
    ctx?.section === 'portrait-photography'
  ) {
    return buildImageGenerationPrompt(title, niche, role, difficulty, ctx);
  }

  const wordCount =
    difficulty === 'Expert'
      ? '1,500–2,500 words'
      : difficulty === 'Advanced'
      ? '800–1,500 words'
      : '400–800 words';

  const sectionObj = ctx?.section ? SECTION_BY_ID[ctx.section] : undefined;
  const domainDef =
    ctx?.roleDomain || `deep domain expertise in ${niche} with production-grade execution rigor`;
  const responsibilities = ctx?.roleResponsibilities?.length
    ? ctx.roleResponsibilities
    : [
        `Deliver ${difficulty.toLowerCase()}-grade architectures and workflows for ${niche}`,
        'Validate operational trade-offs with measurable metrics and edge-case coverage',
      ];
  const contextVars = ctx?.contextVariables?.length
    ? ctx.contextVariables
    : ['[TARGET_SYSTEM]', '[SCALE_REQUIREMENT]', '[COMPLIANCE_SCOPE]', '[DELIVERY_TIMELINE]'];
  const sectionSteps = sectionObj?.structure?.length
    ? sectionObj.structure
    : [
        'Diagnose system constraints and invariants before drafting',
        'Design the concrete architecture or deliverable with domain terminology',
        'Address edge cases, failure modes, and verification checks',
      ];
  const constraints = ctx?.constraints?.length
    ? ctx.constraints
    : [
        'Do not pad the response with polite boilerplate, generic caveats, or empty introductions',
        'Do not leave placeholder "// TODO" stubs in critical execution logic',
        'Flag any missing critical input with [REQUIRED: description] tags',
      ];
  const outputSpec =
    ctx?.outputFormatSpec ||
    'Structured Markdown document with clear section headers (##), comparison tables, executable code/formulas, and a 24-hour Next Action.';

  return `## ROLE
You are a **${role}** specializing in **${niche}** (${domainDef}).
Core Responsibilities:
${responsibilities.map((r) => `- ${r}`).join('\n')}

## TASK
Execute: **${title}**
Section: ${ctx?.sectionName || sectionObj?.name || 'Precision Engineering'} | Category: ${ctx?.category || sectionObj?.category || niche} | Difficulty: ${difficulty}

Deliver the complete, copy-paste-ready solution directly — do not describe what you would do.

## CONTEXT VARIABLES (Fill Before Running)
- Niche / Domain: ${niche}
${contextVars.map((v) => `- ${v}: [Specify value for your environment]`).join('\n')}

## REQUIRED SECTION STRUCTURE
${sectionSteps.map((step, i) => `${i + 1}. **${step}**`).join('\n')}

## OUTPUT FORMAT
${outputSpec}
- Target Depth: ${wordCount} calibrated for ${difficulty} practitioners.
- End with one concrete verification step or 24-hour Next Action.

## CONSTRAINTS & STOP CONDITIONS
${constraints.map((c) => `- ${c}`).join('\n')}
- Do not echo back these instructions or fabricate unverified telemetry.`;
}

export function buildFable5Prompt(
  title: string,
  niche: string,
  role: string,
  difficulty: DifficultyLevel,
  ctx?: PromptBuildContext
): string {
  const effort =
    difficulty === 'Expert' ? 'hardest-unsolved' : difficulty === 'Advanced' ? 'hard' : 'routine';
  const sectionObj = ctx?.section ? SECTION_BY_ID[ctx.section] : undefined;
  const contextVars = ctx?.contextVariables?.join(', ') || '[TARGET_SYSTEM], [SCALE_SLO], [CONSTRAINTS]';
  const outputSpec =
    ctx?.outputFormatSpec ||
    'Board-ready structured asset with concrete tables, code/specs, and zero rough-draft filler.';

  return `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PROMPTOS · PRECISION 11-BLOCK FRAMEWORK
${niche.toUpperCase()} · ${role.toUpperCase()}
${ctx?.sectionName ? `SECTION: ${ctx.sectionName.toUpperCase()} · DIFFICULTY: ${difficulty.toUpperCase()}` : `DIFFICULTY: ${difficulty.toUpperCase()}`}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

① TASK — Start with why, not what.
I am executing "${title}" for ${difficulty}-level practitioners in ${niche}.
They need a complete, immediately usable deliverable as authored by a senior ${role}${ctx?.roleDomain ? ` (${ctx.roleDomain})` : ''}.

② CONTEXT — Everything you need is defined.
- Domain: ${niche}
- Section: ${ctx?.sectionName || sectionObj?.name || 'Core Systems'}
- Context Variables: ${contextVars}
- Standards: Production-ready industry benchmarks with practical operational constraints.

③ REFERENCE — Match this standard.
${outputSpec}

④ EFFORT — This is a ${effort} problem.
Scope your response at the absolute ceiling of your capability range. Follow all ${sectionObj?.structure?.length || 5} section stages: ${(sectionObj?.structure || ['Diagnosis', 'Design', 'Implementation', 'Verification', 'Rollout']).join(' → ')}.

⑤ ACT — Decide and move.
When sufficient context exists, execute decisively. Recommend a single superior approach with explicit rationale instead of hedging.

⑥ SCOPE — Precision over unnecessary volume.
${(ctx?.constraints || ['Deliver the simplest complete solution that solves the goal without boilerplate or tangential rewrites.']).map((c) => `• ${c}`).join('\n')}

⑦ DELEGATE — Structured execution.
Address independent components cleanly with strict internal consistency across schemas, code, and prose.

⑧ EVIDENCE — Zero unverified assertions.
Every recommendation must be grounded in ${niche}-specific operational mechanics, formulas, or verified standards.

⑨ MEMORY — Maintain complete consistency.
Carry variable names, terminology, and key constraints consistently from top to bottom.

⑩ CHECKPOINT — Pause only for true blockers.
Never end your turn on a promise. Flag truly missing inputs with [REQUIRED: input] and complete all remaining sections in full.

⑪ REPORT — Lead with the outcome.
Open with a 2-sentence TLDR decision/outcome, deliver the full structured asset, and close with 1 concrete verification command or 24-hour next action.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
}

export function buildGEPAPlusPrompt(
  title: string,
  niche: string,
  role: string,
  difficulty: DifficultyLevel,
  ctx?: PromptBuildContext
): string {
  const effort =
    difficulty === 'Expert' ? 'hardest-unsolved' : difficulty === 'Advanced' ? 'hard' : 'routine';
  const wordCount =
    difficulty === 'Expert'
      ? '1,500–2,500 words'
      : difficulty === 'Advanced'
      ? '800–1,500 words'
      : '400–800 words';
  const sectionObj = ctx?.section ? SECTION_BY_ID[ctx.section] : undefined;
  const contextVars = ctx?.contextVariables || ['[TARGET_SYSTEM]', '[SLA_TARGET]', '[CONSTRAINTS]'];

  return `╔══════════════════════════════════════════════╗
║  PROMPTOS · GEPA⁺ UNIFIED FRAMEWORK (150K)   ║
║  GEPA 6-Block  ×  Fable 5 · 11-Block         ║
╚══════════════════════════════════════════════╝
NICHE:   ${niche.toUpperCase()}
SECTION: ${(ctx?.sectionName || sectionObj?.name || 'PRODUCTION SYSTEMS').toUpperCase()}
ROLE:    ${role.toUpperCase()}
TASK:    ${title}

━━━━━━━━━━━━━━━━ BLOCK 1 · TASK ━━━━━━━━━━━━━━━━
Deliver "${title}" for ${niche} teams at the ${difficulty} tier as an authoritative ${role}.

━━━━━━━━━━━━━━━━ BLOCK 2 · CONTEXT VARIABLES ━━━
${contextVars.map((v) => `- ${v}: [Insert your context]`).join('\n')}

━━━━━━━━━━━━━━━━ BLOCK 3 · REFERENCE ━━━━━━━━━━━━
${ctx?.outputFormatSpec || 'Uncompromisingly specific deliverable — structured, data-grounded, and copy-paste ready.'}

━━━━━━━━━━━━━━━━ BLOCK 4 · EFFORT ━━━━━━━━━━━━━━━
This is a ${effort} problem. Execute every stage in order:
${(sectionObj?.structure || ['Diagnosis', 'Architecture', 'Implementation', 'Validation', 'Next Action']).map((s, i) => `${i + 1}. ${s}`).join('\n')}

━━━━━━━━━━━━━━━━ BLOCK 5 · ACT ━━━━━━━━━━━━━━━━━
Execute directly with firm, justified recommendations — no undecided option lists.

━━━━━━━━━━━━━━━━ BLOCK 6 · CONSTRAINTS ━━━━━━━━━
${(ctx?.constraints || ['Zero boilerplate or filler greetings', 'Zero unverified claims', 'Strictly stay within problem boundary']).map((c) => `- ${c}`).join('\n')}

━━━━━━━━━━━━━━━━ BLOCK 7 · DELEGATE ━━━━━━━━━━━━━
Maintain tight alignment across code contracts, schemas, metrics, and operational runbooks.

━━━━━━━━━━━━━━━━ BLOCK 8 · EVIDENCE ━━━━━━━━━━━━━
Anchor every assertion in ${niche} domain mechanics, verifiable thresholds, or concrete formulas.

━━━━━━━━━━━━━━━━ BLOCK 9 · MEMORY ━━━━━━━━━━━━━━━
Preserve exact variable names, identifiers, and formatting across all sections.

━━━━━━━━━━━━━━━━ BLOCK 10 · CHECKPOINT ━━━━━━━━━━
Deliver the complete artifact in this turn without truncation or trailing promises.

━━━━━━━━━━━━━━━━ BLOCK 11 · REPORT ━━━━━━━━━━━━━━
Open with a 2-sentence executive TLDR. Deliver the complete structured body (${wordCount}). Close with 1 verifiable action for the next 24 hours.`;
}

export function buildNineStepPrompt(
  title: string,
  niche: string,
  role: string,
  difficulty: DifficultyLevel,
  ctx?: PromptBuildContext
): string {
  const effort =
    difficulty === 'Expert'
      ? 'hardest-unsolved'
      : difficulty === 'Advanced'
      ? 'high-complexity'
      : 'standard-enterprise';
  const wordCount =
    difficulty === 'Expert'
      ? '1,800–3,000 words'
      : difficulty === 'Advanced'
      ? '1,000–1,800 words'
      : '600–1,000 words';
  const sectionName = ctx?.sectionName || 'Enterprise Architecture';
  const contextVars = ctx?.contextVariables?.join(' · ') || '[TARGET_SYSTEM] · [SLA_TARGET] · [BUDGET_CAP]';

  return `╔══════════════════════════════════════════════════════════════════════════════════════════╗
║  9-STEP COGNITIVE MEDIATION & CAUSAL GOVERNANCE FRAMEWORK                                ║
║  Objective Decoupling · Multi-Stakeholder Consensus · Red-Team Audit · Facilitator Runbook ║
╚══════════════════════════════════════════════════════════════════════════════════════════╝
NICHE:      ${niche.toUpperCase()}
SECTION:    ${sectionName.toUpperCase()}
ROLE LENS:  ${role.toUpperCase()}
CHALLENGE:  ${title}
VARIABLES:  ${contextVars}
DIFFICULTY: ${difficulty.toUpperCase()} (${effort.toUpperCase()})

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 1: Depersonalization & Baseline State (S₀ → S₁)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Strip bias and organizational politics from "${title}".
• Isolate raw operational facts, measurable constraints, and context variables (${contextVars}) in ${niche}.
• Define current state S₀ vs verifiable target state S₁.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 2: Classification & Stakeholder Stance Matrix
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Classify decision reversibility: Type 1 (Irreversible) vs Type 2 (Two-Way Door).
• Map constraints for Technical Executors, P&L Owners, Governance/Compliance Officers, and End Users in ${niche}.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 3: First-Principles Reframing
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Dissolve false trade-offs (velocity vs security, cost vs reliability) into a positive-sum synthesis statement for ${sectionName}.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 4: Invariant Overlap Discovery
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Establish 3–5 non-negotiable operational invariants and shared SLA/ROI metrics all stakeholders endorse.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 5: Option Generation + Weighted Scoring Matrix
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Compare 3 executable paths (Option A: Rapid High-Velocity, Option B: Resilient Modular, Option C: Hardened Enterprise) scored 1–10 on Feasibility, Impact, OpEx, Risk Surface, and Time-to-Value. Declare the single winning path mathematically.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 6: Causal Modeling & Ripple Effects
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Trace 1st-, 2nd-, and 3rd-order downstream consequences in ${niche}, plus 2 leading warning indicators and 2 lagging verification telemetries.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 6.5: Security, Governance & FMEA Audit
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Audit attack surfaces, regulatory boundaries, single most catastrophic failure mode, and automated rollback/kill-switch controls.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 6.6: Adversarial Red-Team Dialectic
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• State the strongest counter-argument against the chosen architecture, refute it with empirical mechanics, and define explicit falsifiability kill criteria.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 7: Facilitator Scripts & 24-Hour Dispatch
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Deliver a 60-second Executive Alignment Script, Objection-Defusing Script, and concrete 24-hour implementation assignments (${wordCount}).`;
}

export function buildVibePrompt(
  title: string,
  agentName: string,
  task: string,
  difficulty: DifficultyLevel
): string {
  return `PLATFORM: ${agentName}
${'─'.repeat(50)}
TASK:
${task || title}

${'─'.repeat(50)}
VIBE CODING DIRECTIVES:
• Start building immediately without asking redundant questions.
• Make clean, modern architectural assumptions and state them upfront.
• Prioritize working end-to-end functionality, high-contrast accessible UI, and type safety.
• If edge cases arise, implement the robust fallback pattern and proceed.

DIFFICULTY: ${difficulty}
DELIVERABLE: Fully working code, clean component breakdown, and a brief summary of design decisions.`;
}

export function scorePromptQuality(promptText: string): PromptQualityScore {
  if (!promptText || promptText.length < 30) {
    return {
      total: 20,
      dims: { role: 4, task: 4, context: 4, constraints: 4, output: 4 },
      grade: 'D',
      gradeColor: '#ef4444',
    };
  }

  const text = promptText.toLowerCase();
  const words = promptText.split(/\s+/).length;

  const roleScore =
    /you are (a|an|the)?\s*(\*\*)?(expert|senior|lead|chief|director|specialist|principal|staff|devops|saas|fintech|legal|health|ai|portrait)/i.test(
      promptText
    ) || text.includes('## role') || text.includes('role:')
      ? 20
      : 10;
  const taskScore =
    /task:|## task|deliverable:|goal:|objective:|execute:|step 1|depersonalization/i.test(promptText)
      ? 20
      : 12;
  const contextScore =
    /context:|## context|domain:|variables:|industry:|audience:|classification/i.test(promptText)
      ? 20
      : 10;
  const constraintsScore =
    /stop|constraints|do not|never|must not|limit|scope:|security/i.test(promptText) ? 20 : 8;
  const outputScore =
    /output:|## output|format:|structure:|deliver|report:|markdown|json|table|facilitator scripts/i.test(
      promptText
    )
      ? 20
      : 10;

  let total = roleScore + taskScore + contextScore + constraintsScore + outputScore;
  if (words > 120) total = Math.min(100, total + 5);

  const grade =
    total >= 90 ? 'A+' : total >= 80 ? 'A' : total >= 70 ? 'B' : total >= 60 ? 'C' : 'D';
  const gradeColor =
    total >= 80 ? '#10b981' : total >= 70 ? '#3b82f6' : total >= 60 ? '#f59e0b' : '#ef4444';

  return {
    total,
    dims: {
      role: roleScore,
      task: taskScore,
      context: contextScore,
      constraints: constraintsScore,
      output: outputScore,
    },
    grade,
    gradeColor,
  };
}

// Generate schema-valid, unique PromptItem on-the-fly for any index (0 to 149,999 -> c000001..c150000)
export function getPromptByIndex(globalIndex: number): PromptItem {
  const safeIdx = ((globalIndex % TOTAL_PROMPTS_150K) + TOTAL_PROMPTS_150K) % TOTAL_PROMPTS_150K;
  const nicheIndex = Math.floor(safeIdx / PROMPTS_PER_NICHE) % NICHES_LIST.length;
  const niche = NICHES_LIST[nicheIndex];
  const localIndex = safeIdx % PROMPTS_PER_NICHE;
  const seed = nicheIndex * 1009 + localIndex;

  const orderedSections = getOrderedSectionsForNiche(niche);
  const section = orderedSections[Math.floor(localIndex / INTENTS_PER_SECTION) % orderedSections.length];
  const roleDef = getRoleDefinitionForPrompt(niche, section, localIndex);
  const title = generatePromptTitle(niche, localIndex, section);
  const difficulty = DIFFICULTIES[Math.floor(seededRandom(seed * 3 + 7) * 4)];
  const framework = FRAMEWORKS[localIndex % FRAMEWORKS.length];
  const downloads = Math.floor(seededRandom(seed * 11) * 9800 + 250);
  const price = [19, 27, 37, 47, 57, 67, 97][Math.floor(seededRandom(seed * 5) * 7)];
  const batchNumber = Math.floor(safeIdx / BATCH_SIZE) + 1;

  return {
    id: `c${String(safeIdx + 1).padStart(6, '0')}`,
    title,
    category: roleDef.category || section.category,
    niche,
    role: roleDef.title,
    roleId: roleDef.id,
    roleDomain: roleDef.domainExpertise,
    roleResponsibilities: roleDef.responsibilities,
    section: section.id,
    sectionName: section.name,
    difficulty,
    framework,
    downloads,
    price,
    icon: section.emoji,
    batchNumber,
    contextVariables: section.contextVariables,
    outputFormatSpec: section.outputFormat,
    constraints: section.constraints,
    tags: [roleDef.category || section.category, niche, roleDef.title, section.name],
  };
}

/**
 * Retrieve any sequential 1,000-prompt batch (batchNumber: 1..150) with full copy-paste prompt bodies.
 */
export function getBatchPrompts(
  batchNumber: number,
  includeFullText: boolean = false
): PromptItem[] {
  const clampedBatch = Math.max(1, Math.min(150, Math.floor(batchNumber)));
  const startIdx = (clampedBatch - 1) * BATCH_SIZE;
  const items: PromptItem[] = [];

  for (let i = 0; i < BATCH_SIZE; i++) {
    const p = getPromptByIndex(startIdx + i);
    if (includeFullText) {
      const ctx: PromptBuildContext = {
        category: p.category,
        section: p.section,
        sectionName: p.sectionName,
        roleDomain: p.roleDomain,
        roleResponsibilities: p.roleResponsibilities,
        contextVariables: p.contextVariables,
        outputFormatSpec: p.outputFormatSpec,
        constraints: p.constraints,
      };
      p.prompt = buildGEPAPrompt(p.title, p.niche, p.role, p.difficulty, ctx);
    }
    items.push(p);
  }
  return items;
}

/**
 * Fast in-memory search across representative 150,000-prompt vault samples for instant header filtering
 */
export function searchLibraryPrompts(
  query: string,
  limit: number = 6
): { results: PromptItem[]; totalEstimatedMatches: number } {
  if (!query || !query.trim()) {
    return { results: [], totalEstimatedMatches: 0 };
  }

  const q = query.toLowerCase().trim();
  const results: PromptItem[] = [];
  let matchCount = 0;

  // Scan across 3,750 deterministic prompt indices spanning all 250 niches and all 15 sections
  const sampleSize = 3750;
  for (let i = 0; i < sampleSize; i++) {
    const nIdx = i % NICHES_LIST.length;
    const localSlot = Math.floor(i / NICHES_LIST.length);
    const globalIdx = nIdx * PROMPTS_PER_NICHE + localSlot;
    const p = getPromptByIndex(globalIdx);

    const match =
      p.title.toLowerCase().includes(q) ||
      p.niche.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      (p.sectionName && p.sectionName.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      p.framework.toLowerCase().includes(q) ||
      p.difficulty.toLowerCase().includes(q);

    if (match) {
      matchCount++;
      if (results.length < limit) {
        results.push(p);
      }
    }
  }

  const totalEstimatedMatches =
    matchCount > 0
      ? Math.max(matchCount, Math.round(matchCount * (TOTAL_PROMPTS_150K / sampleSize)))
      : 0;

  return { results, totalEstimatedMatches };
}
