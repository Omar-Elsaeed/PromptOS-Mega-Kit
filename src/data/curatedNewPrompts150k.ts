import { PromptItem, PromptSectionId } from '../types';

/**
 * Hand-crafted flagship prompts authored specifically for the 150,000-Prompt Expansion:
 * - Authentic copy-paste AI Image Generation & Portrait Art prompts (Midjourney v6.1, Flux.1 Pro, Imagen 3, SDXL)
 * - Production-grade prompts across all 14 underserved niches & 12 new engineering sections
 * Every entry has a unique, fully written prompt body (zero generic filler).
 */
export const CURATED_150K_FLAGSHIP_PROMPTS: PromptItem[] = [
  // =========================================================================
  // 1. AI IMAGE GENERATION (Copy-Paste Visual Prompts)
  // =========================================================================
  {
    id: 'new150k-img-001',
    title: 'Editorial 85mm Hasselblad Founder Portrait with Warm Rim Glow',
    category: 'AI & Visual Media',
    niche: 'AI Image Generation',
    role: 'AI Image Prompt Director',
    roleId: 'role-019',
    roleDomain: 'Commercial art direction, Midjourney v6.1, Flux.1 Pro, Imagen 3, and lighting choreography',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Advanced',
    framework: 'GEPA⁺ Unified',
    downloads: 12480,
    price: 47,
    icon: '🎨',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'AI Image Generation', 'AI Image Prompt Director', 'Visual & Prompt Direction', 'Midjourney v6.1', 'Flux.1 Pro'],
    contextVariables: ['[SUBJECT_DESCRIPTION]', '[WARDROBE_STYLE]', '[BRAND_ACCENT_HEX]', '[ASPECT_RATIO]', '[IMAGE_MODEL]'],
    outputFormatSpec: 'Ready-to-paste Master Image Prompt, Negative Prompt, Camera/Lighting Breakdown, and 3 Controlled Variations.',
    constraints: ['Natural skin pores & micro-texture without plastic smoothing', 'Exact 85mm f/1.8 optical bokeh and directional rim light', 'Zero extra fingers, warped eyes, or watermark artifacts'],
    prompt: `## MASTER IMAGE PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
Editorial studio portrait of [SUBJECT_DESCRIPTION: e.g., a confident 34-year-old MENA tech founder wearing a tailored matte charcoal overshirt], subtle natural smile, three-quarter angle looking directly into the lens. Shot on Hasselblad X2D 100C, 85mm f/1.8 lens, shallow depth of field. Soft diffused octabox key light from 45 degrees camera-left sculpting facial planes, warm burnt-orange (#E85D26) rim light separating shoulders and hair from a clean deep obsidian (#0D0D0D) matte backdrop. Authentic skin micro-texture, natural pores, crisp catchlights in eyes, filmic Kodak Portra 400 color science, ultra-sharp editorial focus, subtle volumetric haze behind subject --ar 4:5 --style raw --stylize 180 --v 6.1

## NEGATIVE PROMPT (Flux / SDXL / ComfyUI)
plastic skin, airbrushed, waxy texture, over-saturated orange cast on face, uncanny eyes, asymmetrical pupils, extra fingers, distorted collar, text watermark, low-res JPEG artifacts, CGI 3D render look

## CAMERA & LIGHTING SPECS
- Camera / Lens: Hasselblad X2D 100C · 85mm f/1.8 · ISO 100 · 1/200s
- Key Light: 48-inch Octabox, 45° camera-left, 5600K soft falloff
- Rim Light: Stripbox w/ CTO gel (#E85D26) at 135° rear-right for dark-bg separation
- Background: Seamless matte obsidian #0D0D0D with subtle radial warm glow

## 3 CONTROLLED VARIATIONS
1. **Carousel Cutout Ready (Right-Weighted Frame):** Add "subject positioned in the right 55% of frame, generous negative space on left for typography, pointing subtly toward left copy area --ar 1:1"
2. **Warm Cream Editorial (Light Slide):** Swap backdrop to "warm alabaster linen backdrop (#F5F0E8), soft natural north-window daylight, subtle terracotta bounce fill"
3. **Seated Thoughtful CTA Pose:** Swap pose to "seated leaning slightly forward on minimalist wooden stool, hands loosely clasped, reflective leadership expression, 50mm f/1.4"`,
  },
  {
    id: 'new150k-img-002',
    title: 'Luxury Skincare Serum Bottle Macro Splash Commercial Shot',
    category: 'AI & Visual Media',
    niche: 'AI Image Generation',
    role: 'Commercial Product Visualization Prompt Lead',
    roleId: 'role-023',
    roleDomain: 'Photorealistic e-commerce product photography, glass caustics, and studio macro lighting',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Intermediate',
    framework: 'GEPA Classic',
    downloads: 11240,
    price: 37,
    icon: '🎨',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'AI Image Generation', 'Product Photography', 'Visual & Prompt Direction'],
    contextVariables: ['[PRODUCT_VESSEL]', '[LIQUID_COLOR]', '[SURFACE_MATERIAL]', '[LIGHTING_TIME]', '[ASPECT_RATIO]'],
    outputFormatSpec: 'Commercial studio prompt with optical glass caustics, surface reflections, and clean label space.',
    constraints: ['Keep label surface clean and un-garbled for post-compositing', 'Physically accurate glass refraction and water droplets', 'High-key commercial color fidelity'],
    prompt: `## MASTER IMAGE PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
High-speed commercial advertising photograph of [PRODUCT_VESSEL: a frosted amber glass dropper serum bottle with brushed matte black cap, blank minimal label area], resting on a sculpted raw travertine stone plinth. Frozen crystal-clear water splash arcing gracefully behind the bottle, microscopic condensation droplets clinging to the frosted glass. Golden-hour hard directional sunlight casting crisp geometric palm-leaf shadows and glowing amber glass caustics across the warm beige stone. Shot on Phase One XF IQ4, 120mm Macro lens at f/8, razor-sharp focus across entire vessel, ultra-clean luxury cosmetics campaign aesthetic, editorial minimalism --ar 4:5 --style raw --stylize 150 --v 6.1

## NEGATIVE PROMPT
gibberish text on label, crooked bottle neck, melting glass, muddy shadows, artificial neon glow, cluttered props, low contrast, blurry droplets, 3D plastic shader

## OPTICAL & COMPOSITING NOTES
- Blank Label Zone: Prompt explicitly holds a clean matte label space so brand typography can be overlaid cleanly in Figma/Photoshop.
- Caustics Control: Hard directional sunlight at 30° elevation produces physically believable amber refraction patterns.

## 3 VARIATIONS
1. **Dark Luxury Obsidian Edition:** Replace travertine with "wet black basalt rock, moody rim lighting, suspended gold serum droplets"
2. **Hero E-Commerce Banner (16:9):** Shift product to right third with "--ar 16:9" and clean soft cream studio sweep on the left two-thirds.
3. **Top-Down Flat Lay:** Change angle to "90-degree overhead flat lay on warm linen with botanical botanical sprig shadows"`,
  },
  {
    id: 'new150k-img-003',
    title: 'Isometric 3D Glassmorphic SaaS Architecture Hero Illustration',
    category: 'AI & Visual Media',
    niche: 'AI Image Generation',
    role: 'AI Image Prompt Director',
    roleId: 'role-019',
    roleDomain: 'Commercial art direction, brand illustration systems, and 3D render prompting',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Beginner',
    framework: 'Ruben Fable 5',
    downloads: 10890,
    price: 27,
    icon: '🎨',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'AI Image Generation', '3D Illustration', 'SaaS Hero'],
    contextVariables: ['[CORE_OBJECT_METAPHOR]', '[PRIMARY_HEX]', '[BACKGROUND_TONE]', '[MATERIAL_FINISH]', '[ASPECT_RATIO]'],
    outputFormatSpec: 'Clean 3D isometric Octane/Cinema4D style hero illustration prompt with exact brand color control.',
    constraints: ['Zero illegible UI gibberish text inside floating cards', 'Consistent isometric camera projection', 'Clean studio background for instant web hero integration'],
    prompt: `## MASTER IMAGE PROMPT (Flux.1 Pro / Midjourney v6.1 / Imagen 3)
Minimalist isometric 3D architectural illustration of [CORE_OBJECT_METAPHOR: a translucent frosted-glass neural hub with glowing molten-orange (#E85D26) fiber-optic data streams connecting three modular floating obsidian server nodes], resting over a clean soft-white (#F8F9FA) matte studio infinity sweep. Rendered in Cinema4D and Octane Render, subsurface scattering through beveled frosted glass, brushed anodized aluminum accents, soft ambient occlusion, crisp studio softbox reflections, Apple/Linear product-launch design language, ultra-clean geometry, zero text or letters --ar 16:9 --style raw --stylize 120 --v 6.1

## NEGATIVE PROMPT
gibberish text, fake UI words, cluttered wiring, low-poly jagged edges, harsh rainbow neon, cyberpunk mess, noisy film grain, dark muddy corners

## MODEL SYNTAX TIPS
- **Midjourney v6.1:** Keep "--stylize 100–150" so geometric edges stay razor straight.
- **Imagen 3:** Remove "--ar / --v" flags; select 16:9 aspect ratio directly in API config.
- **Flux.1 Pro:** Add "clean vector-like silhouette, studio product lighting" at the end for even crisper glass bevels.`,
  },
  {
    id: 'new150k-img-004',
    title: 'Consistent Character Turnaround Sheet (5-Angle LoRA & Storyboard Pack)',
    category: 'AI & Visual Media',
    niche: 'AI Image Generation',
    role: 'Diffusion Pipeline & ComfyUI Engineer',
    roleId: 'role-021',
    roleDomain: 'SDXL/Flux LoRA training workflows, ControlNet pose conditioning, and character consistency',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 9850,
    price: 57,
    icon: '🎨',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'AI Image Generation', 'Character Consistency', 'LoRA Dataset'],
    contextVariables: ['[CHARACTER_IDENTITY]', '[SIGNATURE_OUTFIT]', '[ART_STYLE]', '[COLOR_PALETTE]', '[MODEL_PIPELINE]'],
    outputFormatSpec: 'Multi-view orthographic character turnaround sheet prompt + ComfyUI IP-Adapter / Flux Kontext consistency workflow.',
    constraints: ['Strict facial and outfit continuity across all 5 orthographic views', 'Neutral flat lighting for clean LoRA/IP-Adapter extraction', 'Zero background clutter or overlapping limbs'],
    prompt: `## MASTER IMAGE PROMPT (Flux.1 Pro / Midjourney v6.1 --cref)
Professional character design turnaround sheet showing the exact same character in 5 aligned full-body views side-by-side: front view, three-quarter left view, side profile, three-quarter back view, and rear view. Character: [CHARACTER_IDENTITY: 28-year-old female robotics engineer with curly dark espresso hair tied in a loose low bun, subtle freckles, warm olive skin, expressive dark brown eyes]. Signature outfit: [SIGNATURE_OUTFIT: cropped utility jacket in burnt terracotta (#E85D26), charcoal ribbed turtleneck, high-waisted technical cargo trousers, minimalist white sneakers]. Neutral flat even studio lighting, clean light grey (#E5E7EB) orthographic background, consistent height alignment line, razor-sharp fabric seams and facial continuity, [ART_STYLE: semi-realistic Pixar-meets-Arcane concept art / photorealistic studio capture] --ar 16:9 --style raw --stylize 80 --v 6.1

## NEGATIVE PROMPT
changing clothes between views, inconsistent hairstyle, mismatched heights, cropped feet, overlapping bodies, dramatic shadows obscuring outfit details, text annotations, grid numbers

## CONSISTENCY PIPELINE CHECKLIST
1. Generate master sheet -> crop 5 individual 1024×1024 views.
2. Feed Front + 3/4 crops into **Flux Kontext / Midjourney --cref --cw 85** or train a 16-step Flux LoRA (rank 16, lr 1e-4, 800 steps) for zero-drift multi-scene generation.`,
  },
  {
    id: 'new150k-img-005',
    title: 'Viral Social Carousel Cutout Subject & Dark Brand Glow Asset',
    category: 'AI & Visual Media',
    niche: 'AI Image Generation',
    role: 'AI Image Prompt Director',
    roleId: 'role-019',
    roleDomain: 'Social creator visual systems, transparent-ready cutout compositions, and high-CTR thumbnails',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Beginner',
    framework: 'GEPA Classic',
    downloads: 11920,
    price: 27,
    icon: '🎨',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'AI Image Generation', 'Carousel B-Roll', 'Creator Visuals'],
    contextVariables: ['[CREATOR_POSE]', '[WARDROBE]', '[GLOW_COLOR_HEX]', '[SLIDE_RATIO]', '[EXPRESSION]'],
    outputFormatSpec: 'Right-weighted subject prompt engineered specifically for 1080×1080 / 1080×1350 carousel layouts.',
    constraints: ['Keep left 45% pure clean negative space for bold headlines', 'Crisp hair/shoulder edge separation for 1-click background removal', 'Match exact #0D0D0D dark canvas and #E85D26 accent rim'],
    prompt: `## MASTER IMAGE PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
Commercial studio waist-up photograph of a tech creator [CREATOR_POSE: standing confidently in the right 55% of the frame, gesturing cleanly with one hand toward the left empty side of the frame], [EXPRESSION: approachable expert half-smile, direct eye contact], wearing [WARDROBE: crisp matte black minimalist crew-neck t-shirt and subtle silver watch]. Left 45% of the frame is completely clean solid deep matte charcoal (#0D0D0D) negative space for headline typography. Soft radial burnt-orange (#E85D26) backlight glow emanating behind the subject's shoulders, crisp white-balanced key light on face so skin tones remain natural and un-tinted. Shot on Sony A7R V, 50mm f/2.0, razor-sharp edge separation around hair and shoulders --ar 4:5 --style raw --stylize 140 --v 6.1

## NEGATIVE PROMPT
subject centered in frame, orange color cast muddying skin tones, messy background props, text, floating icons, motion blur on gesturing hand, cut-off top of head`,
  },
  {
    id: 'new150k-img-006',
    title: 'Anamorphic Cinematic Sci-Fi Architecture Establishing Still (2.39:1)',
    category: 'AI & Visual Media',
    niche: 'AI Image Generation',
    role: 'Cinematic Storyboard & Concept Prompt Artist',
    roleId: 'role-024',
    roleDomain: 'Widescreen cinematography, anamorphic lens physics, and atmospheric worldbuilding',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Advanced',
    framework: 'GEPA⁺ Unified',
    downloads: 9420,
    price: 47,
    icon: '🎨',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'AI Image Generation', 'Cinematic Stills', 'Architecture'],
    contextVariables: ['[ARCHITECTURAL_STYLE]', '[WEATHER_MOOD]', '[HERO_SCALE_FIGURE]', '[COLOR_GRADE]', '[LENS_STOCK]'],
    outputFormatSpec: 'Widescreen 21:9 cinema still prompt with exact anamorphic optics, atmospheric perspective, and scale cues.',
    constraints: ['Authentic ARRI Alexa 65 / Cooke Anamorphic optical character', 'Clear foreground-midground-background depth separation', 'Subtle realistic lens flare without oversaturated bloom'],
    prompt: `## MASTER IMAGE PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
Cinematic wide establishing film still of [ARCHITECTURAL_STYLE: a monolithic brutalist desert solar sanctuary carved into sandstone cliffs with cantilevered dark glass bridges], [WEATHER_MOOD: blue-hour twilight with low drifting desert mist and warm amber interior light spilling across wet stone plazas]. A lone silhouetted figure in a dark coat stands in the lower-left foreground for epic architectural scale. Shot on ARRI Alexa 65 with 40mm Panavision C-Series Anamorphic lens at T2.8, subtle horizontal amber anamorphic bokeh, Denis Villeneuve & Roger Deakins visual grammar, restrained teal-and-sandstone color grade, fine 35mm photochemical film grain --ar 21:9 --style raw --stylize 200 --v 6.1

## NEGATIVE PROMPT
cartoonish sci-fi neon, flying cars clutter, oversaturated cyan/orange clichés, HDR haloing, video game HUD, warped perspective lines, plastic surfaces`,
  },

  // =========================================================================
  // 2. PORTRAIT ART & PHOTOREALISM (Copy-Paste Portrait Prompts)
  // =========================================================================
  {
    id: 'new150k-prt-001',
    title: 'Rembrandt Chiaroscuro Fine-Art Studio Portrait (Medium Format Film)',
    category: 'AI & Visual Media',
    niche: 'Portrait Art & Photorealism',
    role: 'Portrait Lighting & Photorealism Specialist',
    roleId: 'role-020',
    roleDomain: 'Medium-format optical realism, classical lighting ratios, authentic human skin micro-texture',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Advanced',
    framework: 'GEPA⁺ Unified',
    downloads: 13150,
    price: 47,
    icon: '🖼️',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'Portrait Art & Photorealism', 'Chiaroscuro', 'Medium Format'],
    contextVariables: ['[SUBJECT_AGE_CHARACTER]', '[WARDROBE_TEXTURE]', '[LIGHTING_RATIO]', '[FILM_STOCK]', '[EYE_GAZE]'],
    outputFormatSpec: 'Museum-grade fine-art portrait prompt with exact Rembrandt triangle lighting and natural skin fidelity.',
    constraints: ['Zero AI beauty-filter smoothing — preserve authentic expression lines, pores, and stray hairs', 'True 4:1 Rembrandt key-to-fill shadow ratio', 'Physically accurate corneal catchlights'],
    prompt: `## MASTER PORTRAIT PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
Intimate fine-art studio portrait of [SUBJECT_AGE_CHARACTER: a 62-year-old master ceramicist with weathered expressive hands, silver-streaked beard, and calm knowing eyes], wearing a heavy indigo-dyed raw linen tunic. Classical Rembrandt lighting: single feathered directional key light 45 degrees above and camera-left creating the signature soft triangle of light on the shadowed cheek, deep velvety falloff into a hand-painted dark umber canvas backdrop. Shot on Mamiya RZ67 medium-format film camera, 110mm f/2.8 lens, Kodak Tri-X / Portra 800 grain structure, extraordinary organic micro-texture in skin pores, fine wrinkles, eyebrow hairs, and raw woven linen threads, museum exhibition print quality --ar 4:5 --style raw --stylize 130 --v 6.1

## NEGATIVE PROMPT
smooth plastic skin, porcelain doll face, Instagram beauty filter, over-sharpened HDR pores, glossy digital painting, symmetrical artificial face, neon rim light, CGI render

## LIGHTING & SKIN FIDELITY GUIDE
- Key-to-Fill Ratio: 4:1 — use negative fill (black V-flat) on shadow side to keep depth rich without crushing shadow detail.
- Eye Realism: Specify "subtle single rectangular catchlight at 10 o'clock in iris" for lifelike depth.`,
  },
  {
    id: 'new150k-prt-002',
    title: 'Golden-Hour Cairo Environmental Documentary Street Portrait (35mm Leica)',
    category: 'AI & Visual Media',
    niche: 'Portrait Art & Photorealism',
    role: 'Portrait Lighting & Photorealism Specialist',
    roleId: 'role-020',
    roleDomain: 'Documentary environmental portraiture, 35mm rangefinder aesthetics, and candid natural light',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Intermediate',
    framework: 'GEPA Classic',
    downloads: 10940,
    price: 37,
    icon: '🖼️',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'Portrait Art & Photorealism', 'Leica 35mm', 'Documentary'],
    contextVariables: ['[SUBJECT_STORY]', '[LOCATION_BACKDROP]', '[GOLDEN_HOUR_ANGLE]', '[LENS_FOCAL]', '[FILM_EMULSION]'],
    outputFormatSpec: 'Candid Leica M11 environmental portrait prompt balancing human presence with rich architectural context.',
    constraints: ['Authentic unposed micro-expression and natural posture', 'Organic golden-hour backlight with gentle atmospheric dust', 'Natural 35mm spatial depth without fake portrait-mode blur'],
    prompt: `## MASTER PORTRAIT PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
Candid environmental documentary portrait of [SUBJECT_STORY: a young Egyptian architect pausing outside a historic sandstone archway in Islamic Cairo], holding a rolled blueprint under one arm, warm unguarded glance toward camera. Low late-afternoon golden-hour sun raking across carved limestone latticework behind the subject, warm amber backlight catching stray strands of hair, soft bounced golden light from sandstone walls illuminating the face naturally. Shot on Leica M11 with 35mm Summilux f/1.4 ASPH lens at f/2.0, authentic 35mm depth separation keeping the bustling alley softly recognizable, Kodak Gold 200 warm natural tones, Magnum Photos documentary editorial authenticity --ar 3:2 --style raw --stylize 110 --v 6.1

## NEGATIVE PROMPT
artificial studio flash, overly blurred fake bokeh, glossy magazine retouching, tourist postcard HDR, distorted background faces, awkward hand posture, modern watermark`,
  },
  {
    id: 'new150k-prt-003',
    title: 'High-Fashion Monochrome Editorial Cover Portrait (Medium Format B&W)',
    category: 'AI & Visual Media',
    niche: 'Portrait Art & Photorealism',
    role: 'Portrait Lighting & Photorealism Specialist',
    roleId: 'role-020',
    roleDomain: 'High-fashion editorial photography, silver-gelatin tonal range, and sculptural studio lighting',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Advanced',
    framework: 'Ruben Fable 5',
    downloads: 10320,
    price: 47,
    icon: '🖼️',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'Portrait Art & Photorealism', 'Monochrome', 'Editorial Fashion'],
    contextVariables: ['[MODEL_STYLING]', '[LIGHT_MODIFIER]', '[TONAL_CONTRAST]', '[FRAMING]', '[FILM_STOCK]'],
    outputFormatSpec: 'Peter Lindbergh / Richard Avedon inspired high-fashion monochrome portrait prompt with silver-gelatin contrast.',
    constraints: ['Rich zone-system black-and-white tonal gradation (deep blacks + luminous highlights)', 'Authentic tactile fabric, hair, and skin detail', 'Zero magazine masthead text clutter'],
    prompt: `## MASTER PORTRAIT PROMPT (Midjourney v6.1 / Flux.1 Pro / Imagen 3)
Iconic high-fashion black-and-white studio portrait of [MODEL_STYLING: a poised avant-garde model wearing an oversized sculptural wool coat with high collar, wind-swept natural hair, minimal raw makeup], chin tilted slightly upward, commanding serene gaze. Sculpted with a hard silver beauty dish overhead-front creating crisp cheekbone highlights and dramatic jawline shadow against a seamless matte chalk-grey studio backdrop. Shot on Hasselblad 500C/M, 80mm Planar f/2.8, Ilford HP5 Plus 400 silver-gelatin print aesthetic, rich midtone micro-contrast, subtle organic film grain, Peter Lindbergh timeless editorial intimacy, zero text --ar 4:5 --style raw --stylize 160 --v 6.1

## NEGATIVE PROMPT
magazine cover text, fake Vogue logo, muddy grey flat contrast, digital airbrushing, plastic hair strands, unnatural overly white teeth, weird extra fingers`,
  },
  {
    id: 'new150k-prt-004',
    title: 'Hyper-Real Close-Up Eye & Micro-Texture Macro Portrait (100mm Macro)',
    category: 'AI & Visual Media',
    niche: 'Portrait Art & Photorealism',
    role: 'Portrait Lighting & Photorealism Specialist',
    roleId: 'role-020',
    roleDomain: 'Extreme macro optical realism, iris fiber structures, and hyper-detailed subsurface skin scattering',
    section: 'visual-prompt-direction',
    sectionName: 'Visual & Prompt Direction',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 9780,
    price: 57,
    icon: '🖼️',
    batchNumber: 127,
    tags: ['AI & Visual Media', 'Portrait Art & Photorealism', 'Macro Portrait', 'Hyperrealism'],
    contextVariables: ['[EYE_COLOR_DETAILS]', '[SKIN_TONE_FRECKLES]', '[NATURAL_LIGHT_SOURCE]', '[DEPTH_OF_FIELD]', '[MOOD]'],
    outputFormatSpec: 'Extreme close-up photorealism prompt calibrated for Flux.1 Pro and Midjourney v6.1 optical accuracy.',
    constraints: ['Physically believable iris stroma fibers and subtle blood vessels', 'Ultra-shallow macro focal plane falling off naturally across eyelashes and bridge of nose', 'Zero uncanny symmetrical artifacts'],
    prompt: `## MASTER PORTRAIT PROMPT (Flux.1 Pro / Midjourney v6.1)
Extreme macro close-up portrait focused sharply on the eyes and bridge of the nose of [SKIN_TONE_FRECKLES: a 26-year-old woman with sun-kissed olive skin and delicate natural freckles across her cheekbones], [EYE_COLOR_DETAILS: hazel-amber irises with intricate golden radial fibers and dark limbal rings]. Soft overcast north-window light reflecting a clean natural sky window catchlight in the moist cornea. Shot on Canon EOS R5 with 100mm f/2.8L Macro lens at f/3.2, razor-sharp focus on individual eyelashes, natural peach fuzz, subtle skin pores, and organic micro-texture, gentle optical falloff toward temples and ears, raw unretouched National Geographic photographic fidelity --ar 16:9 --style raw --stylize 90 --v 6.1

## NEGATIVE PROMPT
glowing radioactive eyes, fake contact lens pattern, CGI glossy eyeballs, airbrushed skin, cartoon eyelashes, unnatural double pupils, heavy makeup caking`,
  },

  // =========================================================================
  // 3. FINTECH (Engineering & Domain Flagships)
  // =========================================================================
  {
    id: 'new150k-fin-001',
    title: 'Double-Entry Ledger Schema & Idempotent Settlement Engine',
    category: 'FinTech & Finance',
    niche: 'Fintech',
    role: 'Embedded Payments & Ledger Architect',
    roleId: 'role-057',
    roleDomain: 'Double-entry immutable ledgers, ISO 20022 rails, idempotent settlement, and PCI-DSS architecture',
    section: 'database-optimization',
    sectionName: 'Database Optimization',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 11850,
    price: 67,
    icon: '💳',
    batchNumber: 20,
    tags: ['FinTech & Finance', 'Fintech', 'Database Optimization', 'Ledger Engineering'],
    contextVariables: ['[DB_ENGINE]', '[PEAK_TPS]', '[CURRENCY_PRECISION]', '[SETTLEMENT_RAILS]', '[RETENTION_YEARS]'],
    outputFormatSpec: 'PostgreSQL DDL schema, CHECK/trigger zero-sum invariants, idempotency table, and SERIALIZABLE vs row-lock trade-off matrix.',
    constraints: ['Never store monetary amounts as IEEE-754 floats — integer minor units or fixed NUMERIC only', 'Ledger journal entries must be append-only (reversals via compensating entries, zero UPDATE/DELETE)', 'Every migration must be lock-safe for live settlement traffic'],
    prompt: `## ROLE
You are an **Embedded Payments & Ledger Architect** specializing in **Fintech** (immutable double-entry accounting engines, high-throughput PostgreSQL settlement, and PCI-DSS L1 compliance).

## TASK
Architect a production-grade **Double-Entry Ledger Schema & Idempotent Settlement Engine** capable of processing [PEAK_TPS: e.g., 2,500 TPS] across [SETTLEMENT_RAILS: ACH, FedNow, SEPA Instant, Card Acquiring] with mathematical zero-sum guarantees.

## CONTEXT VARIABLES
- Database Engine: [DB_ENGINE: PostgreSQL 16]
- Peak Throughput: [PEAK_TPS: 2,500 TPS]
- Currency Precision: [CURRENCY_PRECISION: ISO 4217 minor units + 8-decimal FX rate]
- Regulatory Retention: [RETENTION_YEARS: 7 years immutable audit log]

## REQUIRED DELIVERABLES
1. **Append-Only PostgreSQL DDL**: \`ledger_accounts\`, \`journal_entries\`, \`postings\`, and \`idempotency_keys\` tables with strict \`BIGINT\` minor-unit amounts, currency constraints, and monthly range partitioning on \`created_at\`.
2. **Zero-Sum Balance Enforcement**: Deferred constraint trigger ensuring \`SUM(debit) = SUM(credit)\` per \`journal_entry_id\` and per \`currency\` before commit.
3. **Hot-Account Contention Mitigation**: Exact lock-ordering strategy + sub-account sharding pattern to prevent deadlocks on omnibus/fee accounts under concurrent bursts.
4. **Idempotent Posting Function**: Parameterized SQL/TypeScript transaction handler covering duplicate webhook retries, conflicting payload hashes (HTTP 422), and crash recovery.
5. **Reconciliation Query Suite**: Daily T+0 ledger-to-bank-rail discrepancy detection query with \`EXPLAIN ANALYZE\` index justification.

## CONSTRAINTS
- Zero floating-point types (\`FLOAT\`, \`DOUBLE\`) anywhere in the schema.
- Zero \`UPDATE\` or \`DELETE\` permissions granted to the application role on \`postings\`.
- Include concrete \`CREATE INDEX CONCURRENTLY\` statements for zero-downtime rollout.`,
  },
  {
    id: 'new150k-fin-002',
    title: 'PCI-DSS v4.0 Payment Webhook Verification & Replay Defense Audit',
    category: 'FinTech & Finance',
    niche: 'Fintech',
    role: 'Payments Security & Fraud Architect',
    roleId: 'role-058',
    roleDomain: 'PCI-DSS v4.0 scoping, cryptographic webhook verification, and payment fraud prevention',
    section: 'security-audits',
    sectionName: 'Security Audits',
    difficulty: 'Advanced',
    framework: 'GEPA Classic',
    downloads: 10210,
    price: 57,
    icon: '💳',
    batchNumber: 20,
    tags: ['FinTech & Finance', 'Fintech', 'Security Audits', 'PCI-DSS v4.0'],
    contextVariables: ['[PAYMENT_PROVIDER]', '[RUNTIME_STACK]', '[REPLAY_TOLERANCE_SEC]', '[SECRET_VAULT]', '[PCI_SCOPE]'],
    outputFormatSpec: 'Threat-ranked CWE/OWASP audit matrix + hardened TypeScript/Go webhook verification middleware + automated negative test cases.',
    constraints: ['Use constant-time HMAC comparison to eliminate timing side-channels', 'Enforce raw-body byte verification before JSON parsing', 'Zero secret logging or raw PAN persistence'],
    prompt: `## ROLE
You are a **Payments Security & Fraud Architect** specializing in **Fintech** (PCI-DSS v4.0 compliance, cryptographic webhook authentication, and high-value payment API defense).

## TASK
Conduct a complete defensive security audit and deliver hardened production code for **Payment Webhook Verification & Replay Attack Defense** integrating [PAYMENT_PROVIDER: Stripe / Adyen / Checkout.com] on [RUNTIME_STACK: Node.js + Express / Go].

## CONTEXT VARIABLES
- Payment Provider: [PAYMENT_PROVIDER]
- Runtime Stack: [RUNTIME_STACK]
- Replay Window: [REPLAY_TOLERANCE_SEC: 300 seconds]
- Secret Management: [SECRET_VAULT: AWS Secrets Manager / GCP Secret Manager]

## REQUIRED DELIVERABLES
1. **Attack Surface & CWE Threat Table**: Rank signature bypass, timestamp replay, JSON parser differential attacks, secret rotation race conditions, and SSRF callbacks by exploitability and financial blast radius.
2. **Hardened Middleware Implementation**: Complete runnable middleware performing raw-buffer HMAC-SHA256 validation using \`crypto.timingSafeEqual\`, dual-secret zero-downtime key rotation, strict timestamp window rejection, and Redis/DB event-ID deduplication with atomic \`SET NX EX\`.
3. **PCI-DSS v4.0 Scope Minimization Checklist**: Exact logging redaction rules and network egress boundaries.
4. **Automated Security Regression Tests**: 6 unit/integration tests verifying forged signatures, expired timestamps, replayed event IDs, and mutated raw bodies are rejected with 401/409.`,
  },

  // =========================================================================
  // 4. HEALTHTECH (Clinical AI & FHIR Flagships)
  // =========================================================================
  {
    id: 'new150k-hlt-001',
    title: 'HIPAA-Compliant FHIR R4 Clinical Triage API & PHI Redaction Spec',
    category: 'HealthTech & Life Sciences',
    niche: 'HealthTech',
    role: 'Health-Tech Product Manager',
    roleId: 'role-068',
    roleDomain: 'FDA SaMD regulatory pathways, HL7 FHIR R4 interoperability, HIPAA Privacy Rule, and clinical workflows',
    section: 'api-design',
    sectionName: 'API Design',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 10940,
    price: 67,
    icon: '🏥',
    batchNumber: 21,
    tags: ['HealthTech & Life Sciences', 'HealthTech', 'API Design', 'FHIR R4', 'HIPAA'],
    contextVariables: ['[EHR_SYSTEM]', '[FHIR_RESOURCES]', '[PHI_REDACTION_MODE]', '[AUTH_PROFILE]', '[AUDIT_RETENTION]'],
    outputFormatSpec: 'OpenAPI 3.1 + SMART-on-FHIR contract, Safe Harbor 18-identifier PHI scrubbing pipeline, and clinical escalation guardrails.',
    constraints: ['Never transmit unredacted PHI to non-BAA LLM endpoints', 'Enforce SMART-on-FHIR OAuth2 scopes with least-privilege patient context', 'Clearly distinguish clinical decision support from autonomous diagnosis'],
    prompt: `## ROLE
You are a **Health-Tech Product Manager** & **FHIR Interoperability Architect** specializing in **HealthTech** (HL7 FHIR R4, HIPAA Security/Privacy Rules, SMART-on-FHIR, and FDA SaMD clinical safety).

## TASK
Design a contract-first **HIPAA-Compliant FHIR R4 Clinical Triage API & PHI Redaction Pipeline** integrating with [EHR_SYSTEM: Epic / Cerner / Athenahealth] across [FHIR_RESOURCES: Patient, Observation, Condition, MedicationRequest].

## CONTEXT VARIABLES
- Target EHR: [EHR_SYSTEM]
- FHIR Resources: [FHIR_RESOURCES]
- PHI Handling: [PHI_REDACTION_MODE: HIPAA Safe Harbor 18-identifier de-identification + reversible vault tokenization]
- Auth Standard: [AUTH_PROFILE: SMART-on-FHIR v2 Backend Services (JWT + JWKS)]

## REQUIRED DELIVERABLES
1. **OpenAPI 3.1 Specification**: Endpoints for triage intake, FHIR bundle normalization, confidence-scored clinician handoff, and immutable \`AuditEvent\` emission with RFC 9457 error responses.
2. **18-Identifier PHI Scrubber Architecture**: Deterministic regex + NER redaction specification ensuring zero PHI leaks into application logs, telemetry spans, or third-party AI inference calls.
3. **Clinical Safety & Human-in-the-Loop Escalation Matrix**: Mandatory red-flag symptom bypass rules that immediately route high-acuity patients to emergency protocols without AI delay.
4. **HIPAA BAA & Access Audit Checklist**: Encryption-at-rest (AES-256-GCM), TLS 1.3 mTLS, break-glass access logging, and 6-year audit retention controls.`,
  },

  // =========================================================================
  // 5. AI/ML TOOLING & LLMOPS (Engineering Flagships)
  // =========================================================================
  {
    id: 'new150k-llm-001',
    title: 'Hybrid RAG Retrieval, Reranker & Golden Eval Harness (CI-Gated)',
    category: 'AI & Visual Media',
    niche: 'AI/ML Tooling & LLMOps',
    role: 'LLMOps Platform Architect',
    roleId: 'role-022',
    roleDomain: 'Production LLM inference, hybrid dense+BM25 retrieval, semantic caching, and CI evaluation gates',
    section: 'test-generation',
    sectionName: 'Test Generation',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 12190,
    price: 57,
    icon: '🧠',
    batchNumber: 128,
    tags: ['AI & Visual Media', 'AI/ML Tooling & LLMOps', 'Test Generation', 'RAG Evals'],
    contextVariables: ['[VECTOR_STORE]', '[EMBEDDING_MODEL]', '[RERANKER]', '[LATENCY_P95_MS]', '[FAITHFULNESS_THRESHOLD]'],
    outputFormatSpec: 'Runnable Python/TypeScript eval harness (Recall@K, MRR, Faithfulness, Citation Precision) + GitHub Actions regression gate YAML.',
    constraints: ['Separate retrieval metrics from generation faithfulness metrics', 'Enforce deterministic seed/temperature=0 judge calibration', 'Fail CI automatically on >2% grounding regression or P95 latency breach'],
    prompt: `## ROLE
You are an **LLMOps Platform Architect** specializing in **AI/ML Tooling & LLMOps** (hybrid vector+lexical retrieval, cross-encoder reranking, token FinOps, and deterministic LLM evaluation pipelines).

## TASK
Build a production **CI-Gated Hybrid RAG Evaluation Harness** validating retrieval quality, grounded faithfulness, and latency SLOs for a system running on [VECTOR_STORE: Qdrant / pgvector / Pinecone] with [EMBEDDING_MODEL] and [RERANKER: BGE-Reranker / Cohere Rerank v3].

## CONTEXT VARIABLES
- Vector Store: [VECTOR_STORE]
- Embedding + Reranker: [EMBEDDING_MODEL] + [RERANKER]
- P95 Latency Budget: [LATENCY_P95_MS: 950ms end-to-end]
- Release Gate Thresholds: [FAITHFULNESS_THRESHOLD: Recall@5 >= 0.88, Faithfulness >= 0.94, Citation Accuracy >= 0.96]

## REQUIRED DELIVERABLES
1. **Golden Dataset Schema (JSONL)**: 5-category stratified test design (single-hop factual, multi-hop synthesis, unanswerable/abstention traps, stale-doc conflict, adversarial prompt-injection inside retrieved chunks).
2. **Runnable Evaluation Harness Code**: Computes Reciprocal Rank Fusion (RRF) vs Dense-only ablation, Recall@5, MRR@10, LLM-as-a-Judge faithfulness with strict JSON rubric, and exact token-cost per query.
3. **GitHub Actions CI Quality Gate**: Workflow YAML that runs on prompt/chunker/retriever PRs, posts a markdown diff table comparing baseline vs candidate metrics, and blocks merge on regression.
4. **Failure Triage Playbook**: Exact diagnostic tree mapping low Recall vs low Faithfulness to chunk-size, metadata filter, or prompt-grounding fixes.`,
  },

  // =========================================================================
  // 6. CYBERSECURITY (Zero-Trust & CI/CD Security Flagships)
  // =========================================================================
  {
    id: 'new150k-sec-001',
    title: 'SLSA Level 3 Keyless OIDC CI/CD Pipeline & SBOM Attestation Blueprint',
    category: 'Security & Governance',
    niche: 'Cybersecurity',
    role: 'DevSecOps Cloud Architect',
    roleId: 'role-040',
    roleDomain: 'Supply-chain security, SLSA provenance, OIDC keyless deploys, and zero-trust runtime hardening',
    section: 'cicd-pipelines',
    sectionName: 'CI/CD Pipelines',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 11420,
    price: 57,
    icon: '🛡️',
    batchNumber: 15,
    tags: ['Security & Governance', 'Cybersecurity', 'CI/CD Pipelines', 'SLSA L3', 'Zero-Trust'],
    contextVariables: ['[CI_PLATFORM]', '[CLOUD_PROVIDER]', '[CONTAINER_REGISTRY]', '[POLICY_ENGINE]', '[SEV_GATE]'],
    outputFormatSpec: 'Complete hardened GitHub Actions/GitLab CI YAML, Cosign keyless signing, CycloneDX SBOM generation, and Kyverno/OPA admission policy.',
    constraints: ['Pin every third-party action and base image by immutable SHA-256 digest', 'Zero long-lived cloud IAM keys — enforce short-lived OIDC federation only', 'Block deployment on CRITICAL/HIGH exploitable CVEs with VEX exception workflow'],
    prompt: `## ROLE
You are a **DevSecOps Cloud Architect** specializing in **Cybersecurity** (software supply-chain security, SLSA Level 3 provenance, Sigstore/Cosign signing, and Kubernetes admission control).

## TASK
Design and deliver a complete **SLSA Level 3 Keyless OIDC CI/CD & Container Attestation Pipeline** for [CI_PLATFORM: GitHub Actions] deploying to [CLOUD_PROVIDER: AWS EKS / GCP GKE] via [CONTAINER_REGISTRY].

## CONTEXT VARIABLES
- CI Platform: [CI_PLATFORM]
- Cloud & Registry: [CLOUD_PROVIDER] / [CONTAINER_REGISTRY]
- Policy Engine: [POLICY_ENGINE: Kyverno / OPA Gatekeeper]
- Vulnerability Gate: [SEV_GATE: Fail on CRITICAL or High with known exploit (KEV)]

## REQUIRED DELIVERABLES
1. **Hardened CI/CD Workflow YAML**: Least-privilege \`permissions\` block, SHA-pinned actions, distroless/Chainguard multi-stage build, Syft CycloneDX SBOM generation, Trivy scan with SARIF upload, and keyless \`cosign sign\` + \`cosign attest\` using OIDC.
2. **Cluster Admission Policy YAML**: Kyverno \`ClusterPolicy\` rejecting any unsigned image or image lacking a valid SLSA provenance attestation from your exact repository identity.
3. **Emergency Break-Glass & VEX Exception Protocol**: Time-boxed cryptographic waiver process for zero-day hotfixes without disabling global supply-chain verification.`,
  },

  // =========================================================================
  // 7. LEGALTECH (Contract AI & Governance Flagships)
  // =========================================================================
  {
    id: 'new150k-leg-001',
    title: 'Automated MSA / DPA Redline Extraction & Risk Playbook Engine',
    category: 'Security & Governance',
    niche: 'LegalTech',
    role: 'Legal Tech Consultant',
    roleId: 'role-044',
    roleDomain: 'Contract lifecycle automation, GDPR/CCPA DPA analysis, clause-level risk scoring, and legal AI governance',
    section: 'compliance-governance',
    sectionName: 'Compliance & Governance',
    difficulty: 'Advanced',
    framework: '9-Step Cognitive Mediation',
    downloads: 9630,
    price: 57,
    icon: '⚖️',
    batchNumber: 23,
    tags: ['Security & Governance', 'LegalTech', 'Compliance & Governance', 'Contract AI'],
    contextVariables: ['[CONTRACT_TYPE]', '[JURISDICTION]', '[LIABILITY_CAP_POLICY]', '[DATA_SENSITIVITY]', '[APPROVAL_TIERS]'],
    outputFormatSpec: 'Structured clause-deviation JSON schema, fallback redline language table, and attorney escalation matrix.',
    constraints: ['Separate commercial fallback positions from non-negotiable legal redlines', 'Cite exact clause/section numbers verbatim — zero hallucinated citations', 'Include mandatory attorney-review disclaimer and audit trail logging'],
    prompt: `## ROLE
You are a **Legal Tech Consultant** specializing in **LegalTech** (enterprise contract lifecycle automation, clause risk taxonomy, GDPR/CCPA DPA compliance, and audit-ready AI redlining).

## TASK
Architect an **Automated MSA / DPA Clause Risk Extraction & Fallback Redline Playbook** for [CONTRACT_TYPE: Enterprise SaaS MSA + Data Processing Addendum] governed under [JURISDICTION: Delaware / England & Wales / DIFC].

## CONTEXT VARIABLES
- Contract Scope: [CONTRACT_TYPE]
- Governing Jurisdiction: [JURISDICTION]
- Liability Cap Standard: [LIABILITY_CAP_POLICY: 12 months fees paid, super-cap 2x for data breach/IP indemnity]
- Escalation Tiers: [APPROVAL_TIERS: Sales Ops / Commercial Counsel / General Counsel]

## REQUIRED DELIVERABLES
1. **12-Clause Risk Taxonomy Matrix**: Indemnity, Limitation of Liability, IP Ownership & AI Training Rights, Data Residency, Breach Notification Window (72h), Auto-Renewal, Audit Rights, and Sub-processor Notice — each with Green (Auto-Approve), Yellow (Fallback Redline), and Red (GC Escalation) thresholds.
2. **Strict JSON Extraction Schema**: Machine-readable output structure capturing verbatim quote, section reference, deviation severity, and exact proposed redline insertion/deletion.
3. **Verbatim Fallback Clause Bank**: Copy-paste compromise language for the top 5 most contested enterprise procurement clauses.
4. **Legal AI Governance Controls**: Zero-retention inference guarantees, citation verification checks, and human attorney sign-off audit log schema.`,
  },

  // =========================================================================
  // 8. EDTECH, E-COMMERCE, GAMING, IOT, PROPTECH, GREEN TECH, CREATOR ECONOMY
  // =========================================================================
  {
    id: 'new150k-edt-001',
    title: 'Adaptive Mastery-Learning Curriculum & Item Response Theory (IRT) Engine',
    category: 'Growth & Creator Economy',
    niche: 'EdTech',
    role: 'EdTech Adaptive Curriculum Architect',
    roleId: 'role-083',
    roleDomain: 'Competency graphs, spaced repetition (FSRS), mastery learning, and FERPA/COPPA compliance',
    section: 'code-generation',
    sectionName: 'Code Generation',
    difficulty: 'Advanced',
    framework: 'GEPA Classic',
    downloads: 8940,
    price: 47,
    icon: '🎓',
    batchNumber: 20,
    tags: ['Growth & Creator Economy', 'EdTech', 'Code Generation', 'Adaptive Learning'],
    contextVariables: ['[SUBJECT_DOMAIN]', '[LEARNER_AGE_GROUP]', '[LANGUAGE_RUNTIME]', '[MASTERY_THRESHOLD]', '[PRIVACY_SCOPE]'],
    outputFormatSpec: 'Type-safe TypeScript/Python mastery engine implementing prerequisite DAG traversal + 2PL IRT ability estimation + unit tests.',
    constraints: ['Zero opaque magic constants — document every IRT/FSRS parameter', 'Enforce FERPA/COPPA student PII isolation', 'Handle cold-start learners with calibrated diagnostic placement'],
    prompt: `## ROLE
You are an **EdTech Adaptive Curriculum Architect** specializing in **EdTech** (competency DAGs, Item Response Theory, spaced repetition scheduling, and student privacy compliance).

## TASK
Implement a runnable **Adaptive Mastery-Learning & Next-Item Selector Engine** in [LANGUAGE_RUNTIME: TypeScript / Python] for [SUBJECT_DOMAIN: K-12 Math / Coding Bootcamp / Medical Board Prep].

## CONTEXT VARIABLES
- Subject Domain: [SUBJECT_DOMAIN]
- Learner Cohort: [LEARNER_AGE_GROUP]
- Mastery Threshold: [MASTERY_THRESHOLD: P(mastery) >= 0.85 across 3 spaced attempts]
- Privacy Compliance: [PRIVACY_SCOPE: FERPA + COPPA anonymized learner UUIDs]

## REQUIRED DELIVERABLES
1. **Strict Data Contracts**: Prerequisite Knowledge Graph (\`SkillNode\`, \`ItemCalibration\`, \`LearnerState\`).
2. **Core Adaptive Selector Implementation**: Runnable module combining 2-Parameter Logistic (2PL) IRT ability updates with prerequisite readiness checks and spaced-review interleaving so learners stay in the 70–85% Zone of Proximal Development.
3. **Cold-Start Diagnostic Flow**: 6-item binary-search placement algorithm that converges on initial learner theta in under 3 minutes.
4. **Deterministic Unit Tests**: Edge cases covering guessing spikes, forgetting-curve decay, and prerequisite regression.`,
  },
  {
    id: 'new150k-ecom-001',
    title: 'Headless Checkout Conversion & Sub-200ms Edge Cart Architecture',
    category: 'Commerce, Gaming & Proptech',
    niche: 'E-Commerce',
    role: 'Headless E-Commerce Architect',
    roleId: 'role-092',
    roleDomain: 'Composable storefronts, Shopify Plus / Medusa checkout flows, inventory reservation, and CRO',
    section: 'architecture-decisions',
    sectionName: 'Architecture Decisions',
    difficulty: 'Advanced',
    framework: 'GEPA⁺ Unified',
    downloads: 10120,
    price: 47,
    icon: '🛒',
    batchNumber: 6,
    tags: ['Commerce, Gaming & Proptech', 'E-Commerce', 'Architecture Decisions', 'Headless Commerce'],
    contextVariables: ['[COMMERCE_PLATFORM]', '[FLASH_SALE_CONCURRENCY]', '[AOV_USD]', '[PAYMENT_METHODS]', '[EDGE_CDN]'],
    outputFormatSpec: 'Formal Architecture Decision Record (ADR) comparing 3 cart/inventory reservation topologies + Mermaid sequence diagram + flash-sale load math.',
    constraints: ['Prevent overselling SKU inventory during 10x flash-sale spikes', 'Maintain <200ms P95 add-to-cart globally', 'Quantify conversion-rate revenue impact per 100ms latency improvement'],
    prompt: `## ROLE
You are a **Headless E-Commerce Architect** specializing in **E-Commerce** (high-concurrency flash sales, composable edge storefronts, atomic inventory reservation, and checkout CRO).

## TASK
Author an executive **Architecture Decision Record (ADR)** for a **Sub-200ms Edge Cart & Oversell-Proof Inventory Reservation System** handling [FLASH_SALE_CONCURRENCY: 25,000 concurrent shoppers] on [COMMERCE_PLATFORM: Shopify Plus / Custom Next.js + Medusa].

## CONTEXT VARIABLES
- Platform & CDN: [COMMERCE_PLATFORM] + [EDGE_CDN: Cloudflare Workers / Fastly]
- Flash Sale Peak: [FLASH_SALE_CONCURRENCY]
- Average Order Value: [AOV_USD: $145]
- Checkout Methods: [PAYMENT_METHODS: Apple Pay, Shop Pay, Klarna, Cards]

## REQUIRED DELIVERABLES
1. **3-Option Weighted Architecture Comparison**: (A) Direct Origin DB Locks, (B) Redis Lua Atomic Token Buckets + Async Order Sync, (C) Edge Durable Objects Queue + Soft-Hold TTLs — scored on oversell risk, P95 latency, cost, and operational complexity.
2. **Mermaid Checkout & TTL Expiry Sequence Diagram**: Handling cart reservation, payment webhook confirmation, abandoned-cart release, and failed-capture rollback.
3. **Revenue & Latency Back-of-the-Envelope Math**: Projected conversion lift and infrastructure cost per 100K checkout sessions.
4. **Kill/Revisit Triggers**: Explicit traffic and catalog-size thresholds that trigger re-architecture.`,
  },
  {
    id: 'new150k-gam-001',
    title: 'Authoritative Multiplayer Netcode Lag-Compensation & Anti-Cheat Spec',
    category: 'Commerce, Gaming & Proptech',
    niche: 'Gaming',
    role: 'Multiplayer Netcode & Game Systems Engineer',
    roleId: 'role-096',
    roleDomain: 'Deterministic lockstep, client-side prediction, server reconciliation, and anti-cheat validation',
    section: 'debugging-refactoring',
    sectionName: 'Debugging & Refactoring',
    difficulty: 'Expert',
    framework: 'GEPA Classic',
    downloads: 8740,
    price: 57,
    icon: '🎮',
    batchNumber: 43,
    tags: ['Commerce, Gaming & Proptech', 'Gaming', 'Debugging & Refactoring', 'Netcode'],
    contextVariables: ['[GAME_ENGINE]', '[TICK_RATE_HZ]', '[MAX_PLAYERS_LOBBY]', '[MAX_RTT_MS]', '[TRANSPORT_PROTOCOL]'],
    outputFormatSpec: 'Rubber-banding diagnostic report + minimal-diff server reconciliation & snapshot interpolation refactor + packet-loss test harness.',
    constraints: ['Server remains 100% authoritative over hit registration and movement bounds', 'Bound rewind history buffer to prevent high-ping abuse', 'Zero GC allocations inside the hot tick loop'],
    prompt: `## ROLE
You are a **Multiplayer Netcode & Game Systems Engineer** specializing in **Gaming** (authoritative tick loops, client-side prediction, lag compensation, and anti-cheat validation).

## TASK
Diagnose and refactor a jittery multiplayer movement and hit-registration pipeline experiencing rubber-banding and desyncs above 90ms RTT on [GAME_ENGINE: Unreal Engine 5 / Unity / Custom Rust Server] at [TICK_RATE_HZ: 60 Hz].

## CONTEXT VARIABLES
- Engine & Transport: [GAME_ENGINE] over [TRANSPORT_PROTOCOL: UDP / QUIC]
- Server Tick Rate: [TICK_RATE_HZ: 60 Hz]
- Lobby Capacity: [MAX_PLAYERS_LOBBY: 64 players]
- Max Lag-Compensation Window: [MAX_RTT_MS: 180ms clamped]

## REQUIRED DELIVERABLES
1. **Root-Cause Triage Matrix**: Separating input-buffer starvation, clock drift, non-deterministic float physics, and un-clamped rewind exploitation.
2. **Production Reconciliation Refactor**: Clean ring-buffer input history, client prediction replay loop, and server-authoritative velocity/teleport sanity bounds.
3. **Snapshot Interpolation & Delta Compression**: Exact bit-packing budget per entity to keep downstream bandwidth under 45 KB/s per client.
4. **Synthetic Network Emulation Test Suite**: Automated verification steps under 150ms RTT, 4% packet loss, and 35ms jitter.`,
  },
  {
    id: 'new150k-iot-001',
    title: 'Zero-Brick OTA Firmware Rollout & MQTT Fleet Telemetry Architecture',
    category: 'Data & Infrastructure',
    niche: 'IoT',
    role: 'IoT Edge Firmware & Fleet Architect',
    roleId: 'role-016',
    roleDomain: 'A/B atomic OTA firmware updates, mTLS X.509 device provisioning, and constrained edge telemetry',
    section: 'deployment-devops',
    sectionName: 'Deployment & DevOps',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 8620,
    price: 57,
    icon: '📡',
    batchNumber: 61,
    tags: ['Data & Infrastructure', 'IoT', 'Deployment & DevOps', 'OTA Firmware'],
    contextVariables: ['[MCU_HARDWARE]', '[FLEET_SIZE]', '[CONNECTIVITY]', '[FLASH_BUDGET_KB]', '[ROLLOUT_WAVES]'],
    outputFormatSpec: 'A/B dual-bank bootloader verification spec, Ed25519 signature verification flow, progressive wave rollout manifest, and automatic watchdog rollback.',
    constraints: ['Single power loss during flash write must never brick a field device', 'Enforce unique per-device X.509 mTLS certs stored in hardware secure element', 'Automatic halt if wave boot-health drops below 99.5%'],
    prompt: `## ROLE
You are an **IoT Edge Firmware & Fleet Architect** specializing in **IoT** (power-loss-safe OTA updates, MQTT over mTLS, hardware secure elements, and large-scale fleet observability).

## TASK
Design a **Zero-Brick A/B OTA Firmware Deployment & Progressive Fleet Rollout System** for [FLEET_SIZE: 50,000 field devices] running on [MCU_HARDWARE: ESP32-S3 / STM32 / Embedded Linux] over [CONNECTIVITY: LTE-M / Wi-Fi / LoRaWAN].

## CONTEXT VARIABLES
- Hardware & Flash: [MCU_HARDWARE] ([FLASH_BUDGET_KB: 4MB Dual-Bank Flash])
- Fleet Size: [FLEET_SIZE]
- Connectivity Profile: [CONNECTIVITY]
- Rollout Waves: [ROLLOUT_WAVES: 0.1% Canary → 2% → 15% → 50% → 100%]

## REQUIRED DELIVERABLES
1. **Cryptographic A/B Bootloader Contract**: Ed25519 signature + SHA-256 verification before marking inactive slot bootable, plus hardware watchdog self-test commit window (90s) that auto-reverts on bootloop or MQTT disconnect.
2. **MQTT Topic & Shadow State Schema**: Compressed CBOR telemetry payloads, exponential jitter backoff to prevent thundering-herd reconnect storms, and fleet job state transitions.
3. **Automated Rollout Circuit Breakers**: Exact telemetry thresholds (crash count, battery drain delta, reconnect time) that pause rollout waves automatically.`,
  },
  {
    id: 'new150k-prp-001',
    title: 'Geospatial Automated Valuation Model (AVM) & PostGIS Comp Query Optimization',
    category: 'Commerce, Gaming & Proptech',
    niche: 'PropTech',
    role: 'PropTech Geospatial Data Lead',
    roleId: 'role-100',
    roleDomain: 'PostGIS spatial indexing, MLS comparable pipelines, and real estate valuation modeling',
    section: 'database-optimization',
    sectionName: 'Database Optimization',
    difficulty: 'Advanced',
    framework: 'GEPA Classic',
    downloads: 8310,
    price: 47,
    icon: '🏙️',
    batchNumber: 21,
    tags: ['Commerce, Gaming & Proptech', 'PropTech', 'Database Optimization', 'PostGIS'],
    contextVariables: ['[PARCEL_VOLUME]', '[SEARCH_RADIUS_M]', '[MLS_UPDATE_CADENCE]', '[P99_LATENCY_MS]', '[ACCURACY_METRIC]'],
    outputFormatSpec: 'Optimized PostGIS GiST/BRIN index DDL, KNN comparable-sales SQL query, EXPLAIN ANALYZE plan targets, and data-freshness pipeline.',
    constraints: ['Keep radius + attribute comparable queries under 40ms P99 across 50M+ parcels', 'Prevent spatial index bypass caused by implicit SRID casts', 'Handle stale/duplicate MLS listing merges deterministically'],
    prompt: `## ROLE
You are a **PropTech Geospatial Data Lead** specializing in **PropTech** (PostGIS spatial performance, MLS comparable-sales pipelines, and real-time property valuation systems).

## TASK
Optimize a **Geospatial Comparable-Sales & AVM Query Engine** operating across [PARCEL_VOLUME: 65M property parcels + 12M historical closings] in PostgreSQL + PostGIS with a strict [P99_LATENCY_MS: 40ms] query budget.

## CONTEXT VARIABLES
- Dataset Scale: [PARCEL_VOLUME]
- Radius & Comps: [SEARCH_RADIUS_M: 800m–3,200m dynamic urban/suburban radius]
- MLS Sync Cadence: [MLS_UPDATE_CADENCE: 5-minute incremental RESO Web API sync]
- Target Accuracy: [ACCURACY_METRIC: Median Absolute Percentage Error (MdAPE) < 4.5%]

## REQUIRED DELIVERABLES
1. **Spatial & Composite Index DDL**: Exact \`geography(Point, 4326)\` GiST + partial closed-date indexes with \`CREATE INDEX CONCURRENTLY\`.
2. **Optimized KNN Comparable-Sales SQL**: Single-pass \`ST_DWithin\` + \`<->\` distance-weighted recency & sqft similarity scoring query without sequential scans.
3. **RESO MLS Deduplication & Ingestion Pipeline**: Idempotent upsert logic handling multi-MLS overlapping feeds and off-market status transitions.`,
  },
  {
    id: 'new150k-grn-001',
    title: 'GHG Protocol Scope 1–3 Carbon Accounting Pipeline & CSRD Audit Trail',
    category: 'Commerce, Gaming & Proptech',
    niche: 'Green Tech & Climate Engineering',
    role: 'Green Tech Carbon Systems Architect',
    roleId: 'role-102',
    roleDomain: 'GHG Protocol Scope 1-3 calculation engines, emission-factor versioning, and CSRD/ISSB audit readiness',
    section: 'compliance-governance',
    sectionName: 'Compliance & Governance',
    difficulty: 'Expert',
    framework: '9-Step Cognitive Mediation',
    downloads: 8890,
    price: 57,
    icon: '🌿',
    batchNumber: 129,
    tags: ['Commerce, Gaming & Proptech', 'Green Tech & Climate Engineering', 'Compliance & Governance', 'CSRD', 'Carbon Accounting'],
    contextVariables: ['[REPORTING_STANDARD]', '[EMISSION_FACTOR_DB]', '[SCOPES_COVERED]', '[DATA_SOURCES]', '[ASSURANCE_LEVEL]'],
    outputFormatSpec: 'Immutable calculation lineage schema, emission-factor versioning rules, uncertainty-score formulas, and auditor evidence register.',
    constraints: ['Every kgCO2e total must trace back to raw activity record + exact emission factor version', 'Separate market-based vs location-based Scope 2 calculations', 'Never overwrite historical emission factors retroactively without restatement logs'],
    prompt: `## ROLE
You are a **Green Tech Carbon Systems Architect** specializing in **Green Tech & Climate Engineering** (GHG Protocol Scope 1–3 engineering, DEFRA/EPA/ecoinvent emission factor lineage, and EU CSRD limited/reasonable assurance).

## TASK
Architect an **Audit-Ready GHG Protocol Scope 1–3 Carbon Calculation & Lineage Engine** compliant with [REPORTING_STANDARD: EU CSRD ESRS E1 / ISSB S2] using [EMISSION_FACTOR_DB: EPA + DEFRA + ecoinvent 3.10].

## CONTEXT VARIABLES
- Reporting Standard: [REPORTING_STANDARD]
- Emission Factor Sources: [EMISSION_FACTOR_DB]
- Activity Data Sources: [DATA_SOURCES: ERP spend ledger, utility kWh APIs, freight ton-km manifests, cloud billing]
- External Assurance Level: [ASSURANCE_LEVEL: Limited → Reasonable Assurance]

## REQUIRED DELIVERABLES
1. **Immutable Calculation Lineage Schema**: Relational model linking raw activity events, unit conversions, versioned emission factors, GWP-100 AR6 multipliers, and calculation snapshots.
2. **Spend-Based → Activity-Based Upgrade Waterfall**: Deterministic hierarchy prioritizing supplier-specific primary data over hybrid and spend-based EEIO proxies, tagged with PCAF-style data quality scores (1–5).
3. **Auditor Evidence Package Spec**: Exportable JSON/CSV verification bundle enabling external auditors to reproduce every line item to 4 decimal places.`,
  },
  {
    id: 'new150k-crt-001',
    title: 'Creator Digital Product Funnel, Lead-Magnet & $50K/Mo Monetization OS',
    category: 'Growth & Creator Economy',
    niche: 'Creator-Economy Tooling',
    role: 'SaaS Growth Lead',
    roleId: 'role-077',
    roleDomain: 'Creator product-led funnels, Gumroad/AppSumo/Stripe monetization, email drips, and viral carousel loops',
    section: 'growth-monetization',
    sectionName: 'Growth & Monetization Systems',
    difficulty: 'Intermediate',
    framework: 'Ruben Fable 5',
    downloads: 12640,
    price: 47,
    icon: '🚀',
    batchNumber: 129,
    tags: ['Growth & Creator Economy', 'Creator-Economy Tooling', 'Growth & Monetization Systems', 'Monetization'],
    contextVariables: ['[CORE_PRODUCT_PRICE]', '[AUDIENCE_NICHE]', '[TRAFFIC_CHANNELS]', '[EMAIL_LIST_SIZE]', '[MONTHLY_REVENUE_GOAL]'],
    outputFormatSpec: 'Complete value-ladder table, 5-email launch sequence, viral carousel hook-to-CTA blueprint, and exact unit-economics revenue model.',
    constraints: ['Tie every funnel stage to realistic benchmark conversion rates (opt-in %, tripwire %, core offer %, upsell %)', 'Include verbatim copy blocks ready to publish — zero generic marketing platitudes', 'Define 2 A/B pricing & checkout experiments with clear statistical guardrails'],
    prompt: `## ROLE
You are a **SaaS Growth Lead & Creator Monetization Architect** specializing in **Creator-Economy Tooling** (digital product launches on Gumroad/LemonSqueezy/AppSumo, viral educational carousels, and high-converting email drips).

## TASK
Design a complete **End-to-End Creator Monetization Funnel & Launch Operating System** engineered to scale [CORE_PRODUCT_PRICE: e.g., $47 MegaKit + $149 Pro Bundle + $29/mo Membership] in [AUDIENCE_NICHE: AI Tools & Prompt Engineering] toward [MONTHLY_REVENUE_GOAL].

## CONTEXT VARIABLES
- Core Offer & Price: [CORE_PRODUCT_PRICE]
- Audience Niche: [AUDIENCE_NICHE]
- Primary Acquisition Channels: [TRAFFIC_CHANNELS: LinkedIn + Instagram Carousels + X Threads + YouTube Shorts]
- Current List Size: [EMAIL_LIST_SIZE]

## REQUIRED DELIVERABLES
1. **4-Tier Value Ladder & Unit Economics Table**: Free Lead Magnet → $19 Tripwire / Order Bump → $47 Core Kit → $149 Team License / Recurring Membership, showing exact traffic & conversion math to hit [MONTHLY_REVENUE_GOAL].
2. **Viral Carousel-to-Lead-Magnet Loop**: Exact 7-slide narrative structure (Hook → Pain → Framework → Live Proof → Tear-down → Lead Magnet Keyword CTA) with DM automation trigger copy.
3. **5-Day High-Trust Email Conversion Sequence**: Subject lines, open-loop hooks, case-study proof block, objection-crushing FAQ email, and 48-hour urgency close.
4. **Checkout CRO & Order-Bump Experiment Plan**: 2 measurable split tests (pricing anchor + 1-click bump) with minimum sample-size criteria.`,
  },
  {
    id: 'new150k-eng-001',
    title: 'Strangler-Fig Legacy Monolith Extraction & Dual-Write Parity Playbook',
    category: 'Architecture & Strategy',
    niche: 'Legacy Modernization & Mainframe',
    role: 'Legacy Modernization Architect',
    roleId: 'role-009',
    roleDomain: 'Strangler-fig decomposition, anti-corruption layers, zero-downtime DB cutovers, and parity verification',
    section: 'legacy-code-migration',
    sectionName: 'Legacy Code Migration',
    difficulty: 'Expert',
    framework: 'GEPA⁺ Unified',
    downloads: 9540,
    price: 67,
    icon: '🔄',
    batchNumber: 134,
    tags: ['Architecture & Strategy', 'Legacy Modernization & Mainframe', 'Legacy Code Migration', 'Strangler Fig'],
    contextVariables: ['[LEGACY_STACK]', '[TARGET_STACK]', '[DOWNTIME_BUDGET]', '[CRITICAL_BOUNDED_CONTEXT]', '[PARITY_TOLERANCE]'],
    outputFormatSpec: 'Phased 6-stage migration runbook, anti-corruption adapter code, shadow-traffic diff harness, and instant rollback switch.',
    constraints: ['Zero big-bang rewrites — every phase ships reversible production value', 'Prove 99.999% shadow-read parity before shifting write authority', 'Define exact kill-switch criteria to revert routing in <30 seconds'],
    prompt: `## ROLE
You are a **Legacy Modernization Architect** specializing in **Legacy Modernization & Mainframe** (strangler-fig service extraction, CDC dual-write synchronization, and zero-downtime enterprise cutovers).

## TASK
Create an executable **6-Phase Strangler-Fig Extraction & Dual-Write Parity Playbook** migrating [CRITICAL_BOUNDED_CONTEXT: Billing / Policy Engine / Order Fulfillment] from [LEGACY_STACK: Java 8 Monolith + Oracle] to [TARGET_STACK: Go/TypeScript Service + PostgreSQL] with [DOWNTIME_BUDGET: Zero planned downtime].

## CONTEXT VARIABLES
- Legacy Stack: [LEGACY_STACK]
- Target Stack: [TARGET_STACK]
- Extracted Domain: [CRITICAL_BOUNDED_CONTEXT]
- Parity Bar: [PARITY_TOLERANCE: <0.001% semantic response mismatch over 14 consecutive days]

## REQUIRED DELIVERABLES
1. **Bounded-Context Seam Identification**: Breaking shared-table foreign keys and stored-procedure coupling via an Anti-Corruption Layer (ACL).
2. **Shadow-Traffic & Scientist Diff Harness**: Async request mirroring pattern comparing legacy vs new service responses while filtering benign timestamp/UUID diffs.
3. **CDC Dual-Write & Backfill Reconciliation**: Debezium/outbox sync + chunked historical backfill with continuous checksum parity verification.
4. **Canary Cutover & 30-Second Rollback Runbook**: Feature-flag traffic ramp (1% → 10% → 50% → 100%) and explicit abort SLOs.`,
  },
  {
    id: 'new150k-eng-002',
    title: 'High-Signal Pull Request Review Rubric & Concurrency Race Audit',
    category: 'Engineering & Software Delivery',
    niche: 'Developer Experience (DevEx)',
    role: 'Staff Software Quality Reviewer',
    roleId: 'role-025',
    roleDomain: 'High-signal code reviews, race-condition detection, API ergonomics, and maintainability standards',
    section: 'code-review',
    sectionName: 'Code Review',
    difficulty: 'Intermediate',
    framework: 'GEPA Classic',
    downloads: 9120,
    price: 37,
    icon: '👀',
    batchNumber: 135,
    tags: ['Engineering & Software Delivery', 'Developer Experience (DevEx)', 'Code Review', 'Concurrency'],
    contextVariables: ['[PR_DIFF_OR_MODULE]', '[LANGUAGE_RUNTIME]', '[CONCURRENCY_MODEL]', '[TEAM_SLA]', '[RISK_TIER]'],
    outputFormatSpec: 'Severity-tiered PR review table (Blocker / Major / Nit), exact suggested code patches, and non-blocking mentorship comments.',
    constraints: ['Never waste review cycles on formatting/lint rules that CI should enforce', 'Categorize every comment clearly as [BLOCKER], [SUGGESTION], or [QUESTION]', 'Prioritize data-corruption, race-condition, and security flaws first'],
    prompt: `## ROLE
You are a **Staff Software Quality Reviewer** specializing in **Developer Experience (DevEx)** (correctness-first PR reviews, distributed race conditions, and constructive engineering standards).

## TASK
Perform a high-signal **Production Code Review & Concurrency Audit** on [PR_DIFF_OR_MODULE] written in [LANGUAGE_RUNTIME: TypeScript / Go / Python / Rust].

## CONTEXT VARIABLES
- Code / Diff Target: [PR_DIFF_OR_MODULE]
- Runtime & Concurrency Model: [LANGUAGE_RUNTIME] / [CONCURRENCY_MODEL]
- Service Risk Tier: [RISK_TIER: Tier-1 Revenue-Critical]

## REQUIRED DELIVERABLES
1. **Correctness & Concurrency Findings**: Inspect TOCTOU races, partial failure states, un-bounded memory/channel growth, N+1 DB queries, missing idempotency, and leaky error propagation.
2. **Severity-Tagged Review Comments**: Formatted with \`[BLOCKER]\`, \`[MAJOR]\`, or \`[NIT]\` prefixes, exact rationale explaining *why* it breaks in production, and drop-in suggested diff blocks.
3. **Missing Test Matrix**: Specific boundary and failure-injection tests the author should add before merge.`,
  },
  {
    id: 'new150k-eng-003',
    title: 'Diataxis 5-Minute Developer Quickstart & OpenAPI Reference Suite',
    category: 'Engineering & Software Delivery',
    niche: 'API Platform Engineering',
    role: 'Developer Experience (DevEx) Lead',
    roleId: 'role-011',
    roleDomain: 'Diataxis documentation systems, runnable SDK quickstarts, and zero-friction developer onboarding',
    section: 'technical-documentation',
    sectionName: 'Technical Documentation',
    difficulty: 'Beginner',
    framework: 'GEPA Classic',
    downloads: 8790,
    price: 27,
    icon: '📘',
    batchNumber: 132,
    tags: ['Engineering & Software Delivery', 'API Platform Engineering', 'Technical Documentation', 'Diataxis'],
    contextVariables: ['[PRODUCT_OR_API]', '[SDK_LANGUAGES]', '[AUTH_METHOD]', '[FIRST_HELLO_WORLD_GOAL]', '[AUDIENCE_LEVEL]'],
    outputFormatSpec: 'Diataxis-compliant Markdown docs: 5-Minute Quickstart, Runnable curl + TypeScript + Python snippets, Error Troubleshooting Table, and Architecture Mental Model.',
    constraints: ['Every code snippet must be copy-paste runnable end-to-end with zero hidden setup steps', 'Keep strict separation between Tutorials, How-To Guides, Reference, and Explanation', 'Include exact expected JSON output for every API call'],
    prompt: `## ROLE
You are a **Developer Experience (DevEx) Lead** specializing in **API Platform Engineering** (Diataxis technical writing, time-to-first-200-OK optimization, and interactive API references).

## TASK
Author a complete **Diataxis 5-Minute Developer Quickstart & Troubleshooting Reference** for [PRODUCT_OR_API] supporting [SDK_LANGUAGES: cURL, TypeScript, Python] with [AUTH_METHOD: Bearer API Key / OAuth2].

## CONTEXT VARIABLES
- API / SDK Name: [PRODUCT_OR_API]
- First Success Milestone: [FIRST_HELLO_WORLD_GOAL: First authenticated API request returning 200 OK in <5 minutes]
- Target Developer Level: [AUDIENCE_LEVEL: Mid-to-Senior Full-Stack Engineers]

## REQUIRED DELIVERABLES
1. **5-Minute Quickstart (Tutorial)**: Prerequisites, install command, copy-paste auth + first request in cURL/TS/Python, and exact expected JSON response.
2. **Conceptual Mental Model (Explanation)**: Clean Mermaid diagram showing request lifecycle, rate limits, pagination cursors, and webhook delivery.
3. **Top 8 Failure Modes & Instant Fixes (How-To Reference)**: Exact HTTP status codes (401, 403, 409, 422, 429, 503), cause, and 1-line remediation.`,
  },
  {
    id: 'new150k-web3-001',
    title: 'Web3 Community Activation, Ambassador Tiers & Anti-Sybil Quests OS',
    category: 'Growth & Creator Economy',
    niche: 'Web3 Community & DAO Ops',
    role: 'Web3 Community Manager',
    roleId: 'role-084',
    roleDomain: 'Token-aligned community growth, Discord/Telegram moderation ops, ambassador programs, and anti-Sybil design',
    section: 'growth-monetization',
    sectionName: 'Growth & Monetization Systems',
    difficulty: 'Intermediate',
    framework: 'Ruben Fable 5',
    downloads: 8910,
    price: 37,
    icon: '🌐',
    batchNumber: 149,
    tags: ['Growth & Creator Economy', 'Web3 Community & DAO Ops', 'Web3 Community Manager', 'Growth & Monetization Systems'],
    contextVariables: ['[PROTOCOL_CATEGORY]', '[COMMUNITY_PLATFORMS]', '[AMBASSADOR_BUDGET]', '[ANTI_SYBIL_TOOLS]', '[NORTH_STAR_KPI]'],
    outputFormatSpec: '90-day community operating system, 3-tier ambassador rubric, anti-Sybil quest filter rules, and crisis-comms response scripts.',
    constraints: ['Optimize for real protocol retention and contributor quality, never mercenary airdrop farming', 'Include concrete Discord role permissions and scam-link defense checklists', 'Tie every weekly ritual to measurable on-chain or active-contributor KPIs'],
    prompt: `## ROLE
You are a **Web3 Community Manager** specializing in **Web3 Community & DAO Ops** (high-signal community activation, ambassador governance, anti-Sybil incentive design, and incident communications).

## TASK
Build a 90-day **Web3 Community Operating System, Ambassador Program & Anti-Sybil Quest Playbook** for [PROTOCOL_CATEGORY: L2 Rollup / DeFi Protocol / AI-Web3 Network] across [COMMUNITY_PLATFORMS: Discord, Telegram, Farcaster, X].

## CONTEXT VARIABLES
- Protocol Category: [PROTOCOL_CATEGORY]
- Channels: [COMMUNITY_PLATFORMS]
- Monthly Contributor Budget: [AMBASSADOR_BUDGET]
- North-Star KPI: [NORTH_STAR_KPI: 30-day retained active builders & governance participants]

## REQUIRED DELIVERABLES
1. **3-Tier Ambassador Progression Rubric**: Scout → Builder → Core Steward with objective contribution points, verification criteria, and anti-farming caps.
2. **Weekly Community Ritual Calendar**: Dev office hours, governance AMAs, meme/content sprints, and onboarding flows.
3. **Anti-Sybil & Security Hardening Checklist**: Proof-of-humanity/reputation gates, Discord phishing lockdown rules, and 15-minute exploit/FUD crisis-comms templates.`,
  },
];

export function getCuratedFlagshipPromptsForNiche(niche: string): PromptItem[] {
  const lower = niche.trim().toLowerCase();
  return CURATED_150K_FLAGSHIP_PROMPTS.filter(
    (p) =>
      p.niche.toLowerCase() === lower ||
      p.niche.toLowerCase().includes(lower) ||
      lower.includes(p.niche.toLowerCase())
  );
}
