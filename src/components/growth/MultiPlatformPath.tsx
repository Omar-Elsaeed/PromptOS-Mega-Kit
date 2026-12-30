import React, { useState, useMemo, useEffect } from 'react';
import {
  Copy,
  Check,
  Download,
  Globe,
  Store,
  Users,
  Mail,
  Printer,
  Plus,
  Trash2,
  Code2,
} from 'lucide-react';
import { triggerFileDownload } from '../../utils/promptExporters';

interface SubscriberRecord {
  id: string;
  email: string;
  source: string;
  joinedAt: string;
}

interface MultiPlatformPathProps {
  onCopy: (text: string, title: string) => void;
  onMarkChecklistItem?: (id: string) => void;
}

const STORAGE_KEY_SUBSCRIBERS = 'promptos_path3_subscribers_v1';
const STORAGE_KEY_PRODUCT = 'promptos_path3_product_profile_v1';

type ChannelId =
  | 'gumroad'
  | 'etsy'
  | 'appsumo'
  | 'landing'
  | 'affiliate'
  | 'promptbase';

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const MultiPlatformPath: React.FC<MultiPlatformPathProps> = ({
  onCopy,
  onMarkChecklistItem,
}) => {
  const [activeChannel, setActiveChannel] = useState<ChannelId>('gumroad');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Single Source of Truth Product Profile (Zero Extra Work Per Channel)
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRODUCT);
      if (saved) return JSON.parse(saved);
    } catch {
      // default
    }
    return {
      productName: 'PromptOS MegaKit 2026',
      creatorName: 'Omar',
      tagline: '150,000 production AI prompts across 300 niches, 20 structured sections, and 2,400+ specialist roles',
      checkoutUrl: 'https://gumroad.com/l/promptos-megakit',
      starterPrice: 17,
      corePrice: 37,
      v2Price: 47,
      lifetimePrice: 97,
      leadMagnetTitle: '25 Free GEPA 6-Block Prompts That Replace 10 Hours of Manual Work',
      affiliateRate: 30,
      affiliatePartnerCount: 25,
      avgSalesPerPartner: 6,
    };
  });

  // Day-1 Email Capture List (persisted locally)
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SUBSCRIBERS);
      if (saved) return JSON.parse(saved);
    } catch {
      // default
    }
    return [];
  });
  const [newEmail, setNewEmail] = useState('');
  const [newSource, setNewSource] = useState('Landing Page Lead Magnet');

  // Combined 6-Channel Revenue Simulator
  const [channelMonthlySales, setChannelMonthlySales] = useState({
    gumroad: 45,
    etsy: 30,
    appsumoMonthlyAvg: 25,
    ownSite: 35,
    promptbase: 40,
    lemonSqueezy: 20,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCT, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SUBSCRIBERS, JSON.stringify(subscribers));
    } catch {
      // ignore
    }
  }, [subscribers]);

  const handleCopy = (text: string, key: string, title: string, checklistId?: string) => {
    onCopy(text, title);
    setCopiedKey(key);
    if (checklistId) onMarkChecklistItem?.(checklistId);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleAddSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) return;
    if (subscribers.some((s) => s.email === cleaned)) {
      setNewEmail('');
      return;
    }
    const rec: SubscriberRecord = {
      id: `sub-${Date.now()}`,
      email: cleaned,
      source: newSource,
      joinedAt: new Date().toLocaleDateString(),
    };
    setSubscribers((prev) => [rec, ...prev]);
    setNewEmail('');
    onMarkChecklistItem?.('p3-landing');
  };

  const handleExportSubscribersCsv = () => {
    const rows = [
      'email,source,joined_at',
      ...subscribers.map((s) => `"${s.email}","${s.source}","${s.joinedAt}"`),
    ].join('\n');
    triggerFileDownload(rows, 'promptos-email-subscribers.csv', 'text/csv;charset=utf-8');
  };

  const handlePrintEtsyDeliveryPdf = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(profile.productName)} — Etsy Instant Download Access Card</title>
  <style>
    @page { margin: 22mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.6; }
    .card { border: 2px solid #0f172a; border-radius: 14px; padding: 28px; max-width: 640px; margin: 0 auto; }
    .kicker { font-size: 10pt; font-weight: 700; color: #e85d26; text-transform: uppercase; letter-spacing: 0.06em; }
    h1 { margin: 6px 0 8px; font-size: 22pt; }
    .cta { margin: 20px 0; padding: 16px; background: #fff7ed; border: 1px solid #fdba74; border-radius: 10px; }
    .url { font-family: ui-monospace, monospace; font-size: 11pt; color: #c2410c; word-break: break-all; }
    ol { padding-left: 20px; }
    li { margin-bottom: 8px; }
    footer { margin-top: 22px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 9pt; color: #64748b; }
  </style>
</head>
<body>
  <div class="card">
    <div class="kicker">Instant Digital Download · Thank You For Your Order</div>
    <h1>${escapeHtml(profile.productName)}</h1>
    <p>${escapeHtml(profile.tagline)}.</p>
    <div class="cta">
      <strong>Step 1 — Open Your Live Vault & Downloads:</strong><br />
      <span class="url">${escapeHtml(profile.checkoutUrl)}</span>
    </div>
    <h3>Quick-Start Instructions</h3>
    <ol>
      <li>Click or copy the access link above into your browser to open the interactive 150,000-prompt vault.</li>
      <li>Select your industry from 300 niches and filter by specialist role or framework (GEPA, Fable 5, 9-Step).</li>
      <li>Export prompts to Markdown (.md), Plain Text, or JSON in one click.</li>
      <li>Join our release list inside the portal to receive weekly 10-prompt expansion drops.</li>
    </ol>
    <footer>Created by ${escapeHtml(profile.creatorName)} · Commercial use included · Need help? Reply to your Etsy order receipt.</footer>
  </div>
</body>
</html>`;

    doc.open();
    doc.write(html);
    doc.close();
    onMarkChecklistItem?.('p3-etsy');

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 1500);
      }
    }, 250);
  };

  // Generated Channel Kits (derived instantaneously from Product Master Profile)
  const gumroadListing = useMemo(
    () => `# ${profile.productName} — ${profile.tagline}

Stop fighting generic AI answers. Every prompt inside ${profile.productName} is engineered with strict Role, Task, Context Variables, Output Schema, and Stop Conditions.

## What You Get Instantly
- 150,000 zero-duplicate prompts across 300 specialized niches
- 20 structured organizational sections (Engineering, Copywriting, AI Image Prompts, Automation, Strategy)
- 2,400+ niche-native specialist roles (8–9 roles per niche)
- 4 elite frameworks: 9-Step Cognitive Mediation, GEPA 6-Block, Fable 5 (11-Block), and GEPA+ Unified
- One-click Markdown (.md), CSV, and JSON batch export

## Choose Your Tier
1. Starter Pack ($${profile.starterPrice}) — Top 1,000 flagship prompts across 14 priority niches + GEPA Quick Guide
2. Core Vault ($${profile.corePrice}) — Full 150,000 prompts across 300 niches + interactive browser filter
3. MegaKit v2 ($${profile.v2Price}) — Full 150K vault + AI Customizer Wizard + Claude SKILL.md Generator
4. Lifetime All-Access ($${profile.lifetimePrice}) — Everything in v2 + every future weekly 10-prompt expansion drop + commercial license

## FAQ
Q: Does this work with Claude, ChatGPT, and Gemini?
A: Yes. Every prompt is model-agnostic and includes copy-paste formatting for all major LLMs and Midjourney/Flux.

Tags: ai prompts, prompt engineering, claude prompts, chatgpt mega kit, gemini prompts, saas founders, automation`,
    [profile]
  );

  const etsyTags = [
    'ai prompt bundle',
    'chatgpt prompts',
    'claude ai prompts',
    'midjourney prompts',
    'digital business kit',
    'prompt engineering',
    'marketing prompts',
    'small business ai',
    'creator toolkit',
    'notion ai template',
    'copywriting prompts',
    'entrepreneur gifts',
    'instant download',
  ];

  const etsyListing = useMemo(
    () => `ETSY SEO TITLE (138 chars):
150,000 AI Prompt MegaKit | ChatGPT, Claude & Midjourney Prompts for 300 Niches | Business, Marketing & Creator Digital Download

LISTING DESCRIPTION:
Upgrade your daily AI workflow with ${profile.productName} — an organized, searchable library of 150,000 copy-paste prompts covering 300 niches and 20 structured categories.

WHAT'S INCLUDED (INSTANT PDF DOWNLOAD):
- Instant PDF Access Card with direct link to the interactive vault
- 300 Niches (E-commerce, Real Estate, Coaching, SaaS, AI Art, Portrait Photography, Agencies & more)
- 4 Professional Prompt Frameworks (GEPA 6-Block, Fable 5, 9-Step Mediation)
- Commercial Use License for client work

HOW IT WORKS:
1. Complete checkout on Etsy.
2. Download your Instant PDF Access Card from Purchases & Reviews.
3. Click the link inside to unlock the vault, customize prompts, and export to Markdown or PDF.

PRICING RECOMMENDATION:
- List on Etsy at $${profile.corePrice} (run periodic 20% Etsy sale from $${profile.v2Price} -> $${profile.corePrice}).`,
    [profile]
  );

  const appsumoPitch = useMemo(
    () => `# AppSumo Lifetime Deal Proposal — ${profile.productName}
Target Event Revenue: $5,000 – $20,000+

## Headline
Turn raw AI chats into brand-calibrated deliverables with 150,000 engineered prompts, a 5-question AI Customizer, and weekly niche drops.

## LTD Code Stacking Structure
- License Tier 1 ($${profile.v2Price}–$49 one-time): Full 150,000-prompt vault (300 niches, 20 sections), Markdown/PDF export, 10 AI Customizer kits/month
- License Tier 2 ($${profile.lifetimePrice}–$98 one-time): Unlimited AI Customizer kits, weekly 10-GEPA expansion drops forever, Claude SKILL.md & n8n JSON generators
- License Tier 3 ($149 one-time): 5 team seats, white-label PDF client exports, commercial agency resale rights

## Founder's Letter (Sumo-ling Community)
Hey Sumo-lings — I'm ${profile.creatorName}. Most prompt spreadsheets collect dust because static prompts don't match your brand voice or audience. That's why we combined a 150,000-prompt searchable vault with an interactive AI Customizer and weekly expansion engine. Ask me anything below — every feature request from this launch goes straight into our Friday drop schedule!`,
    [profile]
  );

  const landingPageHtml = useMemo(
    () => `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(profile.productName)} — Free Starter Pack & Full Vault</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-950 text-slate-100 font-sans antialiased">
  <main class="max-w-3xl mx-auto px-6 py-20 space-y-12">
    <section class="space-y-5">
      <p class="text-sm font-semibold text-orange-400">${escapeHtml(profile.productName)} · By ${escapeHtml(profile.creatorName)}</p>
      <h1 class="text-4xl sm:text-5xl font-bold tracking-tight text-white">Stop writing prompts from scratch.</h1>
      <p class="text-lg text-slate-300">${escapeHtml(profile.tagline)}.</p>
      <div class="flex flex-wrap gap-3 pt-2">
        <a href="${escapeHtml(profile.checkoutUrl)}" class="px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold">Get Full Vault ($${profile.v2Price})</a>
        <a href="#free-pack" class="px-6 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 font-semibold">Get 25 Free Prompts</a>
      </div>
    </section>

    <section id="free-pack" class="p-8 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
      <h2 class="text-2xl font-bold text-white">${escapeHtml(profile.leadMagnetTitle)}</h2>
      <p class="text-sm text-slate-400">Join our weekly GEPA prompt drop list and get 25 copy-paste prompts sent to your inbox immediately.</p>
      <form action="https://app.convertkit.com/forms/YOUR_FORM_ID/subscriptions" method="post" class="flex flex-col sm:flex-row gap-3">
        <input type="email" name="email_address" required placeholder="you@company.com" class="flex-1 px-4 py-3 rounded-lg bg-slate-950 border border-slate-700 text-white" />
        <button type="submit" class="px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold">Send Free Kit</button>
      </form>
    </section>
  </main>
</body>
</html>`,
    [profile]
  );

  const affiliateCommissionPerSale = (profile.v2Price * profile.affiliateRate) / 100;
  const affiliateMonthlyRevenue =
    profile.affiliatePartnerCount * profile.avgSalesPerPartner * profile.v2Price;
  const affiliateMonthlyPayout =
    profile.affiliatePartnerCount * profile.avgSalesPerPartner * affiliateCommissionPerSale;
  const affiliateNetToCreator = affiliateMonthlyRevenue - affiliateMonthlyPayout;

  const affiliateKitText = useMemo(
    () => `# ${profile.productName} — ${profile.affiliateRate}% Affiliate Partner Program

COMMISSION: ${profile.affiliateRate}% recurring/per-sale commission
• $${profile.v2Price} MegaKit sale = $${affiliateCommissionPerSale.toFixed(2)} payout per buyer
• $${profile.lifetimePrice} Lifetime sale = $${((profile.lifetimePrice * profile.affiliateRate) / 100).toFixed(2)} payout per buyer
• Referral link format: ${profile.checkoutUrl}?ref=PARTNER_HANDLE

## Partner Outreach DM / Email
Hey [Creator Name] — huge fan of your recent breakdown on [Topic].
I built ${profile.productName} (150,000 structured AI prompts + live brand customizer across 300 niches) and we're onboarding 25 creator partners at a flat ${profile.affiliateRate}% commission ($${affiliateCommissionPerSale.toFixed(2)}–$${((profile.lifetimePrice * profile.affiliateRate) / 100).toFixed(2)} per sale).
Happy to send you free lifetime access first so you can test it yourself. Interested?

## Ready-to-Post Social Swipe
Most AI prompt packs are recycled one-liners.
${profile.productName} has 150,000 GEPA & Fable 5 prompts across 300 niches + an AI customizer that locks every prompt to your brand voice.
Grab it here: ${profile.checkoutUrl}?ref=YOUR_HANDLE`,
    [profile, affiliateCommissionPerSale]
  );

  const promptBaseAndLemonCopy = useMemo(
    () => `=== CHANNEL 5: PROMPTBASE LISTING STRATEGY (Traffic Feeder -> Bundle Upsell) ===
- List 10–15 single flagship prompts at $4.99–$6.99 each (Midjourney v6.1 Portraits, SaaS Cold Outreach, Bilingual MENA Ad Copy, Claude Skill Architect).
- In every delivered PromptBase instructions file, include:
  "Want all 150,000 prompts + our AI Customizer? PromptBase buyers get $10 off ${profile.productName}: ${profile.checkoutUrl}"

=== CHANNEL 6: LEMONSQUEEZY (Global Merchant-of-Record Backup) ===
- Mirrors Gumroad pricing ($${profile.starterPrice} / $${profile.corePrice} / $${profile.v2Price} / $${profile.lifetimePrice}) with automatic EU/UK VAT handling and built-in affiliate payouts (${profile.affiliateRate}%).
- Zero single-platform dependency risk.`,
    [profile]
  );

  // Combined Multi-Channel Revenue Math
  const combinedMonthly =
    channelMonthlySales.gumroad * profile.v2Price +
    channelMonthlySales.etsy * profile.corePrice +
    channelMonthlySales.appsumoMonthlyAvg * profile.v2Price +
    channelMonthlySales.ownSite * profile.lifetimePrice +
    channelMonthlySales.promptbase * 6 +
    channelMonthlySales.lemonSqueezy * profile.v2Price +
    affiliateNetToCreator;

  const channels: { id: ChannelId; label: string; metric: string }[] = [
    { id: 'gumroad', label: '1. Gumroad', metric: `$${profile.starterPrice}/$${profile.corePrice}/$${profile.lifetimePrice}` },
    { id: 'etsy', label: '2. Etsy Digital', metric: 'PDF + 13 Tags' },
    { id: 'appsumo', label: '3. AppSumo LTD', metric: '$5K–$20K Event' },
    { id: 'landing', label: '4. Own Site + Email', metric: `${subscribers.length} Leads` },
    { id: 'affiliate', label: '5. Affiliates (30%)', metric: `$${affiliateNetToCreator.toFixed(0)}/mo Net` },
    { id: 'promptbase', label: '6. PromptBase & LS', metric: 'Feeder + MoR' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Path 03 · Month 1–4 · Zero Dependencies — Start This Week
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Multi-Platform Distribution Hub (6+ Channels)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Eliminate single-platform risk. Configure your product once to generate ready-to-publish listings for Gumroad, Etsy, AppSumo, your own email-capture landing page, 30% affiliates, and PromptBase.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 text-right">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Combined Monthly</div>
            <div className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              ${Math.round(combinedMonthly).toLocaleString()}/mo
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Annualized Run Rate</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              ${Math.round(combinedMonthly * 12).toLocaleString()}/yr
            </div>
          </div>
        </div>
      </div>

      {/* Product Master Profile (Zero Extra Work Per Channel) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Product Master Profile (Syncs All 6 Channels Automatically)
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Edit once · zero rework per channel
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Product Name
            </label>
            <input
              type="text"
              value={profile.productName}
              onChange={(e) => setProfile((p) => ({ ...p, productName: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Primary Checkout / Vault URL
            </label>
            <input
              type="url"
              value={profile.checkoutUrl}
              onChange={(e) => setProfile((p) => ({ ...p, checkoutUrl: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              v2 / Lifetime Price ($)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={profile.v2Price}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, v2Price: Math.max(1, Number(e.target.value) || 47) }))
                }
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                aria-label="v2 price"
              />
              <input
                type="number"
                value={profile.lifetimePrice}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    lifetimePrice: Math.max(1, Number(e.target.value) || 97),
                  }))
                }
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                aria-label="Lifetime price"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Channel Switcher Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
        {channels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setActiveChannel(ch.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeChannel === ch.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>{ch.label}</span>
            <span className="ml-1.5 text-[11px] font-mono text-slate-400">· {ch.metric}</span>
          </button>
        ))}
      </div>

      {/* Channel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Channel Content */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          {activeChannel === 'gumroad' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Gumroad 4-Tier Store Listing ($17 / $37 / $47 / $97)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(gumroadListing, 'gumroad', 'Gumroad Store Listing', 'p3-gumroad')
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'gumroad' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'gumroad' ? 'Copied Listing' : 'Copy Gumroad Listing'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[420px] overflow-y-auto">
                {gumroadListing}
              </pre>
            </>
          )}

          {activeChannel === 'etsy' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Etsy Digital Download Setup + Instant PDF Delivery Card
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Includes SEO title, 13 compliant Etsy search tags, and a print-ready buyer delivery PDF.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintEtsyDeliveryPdf}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Export Etsy PDF Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(etsyListing, 'etsy', 'Etsy Listing Copy', 'p3-etsy')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'etsy' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'etsy' ? 'Copied' : 'Copy Listing'}</span>
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {etsyListing}
              </pre>

              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    13 Verified Etsy SEO Tags (each under 20 chars)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(etsyTags.join(', '), 'etsy-tags', '13 Etsy SEO Tags', 'p3-etsy')
                    }
                    className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                  >
                    {copiedKey === 'etsy-tags' ? 'Copied 13 Tags' : 'Copy All 13 Tags'}
                  </button>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 font-mono leading-relaxed">
                  {etsyTags.join(' · ')}
                </div>
              </div>
            </>
          )}

          {activeChannel === 'appsumo' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  AppSumo LTD Launch Package ($5K–$20K Event)
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopy(appsumoPitch, 'appsumo', 'AppSumo LTD Proposal')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'appsumo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'appsumo' ? 'Copied Pitch' : 'Copy AppSumo Pitch'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {appsumoPitch}
              </pre>
            </>
          )}

          {activeChannel === 'landing' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Own Landing Page + Day-1 Email Capture
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerFileDownload(
                        landingPageHtml,
                        'promptos-landing-page.html',
                        'text/html;charset=utf-8'
                      );
                      onMarkChecklistItem?.('p3-landing');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download index.html</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(landingPageHtml, 'landing-html', 'Landing Page HTML', 'p3-landing')
                    }
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'landing-html' ? <Check className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'landing-html' ? 'Copied HTML' : 'Copy HTML'}</span>
                  </button>
                </div>
              </div>

              {/* Lead Magnet Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Free Lead Magnet Offer (Email Capture Hook)
                </label>
                <input
                  type="text"
                  value={profile.leadMagnetTitle}
                  onChange={(e) => setProfile((p) => ({ ...p, leadMagnetTitle: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              {/* Day-1 Subscriber Capture Tracker */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Captured Subscribers ({subscribers.length})</span>
                  </span>
                  {subscribers.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportSubscribersCsv}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Export CSV
                    </button>
                  )}
                </div>

                <form onSubmit={handleAddSubscriber} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Add lead email (e.g., founder@agency.com)"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Landing Page Lead Magnet">Landing Page</option>
                    <option value="Gumroad Free Sample">Gumroad Free Sample</option>
                    <option value="LinkedIn / X Carousel">Social Carousel</option>
                    <option value="Etsy Buyer Bonus">Etsy Buyer Bonus</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Capture Lead</span>
                  </button>
                </form>

                {subscribers.length > 0 && (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                          <th className="py-2 px-3 font-semibold">Email</th>
                          <th className="py-2 px-3 font-semibold">Source</th>
                          <th className="py-2 px-3 font-semibold">Date</th>
                          <th className="py-2 px-3 text-right font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {subscribers.map((sub) => (
                          <tr key={sub.id}>
                            <td className="py-2 px-3 font-mono text-slate-900 dark:text-white">{sub.email}</td>
                            <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{sub.source}</td>
                            <td className="py-2 px-3 font-mono tabular-nums text-slate-500">{sub.joinedAt}</td>
                            <td className="py-2 px-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setSubscribers((prev) => prev.filter((s) => s.id !== sub.id))
                                }
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                                aria-label={`Remove ${sub.email}`}
                              >
                                <Trash2 className="w-3.5 h-3.5 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-[11px] leading-relaxed max-h-56 overflow-auto">
                {landingPageHtml}
              </pre>
            </div>
          )}

          {activeChannel === 'affiliate' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Affiliate Program Builder ({profile.affiliateRate}% Commission)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      affiliateKitText,
                      'affiliate-kit',
                      '30% Affiliate Partner Kit',
                      'p3-affiliate'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'affiliate-kit' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'affiliate-kit' ? 'Copied Kit' : 'Copy Affiliate Kit'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>Commission %</span>
                    <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {profile.affiliateRate}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={50}
                    value={profile.affiliateRate}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, affiliateRate: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>Active Partners</span>
                    <span className="font-mono tabular-nums">{profile.affiliatePartnerCount}</span>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={150}
                    value={profile.affiliatePartnerCount}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, affiliatePartnerCount: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>Sales/Partner/Mo</span>
                    <span className="font-mono tabular-nums">{profile.avgSalesPerPartner}</span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={30}
                    value={profile.avgSalesPerPartner}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, avgSalesPerPartner: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500">Gross Affiliate Sales</div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    ${affiliateMonthlyRevenue.toLocaleString()}/mo
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Partner Payouts</div>
                  <div className="text-base font-bold font-mono tabular-nums text-amber-600">
                    ${Math.round(affiliateMonthlyPayout).toLocaleString()}/mo
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Your Net Profit</div>
                  <div className="text-base font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    ${Math.round(affiliateNetToCreator).toLocaleString()}/mo
                  </div>
                </div>
              </div>

              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {affiliateKitText}
              </pre>
            </div>
          )}

          {activeChannel === 'promptbase' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  PromptBase Feeder Strategy & LemonSqueezy MoR Mirror
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(promptBaseAndLemonCopy, 'pb-ls', 'PromptBase & LemonSqueezy Plan')
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'pb-ls' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'pb-ls' ? 'Copied' : 'Copy Strategy'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {promptBaseAndLemonCopy}
              </pre>
            </>
          )}
        </div>

        {/* Right: Live 6-Channel Revenue Mix Simulator */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              6-Channel Revenue Simulator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Adjust monthly sales per platform to model your $3K–$8K+/mo combined run-rate.
            </p>
          </div>

          <div className="space-y-3">
            {(
              [
                { key: 'gumroad', label: `Gumroad ($${profile.v2Price})`, max: 200 },
                { key: 'etsy', label: `Etsy Digital ($${profile.corePrice})`, max: 150 },
                { key: 'appsumoMonthlyAvg', label: `AppSumo LTD ($${profile.v2Price})`, max: 250 },
                { key: 'ownSite', label: `Own Site Lifetime ($${profile.lifetimePrice})`, max: 100 },
                { key: 'lemonSqueezy', label: `LemonSqueezy ($${profile.v2Price})`, max: 150 },
                { key: 'promptbase', label: 'PromptBase Singles ($6)', max: 200 },
              ] as const
            ).map((row) => (
              <div key={row.key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{row.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {channelMonthlySales[row.key]} sales/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={row.max}
                  value={channelMonthlySales[row.key]}
                  onChange={(e) =>
                    setChannelMonthlySales((prev) => ({
                      ...prev,
                      [row.key]: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Direct Channels Subtotal</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                ${Math.round(combinedMonthly - affiliateNetToCreator).toLocaleString()}/mo
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Net Affiliate Channel</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                +${Math.round(affiliateNetToCreator).toLocaleString()}/mo
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-baseline">
              <span className="font-bold text-slate-900 dark:text-white">Annualized Total</span>
              <span className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                ${Math.round(combinedMonthly * 12).toLocaleString()}/yr
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {combinedMonthly * 12 >= 50000
                ? 'Exceeds $50,000/yr strategic target across diversified platforms.'
                : `$${Math.round(50000 - combinedMonthly * 12).toLocaleString()} away from the $50,000/yr target.`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
