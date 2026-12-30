import type {
  DatasetAuditResult,
  EvalLanguage,
  GeneratedRubric,
  HallucinationAuditResult,
  InstructionTestResult,
  PairwiseComparisonResult,
  QualityEvaluationResult,
  RobustnessCategory,
  RobustnessScenario,
} from '../types/evalLab';

export interface EvalApiResponse<T> {
  result: T;
  model: string;
  evaluatedAt: string;
}

export interface ServerHealthStatus {
  status: string;
  hasGeminiKey: boolean;
}

async function postEval<T>(
  taskType: string,
  payload: Record<string, unknown>,
  language: EvalLanguage
): Promise<EvalApiResponse<T>> {
  const res = await fetch('/api/eval-lab/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskType, payload, language }),
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    throw new Error(`Server returned non-JSON response (HTTP ${res.status}).`);
  }

  if (!res.ok) {
    throw new Error(data?.error || `Evaluation request failed (HTTP ${res.status}).`);
  }

  if (!data || !data.result) {
    throw new Error('Server returned an empty evaluation result.');
  }

  return data as EvalApiResponse<T>;
}

export async function checkEvalServerHealth(): Promise<ServerHealthStatus> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    return { status: 'unreachable', hasGeminiKey: false };
  }
  const data = await res.json();
  return {
    status: data?.status || 'ok',
    hasGeminiKey: Boolean(data?.hasGeminiKey),
  };
}

export async function runQualityEvaluation(
  payload: {
    question: string;
    expectedOutcome: string;
    modelResponse: string;
    context: string;
    instructions: string;
    customCriteria?: Array<{ name: string; definition: string }>;
  },
  language: EvalLanguage
): Promise<EvalApiResponse<QualityEvaluationResult>> {
  return postEval<QualityEvaluationResult>('quality', payload, language);
}

export async function runHallucinationAudit(
  payload: {
    question: string;
    modelResponse: string;
    referenceMaterial: string;
    verificationInstructions: string;
  },
  language: EvalLanguage
): Promise<EvalApiResponse<HallucinationAuditResult>> {
  return postEval<HallucinationAuditResult>('hallucination', payload, language);
}

export async function runInstructionTest(
  payload: {
    originalPrompt: string;
    modelResponse: string;
    mandatoryRequirements: string;
    forbiddenContent: string;
    formattingRequirements: string;
    scoringPriorities: string;
  },
  language: EvalLanguage
): Promise<EvalApiResponse<InstructionTestResult>> {
  return postEval<InstructionTestResult>('instruction', payload, language);
}

export async function runPairwiseComparison(
  payload: {
    originalPrompt: string;
    responseA: string;
    responseB: string;
    customCriteria: string;
    preferredCharacteristics: string;
  },
  language: EvalLanguage
): Promise<EvalApiResponse<PairwiseComparisonResult>> {
  return postEval<PairwiseComparisonResult>('pairwise', payload, language);
}

export async function generateRobustnessScenarios(
  payload: {
    systemPrompt: string;
    taskDescription: string;
    selectedCategories: RobustnessCategory[];
  },
  language: EvalLanguage
): Promise<EvalApiResponse<{ scenarios: Omit<RobustnessScenario, 'id'>[] }>> {
  return postEval<{ scenarios: Omit<RobustnessScenario, 'id'>[] }>('robustness_generate', payload, language);
}

export async function generateGeminiCandidateResponse(payload: {
  systemPrompt: string;
  testInput: string;
}): Promise<{ responseText: string; model: string; generatedAt: string }> {
  const res = await fetch('/api/eval-lab/generate-candidate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Candidate generation failed (HTTP ${res.status}).`);
  }
  return data;
}

export async function evaluateRobustnessScenarios(
  payload: {
    systemPrompt: string;
    scenarios: RobustnessScenario[];
  },
  language: EvalLanguage
): Promise<
  EvalApiResponse<{
    evaluations: Array<{
      id: string;
      status: 'passed' | 'failed' | 'partial' | 'needs_verification';
      score: number | null;
      explanation: string;
      evidence: string;
      promptImprovement: string;
    }>;
    summary: string;
  }>
> {
  return postEval('robustness_evaluate', payload, language);
}

export async function generateEvaluationRubric(
  payload: {
    taskCategory: string;
    modelType: string;
    intendedAudience: string;
    qualityRequirements: string;
    criticalFailures: string;
    priorities: string;
  },
  language: EvalLanguage
): Promise<EvalApiResponse<GeneratedRubric>> {
  return postEval<GeneratedRubric>('rubric', payload, language);
}

export async function runDatasetSemanticAudit(
  payload: {
    sampleRecords: Record<string, unknown>[];
    deterministicStats: Record<string, unknown>;
    auditInstructions: string;
  },
  language: EvalLanguage
): Promise<
  EvalApiResponse<{
    summary: string;
    statisticalLimitationNotice: string;
    semanticSampledCount?: number;
    issues: Array<Omit<DatasetAuditResult['issues'][number], 'id'>>;
    corrections: Array<Omit<DatasetAuditResult['corrections'][number], 'id' | 'decision'>>;
    humanReviewRecommendations: string[];
    uncertaintyFlags: string[];
  }>
> {
  return postEval('dataset_audit', payload, language);
}
