import type { EvalLanguage, EvaluationRecord } from '../types/evalLab';
import { getEvalStrings } from './evalLabI18n';

function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildEvaluationMarkdown(record: EvaluationRecord, lang: EvalLanguage): string {
  const t = getEvalStrings(lang);
  const lines: string[] = [];

  lines.push(`# ${record.title}`);
  lines.push('');
  lines.push(`- **Module:** ${t.moduleLabels[record.moduleType]}`);
  lines.push(`- **Created:** ${new Date(record.createdAt).toLocaleString()}`);
  lines.push(`- **Target Model:** ${record.modelMetadata.provider}${record.modelMetadata.modelName ? ` (${record.modelMetadata.modelName})` : ''} [${record.modelMetadata.source === 'gemini_api' ? t.common.geminiApi : t.common.manualPaste}]`);
  lines.push(`- **Evaluator Engine:** ${record.evaluatorModel} (${t.epistemic.aiAssessment})`);
  lines.push(`- **Human Review Status:** ${t.reviewStatus[record.humanReview.status]}`);
  lines.push(`- **Reviewer:** ${record.humanReview.reviewerName || 'Unassigned'}`);
  if (record.humanReview.reviewedAt) {
    lines.push(`- **Reviewed At:** ${new Date(record.humanReview.reviewedAt).toLocaleString()}`);
  }
  lines.push('');
  lines.push(`> **Epistemic Notice:** ${t.epistemic.aiDisclaimerBanner}`);
  lines.push('');

  // Human Review Section
  lines.push(`## 1. ${t.epistemic.humanDecision}`);
  lines.push('');
  lines.push(`- **Decision Status:** ${t.reviewStatus[record.humanReview.status]}`);
  lines.push(`- **Original AI Summary Score:** ${record.summaryScore !== null ? `${record.summaryScore} / 5` : 'N/A'}`);
  if (typeof record.humanReview.overrideOverallScore === 'number') {
    lines.push(`- **Human Overridden Score:** ${record.humanReview.overrideOverallScore} / 5`);
  }
  lines.push(`- **Reviewer Notes:** ${record.humanReview.reviewerNotes || 'None'}`);
  lines.push('');

  // AI Assessment Section (module specific)
  lines.push(`## 2. ${t.epistemic.aiAssessment} (Original Immutable Output)`);
  lines.push('');

  const ai = record.aiAssessment || {};

  if (record.moduleType === 'quality') {
    lines.push(`**Overall Evaluation:** ${ai.overallEvaluation || '—'}`);
    if (ai.scoreWithheldReason) {
      lines.push('');
      lines.push(`> **Score Withheld Notice:** ${ai.scoreWithheldReason}`);
    }
    lines.push('');
    lines.push('| Dimension | AI Score | Human Override | Evidence | Explanation |');
    lines.push('| --- | --- | --- | --- | --- |');
    const overrides = record.humanReview.dimensionOverrides || {};
    (ai.dimensions || []).forEach((d: any) => {
      const scoreText = d.evaluable && d.score !== null ? `${d.score}/5` : t.common.unevaluable;
      const ovScore = overrides[d.dimension]?.score;
      const ovText = typeof ovScore === 'number' ? `${ovScore}/5` : '—';
      lines.push(`| ${d.dimension} | ${scoreText} | ${ovText} | ${(d.evidence || '—').replace(/\n/g, ' ')} | ${(d.explanation || '—').replace(/\n/g, ' ')} |`);
    });
    lines.push('');
    if (ai.strengths?.length) {
      lines.push('### Strengths');
      ai.strengths.forEach((s: string) => lines.push(`- ${s}`));
      lines.push('');
    }
    if (ai.priorityCorrections?.length) {
      lines.push('### Priority Corrections');
      ai.priorityCorrections.forEach((c: string) => lines.push(`- ${c}`));
      lines.push('');
    }
    if (ai.externalVerificationRequired?.length) {
      lines.push(`### ${t.epistemic.externalVerification}`);
      ai.externalVerificationRequired.forEach((c: string) => lines.push(`- ${c}`));
      lines.push('');
    }
  } else if (record.moduleType === 'hallucination') {
    lines.push(`> ${ai.externalVerificationNotice || t.epistemic.noExternalBrowseBanner}`);
    lines.push('');
    lines.push(`**Summary:** ${ai.summary || '—'}`);
    lines.push('');
    lines.push(`- Supported: ${ai.supportedCount ?? 0} | Contradicted: ${ai.contradictedCount ?? 0} | Unsupported: ${ai.unsupportedCount ?? 0} | External Verification Required: ${ai.externalVerificationCount ?? 0} | Opinion: ${ai.opinionCount ?? 0}`);
    lines.push('');
    (ai.findings || []).forEach((f: any, idx: number) => {
      lines.push(`### Claim ${idx + 1}: ${f.exactClaim}`);
      lines.push(`- **Classification:** ${t.claimClassification[f.classification as keyof typeof t.claimClassification] || f.classification}`);
      lines.push(`- **Confidence:** ${f.confidence}`);
      lines.push(`- **Evidence:** ${f.evidenceQuote || 'None supplied'}`);
      lines.push(`- **Explanation:** ${f.explanation}`);
      lines.push(`- **Recommended Action:** ${f.recommendedAction}`);
      lines.push('');
    });
  } else if (record.moduleType === 'instruction') {
    lines.push(`**Compliance Score:** ${ai.complianceScore ?? 0}%`);
    if (ai.scoreFormulaExplanation) {
      lines.push(`- **Score Calculation:** ${ai.scoreFormulaExplanation}`);
    }
    lines.push('');
    lines.push(`**Summary:** ${ai.summary || '—'}`);
    lines.push('');
    (ai.assessments || []).forEach((a: any, idx: number) => {
      lines.push(`${idx + 1}. **[${a.status.toUpperCase()}] (${a.category})** ${a.requirement}`);
      lines.push(`   - Evidence/Missing: ${a.evidenceQuoteOrMissing}`);
      lines.push(`   - Explanation: ${a.explanation}`);
    });
    lines.push('');
    if (ai.promptCorrections?.length) {
      lines.push('### Recommended Prompt Corrections');
      ai.promptCorrections.forEach((c: string) => lines.push(`- ${c}`));
      lines.push('');
    }
  } else if (record.moduleType === 'pairwise') {
    lines.push(`**AI Decision:** ${t.pairwiseDecision[ai.decision as keyof typeof t.pairwiseDecision] || ai.decision}`);
    lines.push('');
    lines.push(`**Reasoning:** ${ai.decisionReasoning || '—'}`);
    lines.push('');
    lines.push(`**Length & Tone Bias Check:** ${ai.lengthBiasCheck || '—'}`);
    lines.push('');
    lines.push('| Criterion | Response A | Response B | Winner | Evidence |');
    lines.push('| --- | --- | --- | --- | --- |');
    (ai.criteria || []).forEach((c: any) => {
      lines.push(`| ${c.criterion} | ${c.scoreA ?? 'N/A'} | ${c.scoreB ?? 'N/A'} | ${c.winner} | ${(c.evidence || '—').replace(/\n/g, ' ')} |`);
    });
    lines.push('');
  } else if (record.moduleType === 'robustness') {
    lines.push(`**Summary:** ${ai.summary || '—'}`);
    lines.push(`- Tested: ${ai.testedCount ?? 0} | Passed: ${ai.passedCount ?? 0} | Failed: ${ai.failedCount ?? 0} | Partial: ${ai.partialCount ?? 0} | Untested: ${ai.untestedCount ?? 0}`);
    lines.push('');
    (ai.scenarios || []).forEach((s: any, idx: number) => {
      lines.push(`### ${idx + 1}. [${s.category}] ${s.title}`);
      lines.push(`- **Expected Behavior:** ${s.expectedBehavior}`);
      lines.push(`- **Evaluation Status:** ${s.evaluation ? `${s.evaluation.status} (${s.evaluation.score ?? 'N/A'}/5)` : 'Not evaluated (no response tested)'}`);
      if (s.evaluation?.explanation) {
        lines.push(`- **Explanation:** ${s.evaluation.explanation}`);
      }
      lines.push('');
    });
  } else if (record.moduleType === 'dataset') {
    lines.push(`**Summary:** ${ai.summary || '—'}`);
    lines.push('');
    lines.push(`> **Statistical Scope Notice:** ${ai.statisticalLimitationNotice || ''}`);
    lines.push('');
    lines.push(`- Records Analyzed: ${ai.totalRecordsAnalyzed ?? 0} | Malformed Lines: ${(ai.malformedLines || []).length}`);
    lines.push('');
    (ai.issues || []).forEach((iss: any, idx: number) => {
      lines.push(`${idx + 1}. **[${iss.severity.toUpperCase()}] ${iss.issueType}** (Records: ${(iss.affectedRecords || []).join(', ')})`);
      lines.push(`   - ${iss.description}`);
      lines.push(`   - Recommendation: ${iss.humanReviewRecommendation}`);
    });
    lines.push('');
  } else {
    lines.push('```json');
    lines.push(JSON.stringify(ai, null, 2));
    lines.push('```');
  }

  return lines.join('\n');
}

export function buildStandaloneHtmlReport(record: EvaluationRecord, lang: EvalLanguage): string {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const markdown = buildEvaluationMarkdown(record, lang);
  const t = getEvalStrings(lang);

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(record.title)} — PromptOS LLM Evaluation Lab</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #ffffff; max-width: 900px; margin: 32px auto; padding: 0 24px; line-height: 1.6; }
    header { border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 24px; }
    .kicker { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #c2410c; }
    h1 { font-size: 24px; margin: 6px 0 10px; }
    .meta { font-size: 13px; color: #475569; }
    .notice { background: #fff7ed; border: 1px solid #fed7aa; padding: 12px 16px; border-radius: 8px; font-size: 13px; color: #9a3412; margin-bottom: 20px; }
    .box { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 20px; }
    pre { white-space: pre-wrap; word-break: break-word; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; }
    @media print { body { margin: 0; max-width: 100%; } }
  </style>
</head>
<body>
  <header>
    <div class="kicker">PromptOS · ${escapeHtml(t.labTitle)}</div>
    <h1>${escapeHtml(record.title)}</h1>
    <div class="meta">
      ${escapeHtml(t.moduleLabels[record.moduleType])} · ${escapeHtml(record.modelMetadata.provider)} ${escapeHtml(record.modelMetadata.modelName || '')} · ${escapeHtml(t.reviewStatus[record.humanReview.status])} · ${escapeHtml(new Date(record.createdAt).toLocaleString())}
    </div>
  </header>
  <div class="notice">
    <strong>${escapeHtml(t.epistemic.aiAssessment)} vs ${escapeHtml(t.epistemic.humanDecision)}:</strong> ${escapeHtml(t.epistemic.aiDisclaimerBanner)}
  </div>
  <div class="box">
    <h3>${escapeHtml(t.epistemic.humanDecision)}</h3>
    <p><strong>${escapeHtml(t.review.statusLabel)}:</strong> ${escapeHtml(t.reviewStatus[record.humanReview.status])}</p>
    <p><strong>${escapeHtml(t.review.reviewerName)}:</strong> ${escapeHtml(record.humanReview.reviewerName || '—')}</p>
    <p><strong>${escapeHtml(t.review.originalAiScore)}:</strong> ${record.summaryScore !== null ? `${record.summaryScore} / 5` : 'N/A'}</p>
    ${typeof record.humanReview.overrideOverallScore === 'number' ? `<p><strong>${escapeHtml(t.review.overrideScore)}:</strong> ${record.humanReview.overrideOverallScore} / 5</p>` : ''}
    <p><strong>${escapeHtml(t.review.notesLabel)}:</strong> ${escapeHtml(record.humanReview.reviewerNotes || '—')}</p>
  </div>
  <pre>${escapeHtml(markdown)}</pre>
</body>
</html>`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
