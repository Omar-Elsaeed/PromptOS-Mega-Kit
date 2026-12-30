import { NicheMeta } from '../types';
import {
  NEW_50_NICHES,
  EXPANDED_NICHE_PROFILES,
  buildRichFallbackMeta,
} from './nicheCatalog300';

export const NICHES_LIST: string[] = [
  "Marketing", "Sales", "Copywriting", "SEO", "Content Strategy", "Social Media", "Email Marketing",
  "Advertising", "Branding", "E-Commerce", "E-Commerce Video", "Startups", "HR & Recruiting", "Finance", "Legal",
  "Education", "Healthcare", "Real Estate", "Consulting", "Executive Coaching", "Product Management",
  "UX Design", "Data Science", "Cybersecurity", "DevOps", "Web Development", "Mobile Apps",
  "AI & Machine Learning", "Cloud Architecture", "Blockchain", "SaaS", "Fintech", "EdTech",
  "HealthTech", "PropTech", "RetailTech", "LegalTech", "InsurTech", "AgriTech", "CleanTech",
  "SpaceTech", "Supply Chain", "Manufacturing", "Logistics", "Operations", "Customer Success",
  "Business Development", "Partnerships", "Growth Hacking", "Community Building", "Event Planning",
  "PR & Communications", "Journalism", "Photography", "Video Production", "Podcast", "Music",
  "Fashion", "Interior Design", "Architecture", "Food & Beverage", "Travel", "Sports",
  "Fitness", "Mental Health", "Nutrition", "Parenting", "Personal Finance", "Investing",
  "Crypto", "NFTs", "Gaming", "Esports", "Automotive", "Construction", "Energy", "Mining",
  "Agriculture", "Non-Profit", "Government", "Politics", "Philosophy", "Research", "Academia",
  "Writing", "Screenwriting", "Novel Writing", "Poetry", "Translation", "Voice Acting",
  "Animation", "Graphic Design", "Motion Graphics", "UI Design", "Brand Design", "Typography",
  "Illustration", "3D Modeling", "Virtual Reality", "Augmented Reality", "IoT", "Robotics",
  "Biotechnology", "Pharmaceuticals", "Medical Devices", "Telemedicine", "Mental Wellness",
  "Pet Care", "Elderly Care", "Childcare", "Social Work", "Environmental Science", "Sustainability",
  "Renewable Energy", "Waste Management", "Urban Planning", "Transportation", "Aerospace",
  "Defense", "Maritime", "Railway", "Telecommunications", "Broadcasting", "Publishing",
  "Libraries", "Museums", "Art Galleries", "Theater", "Dance", "Comedy", "Magic",
  "Astrology", "Spirituality", "Yoga", "Meditation", "Self-Help", "Life Coaching",
  "Dropshipping", "Print-on-Demand", "Amazon FBA", "TikTok Shop", "Shopify",
  "UX Research", "Motion Design", "VR/AR Development", "Game Design",
  "Newsletter Publishing", "Documentary Filmmaking", "Street Photography", "Wedding Photography", "Food Photography", "Drone Photography",
  "NFTs & Web3", "DeFi", "Crypto Trading", "Blockchain Development", "Tokenomics",
  "Wealth Management", "Estate Planning", "Tax Strategy", "Private Equity",
  "Procurement", "Quality Assurance", "Six Sigma",
  "Environmental Consulting", "Sustainability Reporting", "Carbon Credits",
  "Solar Energy", "Wind Energy", "K-12 Education", "Higher Education",
  "Curriculum Design", "Corporate L&D", "Speech Therapy", "Physical Therapy",
  "Nutrition Science", "Biotech", "Pharmaceutical Marketing", "Clinical Research", "MedTech",
  "Interior Architecture", "Landscape Design", "Civil Engineering",
  "Platform Engineering", "Data Engineering",
  // Intermediate niches bridging to 204
  "Generative AI", "Prompt Engineering", "Quantum Computing", "Synthetic Biology",
  "Robotic Process Automation", "Wearable Technology", "Autonomous Driving", "Algorithmic Trading",
  "Climate Tech", "Industrial Automation", "Bioinformatics", "Neurotechnology",
  "Smart Cities", "Cyber Threat Intelligence", "Edge AI", "Microservices & Distributed Systems",
  "Natural Language Processing", "Computer Vision", "Knowledge Graphs",
  // ==========================================
  // 6 NEW HIGH-TICKET EXPANSION NICHES (205–210)
  // ==========================================
  "Autonomous AI AgentOps",
  "Spatial Computing & VisionOS",
  "Generative Video & Synthetic Media",
  "Fractional AI CGO & RevOps",
  "Longevity & Precision Medicine",
  "Circular Economy & Carbon Accounting",
  // ==========================================
  // 40 NEW HIGH-DEMAND & UNDERSERVED NICHES (211–250) -> 250 × 600 = 150,000 PROMPTS
  // ==========================================
  "AI Image Generation",
  "Portrait Art & Photorealism",
  "AI/ML Tooling & LLMOps",
  "Creator-Economy Tooling",
  "Green Tech & Climate Engineering",
  "API Platform Engineering",
  "Database Systems & Performance",
  "DevSecOps & Cloud Security",
  "Legacy Modernization & Mainframe",
  "Developer Experience (DevEx)",
  "Design Systems & UI Engineering",
  "Game Engine & Shader Dev",
  "Esports Analytics & Monetization",
  "Embedded Firmware & RTOS",
  "Smart Home & Industrial IoT",
  "RegTech & AML Compliance",
  "Open Banking & Payment Rails",
  "Digital Therapeutics (DTx)",
  "Clinical AI & Diagnostics",
  "Adaptive Learning & LMS",
  "Creator Monetization & Memberships",
  "Podcast & Newsletter Tech",
  "Digital Art & Concept Pipelines",
  "3D Procedural & VFX Prompting",
  "Real Estate Valuations & MLS",
  "Smart Building PropTech",
  "Contract Lifecycle Automation",
  "E-Discovery & Legal AI",
  "Carbon Capture & Grid Tech",
  "EV Charging & Battery Tech",
  "Headless Commerce & Shopify Plus",
  "Marketplace Liquidity & Trust",
  "Synthetic Data & AI Evals",
  "Vector Databases & Search",
  "Inference Optimization & vLLM",
  "Observability & Site Reliability",
  "Kubernetes & Service Mesh",
  "Web3 Community & DAO Ops",
  "Zero-Knowledge & Cryptography",
  "Mobile Performance & Cross-Platform",
  // ==========================================
  // 50 NEW HIGH-DEMAND NICHES (251–300) -> 300 × 500 = 150,000 PROMPTS
  // ==========================================
  ...NEW_50_NICHES
];

export const NICHE_DETAILS: Record<string, { emoji: string; color: string; roles: string[]; topics: string[] }> = {
  "Autonomous AI AgentOps": {
    emoji: "🤖",
    color: "#E85D26",
    roles: [
      "Multi-Agent System Architect",
      "Autonomous Agent Security & Red-Teaming Specialist",
      "Agentic Workflow Evaluation & LLM Benchmark Lead",
      "Human-in-the-Loop (HITL) Workflow Designer",
      "Autonomous Agent FinOps Analyst",
      "Agentic State & Memory Systems Lead",
      "Multi-Agent Consensus Protocol Designer",
      "Agent Tooling & Sandboxed Runtime Specialist"
    ],
    topics: [
      "Fault-Tolerant Swarm Orchestration",
      "Adversarial Prompt Injection Defense",
      "Synthetic LLM-as-a-Judge Evaluation",
      "HITL Escalation Gates & Runbooks",
      "Token Quota & FinOps Circuit Breakers",
      "Hierarchical Long-Term Vector Memory",
      "Quorum Arbitration & Consensus",
      "Hardened MicroVM Sandboxing"
    ]
  },
  "Spatial Computing & VisionOS": {
    emoji: "🥽",
    color: "#FF7A3D",
    roles: [
      "Spatial UI/UX Architect (VisionOS)",
      "Industrial Digital Twin Simulation Engineer",
      "Volumetric Data Visualization Designer",
      "Spatial Audio & Psychoacoustic Specialist",
      "Eye-Tracking & Gaze Intent Engineer",
      "Digital Twin Spatial Asset Modeler",
      "Mixed-Reality Enterprise Workflow Lead",
      "Spatial Ergonomics & Biomechanics Auditor"
    ],
    topics: [
      "Gaze-Pinch Spatial Interaction Hierarchy",
      "Real-Time IoT USDZ Digital Twin",
      "Volumetric Financial & Data Surfaces",
      "HRTF Distance Attenuation Calibration",
      "Foveated Predictive Intent & Gaze Heatmaps",
      "CAD-to-Reality 90 FPS Asset Optimization",
      "Remote Collaborative Spatial Inspection",
      "ISO 9241 Visual Fatigue Audits"
    ]
  },
  "Generative Video & Synthetic Media": {
    emoji: "🎬",
    color: "#E85D26",
    roles: [
      "Generative Video Director & Prompt Cinematographer",
      "Neural Voice Cloning & Audio Synthesis Producer",
      "Multimodal Storyboard & Concept Artist",
      "Diffusion Model Fine-Tuning & LoRA Specialist",
      "Real-Time Virtual Production & NeRF Engineer",
      "AI Motion Capture & Character Rigging Artist",
      "Synthetic Media Ethical Compliance & Provenance Auditor",
      "Commercial Generative Video Pipeline Lead"
    ],
    topics: [
      "Temporal Consistency & Multi-Shot Directing",
      "Multilingual Voice Cloning & Dynamic Stems",
      "Parametric Shot Storyboard Generation",
      "Identity LoRA 4K Weight Fine-Tuning",
      "3D Gaussian Splatting for LED Volumes",
      "Markerless Monocular Motion Capture",
      "C2PA Cryptographic Provenance Manifests",
      "Headless Batch Video Inference Workflows"
    ]
  },
  "Fractional AI CGO & RevOps": {
    emoji: "📈",
    color: "#f59e0b",
    roles: [
      "Fractional Chief Growth Officer (CGO)",
      "AI-Driven Revenue Operations (RevOps) Architect",
      "Predictive ICP & Customer Lifetime Value Modeler",
      "Automated Lead Enrichment & Intent Signal Engineer",
      "B2B Multichannel Inbound/Outbound Engine Orchestrator",
      "Self-Healing Sales Pipeline & Forecasting Lead",
      "PLG-to-Sales Assisted Conversion Specialist",
      "Growth Loop Experimentation & Rapid Prototyping Lead"
    ],
    topics: [
      "90-Day AI-Native GTM & Revenue Acceleration",
      "Automated CRM Pipeline Health & Deal Scoring",
      "Predictive Churn & Expansion Propensity Models",
      "Multi-Vendor Intent Scraping & Waterfall Enrichment",
      "Hyper-Personalized Multichannel B2B Sequences",
      "Monte Carlo Predictive Sales Forecasting",
      "PLG Usage Triggers & Sales-Assisted Workflows",
      "High-Velocity Growth Experimentation Cadences"
    ]
  },
  "Longevity & Precision Medicine": {
    emoji: "🧬",
    color: "#10b981",
    roles: [
      "Epigenetic Age & Biological Clock Biomarker Analyst",
      "Concierge Longevity Protocol Designer",
      "Multi-Omic Diagnostics & Continuous Biometric Telemetry Lead",
      "Mitochondrial Function & NAD+ Restoration Specialist",
      "Microbiome & Targeted Metabolomic Profiling Lead",
      "Precision N-of-1 Pharmacogenomics & Nutrigenomics Consultant",
      "Hyperbaric Oxygen & Photobiomodulation Protocol Designer",
      "Longevity Clinic Operations & Concierge Diagnostics Director"
    ],
    topics: [
      "DNA Methylation & Epigenetic Pace of Aging",
      "Multi-Modal Healthspan Optimization Roadmaps",
      "Harmonized Continuous Glucose & HRV Telemetry",
      "Mitochondrial Biogenesis & NAD+ Therapeutics",
      "Shotgun Metagenomics & Metabolomic Pathways",
      "Cytochrome P450 Drug Metabolism & SNPs",
      "HBOT & Transcranial Photobiomodulation",
      "High-Net-Worth Concierge Diagnostics SOPs"
    ]
  },
  "Circular Economy & Carbon Accounting": {
    emoji: "🌱",
    color: "#059669",
    roles: [
      "Scope 1-3 Corporate GHG Protocol Carbon Accounting Lead",
      "Digital Product Passport (DPP) & EU ESPR Traceability Architect",
      "Circular Product Life-Cycle Assessment (LCA) & Cradle-to-Cradle Engineer",
      "Corporate CSRD & ESRS Double Materiality Disclosure Director",
      "Supply Chain Deforestation & Scope 3 Upstream Traceability Auditor",
      "Industrial Symbiosis & Closed-Loop Byproduct Valorization Strategist",
      "Voluntary Carbon Market (VCM) & High-Integrity Credit Verification Specialist",
      "Circular Business Model Transition & Take-Back Reverse Logistics Lead"
    ],
    topics: [
      "Scope 1-3 GHG Corporate Emissions Accounting",
      "GS1-Compliant Digital Product Passports (DPP)",
      "ISO 14040/44 Cradle-to-Cradle Life-Cycle Assessment",
      "EU CSRD & ESRS Double Materiality Assessments",
      "EUDR Satellite Deforestation Traceability",
      "Cross-Sector Industrial Byproduct Exchange",
      "Core Carbon Principles & CDR Verification",
      "Product-as-a-Service Reverse Logistics Take-Back"
    ]
  },
  "Marketing": {
    emoji: "📢",
    color: "#3b82f6",
    roles: ["CMO", "Brand Strategist", "Demand Gen Manager", "Performance Marketer", "Growth Hacker", "Marketing Analytics Lead", "Product Marketing Manager", "Lifecycle Marketing Lead"],
    topics: ["Brand Positioning", "Demand Generation", "Go-to-Market", "Content Calendar", "Customer Persona", "ABM Program", "Marketing Attribution", "Campaign Messaging", "Funnel Optimization"]
  },
  "Sales": {
    emoji: "💼",
    color: "#06b6d4",
    roles: ["VP of Sales", "Account Executive", "SDR Lead", "Sales Engineer", "Revenue Operations Lead", "Enterprise Sales Director", "Sales Enablement Director"],
    topics: ["Pipeline Management", "Quota Setting", "Cold Outreach", "Discovery Call", "Objection Handling", "Enterprise Closing", "Sales Cadence", "Negotiation Strategy"]
  },
  "Copywriting": {
    emoji: "✍️",
    color: "#f59e0b",
    roles: ["Chief Copywriter", "Brand Voice Lead", "Direct Response Writer", "Conversion Copywriter", "UX Writer", "Email Copy Specialist"],
    topics: ["Long-Form Sales Letter", "VSL Script", "Homepage Hero", "Email Drip", "Headline Formula", "Landing Page", "Call-to-Action Blueprint"]
  },
  "SEO": {
    emoji: "🔍",
    color: "#10b981",
    roles: ["SEO Director", "Technical SEO Lead", "Link Building Lead", "Content SEO Strategist", "Local SEO Expert", "Core Web Vitals Specialist"],
    topics: ["Technical Audit", "Keyword Clustering", "Link Building Protocol", "E-E-A-T Authority", "Schema Markup", "Topic Authority Map", "Search Intent Optimization"]
  },
  "Healthcare": {
    emoji: "🏥",
    color: "#ef4444",
    roles: ["Chief Medical Officer", "Clinical Director", "Hospitalist Physician", "Nurse Practitioner", "Healthcare Quality Lead", "Clinical Informatics Lead", "HIPAA Compliance Officer", "Telemedicine Director"],
    topics: ["Clinical Documentation Scribe", "Patient Triage Protocol", "Post-Discharge Care Plan", "Revenue Cycle Optimization", "Prior Authorization Workflow", "HIPAA Compliance Audit", "Population Health Strategy", "Chronic Disease Pathway"]
  },
  "AI & Machine Learning": {
    emoji: "🤖",
    color: "#8b5cf6",
    roles: ["Chief AI Officer", "ML Platform Lead", "AI Research Director", "Prompt Engineering Architect", "MLOps Lead", "Foundation Model Engineer", "Agent Orchestrator"],
    topics: ["LLM Fine-tuning", "RAG Pipeline Architecture", "Multi-Agent System", "Prompt Engineering Evaluation", "LangGraph State Machine", "Model Registry & Benchmarking", "Tool-Calling Agent Design"]
  },
  "SaaS": {
    emoji: "⚡",
    color: "#2563eb",
    roles: ["SaaS Founder", "Head of Product", "SaaS Growth Lead", "Customer Success VP", "Product-Led Growth Specialist", "Pricing Architect"],
    topics: ["Self-Serve Onboarding", "Churn Reduction Playbook", "Usage-Based Pricing", "Feature Gating Strategy", "NRR Optimization", "Trial-to-Paid Conversion", "Expansion Revenue Engine"]
  },
  "Fintech": {
    emoji: "💳",
    color: "#10b981",
    roles: ["Fintech CEO", "Financial Products Lead", "Payments Architect", "Compliance Director", "Risk & Fraud Officer", "Open Banking Specialist"],
    topics: ["Payment Flow Architecture", "KYC & AML Automation", "Lending Algorithm Model", "Embedded Finance Integration", "PCI-DSS Compliance", "Financial Data API"]
  },
  "DevOps": {
    emoji: "🔄",
    color: "#06b6d4",
    roles: ["VP of Engineering", "Site Reliability Lead", "Platform Engineer", "Cloud Infrastructure Lead", "CI/CD Pipeline Architect", "Kubernetes Specialist"],
    topics: ["CI/CD Pipeline Design", "Infrastructure as Code", "Kubernetes Deployment", "Incident Runbook & SRE", "Observability Stack", "Zero-Downtime Rollout", "GitOps Workflow"]
  },
  "Product Management": {
    emoji: "💡",
    color: "#ec4899",
    roles: ["Chief Product Officer", "Senior PM", "Technical PM", "Growth PM", "Product Operations Lead", "Data Product Manager"],
    topics: ["Product Roadmap (Now-Next-Later)", "PRD Specification", "RICE Feature Prioritization", "User Story Mapping", "North Star Metric Architecture", "Sprint Planning & OKRs"]
  },
  "E-Commerce": {
    emoji: "🛒",
    color: "#f97316",
    roles: ["E-Commerce Director", "Conversion Rate Lead", "Merchandising Director", "Marketplace Strategist", "Retention Specialist"],
    topics: ["Product Detail Page", "Checkout Optimization", "Post-Purchase Email Sequence", "Subscription Box Model", "Cart Abandonment Recovery", "LTV Maximization"]
  },
  "Startups": {
    emoji: "🚀",
    color: "#6366f1",
    roles: ["Startup Founder & CEO", "Founding Engineer", "VP of Growth", "Fundraising Strategist", "Chief of Staff"],
    topics: ["MVP Specification", "Investor Pitch Deck Narrative", "Product-Market Fit Engine", "Fundraising Strategy (Seed/Series A)", "Unit Economics Calculator", "Go-to-Market Launch"]
  },
  "Consulting": {
    emoji: "♟️",
    color: "#14b8a6",
    roles: ["Managing Partner", "Strategy Consultant", "Management Consultant", "Transformation Lead", "Operations Advisor"],
    topics: ["Consulting Proposal", "Client Discovery Framework", "Target Operating Model", "Transformation Roadmap", "Executive Board Presentation", "ROI Case Study"]
  },
  "Real Estate": {
    emoji: "🏠",
    color: "#0284c7",
    roles: ["Real Estate Broker", "Commercial Investment Lead", "Property Development Manager", "Luxury Real Estate Specialist"],
    topics: ["Property Listing Copy", "Investment Yield Analysis", "Cap Rate Calculator", "Neighborhood Market Report", "Buyer Presentation Deck", "Client Nurture Drip"]
  },
  "Data Science": {
    emoji: "📊",
    color: "#9333ea",
    roles: ["Chief Data Officer", "Lead Data Scientist", "Data Engineer", "BI Architect", "Analytics Engineer"],
    topics: ["Predictive Modeling Pipeline", "A/B Test Statistical Framework", "Executive Dashboard Design", "Data Quality & Governance", "Feature Engineering System", "Data Storytelling Brief"]
  },
  "Cybersecurity": {
    emoji: "🛡️",
    color: "#dc2626",
    roles: ["CISO", "Threat Intelligence Lead", "Security Architect", "SOC Manager", "Penetration Tester"],
    topics: ["Zero-Trust Architecture", "Incident Response Playbook", "Vulnerability Management", "Cloud Security Audit", "Threat Modeling", "SOC 2 & ISO Compliance"]
  },
  "Content Strategy": {
    emoji: "📰",
    color: "#8b5cf6",
    roles: ["Chief Content Officer", "Editorial Director", "Content Operations Lead", "Audience Development Director"],
    topics: ["Editorial Calendar", "Thought Leadership System", "Content Repurposing Engine", "Pillar-Cluster Architecture", "Content-to-Revenue Model"]
  },
  "Social Media": {
    emoji: "📱",
    color: "#d946ef",
    roles: ["Head of Social Media", "Viral Content Strategist", "Community Manager", "Influencer Director"],
    topics: ["Viral Hook Framework", "Cross-Platform Calendar", "Short-Form Video Scripting", "Community Engagement Playbook", "Social Listening & Response"]
  },
  "Email Marketing": {
    emoji: "📧",
    color: "#f59e0b",
    roles: ["Email Marketing Director", "Deliverability Specialist", "Lifecycle Email Architect", "Newsletter Editor"],
    topics: ["Welcome Onboarding Sequence", "Abandoned Cart Flow", "Re-Engagement Drip", "Newsletter Monetization Blueprint", "List Segmentation Strategy"]
  },
  "Finance": {
    emoji: "📈",
    color: "#16a34a",
    roles: ["CFO", "FP&A Director", "Corporate Finance Lead", "Treasury Lead", "M&A Analyst"],
    topics: ["Financial Model & Forecasting", "Cash Flow Waterfall", "Budget vs Actuals Analysis", "Valuation Analysis (DCF/LBO)", "Board Financial Presentation"]
  },
  "Legal": {
    emoji: "⚖️",
    color: "#475569",
    roles: ["General Counsel", "Corporate Counsel", "IP Law Specialist", "Compliance Lead", "Contracts Director"],
    topics: ["SaaS Master Services Agreement", "Privacy Policy & GDPR", "Terms of Service", "IP Licensing Framework", "Non-Disclosure Agreement (NDA)"]
  },
  "Education": {
    emoji: "🎓",
    color: "#eab308",
    roles: ["Curriculum Director", "Instructional Designer", "Learning Experience Lead", "EdTech Specialist"],
    topics: ["Curriculum Architecture", "Differentiated Learning Plan", "Formative Assessment Rubric", "Flipped Classroom Lesson Plan", "Student Engagement Framework"]
  },
  "Cloud Architecture": {
    emoji: "☁️",
    color: "#38bdf8",
    roles: ["Chief Cloud Architect", "AWS Solutions Architect", "Azure Enterprise Lead", "GCP Solutions Lead", "FinOps Director"],
    topics: ["Multi-Cloud Architecture", "Serverless System Design", "Disaster Recovery & High Availability", "Cloud Migration Strategy", "FinOps Cost Optimization"]
  },
  "Blockchain": {
    emoji: "⛓️",
    color: "#f59e0b",
    roles: ["Blockchain Protocol Architect", "Smart Contract Lead", "DeFi Strategist", "Tokenomics Designer", "Web3 Product Manager"],
    topics: ["Smart Contract Architecture", "Tokenomics Incentive Model", "DeFi Protocol Blueprint", "DAO Governance Framework", "Layer 2 Scaling Roadmap"]
  },
  "HR & Recruiting": {
    emoji: "👥",
    color: "#0d9488",
    roles: ["CHRO", "Talent Acquisition Director", "People Operations Lead", "Employee Experience Manager", "Total Rewards Lead"],
    topics: ["Structured Interview Scorecard", "90-Day Onboarding Program", "Performance Management & 360", "Compensation & Equity Benchmarking", "Talent Pipeline Strategy"]
  },
  // ==========================================
  // UNDERSERVED & 150K EXPANSION NICHE PROFILES
  // ==========================================
  "AI Image Generation": {
    emoji: "🎨",
    color: "#ec4899",
    roles: ["AI Image Prompt Director", "Commercial Brand Art Strategist", "Generative Concept Artist", "Brand Identity & Motion Systems Lead"],
    topics: ["Flux & Midjourney Prompt Architecture", "Commercial Product Hero Imagery", "ControlNet Pose & Composition", "Brand Style LoRA Consistency", "Negative Prompt Artifact Removal", "Architectural Daylight Visualization"]
  },
  "Portrait Art & Photorealism": {
    emoji: "📸",
    color: "#f43f5e",
    roles: ["Portrait Art Director", "Fine-Art & Editorial Illustrator", "AI Image Prompt Director", "Synthetic Media Compliance Auditor"],
    topics: ["85mm Editorial Studio Lighting", "Natural Skin Texture & Catchlights", "Cinematic Environmental Portraits", "Consistent Character Headshots", "Chiaroscuro Monochrome Portraiture", "Film Stock Color Emulation"]
  },
  "AI/ML Tooling & LLMOps": {
    emoji: "🧠",
    color: "#8b5cf6",
    roles: ["AI/ML Tooling Architect", "LLM Evaluation & Safety Engineer", "Inference Optimization Engineer", "RAG & Knowledge Pipeline Architect", "AI Code Assistant Architect"],
    topics: ["Multi-Model Inference Gateway", "Prompt Registry & Eval CI Gates", "Permission-Aware RAG Pipelines", "MCP Tool Contracts & Sandboxes", "Token FinOps & Latency Budgets", "Agent Trajectory Observability"]
  },
  "Creator-Economy Tooling": {
    emoji: "🎙️",
    color: "#f97316",
    roles: ["Creator-Economy Product Architect", "Creator Monetization Strategist", "Podcast & Newsletter Tech Engineer", "Social Commerce & Live-Shopping Lead"],
    topics: ["Membership Paywall & Value Ladders", "Digital Storefront Split Payouts", "Newsletter Attribution & Referrals", "Creator Affiliate Engine", "Sponsorship Rate-Card Automation", "Multi-Channel Content Repurposing"]
  },
  "Green Tech & Climate Engineering": {
    emoji: "🌿",
    color: "#10b981",
    roles: ["Green Tech Systems Architect", "Carbon Accounting & ESG Data Lead", "EV Charging & Battery Tech Engineer", "Grid & Energy Storage Software Lead", "Climate FinTech & Carbon Market Lead"],
    topics: ["Carbon-Aware Compute Scheduling", "Scope 1-3 Emissions Data Pipelines", "OCPP EV Charger Fleet Control", "Virtual Power Plant Telemetry", "Digital Product Passport Traceability", "MRV Carbon Credit Verification"]
  },
  "HealthTech": {
    emoji: "🩺",
    color: "#ef4444",
    roles: ["Health-Tech Product Manager", "HL7/FHIR Interoperability Architect", "Clinical AI & Diagnostics Engineer", "HIPAA Cloud Security Architect", "Digital Therapeutics (DTx) Lead"],
    topics: ["FHIR R4 EHR Interoperability", "HIPAA Cloud Landing Zone", "Clinical AI Safety Evaluations", "Patient Adherence DTx Loops", "Prior-Auth Automation APIs", "Wearable Biometric Ingestion"]
  },
  "EdTech": {
    emoji: "📚",
    color: "#eab308",
    roles: ["EdTech Product & Curriculum Architect", "LMS & Assessment Platform Engineer", "Conversational UX & Voice Designer"],
    topics: ["Adaptive Competency Graphs", "LTI 1.3 & xAPI Telemetry", "AI-Assisted Rubric Grading", "FERPA & COPPA Privacy Architecture", "Cohort Completion Funnels", "Exam-Day Concurrency Scaling"]
  },
  "Gaming": {
    emoji: "🎮",
    color: "#a855f7",
    roles: ["Game Engine & Shader Engineer", "Game Economy & LiveOps Designer", "Multiplayer Backend Architect", "Esports Analytics & Platform Lead"],
    topics: ["Rollback Netcode & Determinism", "Matchmaking & Agones Game Fleets", "Virtual Economy Sink-Faucet Balance", "Server-Authoritative Anti-Cheat", "LiveOps Battle-Pass Retention", "GPU Shader Frame-Budget Profiling"]
  },
  "IoT": {
    emoji: "📡",
    color: "#0ea5e9",
    roles: ["IoT Edge & Fleet Architect", "IoT Security & Attestation Architect", "Embedded Firmware Engineer", "Industrial IoT & Predictive Maintenance Lead"],
    topics: ["MQTT Million-Device Shadow Sync", "Mutual TLS Device Attestation", "Signed Staged OTA Firmware Updates", "Time-Series Sensor Ingestion", "EU Cyber Resilience Act Readiness", "Predictive Maintenance Anomaly Edge"]
  },
  "PropTech": {
    emoji: "🏢",
    color: "#0284c7",
    roles: ["PropTech Valuations & MLS Architect", "Smart Building PropTech Engineer", "Marketplace Liquidity & Trust Lead"],
    topics: ["PostGIS Geospatial MLS Search", "Automated Valuation Model Pipelines", "BACnet/MQTT Smart Building BMS", "Fair-Housing Algorithmic Audits", "HVAC Energy Optimization Twins", "Escrow & Lease Lifecycle APIs"]
  },
  "LegalTech": {
    emoji: "⚖️",
    color: "#475569",
    roles: ["Legal Tech Consultant", "Contract Lifecycle (CLM) Architect", "E-Discovery & Legal AI Engineer", "IP & Open-Source Compliance Counsel"],
    topics: ["Automated MSA/DPA Playbook Redlining", "WORM Legal-Hold E-Discovery", "Privilege-Preserving Semantic Search", "Clause Extraction & Obligation Tracking", "EU AI Act & GDPR Governance", "OSS License Hygiene CI Gates"]
  },
  "API Platform Engineering": {
    emoji: "🔌",
    color: "#0891b2",
    roles: ["API Platform Architect", "Principal Backend Engineer", "GraphQL Federation Architect", "Developer Advocate & Ecosystem Lead"],
    topics: ["OpenAPI 3.1 Contract-First Specs", "RFC 9457 Error Taxonomies", "Webhook Signing & Replay Delivery", "GraphQL Federated Subgraphs", "OAuth 2.1 Fine-Grained Scopes", "Zero-Break API Versioning"]
  },
  "Database Systems & Performance": {
    emoji: "🗄️",
    color: "#7c3aed",
    roles: ["Database Performance Engineer", "Data Platform Engineer", "Search & Vector Systems Engineer", "Core Banking Ledger Engineer"],
    topics: ["Composite & Covering Index Plans", "Zero-Downtime Expand-Contract DDL", "Multi-Tenant Row-Level Security", "Time-Series Partitioning & Archival", "PgBouncer Pool & Vacuum Tuning", "HNSW Vector Index Optimization"]
  },
  "DevSecOps & Cloud Security": {
    emoji: "🔐",
    color: "#dc2626",
    roles: ["DevSecOps Cloud Architect", "Application Security (AppSec) Lead", "Supply Chain Security Engineer", "Identity & IAM Architect"],
    topics: ["SLSA Level 3 Artifact Provenance", "OPA Policy-as-Code Guardrails", "Kubernetes Pod Security & mTLS", "OIDC Zero-Secret CI/CD Deploys", "OWASP API & LLM Threat Models", "Continuous SOC 2 Evidence Pipelines"]
  },
  "Legacy Modernization & Mainframe": {
    emoji: "🌉",
    color: "#b45309",
    roles: ["Legacy Modernization Architect", "Principal Backend Engineer", "Database Performance Engineer", "Staff Frontend Architect"],
    topics: ["Strangler-Fig Gateway Extraction", "Dual-Write & Shadow-Read Parity", "Stored-Procedure Decomposition", "Monolith Bounded-Context Splitting", "COBOL/SOAP to REST Modernization", "Incremental TypeScript Migration"]
  },
  "Web3 Community & DAO Ops": {
    emoji: "🌐",
    color: "#6366f1",
    roles: ["Web3 Community Manager", "DAO & Protocol Operations Architect", "Smart Contract Security Auditor", "DeFi Protocol & Tokenomics Architect"],
    topics: ["Token-Gated Ambassador Loops", "DAO Governance & Quorum Safeguards", "Sybil & Phishing Channel Defense", "Contributor Bounty & Treasury Ops", "Foundry Invariant Security Audits", "Community Quest Retention Systems"]
  }
};

export function getNicheMeta(nicheName: string): NicheMeta {
  const expanded = EXPANDED_NICHE_PROFILES[nicheName];
  if (expanded) {
    return {
      name: nicheName,
      emoji: expanded.emoji,
      color: expanded.color,
      roles: expanded.roles,
      topics: expanded.topics,
    };
  }

  const detail = NICHE_DETAILS[nicheName];
  const richFallback = buildRichFallbackMeta(nicheName);

  if (detail) {
    // Guarantee every niche has at least 8 unique specialist roles and 8 unique domain topics
    const mergedRoles = [...detail.roles];
    for (const r of richFallback.roles) {
      if (mergedRoles.length >= 8) break;
      if (!mergedRoles.some((x) => x.toLowerCase() === r.toLowerCase())) {
        mergedRoles.push(r);
      }
    }
    const mergedTopics = [...detail.topics];
    for (const t of richFallback.topics) {
      if (mergedTopics.length >= 8) break;
      if (!mergedTopics.some((x) => x.toLowerCase() === t.toLowerCase())) {
        mergedTopics.push(t);
      }
    }
    return {
      name: nicheName,
      emoji: detail.emoji,
      color: detail.color,
      roles: mergedRoles,
      topics: mergedTopics,
    };
  }

  return richFallback;
}
