import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Smartphone,
  Square,
  Terminal,
  Quote,
  Flame,
  ArrowRight,
  User,
  Sliders,
  CheckCircle2,
  Eye,
  FileCode,
  Palette,
  ExternalLink,
  Code2
} from 'lucide-react';

interface CarouselStudioProps {
  onCopy: (text: string, title: string) => void;
}

export type AspectRatio = '1:1' | '4:5';

export interface CarouselSlide {
  id: number;
  slideType: 'cover' | 'tutorial' | 'infographic' | 'comparison' | 'cta';
  theme: 'dark' | 'light';
  bRollPose: 'confident' | 'pointing' | 'thoughtful' | 'none';
  heroTitle: string;
  heroHighlight: string;
  pillLabel: string;
  stepHeader?: string;
  bodyText: string;
  steps?: Array<{ num: number; title: string; desc: string }>;
  codeSnippet?: string;
  quote?: string;
  terminalOutput?: string;
  cardItems?: Array<{ title: string; desc: string; isHighlighted?: boolean }>;
}

export interface CarouselDeck {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  totalSlides: number;
  slides: CarouselSlide[];
}

const PRESET_DECKS: CarouselDeck[] = [
  {
    id: 'deck-1-teardown',
    title: 'Stop Using Naive ChatGPT Prompts (The 11-Block Shift)',
    subtitle: 'Viral teardown comparing low-effort prompts vs Ruben Hassid 11-Block Fable 5',
    category: 'Prompt Engineering',
    totalSlides: 5,
    slides: [
      {
        id: 1,
        slideType: 'cover',
        theme: 'dark',
        bRollPose: 'confident',
        pillLabel: 'PROMPT ENGINEERING · 2026',
        heroTitle: 'Stop Using Naive Prompts.',
        heroHighlight: 'Use the 11-Block Architecture Instead.',
        bodyText: '90% of creators get shallow, hallucinated AI answers because their prompts lack causal boundaries. Here is the exact system top builders use to get board-ready deliverables on the first try.',
        quote: 'Generic input produces generic output. Precision input produces automated intelligence.'
      },
      {
        id: 2,
        slideType: 'comparison',
        theme: 'light',
        bRollPose: 'none',
        pillLabel: 'ANATOMY COMPARISON',
        heroTitle: 'Why Naive Prompts Fail',
        heroHighlight: 'The Fluff Trap Explained',
        bodyText: 'Compare what 95% of people type into Claude / ChatGPT versus an enterprise delegation contract.',
        cardItems: [
          {
            title: '❌ The Naive Way (Zero Guidance)',
            desc: '"Act as an expert marketer and write me a 30-day social media plan for my AI SaaS company."'
          },
          {
            title: '✅ The Fable 5 Architecture (11 Blocks)',
            desc: '① Task (Why not What) ② Context (Domain Primitives) ③ Reference (Benchmark standard) ④ Effort (Hardest-unsolved) ⑤ Act (Decide & move) ⑥ Scope (No fluff)',
            isHighlighted: true
          }
        ]
      },
      {
        id: 3,
        slideType: 'tutorial',
        theme: 'dark',
        bRollPose: 'pointing',
        pillLabel: 'STEP-BY-STEP SYSTEM',
        heroTitle: 'The 3 Non-Negotiable Blocks',
        heroHighlight: 'That Guarantee Zero Hallucinations',
        stepHeader: '3 Execution Safeguards',
        bodyText: 'Deploy these three blocks in your system instruction to force deterministic LLM logic:',
        steps: [
          {
            num: 1,
            title: 'Effort Calibration',
            desc: 'Classify as [hardest-unsolved] to push reasoning depth to maximum tokens.'
          },
          {
            num: 2,
            title: 'Evidence Requirement',
            desc: 'Force real domain vocabulary; prohibit vague analogies and unverified truisms.'
          },
          {
            num: 3,
            title: 'Stop Conditions (Scope)',
            desc: 'Explicitly ban apology intros, boilerplate conclusions, and echoing back instructions.'
          }
        ]
      },
      {
        id: 4,
        slideType: 'infographic',
        theme: 'light',
        bRollPose: 'none',
        pillLabel: 'CODE IMPLEMENTATION',
        heroTitle: 'Plug-and-Play Template',
        heroHighlight: 'Copy This Into Your AI Engine',
        bodyText: 'Use this terminal template directly in Claude, ChatGPT 4o, or Gemini 2.5 Flash:',
        codeSnippet: `## ROLE: Enterprise AI Architect
## TASK: [Define exactly what to construct]
## CONTEXT: Domain: [Niche] | Stack: [Tools]
## EFFORT: [hardest-unsolved]
## STOP: No introductions. Deliverable only.`,
        terminalOutput: `✓ Input parsed: 11 blocks verified\n✓ Zero hallucination contract locked\n✓ Output: 100% production-ready spec`
      },
      {
        id: 5,
        slideType: 'cta',
        theme: 'dark',
        bRollPose: 'thoughtful',
        pillLabel: 'PROMPTOS MEGAKIT',
        heroTitle: 'Want 150,000 Verified Prompts',
        heroHighlight: 'Across 300 Niche Markets?',
        bodyText: 'I spent 18 months packaging the entire PromptOS MegaKit with 4 production frameworks, 20 structured sections, n8n automations, Bedrock agent blueprints, and 2,400+ niche specialist roles.',
        cardItems: [
          {
            title: '🎁 Available on Gumroad & AppSumo ($47 Lifetime)',
            desc: 'Includes 150,000 Prompts + Ruben Hassid 11-block Fable 5 + Python Agent Code Generators + Free Updates.',
            isHighlighted: true
          }
        ]
      }
    ]
  },
  {
    id: 'deck-2-megakit',
    title: 'Inside the 150,000 Enterprise AI Prompt Vault',
    subtitle: 'Showcase of 300 niches, 20 sections, 2,400+ roles, 4 frameworks, and agency monetization blueprint',
    category: 'Product Launch',
    totalSlides: 5,
    slides: [
      {
        id: 1,
        slideType: 'cover',
        theme: 'dark',
        bRollPose: 'confident',
        pillLabel: 'VAULT OVERVIEW · 300 NICHES',
        heroTitle: 'I Indexed 150,000 AI Prompts.',
        heroHighlight: 'Here Is Everything Inside the Vault.',
        bodyText: 'From Sovereign Wealth & Autonomous Drone Routing to Fintech, HealthTech, Cybersecurity, and AI Image Direction. Here is why the PromptOS MegaKit is built differently than any generic list on the internet.',
        quote: '150,000 verified prompts. 300 niches. 20 structured sections. 2,400+ roles. Zero duplicates.'
      },
      {
        id: 2,
        slideType: 'tutorial',
        theme: 'dark',
        bRollPose: 'pointing',
        pillLabel: '4 PRODUCTION FRAMEWORKS',
        heroTitle: 'Every Prompt Calibrated In',
        heroHighlight: '4 Distinct Production Standards',
        bodyText: 'Never write from a blank page. Switch between 4 battle-tested frameworks with 1-click:',
        steps: [
          {
            num: 1,
            title: '9-Step Cognitive Mediation',
            desc: 'Objective decoupling, stakeholder alignment, and red-team invariant scoring.'
          },
          {
            num: 2,
            title: 'Ruben Hassid Fable 5',
            desc: 'The viral 11-block delegation protocol for senior leadership execution.'
          },
          {
            num: 3,
            title: 'GEPA 6-Block Standard',
            desc: 'Goal, Environment, Persona, Action, Constraints, Output Format.'
          },
          {
            num: 4,
            title: 'GEPA⁺ Unified Architecture',
            desc: 'The synthesis of Fable 5 behavioral delegation with GEPA structural rigor.'
          }
        ]
      },
      {
        id: 3,
        slideType: 'infographic',
        theme: 'light',
        bRollPose: 'none',
        pillLabel: 'ENTERPRISE EXPANSION',
        heroTitle: '6 High-Ticket Niche Modules',
        heroHighlight: 'Built for $5K - $15K Retainers',
        bodyText: 'We just introduced 48 new enterprise role cards with 7-day launch plans, failure mode audits, and USD pricing tiers:',
        cardItems: [
          { title: '🤖 Autonomous AI AgentOps (#205)', desc: 'Swarm orchestration, Redis state stores, and HITL governance.' },
          { title: '🥽 Spatial Computing & VisionOS (#206)', desc: 'Eye-tracking gaze intent, USDZ assets, and 90 FPS digital twins.' },
          { title: '🎬 Generative Video & NeRFs (#207)', desc: 'Gaussian splatting pipelines and synthetic media consistency.' },
          { title: '📈 Fractional AI CGO & RevOps (#208)', desc: 'B2B algorithmic pipeline acceleration and CAC payback optimization.' }
        ]
      },
      {
        id: 4,
        slideType: 'tutorial',
        theme: 'dark',
        bRollPose: 'pointing',
        pillLabel: 'MONETIZATION BLUEPRINT',
        heroTitle: 'How to Make $10,000 / Mo',
        heroHighlight: 'With Micro-Niche Packs',
        bodyText: 'You do not sell "prompts" — you sell operational AI transformation to business owners:',
        steps: [
          {
            num: 1,
            title: 'Slice the 150,000 Vault',
            desc: 'Curate 500 prompts for a specific vertical (e.g. Real Estate Wholesalers or Dental Clinics).'
          },
          {
            num: 2,
            title: 'Bundle with n8n Automation',
            desc: 'Include the pre-built JSON workflows and Python LangChain connectors.'
          },
          {
            num: 3,
            title: 'Price at $49 - $149 on Gumroad',
            desc: '100 sales per month = $4,900 - $14,900/mo recurring digital revenue.'
          }
        ]
      },
      {
        id: 5,
        slideType: 'cta',
        theme: 'dark',
        bRollPose: 'thoughtful',
        pillLabel: 'GET INSTANT ACCESS',
        heroTitle: 'Grab PromptOS MegaKit Today',
        heroHighlight: 'Lock In Lifetime Updates at $47',
        bodyText: 'Everything you need to master AI prompt engineering and build autonomous agent systems in 2026.',
        cardItems: [
          {
            title: '🚀 Claim Your Copy on Gumroad / AppSumo',
            desc: 'Join 4,200+ creators, prompt engineers, and fractional consultants in Cairo, Dubai, London, and San Francisco.',
            isHighlighted: true
          }
        ]
      }
    ]
  }
];

export const CarouselStudio: React.FC<CarouselStudioProps> = ({ onCopy }) => {
  const [selectedDeckIndex, setSelectedDeckIndex] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedSpec, setCopiedSpec] = useState(false);
  const [creatorHandle, setCreatorHandle] = useState('@[your_handle]');

  const currentDeck = PRESET_DECKS[selectedDeckIndex];
  const currentSlide = currentDeck.slides[activeSlideIndex] || currentDeck.slides[0];

  const handleNextSlide = () => {
    if (activeSlideIndex < currentDeck.slides.length - 1) {
      setActiveSlideIndex(prev => prev + 1);
    }
  };

  const handlePrevSlide = () => {
    if (activeSlideIndex > 0) {
      setActiveSlideIndex(prev => prev - 1);
    }
  };

  // Generate complete HTML/CSS mockup string
  const generateSlideHtml = (slide: CarouselSlide, ratio: AspectRatio) => {
    const isDark = slide.theme === 'dark';
    const bg = isDark ? '#0D0D0D' : '#F5F0E8';
    const textPrimary = isDark ? '#FFFFFF' : '#1A1A1A';
    const textBody = isDark ? '#CCCCCC' : '#444444';
    const height = ratio === '1:1' ? '1080px' : '1350px';

    return `<!-- ========================================== -->
<!-- OMAR SOCIAL CAROUSEL SLIDE ${slide.id} OF ${currentDeck.slides.length} -->
<!-- ASPECT RATIO: ${ratio} (1080px × ${height}) -->
<!-- CREATOR: Omar | Handle: ${creatorHandle} | Cairo, Egypt -->
<!-- ========================================== -->
<div style="width: 1080px; height: ${height}; background-color: ${bg}; position: relative; font-family: 'Outfit', sans-serif; box-sizing: border-box; padding: 48px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between;">
  
  <!-- TOP SAFE ZONE: BRAND LOGO & SLIDE COUNTER -->
  <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #E85D26, #FF7A3D); display: flex; align-items: center; justify-content: center; font-weight: 900; color: #FFFFFF; font-size: 18px;">
        P
      </div>
      <div style="font-size: 18px; font-weight: 800; color: ${textPrimary}; letter-spacing: -0.5px;">
        Prompt<span style="color: #E85D26;">OS</span>
      </div>
    </div>
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="background-color: #E85D26; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 6px 14px; border-radius: 100px; text-transform: uppercase; letter-spacing: 0.5px;">
        ${slide.pillLabel}
      </span>
      <span style="color: #888888; font-size: 14px; font-weight: 700; font-family: monospace;">
        ${slide.id}/${currentDeck.slides.length}
      </span>
    </div>
  </div>

  <!-- MAIN CONTENT AREA (LEFT 50% FOR TEXT, RIGHT 50% FOR B-ROLL) -->
  <div style="display: grid; grid-template-columns: 540px 1fr; gap: 32px; align-items: center; my: auto; width: 100%;">
    
    <!-- LEFT COLUMN: COPY & STRUCTURAL COMPONENTS -->
    <div style="display: flex; flex-direction: column; gap: 20px;">
      
      <!-- HERO HEADING -->
      <h1 style="font-size: 34pt; font-weight: 900; line-height: 1.15; color: ${textPrimary}; margin: 0;">
        ${slide.heroTitle}<br/>
        <span style="color: #E85D26; border-bottom: 4px solid #E85D26; padding-bottom: 2px;">
          ${slide.heroHighlight}
        </span>
      </h1>

      <!-- BODY COPY -->
      <p style="font-size: 10pt; line-height: 1.6; color: ${textBody}; margin: 0;">
        ${slide.bodyText}
      </p>

      ${
        slide.steps && slide.steps.length > 0
          ? `<!-- ORANGE CIRCLE STEP FLOW -->
      <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 10px;">
        ${slide.steps
          .map(
            (s, idx) => `
        <div style="display: flex; align-items: flex-start; gap: 16px; position: relative;">
          <div style="width: 32px; height: 32px; border-radius: 50%; background-color: #E85D26; color: #FFFFFF; font-weight: 900; font-size: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            ${s.num}
          </div>
          ${idx < slide.steps!.length - 1 ? `<div style="position: absolute; left: 15px; top: 34px; width: 1px; height: 24px; border-left: 1px dashed #444444;"></div>` : ''}
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <div style="font-size: 11pt; font-weight: 800; color: ${textPrimary};">${s.title}</div>
            <div style="font-size: 9pt; color: ${textBody}; line-height: 1.4;">${s.desc}</div>
          </div>
        </div>`
          )
          .join('')}
      </div>`
          : ''
      }

      ${
        slide.quote
          ? `<!-- QUOTE BUBBLE -->
      <div style="background-color: ${isDark ? '#1A1A1A' : '#FFFFFF'}; border-left: 3px solid #E85D26; border-radius: 8px; padding: 18px; margin-top: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <p style="font-size: 10pt; font-style: italic; color: ${textPrimary}; margin: 0; line-height: 1.5;">
          "${slide.quote}"
        </p>
      </div>`
          : ''
      }

      ${
        slide.codeSnippet
          ? `<!-- TERMINAL BLOCK -->
      <div style="background-color: #0D0D0D; border: 1px solid #222222; border-radius: 10px; overflow: hidden; margin-top: 8px;">
        <div style="padding: 10px 14px; background-color: #141414; display: flex; align-items: center; gap: 6px;">
          <div style="width: 10px; height: 10px; border-radius: 50%; background-color: #FF5F56;"></div>
          <div style="width: 10px; height: 10px; border-radius: 50%; background-color: #FFBD2E;"></div>
          <div style="width: 10px; height: 10px; border-radius: 50%; background-color: #27C93F;"></div>
          <span style="font-size: 9px; color: #777777; font-family: monospace; margin-left: 8px;">prompt_contract.md</span>
        </div>
        <pre style="padding: 14px; margin: 0; font-family: monospace; font-size: 8pt; color: #CCCCCC; line-height: 1.5; white-space: pre-wrap;">${slide.codeSnippet}</pre>
      </div>`
          : ''
      }

      ${
        slide.cardItems && slide.cardItems.length > 0
          ? `<!-- DARK CARDS -->
      <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 8px;">
        ${slide.cardItems
          .map(
            (c) => `
        <div style="background-color: ${isDark ? '#1A1A1A' : '#FFFFFF'}; border-left: ${c.isHighlighted ? '3px solid #E85D26' : '1px solid #333333'}; border-radius: 8px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
          <div style="font-size: 11pt; font-weight: 800; color: ${c.isHighlighted ? '#E85D26' : textPrimary}; margin-bottom: 4px;">
            ${c.title}
          </div>
          <div style="font-size: 9pt; color: ${textBody}; line-height: 1.4;">
            ${c.desc}
          </div>
        </div>`
          )
          .join('')}
      </div>`
          : ''
      }

    </div>

    <!-- RIGHT COLUMN: B-ROLL PLACEMENT (50-65% FRAME WITH SOFT ORANGE GLOW) -->
    <div style="display: flex; justify-content: center; align-items: center; position: relative;">
      ${
        slide.bRollPose !== 'none'
          ? `<!-- SOFT ORANGE GLOW BEHIND SUBJECT -->
      <div style="position: absolute; width: 340px; height: 340px; border-radius: 50%; background: radial-gradient(circle, rgba(232, 93, 38, 0.4) 0%, rgba(232, 93, 38, 0) 70%); filter: blur(30px); pointer-events: none;"></div>
      
      <!-- B-ROLL CUTOUT PLACEHOLDER -->
      <div style="position: relative; width: 380px; height: 460px; border-radius: 16px; border: 2px dashed rgba(232, 93, 38, 0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 24px; background: rgba(26, 26, 26, 0.6); backdrop-filter: blur(8px);">
        <div style="font-size: 40px; margin-bottom: 12px;">📸</div>
        <div style="font-size: 12pt; font-weight: 800; color: #FFFFFF; margin-bottom: 6px;">
          [B-ROLL PHOTO CUTOUT]
        </div>
        <div style="font-size: 9pt; color: #E85D26; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
          Pose: ${slide.bRollPose.toUpperCase()}
        </div>
        <div style="font-size: 8pt; color: #888888; line-height: 1.4; max-width: 240px;">
          ${
            slide.bRollPose === 'confident'
              ? 'Confident creator pose looking directly into camera, right 60% of frame.'
              : slide.bRollPose === 'pointing'
              ? 'Creator pointing gesture directing gaze to the left step elements, right 45%.'
              : 'Seated thoughtful creator pose holding phone or laptop, right 55%.'
          }
        </div>
      </div>`
          : `<!-- CLEAN INFOGRAPHIC ILLUSTRATION CONTAINER -->
      <div style="width: 380px; height: 420px; border-radius: 16px; background-color: ${isDark ? '#141414' : '#EAE4D9'}; border: 1px solid ${isDark ? '#222222' : '#D8D0C2'}; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 32px;">
        <div style="font-size: 48px; margin-bottom: 16px;">📊</div>
        <div style="font-size: 13pt; font-weight: 800; color: ${textPrimary}; margin-bottom: 8px;">
          [INFOGRAPHIC / DIAGRAM]
        </div>
        <div style="font-size: 9pt; color: ${textBody}; line-height: 1.5; max-width: 260px;">
          Pure visual architecture diagram or flow chart. No creator photo on this conceptual slide.
        </div>
      </div>`
      }
    </div>

  </div>

  <!-- BOTTOM SAFE ZONE: SOCIAL HANDLE & FOOTER -->
  <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; border-top: 1px solid ${isDark ? '#1A1A1A' : '#E5DFD4'}; padding-top: 16px;">
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="color: #E85D26; font-size: 14px; font-weight: 900;">•</span>
      <span style="font-size: 12px; font-weight: 700; color: #888888; letter-spacing: 0.5px;">
        Omar | ${creatorHandle}
      </span>
      <span style="color: #555555; font-size: 11px;">(Cairo, Egypt)</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="font-size: 11px; font-weight: 700; color: #888888;">
        Swipe for next slide 👉
      </span>
    </div>
  </div>

</div>`;
  };

  const handleCopyCode = () => {
    const html = generateSlideHtml(currentSlide, aspectRatio);
    onCopy(html, `HTML/CSS Mockup for Slide ${currentSlide.id}`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopySpec = () => {
    const spec = `=====================================================
SLIDE SPECIFICATION: SLIDE ${currentSlide.id} OF ${currentDeck.slides.length}
DECK: "${currentDeck.title}"
CREATOR: Omar | ${creatorHandle} | Cairo, Egypt
=====================================================

1. DESIGN SYSTEM METRICS:
- Canvas: ${aspectRatio === '1:1' ? '1080×1080px (Square)' : '1080×1350px (Portrait 4:5)'}
- Safe Margin: 48px all sides
- Background: ${currentSlide.theme === 'dark' ? '#0D0D0D (Dark BG)' : '#F5F0E8 (Light/Cream BG)'}
- Brand Colors: Brand Orange #E85D26, Light Orange #FF7A3D
- Text White: #FFFFFF | Body: #CCCCCC | Caption: #888888 | Cards: #1A1A1A
- Typography:
  * Hero Title: 28-34pt Bold (${currentSlide.heroTitle})
  * Hero Highlight: 28-34pt Bold on #E85D26 underline (${currentSlide.heroHighlight})
  * Body Copy: 8-10pt Regular #CCCCCC
  * Orange Pill: 6-7pt Bold White on #E85D26 (${currentSlide.pillLabel})
  * Code/Terminal: 8pt Monospace

2. CONTENT PLACEHOLDERS [IN BRACKETS]:
- [HERO_TITLE]: "${currentSlide.heroTitle}"
- [HERO_HIGHLIGHT]: "${currentSlide.heroHighlight}"
- [BODY_COPY]: "${currentSlide.bodyText}"
${currentSlide.quote ? `- [QUOTE]: "${currentSlide.quote}"\n` : ''}${
      currentSlide.steps
        ? `- [STEPS]:\n${currentSlide.steps.map(s => `  * Step ${s.num}: [${s.title}] — [${s.desc}]`).join('\n')}\n`
        : ''
    }${
      currentSlide.codeSnippet
        ? `- [CODE_SNIPPET]:\n${currentSlide.codeSnippet}\n`
        : ''
    }
3. B-ROLL PHOTOGRAPHY SPECIFICATION:
- Pose: ${currentSlide.bRollPose.toUpperCase()}
- Position: Right 50-65% of frame with cutout style
- Lighting: Soft orange back-glow (#E85D26, blur: 30px)
- Note: ${
      currentSlide.bRollPose === 'confident'
        ? 'Confident posture looking directly into camera with slight professional smile.'
        : currentSlide.bRollPose === 'pointing'
        ? 'Active pointing gesture directing audience attention to the left step elements.'
        : currentSlide.bRollPose === 'thoughtful'
        ? 'Thoughtful seated pose holding laptop or phone, establishing authority and relatability.'
        : 'No creator photo. Clean graphic / infographic layout.'
    }

4. CTA / PRODUCT TIE-IN:
- Product: PromptOS MegaKit ($47 Lifetime Access)
- Target Audience: Arabic + English, MENA tech professionals and AI creators
- Platforms: Gumroad & AppSumo`;

    onCopy(spec, `Design Spec for Slide ${currentSlide.id}`);
    setCopiedSpec(true);
    setTimeout(() => setCopiedSpec(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Studio Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-orange-700 mb-3 shadow-2xs">
            <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500/20" />
            <span>⚡ Omar Creator Suite · Viral Social Carousel Designer</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            1080×1080 & 4:5{' '}
            <span className="bg-gradient-to-r from-orange-600 via-red-500 to-rose-600 bg-clip-text text-transparent">
              Viral Carousel Studio
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            Design high-converting, viral carousel slide decks for LinkedIn & Instagram. Built exclusively for AI tools, prompt engineering, and PromptOS MegaKit launch campaigns.
          </p>
        </div>

        {/* Creator Identity Badge */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 via-red-500 to-rose-600 text-white flex items-center justify-center font-black text-base shadow-sm shadow-orange-500/20">
            O
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>Omar</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-800 font-extrabold">
                CREATOR
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              Cairo, Egypt · <span className="text-orange-600 font-mono font-bold">{creatorHandle}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Deck Selector & Controls Bar */}
      <div className="mb-6 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Preset Deck Picker */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mr-1">
            Choose Deck:
          </span>
          {PRESET_DECKS.map((d, idx) => (
            <button
              key={d.id}
              onClick={() => {
                setSelectedDeckIndex(idx);
                setActiveSlideIndex(0);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedDeckIndex === idx
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-xs shadow-orange-500/20'
                  : 'bg-slate-50 hover:bg-orange-50 text-slate-700 border border-slate-200'
              }`}
            >
              {d.title}
            </button>
          ))}
        </div>

        {/* Aspect Ratio & Handle Inputs */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setAspectRatio('1:1')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                aspectRatio === '1:1' ? 'bg-white text-orange-600 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span>1:1 Square</span>
            </button>
            <button
              onClick={() => setAspectRatio('4:5')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                aspectRatio === '4:5' ? 'bg-white text-orange-600 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>4:5 Portrait</span>
            </button>
          </div>

          {/* Social Handle Input */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-400 font-medium">Handle:</span>
            <input
              type="text"
              value={creatorHandle}
              onChange={(e) => setCreatorHandle(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-800 w-32 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Interactive Realistic Carousel Preview Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Slide Preview ({activeSlideIndex + 1} of {currentDeck.slides.length})
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                currentSlide.theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-amber-100 text-amber-900'
              }`}>
                {currentSlide.theme === 'dark' ? 'Dark #0D0D0D' : 'Light Cream #F5F0E8'}
              </span>
            </div>

            {/* Slide Navigation Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrevSlide}
                disabled={activeSlideIndex === 0}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-orange-50 hover:text-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                title="Previous Slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold text-slate-600 px-2">
                {activeSlideIndex + 1} / {currentDeck.slides.length}
              </span>
              <button
                onClick={handleNextSlide}
                disabled={activeSlideIndex === currentDeck.slides.length - 1}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-orange-50 hover:text-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                title="Next Slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Realistic Canvas Preview Frame (Scaled accurately) */}
          <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl flex items-center justify-center overflow-hidden">
            <div
              style={{
                backgroundColor: currentSlide.theme === 'dark' ? '#0D0D0D' : '#F5F0E8',
                aspectRatio: aspectRatio === '1:1' ? '1 / 1' : '4 / 5',
                color: currentSlide.theme === 'dark' ? '#FFFFFF' : '#1A1A1A'
              }}
              className="preserve-canvas w-full max-w-[560px] rounded-2xl p-6 sm:p-8 flex flex-col justify-between relative shadow-xl border border-white/5 transition-colors duration-300 select-none"
            >
              {/* TOP BAR: Logo & Pill */}
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#E85D26] to-[#FF7A3D] flex items-center justify-center text-white font-black text-xs shadow-sm">
                    P
                  </div>
                  <span className="font-extrabold text-sm tracking-tight">
                    Prompt<span className="text-[#E85D26]">OS</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#E85D26] text-white text-[9px] font-extrabold tracking-wider uppercase">
                    {currentSlide.pillLabel}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    {currentSlide.id}/{currentDeck.slides.length}
                  </span>
                </div>
              </div>

              {/* MAIN CONTENT AREA */}
              <div className="my-auto py-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center relative z-10">
                {/* Left Text Col */}
                <div className="sm:col-span-7 space-y-3">
                  <h3 className="text-xl sm:text-2xl font-black leading-tight tracking-tight">
                    {currentSlide.heroTitle}{' '}
                    <span className="text-[#E85D26] border-b-2 border-[#E85D26] inline-block pb-0.5">
                      {currentSlide.heroHighlight}
                    </span>
                  </h3>

                  <p
                    style={{ color: currentSlide.theme === 'dark' ? '#CCCCCC' : '#444444' }}
                    className="text-xs leading-relaxed"
                  >
                    {currentSlide.bodyText}
                  </p>

                  {/* Steps with 32px Orange Circles & Dashed Line */}
                  {currentSlide.steps && currentSlide.steps.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {currentSlide.steps.map((st, i) => (
                        <div key={st.num} className="flex items-start gap-2.5 relative">
                          <div className="w-6 h-6 rounded-full bg-[#E85D26] text-white font-extrabold text-[11px] flex items-center justify-center shrink-0 shadow-2xs">
                            {st.num}
                          </div>
                          {i < currentSlide.steps!.length - 1 && (
                            <div className="absolute left-[11px] top-6 w-[1px] h-3 border-l border-dashed border-slate-500" />
                          )}
                          <div className="text-[11px]">
                            <div className="font-bold">{st.title}</div>
                            <div
                              style={{ color: currentSlide.theme === 'dark' ? '#AAAAAA' : '#666666' }}
                              className="text-[10px] leading-tight"
                            >
                              {st.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Terminal Block */}
                  {currentSlide.codeSnippet && (
                    <div className="rounded-xl bg-[#0D0D0D] border border-white/10 overflow-hidden text-[10px] font-mono text-slate-300">
                      <div className="px-2.5 py-1.5 bg-[#141414] flex items-center gap-1.5 border-b border-white/5">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="w-2 h-2 rounded-full bg-yellow-500" />
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-[9px] text-slate-500 ml-1">prompt_contract.md</span>
                      </div>
                      <pre className="p-2.5 overflow-x-auto text-[9px] leading-relaxed text-[#CCCCCC]">
                        {currentSlide.codeSnippet}
                      </pre>
                    </div>
                  )}

                  {/* Quote Bubble */}
                  {currentSlide.quote && (
                    <div
                      style={{
                        backgroundColor: currentSlide.theme === 'dark' ? '#1A1A1A' : '#FFFFFF',
                        borderLeft: '3px solid #E85D26'
                      }}
                      className="p-3 rounded-lg text-xs italic shadow-xs"
                    >
                      "{currentSlide.quote}"
                    </div>
                  )}

                  {/* Dark Card Items */}
                  {currentSlide.cardItems && currentSlide.cardItems.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {currentSlide.cardItems.map((ci, i) => (
                        <div
                          key={i}
                          style={{
                            backgroundColor: currentSlide.theme === 'dark' ? '#1A1A1A' : '#FFFFFF',
                            borderLeft: ci.isHighlighted ? '3px solid #E85D26' : '1px solid rgba(120,120,120,0.3)'
                          }}
                          className="p-2.5 rounded-lg shadow-2xs text-[11px]"
                        >
                          <div
                            className={`font-bold ${
                              ci.isHighlighted ? 'text-[#E85D26]' : ''
                            }`}
                          >
                            {ci.title}
                          </div>
                          <div
                            style={{ color: currentSlide.theme === 'dark' ? '#AAAAAA' : '#666666' }}
                            className="text-[10px] leading-tight mt-0.5"
                          >
                            {ci.desc}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right B-Roll Photo Silhouette / Infographic Col */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center relative">
                  {currentSlide.bRollPose !== 'none' ? (
                    <div className="relative w-full aspect-[4/5] rounded-2xl border-2 border-dashed border-[#E85D26]/60 bg-black/40 flex flex-col items-center justify-center text-center p-3 overflow-hidden">
                      {/* Soft Orange Glow */}
                      <div className="absolute inset-0 bg-[#E85D26]/20 blur-xl rounded-full pointer-events-none" />
                      <div className="relative z-10 flex flex-col items-center">
                        <div className="w-12 h-12 rounded-full bg-[#E85D26]/20 text-[#E85D26] flex items-center justify-center text-xl mb-1.5 font-bold">
                          📸
                        </div>
                        <div className="text-[11px] font-black uppercase text-white">
                          [B-Roll Photo]
                        </div>
                        <div className="text-[9px] font-bold text-[#FF7A3D] uppercase tracking-wider">
                          Pose: {currentSlide.bRollPose}
                        </div>
                        <div className="text-[8px] text-slate-400 mt-1 max-w-[140px] leading-tight">
                          {currentSlide.bRollPose === 'confident'
                            ? 'Confident pose, eye-contact, right 60%'
                            : currentSlide.bRollPose === 'pointing'
                            ? 'Pointing gesture to left steps, right 45%'
                            : 'Seated thoughtful pose with laptop, right 55%'}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        backgroundColor: currentSlide.theme === 'dark' ? '#141414' : '#EAE4D9',
                        borderColor: currentSlide.theme === 'dark' ? '#222222' : '#D8D0C2'
                      }}
                      className="w-full aspect-[4/5] rounded-2xl border flex flex-col items-center justify-center text-center p-4"
                    >
                      <div className="text-3xl mb-2">📊</div>
                      <div className="text-xs font-bold">[Diagram / Infographic]</div>
                      <div className="text-[9px] text-slate-400 mt-1 max-w-[130px] leading-tight">
                        Clean conceptual graphic with no human photo.
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM BAR: Handle & Swipe */}
              <div
                style={{
                  borderTop: currentSlide.theme === 'dark' ? '1px solid #1A1A1A' : '1px solid #E5DFD4'
                }}
                className="pt-2 flex items-center justify-between text-[10px] text-slate-500 font-medium relative z-10"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[#E85D26] font-black">•</span>
                  <span className="font-bold">Omar | {creatorHandle}</span>
                  <span className="hidden sm:inline text-slate-400">(Cairo, Egypt)</span>
                </div>
                <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400">
                  Swipe 👉
                </div>
              </div>
            </div>
          </div>

          {/* Slide Deck Thumbnails Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {currentDeck.slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setActiveSlideIndex(idx)}
                className={`p-2.5 rounded-xl border text-left shrink-0 transition-all cursor-pointer ${
                  activeSlideIndex === idx
                    ? 'border-orange-500 bg-orange-50/50 shadow-2xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-3 text-[10px] font-mono font-bold mb-1">
                  <span className={activeSlideIndex === idx ? 'text-orange-600' : 'text-slate-400'}>
                    Slide #{s.id}
                  </span>
                  <span className={`px-1 py-0.2 rounded text-[8px] ${s.theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-amber-100 text-amber-900'}`}>
                    {s.theme}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                  {s.heroTitle}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Code & Specification Actions */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Quick Actions Card */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-orange-600" />
              <span>Production Export & Handoff</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Copy complete 1080px responsive HTML/CSS code or detailed design specifications to paste into Webflow, Canva, or Figma.
            </p>

            <button
              onClick={handleCopyCode}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'HTML/CSS Mockup Copied!' : 'Copy Full HTML/CSS Mockup'}</span>
            </button>

            <button
              onClick={handleCopySpec}
              className="w-full py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedSpec ? <Check className="w-3.5 h-3.5" /> : <FileCode className="w-3.5 h-3.5" />}
              <span>{copiedSpec ? 'Design Spec Copied!' : 'Copy Design Specification'}</span>
            </button>
          </div>

          {/* Design System Reference Card */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-black uppercase tracking-wider text-orange-400 text-[11px]">
                Omar Design System Tokens
              </span>
              <span className="text-[10px] font-mono text-slate-400">Strict Spec</span>
            </div>

            <div className="space-y-2 text-slate-300">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="text-slate-400">Dark BG / Light BG</span>
                <span className="font-mono text-orange-300">#0D0D0D / #F5F0E8</span>
              </div>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="text-slate-400">Brand Orange</span>
                <span className="font-mono text-orange-400">#E85D26 (Light #FF7A3D)</span>
              </div>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="text-slate-400">Cards & Containers</span>
                <span className="font-mono text-slate-300">#1A1A1A (8px radius)</span>
              </div>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="text-slate-400">Hero Typography</span>
                <span className="font-medium text-white">28-34pt Bold</span>
              </div>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="text-slate-400">Orange Circle Steps</span>
                <span className="font-mono text-orange-300">32px (#E85D26, white num)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Safe Margins</span>
                <span className="font-mono text-slate-300">48px all sides</span>
              </div>
            </div>

            <div className="pt-2 text-[10px] text-slate-400 leading-relaxed border-t border-slate-800">
              💡 <strong className="text-slate-200">Slide Rhythm Rule:</strong> Alternate dark slides (Cover, tutorials, CTAs) with cream slides (Infographics, comparisons) every 2-3 slides.
            </div>
          </div>

          {/* Monetization Product Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/80 text-xs space-y-2">
            <div className="font-bold text-orange-950 flex items-center justify-between">
              <span>PromptOS MegaKit Product Tie-In</span>
              <span className="font-black text-orange-600">$47 USD</span>
            </div>
            <p className="text-slate-700 leading-relaxed text-[11px]">
              Every carousel CTA points directly to the $47 PromptOS MegaKit on Gumroad / AppSumo with 150,000 verified prompts across 300 niches, 20 sections, and 4 frameworks.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
