import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  Copy,
  Check,
  Download,
  Database,
  Users,
  Layers,
  Package,
  FileJson,
  FileText,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import {
  TOTAL_PROMPTS_150K,
  TOTAL_BATCHES,
  BATCH_SIZE,
  PROMPT_SECTIONS,
  PROFESSIONAL_ROLES,
  LIBRARY_SCHEMA_SPEC,
  UNDERSERVED_NICHES_14,
  buildMasterIndex,
} from '../data/libraryExpansion150k';
import { NICHES_LIST } from '../data/niches';
import { getBatchPrompts } from '../utils/promptGenerators';
import { triggerFileDownload } from '../utils/promptExporters';
import { PromptSectionId } from '../types';

interface MasterIndexModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopy: (text: string, title: string) => void;
  onSelectNiche?: (niche: string) => void;
  onSelectSection?: (section: PromptSectionId) => void;
}

export const MasterIndexModal: React.FC<MasterIndexModalProps> = ({
  isOpen,
  onClose,
  onCopy,
  onSelectNiche,
  onSelectSection,
}) => {
  const [activeTab, setActiveTab] = useState<'schema' | 'roles' | 'sections' | 'batches'>('batches');
  const [roleSearch, setRoleSearch] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<number>(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const masterIndex = useMemo(() => buildMasterIndex(NICHES_LIST), []);

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return masterIndex.roles;
    return masterIndex.roles.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.domainExpertise.toLowerCase().includes(q) ||
        r.niches.some((n) => n.toLowerCase().includes(q))
    );
  }, [masterIndex.roles, roleSearch]);

  const previewBatchPrompts = useMemo(() => {
    if (!isOpen || activeTab !== 'batches') return [];
    return getBatchPrompts(selectedBatch, false).slice(0, 12);
  }, [isOpen, activeTab, selectedBatch]);

  if (!isOpen) return null;

  const markCopied = (key: string) => {
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadMasterIndex = () => {
    const json = JSON.stringify(masterIndex, null, 2);
    triggerFileDownload(json, 'promptos-master-index-150k.json', 'application/json;charset=utf-8');
  };

  const handleCopyMasterIndex = () => {
    const json = JSON.stringify(masterIndex, null, 2);
    onCopy(json, 'Master Index (150,000 Prompts · 300 Niches · 20 Sections · 2,400+ Niche Roles)');
    markCopied('master');
  };

  const handleDownloadBatchJson = (batchNum: number) => {
    const batch = getBatchPrompts(batchNum, true);
    const payload = {
      schemaVersion: LIBRARY_SCHEMA_SPEC.version,
      batchNumber: batchNum,
      totalBatches: TOTAL_BATCHES,
      count: batch.length,
      idRange: `${batch[0].id}..${batch[batch.length - 1].id}`,
      prompts: batch,
    };
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      `promptos-batch-${String(batchNum).padStart(3, '0')}-${batch[0].id}-${batch[batch.length - 1].id}.json`,
      'application/json;charset=utf-8'
    );
  };

  const handleCopyBatchPreviewMd = (batchNum: number) => {
    const batch = getBatchPrompts(batchNum, true).slice(0, 25);
    const md = [
      `# PromptOS 150K — Batch ${batchNum} of ${TOTAL_BATCHES} (Preview: First 25 of ${BATCH_SIZE})`,
      `ID Range: \`${batch[0].id}\` – \`c${String(batchNum * BATCH_SIZE).padStart(6, '0')}\``,
      '',
      ...batch.map(
        (p) =>
          `## ${p.id} — ${p.title}\n- **Category:** ${p.category}\n- **Niche:** ${p.niche}\n- **Role:** ${p.role}\n- **Section:** ${p.sectionName}\n- **Difficulty:** ${p.difficulty}\n- **Tags:** ${(p.tags || []).join(', ')}\n\n\`\`\`markdown\n${p.prompt}\n\`\`\`\n`
      ),
    ].join('\n');
    onCopy(md, `Batch ${batchNum} Markdown Preview (25 prompts)`);
    markCopied(`batch-md-${batchNum}`);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const startId = `c${String((selectedBatch - 1) * BATCH_SIZE + 1).padStart(6, '0')}`;
  const endId = `c${String(selectedBatch * BATCH_SIZE).padStart(6, '0')}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Master Index and Sequential Batch Exporter"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#171514] rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-orange-50/80 via-white to-amber-50/40 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-black uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3 h-3" />
              <span>150,000-Prompt Master Architecture</span>
            </div>
            <h2 className="text-lg font-black text-slate-900">
              Master Index & Sequential Batch Exporter (150 Batches × 1,000)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {TOTAL_PROMPTS_150K.toLocaleString()} unique prompts · {NICHES_LIST.length} niches · {PROMPT_SECTIONS.length} structured sections · 2,400+ niche roles ({PROFESSIONAL_ROLES.length} core definitions)
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadMasterIndex}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Master Index (.json)</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close Master Index"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar bg-slate-50/70">
          {[
            { id: 'batches', label: `Sequential Batches (1–${TOTAL_BATCHES})`, icon: Package },
            { id: 'roles', label: `Professional Roles (${PROFESSIONAL_ROLES.length})`, icon: Users },
            { id: 'sections', label: `Organizational Sections (${PROMPT_SECTIONS.length})`, icon: Layers },
            { id: 'schema', label: 'Library Schema & Index JSON', icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'border-orange-600 text-orange-700 bg-white rounded-t-xl'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 1: SEQUENTIAL BATCHES */}
          {activeTab === 'batches' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-black text-slate-900">
                    Batch {selectedBatch} of {TOTAL_BATCHES} · IDs{' '}
                    <code className="px-1.5 py-0.5 rounded bg-white border border-orange-200 font-mono text-orange-700">
                      {startId}..{endId}
                    </code>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Each batch contains exactly <strong>1,000 unique, schema-valid prompts</strong> with full{' '}
                    <code>[Role] + [Task] + [Context Variables] + [Output Format] + [Constraints]</code> payloads ready for direct app import.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <select
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-orange-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                  >
                    {Array.from({ length: TOTAL_BATCHES }, (_, i) => i + 1).map((b) => {
                      const sId = `c${String((b - 1) * BATCH_SIZE + 1).padStart(6, '0')}`;
                      const eId = `c${String(b * BATCH_SIZE).padStart(6, '0')}`;
                      return (
                        <option key={b} value={b}>
                          Batch {b} ({sId}–{eId})
                        </option>
                      );
                    })}
                  </select>

                  <button
                    onClick={() => handleDownloadBatchJson(selectedBatch)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    <span>Export 1,000 JSON</span>
                  </button>

                  <button
                    onClick={() => handleCopyBatchPreviewMd(selectedBatch)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-slate-700 hover:text-orange-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === `batch-md-${selectedBatch}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-orange-600" />
                    )}
                    <span>Copy 25 .md</span>
                  </button>
                </div>
              </div>

              {/* Priority Underserved Niches Quick Jump */}
              <div className="space-y-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  14 Underserved Priority Niches (500 Unique Prompts Each = 7,000 Core Prompts · 8–10 Roles/Niche)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {UNDERSERVED_NICHES_14.map((niche) => (
                    <button
                      key={niche}
                      onClick={() => {
                        onSelectNiche?.(niche);
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-[11px] font-bold text-slate-700 hover:text-orange-700 transition-colors cursor-pointer"
                    >
                      {niche}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Batch {selectedBatch} Preview (Showing First 12 of 1,000)</span>
                  <span className="font-mono text-[11px] text-slate-500">{startId} – {endId}</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {previewBatchPrompts.map((p) => (
                    <div key={p.id} className="p-3 hover:bg-slate-50/70 flex items-start justify-between gap-3 text-xs">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 text-[10px]">
                            {p.id}
                          </span>
                          <span className="font-bold text-slate-900">{p.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[10.5px] text-slate-600">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-semibold">{p.niche}</span>
                          <span>·</span>
                          <span className="font-semibold text-indigo-700">{p.sectionName}</span>
                          <span>·</span>
                          <span>{p.role}</span>
                          <span>·</span>
                          <span className="font-semibold">{p.difficulty}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 120 ROLES */}
          {activeTab === 'roles' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                  placeholder="Filter 120 professional roles by title, domain expertise, or niche..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredRoles.map((r) => (
                  <div key={r.roleId} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700">
                            {r.roleId}
                          </span>
                          <h4 className="text-xs font-black text-slate-900">{r.title}</h4>
                        </div>
                        <div className="text-[11px] font-semibold text-orange-700 mt-0.5">{r.category}</div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">
                        ~{r.estimatedPromptCount.toLocaleString()} prompts
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{r.domainExpertise}</p>
                    <ul className="space-y-0.5 text-[10.5px] text-slate-600 list-disc pl-4">
                      {r.responsibilities.map((resp, idx) => (
                        <li key={idx}>{resp}</li>
                      ))}
                    </ul>
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      {r.niches.map((n) => (
                        <button
                          key={n}
                          onClick={() => {
                            onSelectNiche?.(n);
                            onClose();
                          }}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-orange-400 text-slate-700 hover:text-orange-700 cursor-pointer"
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: 15 SECTIONS */}
          {activeTab === 'sections' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PROMPT_SECTIONS.map((sec) => (
                <div key={sec.id} className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-2xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{sec.emoji}</span>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">{sec.name}</h4>
                        <div className="text-[10px] font-mono text-slate-500">
                          {sec.id} · {(NICHES_LIST.length * sec.intents.length).toLocaleString()} prompts
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onSelectSection?.(sec.id);
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Filter</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{sec.description}</p>
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Consistent Internal Structure
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {sec.structure.map((step, i) => (
                        <span
                          key={step}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                        >
                          {i + 1}. {step}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-[10.5px] text-slate-500 font-mono truncate">
                    Variables: {sec.contextVariables.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: SCHEMA SPEC */}
          {activeTab === 'schema' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-bold text-slate-700">
                  Canonical PromptOS 150K Library Schema & Master Index
                </div>
                <button
                  onClick={handleCopyMasterIndex}
                  className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 hover:bg-orange-100 text-orange-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'master' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'master' ? 'Copied Master Index!' : 'Copy Master Index JSON'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-900 text-orange-200 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-[460px]">
                {JSON.stringify(LIBRARY_SCHEMA_SPEC, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
