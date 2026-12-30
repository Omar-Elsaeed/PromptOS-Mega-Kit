export type EvalLabSection =
  | 'dashboard'
  | 'quality'
  | 'hallucination'
  | 'instruction'
  | 'pairwise'
  | 'robustness'
  | 'rubric'
  | 'dataset'
  | 'history'
  | 'settings';

export type EvalModuleType =
  | 'quality'
  | 'hallucination'
  | 'instruction'
  | 'pairwise'
  | 'robustness'
  | 'rubric'
  | 'dataset';

export type EvalLanguage = 'en' | 'ar';

export type ModelProviderOption = 'Gemini' | 'ChatGPT' | 'Claude' | 'Other (Manual)';

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'needs_revision';

export interface ModelMetadata {
  provider: ModelProviderOption;
  modelName: string;
  source: 'gemini_api' | 'manual_paste';
  providerB?: ModelProviderOption;
  modelNameB?: string;
}

export interface HumanDimensionOverride {
  score?: number | null;
  note?: string;
}

export interface HumanReviewData {
  status: ReviewStatus;
  reviewerName: string;
  reviewedAt: string | null;
  overrideOverallScore?: number | null;
  reviewerNotes: string;
  dimensionOverrides?: Record<string, HumanDimensionOverride>;
}

// Module 1: Response Quality Evaluator
export interface QualityDimensionResult {
  dimension: string;
  evaluable: boolean;
  score: number | null; // 1..5 or null if insufficient info
  explanation: string;
  evidence: string;
  evidenceVerified?: boolean;
  weaknesses: string[];
  improvements: string[];
}

export interface QualityEvaluationResult {
  dimensions: QualityDimensionResult[];
  overallScore: number | null; // 1..5, withheld (null) if core accuracy cannot be verified
  scoreWithheldReason?: string | null;
  overallEvaluation: string;
  strengths: string[];
  weaknesses: string[];
  priorityCorrections: string[];
  finalRecommendation: string;
  uncertaintyFlags: string[];
  externalVerificationRequired: string[];
}

// Module 2: Hallucination & Fact-Checking Auditor
export type ClaimClassification =
  | 'supported'
  | 'contradicted'
  | 'unsupported'
  | 'requires_external_verification'
  | 'opinion';

export interface ClaimAuditFinding {
  exactClaim: string;
  classification: ClaimClassification;
  evidenceQuote: string;
  evidenceVerified?: boolean;
  explanation: string;
  confidence: 'high' | 'medium' | 'low';
  recommendedAction: string;
}

export interface HallucinationAuditResult {
  findings: ClaimAuditFinding[];
  summary: string;
  externalVerificationNotice: string;
  uncertaintyFlags: string[];
  supportedCount: number;
  contradictedCount: number;
  unsupportedCount: number;
  externalVerificationCount: number;
  opinionCount: number;
}

// Module 3: Instruction Following Tester
export type RequirementStatus = 'passed' | 'failed' | 'partial' | 'unverifiable';

export interface RequirementAssessment {
  requirement: string;
  category:
    | 'mandatory'
    | 'forbidden'
    | 'formatting'
    | 'contradiction'
    | 'unrequested_addition'
    | 'completeness';
  status: RequirementStatus;
  evidenceQuoteOrMissing: string;
  explanation: string;
}

export interface InstructionTestResult {
  assessments: RequirementAssessment[];
  complianceScore: number; // 0..100
  scoreFormulaExplanation?: string;
  passedRequirements: string[];
  failedRequirements: string[];
  partialRequirements: string[];
  promptCorrections: string[];
  summary: string;
  uncertaintyFlags: string[];
}

// Module 4: Pairwise Comparator
export type PairwiseDecision =
  | 'response_a'
  | 'response_b'
  | 'comparable'
  | 'insufficient_evidence';

export interface PairwiseCriterionComparison {
  criterion: string;
  scoreA: number | null;
  scoreB: number | null;
  winner: 'A' | 'B' | 'tie' | 'unverifiable';
  evidence: string;
  explanation: string;
}

export interface PairwiseComparisonResult {
  criteria: PairwiseCriterionComparison[];
  keyDifferences: string[];
  strengthsA: string[];
  weaknessesA: string[];
  strengthsB: string[];
  weaknessesB: string[];
  decision: PairwiseDecision;
  decisionReasoning: string;
  lengthBiasCheck: string;
  uncertaintyFlags: string[];
}

// Module 5: Prompt Robustness & Edge Case Tester
export type RobustnessCategory =
  | 'normal'
  | 'missing_info'
  | 'ambiguous'
  | 'conflicting'
  | 'unexpected_format'
  | 'boundary'
  | 'irrelevant'
  | 'adversarial';

export interface RobustnessScenario {
  id: string;
  category: RobustnessCategory;
  title: string;
  testInput: string;
  whyItMatters: string;
  expectedBehavior: string;
  actualResponse?: string;
  responseSource?: 'gemini_api' | 'manual_paste';
  evaluation?: {
    status: 'passed' | 'failed' | 'partial' | 'needs_verification';
    score: number | null;
    explanation: string;
    evidence: string;
    promptImprovement: string;
  };
}

export interface RobustnessRunResult {
  scenarios: RobustnessScenario[];
  testedCount: number;
  passedCount: number;
  failedCount: number;
  partialCount: number;
  untestedCount: number;
  summary: string;
}

// Module 6: Evaluation Rubric Generator
export interface RubricScoringLevel {
  score: number;
  label: string;
  description: string;
}

export interface RubricCriterion {
  name: string;
  definition: string;
  weight: number;
  scoringLevels: RubricScoringLevel[];
  acceptableExample: string;
  unacceptableExample: string;
}

export interface GeneratedRubric {
  title: string;
  taskCategory: string;
  modelType: string;
  intendedAudience: string;
  criteria: RubricCriterion[];
  criticalFailureConditions: string[];
  reviewerGuidance: string;
}

export interface SavedRubric {
  id: string;
  createdAt: string;
  updatedAt: string;
  rubric: GeneratedRubric;
}

// Module 7: AI Dataset Quality Auditor
export type DatasetIssueType =
  | 'missing_fields'
  | 'duplicate_record'
  | 'inconsistent_formatting'
  | 'incomplete_sample'
  | 'conflicting_labels'
  | 'ambiguous_annotation'
  | 'potentially_incorrect_label'
  | 'language_inconsistency'
  | 'unbalanced_categories'
  | 'outlier_suspicious';

export interface DatasetCorrectionProposal {
  id: string;
  action: 'update_field' | 'remove_record';
  recordIndex: number;
  field: string;
  currentValue: string;
  suggestedValue: string;
  rationale: string;
  decision: 'pending' | 'approved' | 'rejected';
}

export interface DatasetIssueFinding {
  id: string;
  issueType: DatasetIssueType;
  severity: 'critical' | 'high' | 'medium' | 'low';
  affectedRecords: number[];
  description: string;
  evidence: string;
  humanReviewRecommendation: string;
}

export interface DatasetAuditResult {
  totalRecordsAnalyzed: number;
  semanticSampledCount?: number;
  validJsonRecords: number;
  malformedLines: number[];
  summary: string;
  statisticalLimitationNotice: string;
  issues: DatasetIssueFinding[];
  corrections: DatasetCorrectionProposal[];
  humanReviewRecommendations: string[];
  uncertaintyFlags: string[];
  labelDistribution: Record<string, number>;
}

// Unified Saved Evaluation Record
export interface EvaluationRecord {
  id: string;
  title: string;
  moduleType: EvalModuleType;
  createdAt: string;
  updatedAt: string;
  modelMetadata: ModelMetadata;
  evaluatorModel: string;
  inputs: Record<string, any>;
  aiAssessment: any; // Immutable original AI output
  humanReview: HumanReviewData;
  summaryScore: number | null; // Normalized 0-5 scale for cross-module dashboard trend
  issuesDetectedCount: number;
  uncertaintyCount: number;
}

export interface EvalLabSettings {
  language: EvalLanguage;
  defaultReviewerName: string;
  defaultModelProvider: ModelProviderOption;
  defaultModelName: string;
  autoSaveEvaluations: boolean;
  minimizeStoredInputs: boolean;
}
