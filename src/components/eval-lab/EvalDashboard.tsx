import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  ClipboardCheck,
  Database,
  FileSearch,
  Scale,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import type { EvalLabSection, EvalLanguage, EvaluationRecord } from '../../types/evalLab';
import { getEvalStrings } from '../../utils/evalLabI18n';

interface EvalDashboardProps {
  records: EvaluationRecord[];
  rubricCount: number;
  language: EvalLanguage;
  onNavigate: (section: EvalLabSection) => void;
  onOpenReport: (record: EvaluationRecord) => void;
}

export const EvalDashboard: React.FC<EvalDashboardProps> = ({
  records,
  rubricCount,
  language,
  onNavigate,
  onOpenReport,
}) => {
  const t = getEvalStrings(language);

  const stats = useMemo(() => {
    const scoredRecords = records
      .map((r) => ({
        record: r,
        effectiveScore:
          typeof r.humanReview.overrideOverallScore === 'number'
            ? r.humanReview.overrideOverallScore
            : r.summaryScore,
      }))
      .filter((item): item is { record: EvaluationRecord; effectiveScore: number } =>
        typeof item.effectiveScore === 'number'
      );

    const avgScore =
      scoredRecords.length > 0
        ? Number(
            (
              scoredRecords.reduce((acc, s) => acc + s.effectiveScore, 0) /
              scoredRecords.length
            ).toFixed(2)
          )
        : null;

    const totalIssues = records.reduce((acc, r) => acc + (r.issuesDetectedCount || 0), 0);
    const pairwiseRecords = records.filter((r) => r.moduleType === 'pairwise');
    const robustnessCount = records.filter((r) => r.moduleType === 'robustness').length;
    const datasetCount = records.filter((r) => r.moduleType === 'dataset').length;

    const pairwiseBreakdown = {
      response_a: 0,
      response_b: 0,
      comparable: 0,
      insufficient_evidence: 0,
    };
    pairwiseRecords.forEach((r) => {
      const dec = r.aiAssessment?.decision as keyof typeof pairwiseBreakdown | undefined;
      if (dec && dec in pairwiseBreakdown) {
        pairwiseBreakdown[dec]++;
      }
    });

    const trendData = [...scoredRecords]
      .sort((a, b) => new Date(a.record.createdAt).getTime() - new Date(b.record.createdAt).getTime())
      .slice(-20)
      .map((item, idx) => ({
        label: `#${idx + 1}`,
        date: new Date(item.record.createdAt).toLocaleDateString(),
        title: item.record.title,
        score: item.effectiveScore,
      }));

    return {
      total: records.length,
      avgScore,
      totalIssues,
      pairwiseCount: pairwiseRecords.length,
      pairwiseBreakdown,
      robustnessCount,
      datasetCount,
      trendData,
    };
  }, [records]);

  const quickLaunchers: Array<{
    section: EvalLabSection;
    icon: React.ComponentType<{ className?: string }>;
    descEn: string;
    descAr: string;
  }> = [
    {
      section: 'quality',
      icon: ClipboardCheck,
      descEn: 'Score responses across 8 dimensions with verbatim evidence',
      descAr: 'تقييم الاستجابات عبر 8 معايير مع أدلة مقتبسة',
    },
    {
      section: 'hallucination',
      icon: FileSearch,
      descEn: 'Extract factual claims & flag unsupported or contradicted facts',
      descAr: 'استخراج الادعاءات وكشف التناقضات والمعلومات غير المدعومة',
    },
    {
      section: 'instruction',
      icon: CheckSquare,
      descEn: 'Audit mandatory, forbidden, and formatting rules item by item',
      descAr: 'فحص الالتزام بالمتطلبات الإلزامية والمحظورة والتنسيق',
    },
    {
      section: 'pairwise',
      icon: Scale,
      descEn: 'Compare Response A vs B with anti-length-bias controls',
      descAr: 'مقارنة استجابتين بشفافية مع ضبط تحيز الطول',
    },
    {
      section: 'robustness',
      icon: ShieldAlert,
      descEn: 'Stress-test prompts across 8 edge-case & adversarial categories',
      descAr: 'اختبار متانة البرومبت أمام 8 فئات من الحالات الحدية',
    },
    {
      section: 'rubric',
      icon: Sliders,
      descEn: 'Generate reusable 1–5 scoring rubrics for 8+ domains',
      descAr: 'إنشاء معايير تقييم قابلة لإعادة الاستخدام لمجالات متعددة',
    },
    {
      section: 'dataset',
      icon: Database,
      descEn: 'Audit JSONL/JSON/CSV datasets with reviewable correction proposals',
      descAr: 'تدقيق مجموعات البيانات مع مقترحات تصحيح قابلة للمراجعة',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.dashboard.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {t.dashboard.subtitle}
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {t.dashboard.realMetricsNotice} · {rubricCount} {t.sectionShort.rubric}
        </div>
      </div>

      {/* KPI Summary Strip — Real metrics strictly from saved records */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.totalEvaluations}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.total}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.averageScore}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.avgScore !== null ? `${stats.avgScore}` : '—'}
            {stats.avgScore !== null && (
              <span className="text-xs font-normal text-slate-500 ms-1">/5</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.detectedIssues}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.totalIssues}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.pairwiseCompleted}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.pairwiseCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.robustnessCompleted}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.robustnessCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.datasetAuditsCompleted}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.datasetCount}
          </div>
        </div>
      </div>

      {/* Empty State OR Charts + Recent Activity */}
      {records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.dashboard.emptyTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            {t.dashboard.emptyBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Trend Chart */}
          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.dashboard.trendsTitle}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {stats.trendData.length} / {records.length}
              </span>
            </div>
            {stats.trendData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.trendsEmpty}
              </div>
            ) : (
              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.trendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="evalScoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E85D26" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#E85D26" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#f8fafc',
                      }}
                      formatter={(val: any) => [`${val} / 5`, t.dashboard.averageScore]}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#E85D26"
                      strokeWidth={2}
                      fill="url(#evalScoreGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Pairwise Breakdown + Epistemic Integrity */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                {t.dashboard.pairwiseBreakdown}
              </h3>
              {stats.pairwiseCount === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.common.noItems}
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {(
                    [
                      ['response_a', t.pairwiseDecision.response_a],
                      ['response_b', t.pairwiseDecision.response_b],
                      ['comparable', t.pairwiseDecision.comparable],
                      ['insufficient_evidence', t.pairwiseDecision.insufficient_evidence],
                    ] as const
                  ).map(([key, label]) => {
                    const count = stats.pairwiseBreakdown[key];
                    const pct = stats.pairwiseCount > 0 ? Math.round((count / stats.pairwiseCount) * 100) : 0;
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-slate-700 dark:text-slate-300 mb-1">
                          <span>{label}</span>
                          <span className="tabular-nums font-medium">{count} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-orange-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{t.epistemic.manualModelsNotice}</span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity Table */}
      {records.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.recentActivity}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
            >
              {t.sections.history}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-4 text-start font-medium">{t.review.titleLabel}</th>
                  <th className="py-2.5 px-4 text-start font-medium">{language === 'ar' ? 'الوحدة' : 'Module'}</th>
                  <th className="py-2.5 px-4 text-start font-medium">{language === 'ar' ? 'النموذج' : 'Model'}</th>
                  <th className="py-2.5 px-4 text-start font-medium">{language === 'ar' ? 'الدرجة' : 'Score'}</th>
                  <th className="py-2.5 px-4 text-start font-medium">{t.review.statusLabel}</th>
                  <th className="py-2.5 px-4 text-end font-medium">{language === 'ar' ? 'الإجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {records.slice(0, 6).map((rec) => {
                  const effScore =
                    typeof rec.humanReview.overrideOverallScore === 'number'
                      ? rec.humanReview.overrideOverallScore
                      : rec.summaryScore;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white max-w-[240px] truncate">
                        {rec.title}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {t.moduleLabels[rec.moduleType]}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {rec.modelMetadata.provider}
                        {rec.modelMetadata.modelName ? ` · ${rec.modelMetadata.modelName}` : ''}
                      </td>
                      <td className="py-2.5 px-4 text-slate-900 dark:text-white font-semibold tabular-nums whitespace-nowrap">
                        {effScore !== null ? `${effScore}/5` : '—'}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {t.reviewStatus[rec.humanReview.status]}
                      </td>
                      <td className="py-2.5 px-4 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenReport(rec)}
                          className="text-orange-600 dark:text-orange-400 hover:underline font-medium"
                        >
                          {t.actions.openReport}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Launch Modules Grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          {t.dashboard.startFirstEval}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {quickLaunchers.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="group text-start rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-orange-500/60 dark:hover:border-orange-500/50 transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Icon className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
                    <span>{t.sections[item.section]}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {language === 'ar' ? item.descAr : item.descEn}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-orange-600 shrink-0 mt-0.5 rtl:rotate-180" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
