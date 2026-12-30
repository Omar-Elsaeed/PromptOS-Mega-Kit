import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Download,
  Loader2,
  Mail,
  Layers,
  Trash2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { NICHES_LIST, getNicheMeta } from '../../data/niches';
import { PROMPTS_PER_NICHE } from '../../data/libraryExpansion150k';
import { generateWeeklyGepaDrop, WeeklyDropSpec } from '../../utils/api';
import { buildGEPAPrompt, getPromptByIndex } from '../../utils/promptGenerators';
import { triggerFileDownload } from '../../utils/promptExporters';

interface ReleaseDropRecord {
  id: string;
  weekNumber: number;
  versionLabel: string;
  priceUsd: number;
  upgradePriceUsd: number;
  lifetimePriceUsd: number;
  niche: string;
  createdAt: string;
  source: 'ai' | 'catalog';
  drop: WeeklyDropSpec;
}

interface NicheExpansionPathProps {
  onCopy: (text: string, title: string) => void;
  onMarkChecklistItem?: (id: string) => void;
}

const STORAGE_KEY_RELEASES = 'promptos_path2_weekly_releases_v1';

const VERSION_PRESETS = [
  { label: 'v2.0 Expansion', price: 47, upgradePrice: 10, lifetime: 97 },
  { label: 'v3.0 Pro Edition', price: 57, upgradePrice: 10, lifetime: 97 },
  { label: 'v4.0 Enterprise Drop', price: 67, upgradePrice: 10, lifetime: 97 },
  { label: 'Lifetime All-Access Vault', price: 97, upgradePrice: 20, lifetime: 97 },
];

export const NicheExpansionPath: React.FC<NicheExpansionPathProps> = ({
  onCopy,
  onMarkChecklistItem,
}) => {
  const [nicheSearch, setNicheSearch] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('Arabic & MENA Creator Economy');
  const [weekNumber, setWeekNumber] = useState<number>(1);
  const [versionIdx, setVersionIdx] = useState<number>(0);
  const [focusTheme, setFocusTheme] = useState(
    'Client acquisition, high-ticket offer packaging, and daily workflow automation'
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [emailTab, setEmailTab] = useState<'upgrade' | 'launch' | 'closing'>('upgrade');

  const [releases, setReleases] = useState<ReleaseDropRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RELEASES);
      if (saved) return JSON.parse(saved);
    } catch {
      // default
    }
    return [];
  });

  const [selectedReleaseId, setSelectedReleaseId] = useState<string | null>(() => {
    return releases[0]?.id ?? null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RELEASES, JSON.stringify(releases.slice(0, 30)));
    } catch {
      // ignore
    }
  }, [releases]);

  const activeRelease = useMemo(() => {
    if (releases.length === 0) return null;
    return releases.find((r) => r.id === selectedReleaseId) || releases[0];
  }, [releases, selectedReleaseId]);

  const filteredNiches = useMemo(() => {
    const q = nicheSearch.trim().toLowerCase();
    if (!q) return NICHES_LIST;
    return NICHES_LIST.filter((n) => n.toLowerCase().includes(q));
  }, [nicheSearch]);

  const activeVersion = VERSION_PRESETS[versionIdx];

  const handleGenerateAiDrop = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const { drop } = await generateWeeklyGepaDrop({
        niche: selectedNiche,
        versionLabel: activeVersion.label,
        focusTheme,
        weekNumber,
      });

      const record: ReleaseDropRecord = {
        id: `rel-${Date.now()}`,
        weekNumber,
        versionLabel: activeVersion.label,
        priceUsd: activeVersion.price,
        upgradePriceUsd: activeVersion.upgradePrice,
        lifetimePriceUsd: activeVersion.lifetime,
        niche: selectedNiche,
        createdAt: new Date().toLocaleDateString(),
        source: 'ai',
        drop,
      };

      setReleases((prev) => [record, ...prev]);
      setSelectedReleaseId(record.id);
      setWeekNumber((w) => w + 1);
      onMarkChecklistItem?.('p2-gepa');
      onMarkChecklistItem?.('p2-versions');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate weekly GEPA drop.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCurateFromVault = () => {
    const nicheIndex = Math.max(0, NICHES_LIST.indexOf(selectedNiche));
    const weekOffset = ((Math.max(1, weekNumber) - 1) * 10) % Math.max(1, PROMPTS_PER_NICHE - 10);
    const baseIdx = nicheIndex * PROMPTS_PER_NICHE + weekOffset;
    const nicheItems = Array.from({ length: 10 }, (_, idx) => getPromptByIndex(baseIdx + idx));
    const meta = getNicheMeta(selectedNiche);
    const prompts = nicheItems.map((item, i) => ({
      title: item.title,
      role: item.role || meta.roles[i % meta.roles.length],
      difficulty: item.difficulty,
      category: item.sectionName || 'GEPA Expansion',
      gepaPrompt: buildGEPAPrompt(item.title, selectedNiche, item.role, item.difficulty),
    }));

    const record: ReleaseDropRecord = {
      id: `rel-${Date.now()}`,
      weekNumber,
      versionLabel: activeVersion.label,
      priceUsd: activeVersion.price,
      upgradePriceUsd: activeVersion.upgradePrice,
      lifetimePriceUsd: activeVersion.lifetime,
      niche: selectedNiche,
      createdAt: new Date().toLocaleDateString(),
      source: 'catalog',
      drop: {
        dropHeadline: `Week ${weekNumber} ${selectedNiche} — 10 GEPA Expansion Pack (${activeVersion.label})`,
        changelogSummary: `Curated 10 production GEPA 6-Block prompts covering ${selectedNiche} roles (${meta.roles.slice(0, 3).join(', ')}) for ${activeVersion.label}.`,
        prompts,
      },
    };

    setReleases((prev) => [record, ...prev]);
    setSelectedReleaseId(record.id);
    setWeekNumber((w) => w + 1);
    onMarkChecklistItem?.('p2-gepa');
    onMarkChecklistItem?.('p2-versions');
  };

  const handleCopyText = (text: string, key: string, label: string) => {
    onCopy(text, label);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleExportReleaseMd = (rec: ReleaseDropRecord) => {
    const md = [
      `# ${rec.drop.dropHeadline}`,
      `Release: **${rec.versionLabel}** ($${rec.priceUsd} | $${rec.upgradePriceUsd} existing buyer upgrade | $${rec.lifetimePriceUsd} Lifetime)`,
      `Niche: ${rec.niche} | Week ${rec.weekNumber} | Date: ${rec.createdAt}`,
      '',
      '## Release Notes',
      rec.drop.changelogSummary,
      '',
      ...rec.drop.prompts.map(
        (p, idx) =>
          `## ${idx + 1}. ${p.title}\n- **Role:** ${p.role}\n- **Category:** ${p.category}\n- **Difficulty:** ${p.difficulty}\n\n\`\`\`markdown\n${p.gepaPrompt}\n\`\`\`\n`
      ),
    ].join('\n');

    const slug = `${rec.versionLabel}-${rec.niche}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerFileDownload(md, `${slug}-week-${rec.weekNumber}.md`, 'text/markdown;charset=utf-8');
    onMarkChecklistItem?.('p2-lifetime');
  };

  const handleExportReleaseJson = (rec: ReleaseDropRecord) => {
    const slug = `${rec.versionLabel}-${rec.niche}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerFileDownload(
      JSON.stringify(rec, null, 2),
      `${slug}-week-${rec.weekNumber}.json`,
      'application/json;charset=utf-8'
    );
  };

  // Announcement Email Templates tied to the active release
  const announcementEmails = useMemo(() => {
    const rec = activeRelease;
    const nicheName = rec?.niche || selectedNiche;
    const ver = rec?.versionLabel || activeVersion.label;
    const price = rec?.priceUsd || activeVersion.price;
    const upg = rec?.upgradePriceUsd || activeVersion.upgradePrice;
    const lt = rec?.lifetimePriceUsd || activeVersion.lifetime;
    const sampleTitles = (rec?.drop.prompts || [])
      .slice(0, 4)
      .map((p, i) => `${i + 1}. ${p.title} (${p.role})`)
      .join('\n');

    return {
      upgrade: {
        subject: `[${ver} Live] Upgrade for $${upg}: 10 new ${nicheName} GEPA prompts`,
        body: `Hi [First Name],

Thank you for being an early PromptOS buyer.

We just shipped ${ver} with 10 brand-new GEPA 6-Block prompts built specifically for ${nicheName}:

${sampleTitles || `1. High-ROI ${nicheName} Strategy System\n2. Client Delivery & QA Pipeline\n3. Automated Outreach & Offer Architect\n4. Executive Reporting & Metric Audit`}
...plus 6 additional production workflows ready to paste into Claude, Gemini, or ChatGPT.

Because you already own a previous version, you do NOT need to pay the full $${price} price.

→ Grab the ${ver} Upgrade Pass for $${upg}: [YOUR_UPGRADE_LINK]
→ Or lock in Lifetime Access (every future weekly drop included forever) for $${lt}: [YOUR_LIFETIME_LINK]

Reply with the niche you want us to ship next Friday.

Best,
[Your Name]`,
      },
      launch: {
        subject: `Just dropped: ${ver} for ${nicheName} (10 new GEPA systems)`,
        body: `Hi [First Name],

Most prompt packs stay frozen the day you buy them. PromptOS compounds every single week.

Today we released ${ver} featuring 10 brand-new GEPA 6-Block prompts engineered for ${nicheName}:

${sampleTitles || `1. Full-funnel ${nicheName} execution kit\n2. Zero-fluff SOP & client deliverable prompts\n3. Conversion copy & campaign systems`}

Every prompt includes explicit Role, Context Variables, Constraints, and Verification Outputs so you skip the generic AI fluff.

Pricing for this release:
• ${ver} Single Release: $${price}
• Lifetime Vault (all past + every weekly expansion drop): $${lt}

→ Get instant access here: [YOUR_CHECKOUT_LINK]

Note: When v3 ships next month, single-release pricing steps up by $10.

Best,
[Your Name]`,
      },
      closing: {
        subject: `48 hours left before ${ver} price increases`,
        body: `Hi [First Name],

Quick heads-up: in 48 hours we close the launch window for ${ver} (${nicheName} Expansion) and move pricing to the next release tier.

If you want:
- The 10 new ${nicheName} GEPA 6-Block prompts from Week ${rec?.weekNumber || weekNumber}
- Full access to our 300-niche master architecture
- Free future weekly drops (with the $${lt} Lifetime tier)

Lock in your access before the timer expires:
→ [YOUR_CHECKOUT_LINK]

See you inside,
[Your Name]`,
      },
    };
  }, [activeRelease, selectedNiche, activeVersion, weekNumber]);

  const totalExpansionPrompts = releases.reduce((acc, r) => acc + r.drop.prompts.length, 0);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-orange-700 dark:text-orange-400">
            Path 02 · Month 1–2 · Zero Dependencies — Start Today
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Niche Expansion Engine & Weekly Release Packager
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Ship 10 new GEPA prompts per niche every week so each version update becomes a new sales event ($47 v2, $57 v3, $97 Lifetime, $10 buyer upgrades).
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 text-right">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Releases Built</div>
            <div className="text-xl font-bold font-mono tabular-nums text-orange-600 dark:text-orange-400">
              {releases.length} drops
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">New Prompts Packaged</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {totalExpansionPrompts.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Ladder Reference Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Compounding Version Pricing Ladder
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select a tier below to configure your next release
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {VERSION_PRESETS.map((preset, idx) => {
            const active = versionIdx === idx;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setVersionIdx(idx)}
                className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-orange-500 bg-orange-50/60 dark:bg-orange-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {preset.label}
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  ${preset.price}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Existing buyers: <span className="font-mono font-semibold text-orange-700 dark:text-orange-400">${preset.upgradePrice}</span> · Lifetime ${preset.lifetime}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Weekly 10-GEPA Drop Builder */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Weekly 10-Prompt GEPA Drop Builder
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Niche ({NICHES_LIST.length} available)
            </label>
            <input
              type="text"
              value={nicheSearch}
              onChange={(e) => setNicheSearch(e.target.value)}
              placeholder="Filter niches..."
              className="w-full px-3 py-2 mb-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
            />
            <select
              value={selectedNiche}
              onChange={(e) => setSelectedNiche(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
            >
              {filteredNiches.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Drop Week #
              </label>
              <input
                type="number"
                min={1}
                max={52}
                value={weekNumber}
                onChange={(e) => setWeekNumber(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Release Price
              </label>
              <div className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs font-mono tabular-nums text-slate-900 dark:text-white">
                {activeVersion.label} · ${activeVersion.price}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Weekly Focus Theme
            </label>
            <textarea
              rows={2}
              value={focusTheme}
              onChange={(e) => setFocusTheme(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handleGenerateAiDrop}
              disabled={isGenerating}
              className="w-full py-2.5 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isGenerating ? 'Synthesizing 10 GEPA Prompts...' : 'Generate 10 New GEPA Prompts with AI'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCurateFromVault}
              disabled={isGenerating}
              className="w-full py-2 px-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Instant-Package 10 Prompts from 150K Vault</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Release Ledger */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>Release History Ledger ({releases.length})</span>
            </div>

            {releases.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No weekly drops created yet. Generate your first 10-prompt drop above to populate your version history.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
                {releases.map((rel) => {
                  const isSelected = activeRelease?.id === rel.id;
                  return (
                    <div
                      key={rel.id}
                      className={`py-2 px-2 rounded-lg flex items-center justify-between gap-2 text-xs ${
                        isSelected ? 'bg-orange-50/70 dark:bg-orange-950/30' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedReleaseId(rel.id)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="font-semibold text-slate-900 dark:text-white truncate">
                          Week {rel.weekNumber} · {rel.niche}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {rel.versionLabel} · ${rel.priceUsd} · {rel.drop.prompts.length} prompts
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setReleases((prev) => prev.filter((item) => item.id !== rel.id))
                        }
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label={`Delete week ${rel.weekNumber} release`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Packaged Release Output + Email Broadcast Builder */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Drop Inspector */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeRelease ? activeRelease.drop.dropHeadline : 'Weekly Release Pack Preview'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeRelease
                    ? `${activeRelease.versionLabel} · $${activeRelease.priceUsd} retail · $${activeRelease.upgradePriceUsd} buyer upgrade · ${activeRelease.drop.prompts.length} GEPA prompts`
                    : 'Generate or package a 10-prompt weekly drop to inspect and export.'}
                </p>
              </div>

              {activeRelease && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportReleaseMd(activeRelease)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export .md Pack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportReleaseJson(activeRelease)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    JSON
                  </button>
                </div>
              )}
            </div>

            {isGenerating ? (
              <div className="space-y-3 py-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-24 rounded-lg bg-slate-100 dark:bg-slate-800/50 animate-pulse"
                  />
                ))}
              </div>
            ) : !activeRelease ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Select any of the 300 niches on the left and click <strong>Generate 10 New GEPA Prompts</strong> or <strong>Instant-Package 10 Prompts</strong>.
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 divide-y divide-slate-200 dark:divide-slate-800">
                {activeRelease.drop.prompts.map((p, idx) => {
                  const key = `${activeRelease.id}-${idx}`;
                  return (
                    <div key={key} className="pt-3 first:pt-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {String(idx + 1).padStart(2, '0')} · {p.role} · {p.category} · {p.difficulty}
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                            {p.title}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText(p.gepaPrompt, key, p.title)}
                          className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {copiedKey === key ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedKey === key ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-44 overflow-y-auto">
                        {p.gepaPrompt}
                      </pre>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Email List Version Announcement Broadcast Builder */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orange-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Version Announcement Email Sequence
                </h3>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(
                  [
                    { id: 'upgrade', label: '$10 Buyer Upgrade' },
                    { id: 'launch', label: 'New Version Launch' },
                    { id: 'closing', label: '48h Closing' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setEmailTab(t.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      emailTab === t.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                  Subject: {announcementEmails[emailTab].subject}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const email = announcementEmails[emailTab];
                    handleCopyText(
                      `Subject: ${email.subject}\n\n${email.body}`,
                      `email-${emailTab}`,
                      `${emailTab} Announcement Email`
                    );
                    onMarkChecklistItem?.('p2-email');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiedKey === `email-${emailTab}` ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === `email-${emailTab}` ? 'Copied Email' : 'Copy Email'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-sans text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {announcementEmails[emailTab].body}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
