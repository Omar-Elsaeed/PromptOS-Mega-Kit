import type {
  DatasetCorrectionProposal,
  EvalLabSettings,
  EvaluationRecord,
  SavedRubric,
} from '../types/evalLab';

const RECORDS_KEY = 'promptos_eval_lab_records_v1';
const RUBRICS_KEY = 'promptos_eval_lab_rubrics_v1';
const SETTINGS_KEY = 'promptos_eval_lab_settings_v1';

export const DEFAULT_EVAL_SETTINGS: EvalLabSettings = {
  language: 'en',
  defaultReviewerName: '',
  defaultModelProvider: 'ChatGPT',
  defaultModelName: '',
  autoSaveEvaluations: true,
  minimizeStoredInputs: false,
};

export function createEvalId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadEvaluationRecords(): EvaluationRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEvaluationRecords(records: EvaluationRecord[]): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Failed to persist evaluation records to localStorage:', err);
  }
}

export function loadSavedRubrics(): SavedRubric[] {
  try {
    const raw = localStorage.getItem(RUBRICS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedRubrics(rubrics: SavedRubric[]): void {
  try {
    localStorage.setItem(RUBRICS_KEY, JSON.stringify(rubrics));
  } catch (err) {
    console.error('Failed to persist rubrics to localStorage:', err);
  }
}

export function loadEvalSettings(): EvalLabSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_EVAL_SETTINGS;
    return { ...DEFAULT_EVAL_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_EVAL_SETTINGS;
  }
}

export function saveEvalSettings(settings: EvalLabSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to persist eval lab settings:', err);
  }
}

export function sanitizeInputsForStorage(
  inputs: Record<string, unknown>,
  minimize: boolean
): Record<string, unknown> {
  if (!minimize) return inputs;
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(inputs)) {
    if (typeof val === 'string' && val.length > 240) {
      out[key] = `${val.slice(0, 240)}... [truncated for privacy — ${val.length} chars]`;
    } else {
      out[key] = val;
    }
  }
  return out;
}

export function clearAllEvalLabStorage(): void {
  try {
    localStorage.removeItem(RECORDS_KEY);
    localStorage.removeItem(RUBRICS_KEY);
  } catch (err) {
    console.error('Failed to clear eval lab storage:', err);
  }
}

// =========================================================================
// Deterministic Dataset Parsing & Structural Pre-Audit (JSONL / JSON / CSV)
// =========================================================================
export interface ParsedDatasetInfo {
  format: 'jsonl' | 'json' | 'csv' | 'unknown';
  records: Record<string, unknown>[];
  malformedLines: number[];
  duplicateGroups: number[][];
  missingFieldCounts: Record<string, number>;
  allKeys: string[];
  labelField: string | null;
  labelDistribution: Record<string, number>;
  emptyValueRecords: number[];
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current.trim());
  return result;
}

export function parseDatasetInput(rawText: string): ParsedDatasetInfo {
  const trimmed = rawText.trim();
  const emptyResult: ParsedDatasetInfo = {
    format: 'unknown',
    records: [],
    malformedLines: [],
    duplicateGroups: [],
    missingFieldCounts: {},
    allKeys: [],
    labelField: null,
    labelDistribution: {},
    emptyValueRecords: [],
  };

  if (!trimmed) return emptyResult;

  let format: ParsedDatasetInfo['format'] = 'unknown';
  const records: Record<string, unknown>[] = [];
  const malformedLines: number[] = [];

  // 1. Try JSON Array
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        format = 'json';
        arr.forEach((item, idx) => {
          if (item && typeof item === 'object' && !Array.isArray(item)) {
            records.push(item as Record<string, unknown>);
          } else {
            malformedLines.push(idx + 1);
          }
        });
      }
    } catch {
      // Fall through to JSONL
    }
  }

  // 2. Try JSONL (each non-empty line is a JSON object)
  if (format === 'unknown' && trimmed.startsWith('{')) {
    const lines = trimmed.split(/\r?\n/);
    format = 'jsonl';
    lines.forEach((line, idx) => {
      const clean = line.trim();
      if (!clean) return;
      try {
        const obj = JSON.parse(clean);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          records.push(obj as Record<string, unknown>);
        } else {
          malformedLines.push(idx + 1);
        }
      } catch {
        malformedLines.push(idx + 1);
      }
    });
  }

  // 3. Fallback to CSV
  if (format === 'unknown') {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length >= 2 && lines[0].includes(',')) {
      format = 'csv';
      const headers = parseCsvLine(lines[0]).map((h, i) => h || `column_${i + 1}`);
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (cols.length !== headers.length) {
          malformedLines.push(i + 1);
        }
        const row: Record<string, unknown> = {};
        headers.forEach((h, colIdx) => {
          row[h] = cols[colIdx] ?? '';
        });
        records.push(row);
      }
    }
  }

  // Deterministic structural checks
  const keySet = new Set<string>();
  records.forEach((rec) => Object.keys(rec).forEach((k) => keySet.add(k)));
  const allKeys = Array.from(keySet);

  const missingFieldCounts: Record<string, number> = {};
  const emptyValueRecords = new Set<number>();
  allKeys.forEach((k) => (missingFieldCounts[k] = 0));

  const seenFingerprints = new Map<string, number[]>();
  records.forEach((rec, idx) => {
    const normalized = JSON.stringify(
      Object.keys(rec)
        .sort()
        .reduce<Record<string, unknown>>((acc, k) => {
          acc[k] = rec[k];
          return acc;
        }, {})
    );
    const list = seenFingerprints.get(normalized) || [];
    list.push(idx);
    seenFingerprints.set(normalized, list);

    allKeys.forEach((k) => {
      const v = rec[k];
      if (v === undefined || v === null || (typeof v === 'string' && v.trim() === '')) {
        missingFieldCounts[k] = (missingFieldCounts[k] || 0) + 1;
        emptyValueRecords.add(idx);
      }
    });
  });

  const duplicateGroups = Array.from(seenFingerprints.values()).filter((group) => group.length > 1);

  // Detect label column for distribution analysis
  const candidateLabelFields = ['label', 'category', 'class', 'intent', 'sentiment', 'verdict', 'tag', 'classification'];
  const labelField =
    allKeys.find((k) => candidateLabelFields.includes(k.toLowerCase())) ||
    allKeys.find((k) => /label|class|category/i.test(k)) ||
    null;

  const labelDistribution: Record<string, number> = {};
  if (labelField) {
    records.forEach((rec) => {
      const raw = rec[labelField];
      const key = raw === undefined || raw === null || String(raw).trim() === '' ? '(missing)' : String(raw).trim();
      labelDistribution[key] = (labelDistribution[key] || 0) + 1;
    });
  }

  return {
    format,
    records,
    malformedLines,
    duplicateGroups,
    missingFieldCounts,
    allKeys,
    labelField,
    labelDistribution,
    emptyValueRecords: Array.from(emptyValueRecords),
  };
}

/**
 * Produces a NEW dataset copy with ONLY human-approved corrections applied.
 * Original records are never mutated in place.
 * Properly handles both 'update_field' edits and 'remove_record' removals.
 */
export function buildApprovedDatasetCopy(
  originalRecords: Record<string, unknown>[],
  corrections: DatasetCorrectionProposal[]
): Record<string, unknown>[] {
  const removedIndices = new Set<number>();
  const copy = originalRecords.map((rec) => ({ ...rec }));

  corrections
    .filter((c) => c.decision === 'approved')
    .forEach((c) => {
      if (c.recordIndex < 0 || c.recordIndex >= copy.length) return;
      const isRemoval =
        c.action === 'remove_record' ||
        (c.field === '_record' || c.field === 'record') &&
          /remove|delete|duplicate|drop/i.test(c.suggestedValue || '');
      if (isRemoval) {
        removedIndices.add(c.recordIndex);
      } else if (c.field && c.field !== '_record') {
        copy[c.recordIndex][c.field] = c.suggestedValue;
      }
    });

  return copy.filter((_, idx) => !removedIndices.has(idx));
}

export function serializeDatasetToCsv(records: Record<string, unknown>[]): string {
  if (records.length === 0) return '';
  const headers = Array.from(
    records.reduce((set, rec) => {
      Object.keys(rec).forEach((k) => set.add(k));
      return set;
    }, new Set<string>())
  );
  const escapeCell = (val: unknown): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [headers.map(escapeCell).join(',')];
  records.forEach((rec) => {
    lines.push(headers.map((h) => escapeCell(rec[h])).join(','));
  });
  return lines.join('\n');
}

