import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  FolderDown,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  TestTube2,
  Wand2,
  WrapText,
  AlertCircle,
} from 'lucide-react';
import {
  CodeUpgradeMode,
  CodeUpgradeResult,
  upgradeGeneratedCode,
} from '../utils/api';

export interface GeneratedCodeFile {
  id: string;
  filename: string;
  language: string;
  content: string;
  description?: string;
}

export interface CodeOutputWorkbenchProps {
  title: string;
  framework: string;
  files: GeneratedCodeFile[];
  installCommand?: string;
  onCopy: (text: string, label: string) => void;
  defaultConvertTarget?: string;
  resetKey?: string;
  extraHeaderActions?: React.ReactNode;
}

export const CodeOutputWorkbench: React.FC<CodeOutputWorkbenchProps> = ({
  title,
  framework,
  files,
  installCommand,
  onCopy,
  defaultConvertTarget,
  resetKey,
  extraHeaderActions,
}) => {
  const [activeFileId, setActiveFileId] = useState<string>(files[0]?.id || 'main');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [wrapLines, setWrapLines] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // AI Upgrade state
  const [customInstruction, setCustomInstruction] = useState('');
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [activeUpgradeMode, setActiveUpgradeMode] = useState<CodeUpgradeMode | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiUpgrade, setAiUpgrade] = useState<{
    result: CodeUpgradeResult;
    model: string;
    mode: CodeUpgradeMode;
  } | null>(null);

  // Reset AI overlay when studio configuration key changes
  useEffect(() => {
    setAiUpgrade(null);
    setAiError(null);
  }, [resetKey]);

  // Merge base files with AI upgraded overrides when present
  const effectiveFiles = useMemo<GeneratedCodeFile[]>(() => {
    if (!aiUpgrade) return files;
    const { result } = aiUpgrade;
    const primary = files[0];
    if (!primary) return files;

    const updated: GeneratedCodeFile[] = files.map((file, idx) => {
      if (idx === 0) {
        return {
          ...file,
          filename: result.filename || file.filename,
          language: result.language || file.language,
          content: result.upgradedCode || file.content,
          description: `AI upgraded (${aiUpgrade.mode})`,
        };
      }
      if (file.id === 'tests' && result.unitTestCode?.trim()) {
        return {
          ...file,
          filename:
            result.language?.toLowerCase().includes('typescript') ||
            result.filename?.endsWith('.ts')
              ? 'agent.test.ts'
              : 'test_pipeline.py',
          language:
            result.language?.toLowerCase().includes('typescript') ||
            result.filename?.endsWith('.ts')
              ? 'typescript'
              : 'python',
          content: result.unitTestCode,
          description: 'AI-generated unit test suite',
        };
      }
      if (file.id === 'deps' && result.dependencies?.length > 0) {
        const isTs =
          result.language?.toLowerCase().includes('typescript') ||
          result.filename?.endsWith('.ts');
        return {
          ...file,
          filename: isTs ? 'package.json' : 'requirements.txt',
          language: isTs ? 'json' : 'text',
          content: isTs
            ? JSON.stringify(
                {
                  name: 'promptos-upgraded-service',
                  version: '1.0.0',
                  type: 'module',
                  scripts: {
                    dev: 'tsx watch index.ts',
                    test: 'vitest run',
                  },
                  dependencies: Object.fromEntries(
                    result.dependencies.map((d) => {
                      const [pkg, ver] = d.split('@').filter(Boolean);
                      const normalized = d.startsWith('@')
                        ? `@${pkg}`
                        : d.split(/[=<>~]/)[0].trim();
                      return [normalized, ver || 'latest'];
                    })
                  ),
                },
                null,
                2
              )
            : result.dependencies.join('\n'),
        };
      }
      if (file.id === 'env' && result.envVars?.length > 0) {
        return {
          ...file,
          content:
            '# Copy to .env and populate with your real credentials\n' +
            result.envVars
              .map((v) => (v.includes('=') ? v : `${v}=your_${v.toLowerCase()}_here`))
              .join('\n'),
        };
      }
      return file;
    });

    // If AI produced unit tests and no 'tests' tab existed, append one
    if (result.unitTestCode?.trim() && !updated.some((f) => f.id === 'tests')) {
      const isTs =
        result.language?.toLowerCase().includes('typescript') ||
        result.filename?.endsWith('.ts');
      updated.push({
        id: 'tests',
        filename: isTs ? 'index.test.ts' : 'test_main.py',
        language: isTs ? 'typescript' : 'python',
        content: result.unitTestCode,
        description: 'AI-generated unit test suite',
      });
    }

    return updated;
  }, [files, aiUpgrade]);

  // Keep activeFileId valid when tabs change
  useEffect(() => {
    if (!effectiveFiles.some((f) => f.id === activeFileId)) {
      setActiveFileId(effectiveFiles[0]?.id || 'main');
    }
  }, [effectiveFiles, activeFileId]);

  const activeFile =
    effectiveFiles.find((f) => f.id === activeFileId) || effectiveFiles[0];

  const primaryFile = effectiveFiles[0];
  const isPrimaryPython =
    primaryFile?.language.toLowerCase().includes('py') ||
    primaryFile?.filename.endsWith('.py');

  const computedConvertTarget =
    defaultConvertTarget ||
    (isPrimaryPython ? 'TypeScript (Node.js ESM)' : 'Python 3.12');

  const lines = useMemo(
    () => (activeFile?.content || '').split('\n'),
    [activeFile?.content]
  );

  const matchCount = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q || !activeFile?.content) return 0;
    return lines.filter((line) => line.toLowerCase().includes(q)).length;
  }, [searchTerm, lines, activeFile?.content]);

  const triggerCopy = (text: string, label: string, key: string) => {
    onCopy(text, label);
    setCopiedId(key);
    setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2000);
  };

  const handleDownloadSingle = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBundleScript = () => {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'promptos-project';

    const scriptLines: string[] = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      '',
      `# PromptOS MegaKit — Production Project Scaffold (${framework})`,
      `PROJECT_DIR="${slug}"`,
      'mkdir -p "$PROJECT_DIR"',
      'cd "$PROJECT_DIR"',
      '',
    ];

    for (const file of effectiveFiles) {
      const marker = `PROMPTOS_EOF_${file.id.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
      const dirPart = file.filename.includes('/')
        ? file.filename.slice(0, file.filename.lastIndexOf('/'))
        : '';
      if (dirPart) {
        scriptLines.push(`mkdir -p "${dirPart}"`);
      }
      scriptLines.push(`cat <<'${marker}' > "${file.filename}"`);
      scriptLines.push(file.content);
      scriptLines.push(marker);
      scriptLines.push('');
    }

    scriptLines.push('echo "Scaffolded files in ./$PROJECT_DIR:"');
    scriptLines.push('ls -la');
    if (installCommand) {
      scriptLines.push(`echo "Next step: ${installCommand}"`);
    }

    const blob = new Blob([scriptLines.join('\n')], {
      type: 'text/x-shellscript;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scaffold_${slug}.sh`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runAiUpgrade = async (mode: CodeUpgradeMode) => {
    if (!primaryFile?.content.trim()) return;
    if (mode === 'custom' && !customInstruction.trim()) return;

    setIsUpgrading(true);
    setActiveUpgradeMode(mode);
    setAiError(null);

    try {
      const response = await upgradeGeneratedCode({
        code: primaryFile.content,
        language: primaryFile.language,
        framework,
        mode,
        targetLanguage: mode === 'convert' ? computedConvertTarget : undefined,
        customInstruction: mode === 'custom' ? customInstruction.trim() : undefined,
        filename: primaryFile.filename,
      });

      setAiUpgrade({
        result: response.result,
        model: response.model,
        mode,
      });

      if (mode === 'tests') {
        setActiveFileId('tests');
      } else {
        setActiveFileId(primaryFile.id);
      }
    } catch (err: any) {
      setAiError(err?.message || 'AI code upgrade failed. Please try again.');
    } finally {
      setIsUpgrading(false);
      setActiveUpgradeMode(null);
    }
  };

  if (!activeFile) return null;

  const activeInstallCmd = useMemo(() => {
    if (aiUpgrade?.result.dependencies?.length) {
      const isTs =
        aiUpgrade.result.language?.toLowerCase().includes('typescript') ||
        aiUpgrade.result.filename?.endsWith('.ts');
      return isTs
        ? `npm install ${aiUpgrade.result.dependencies.join(' ')}`
        : `pip install ${aiUpgrade.result.dependencies.join(' ')}`;
    }
    return installCommand;
  }, [aiUpgrade, installCommand]);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Top Workbench Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/80">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {title}
            </h3>
            {aiUpgrade && (
              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                · AI Upgraded ({aiUpgrade.model})
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {framework} · {effectiveFiles.length} files · {lines.length} lines in {activeFile.filename}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {extraHeaderActions}

          <button
            type="button"
            onClick={() =>
              triggerCopy(
                activeFile.content,
                `${title} (${activeFile.filename})`,
                'copy-file'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {copiedId === 'copy-file' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedId === 'copy-file' ? 'Copied' : 'Copy File'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSingle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>

          {effectiveFiles.length > 1 && (
            <button
              type="button"
              onClick={handleDownloadBundleScript}
              title="Download an executable shell script that scaffolds all project files"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <FolderDown className="w-3.5 h-3.5" />
              <span>Export Bundle (.sh)</span>
            </button>
          )}
        </div>
      </div>

      {/* AI Code Architect Action Strip */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mr-1 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            AI Code Architect
          </span>

          <button
            type="button"
            disabled={isUpgrading}
            onClick={() => runAiUpgrade('harden')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-orange-400 dark:hover:border-orange-500 text-slate-800 dark:text-slate-100 text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isUpgrading && activeUpgradeMode === 'harden' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            <span>Harden for Prod</span>
          </button>

          <button
            type="button"
            disabled={isUpgrading}
            onClick={() => runAiUpgrade('convert')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-orange-400 dark:hover:border-orange-500 text-slate-800 dark:text-slate-100 text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isUpgrading && activeUpgradeMode === 'convert' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            )}
            <span>Convert to {computedConvertTarget}</span>
          </button>

          <button
            type="button"
            disabled={isUpgrading}
            onClick={() => runAiUpgrade('tests')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-orange-400 dark:hover:border-orange-500 text-slate-800 dark:text-slate-100 text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isUpgrading && activeUpgradeMode === 'tests' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
            ) : (
              <TestTube2 className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
            )}
            <span>Generate Unit Tests</span>
          </button>

          {aiUpgrade && (
            <button
              type="button"
              onClick={() => {
                setAiUpgrade(null);
                setAiError(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Base</span>
            </button>
          )}
        </div>

        {/* Custom Refactor Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAiUpgrade('custom');
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Wand2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="Custom AI upgrade: e.g., Wrap in FastAPI endpoint, add Redis caching, OpenTelemetry tracing, or streaming SSE..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="submit"
            disabled={isUpgrading || !customInstruction.trim()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-500 text-white text-xs font-medium transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            {isUpgrading && activeUpgradeMode === 'custom' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Apply AI Refactor</span>
          </button>
        </form>

        {aiError && (
          <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {aiUpgrade && (
          <div className="px-3 py-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/70 space-y-1.5">
            <div className="text-xs font-medium text-emerald-900 dark:text-emerald-200">
              {aiUpgrade.result.summary}
            </div>
            {aiUpgrade.result.changesMade?.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-emerald-800 dark:text-emerald-300 list-disc pl-4">
                {aiUpgrade.result.changesMade.slice(0, 6).map((change, idx) => (
                  <li key={idx}>{change}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* File Tabs + Viewer Controls */}
      <div className="px-3 py-2 bg-[#161b22] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {effectiveFiles.map((file) => {
            const isActive = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveFileId(file.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span>{file.filename}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {showSearch && (
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-md px-2 py-1">
              <Search className="w-3 h-3 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Find in file..."
                className="bg-transparent text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none w-32"
              />
              {searchTerm.trim() && (
                <span className="text-[10px] text-orange-400 tabular-nums whitespace-nowrap">
                  {matchCount} lines
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            title="Search in file"
            className={`p-1.5 rounded-md text-xs transition-colors ${
              showSearch
                ? 'bg-slate-800 text-orange-400'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setWrapLines((prev) => !prev)}
            title="Toggle line wrap"
            className={`p-1.5 rounded-md text-xs transition-colors ${
              wrapLines
                ? 'bg-slate-800 text-orange-400'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <WrapText className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowLineNumbers((prev) => !prev)}
            title="Toggle line numbers"
            className={`px-2 py-1 rounded-md text-[11px] font-mono transition-colors ${
              showLineNumbers
                ? 'bg-slate-800 text-slate-200'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            #
          </button>
        </div>
      </div>

      {/* Code Viewport */}
      <div className="bg-[#0d1117] text-slate-100 font-mono text-xs leading-6 max-h-[540px] overflow-auto">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const isMatch =
                searchTerm.trim().length > 0 &&
                line.toLowerCase().includes(searchTerm.trim().toLowerCase());
              return (
                <tr
                  key={idx}
                  className={isMatch ? 'bg-orange-500/20' : 'hover:bg-slate-800/40'}
                >
                  {showLineNumbers && (
                    <td className="select-none text-right pr-3 pl-3 py-0 text-slate-500 border-r border-slate-800/80 w-10 align-top tabular-nums">
                      {idx + 1}
                    </td>
                  )}
                  <td
                    className={`pl-4 pr-4 py-0 text-slate-100 ${
                      wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                    }`}
                  >
                    {line || ' '}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Quick Install & Metadata Bar */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="font-mono text-slate-700 dark:text-slate-300">
            {activeFile.filename}
          </span>
          <span>·</span>
          <span className="uppercase">{activeFile.language}</span>
          <span>·</span>
          <span>{activeFile.content.length.toLocaleString()} chars</span>
          {activeFile.description && (
            <>
              <span>·</span>
              <span>{activeFile.description}</span>
            </>
          )}
        </div>

        {activeInstallCmd && (
          <div className="flex items-center gap-2 max-w-full">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 text-slate-200 font-mono text-[11px] truncate max-w-[360px]">
              <Terminal className="w-3 h-3 text-orange-400 shrink-0" />
              <span className="truncate">{activeInstallCmd}</span>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerCopy(activeInstallCmd, 'Install Command', 'copy-install')
              }
              className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
            >
              {copiedId === 'copy-install' ? 'Copied!' : 'Copy cmd'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
