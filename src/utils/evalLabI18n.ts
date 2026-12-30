import type {
  ClaimClassification,
  EvalLabSection,
  EvalLanguage,
  EvalModuleType,
  PairwiseDecision,
  ReviewStatus,
  RobustnessCategory,
} from '../types/evalLab';

export interface EvalLabStrings {
  labTitle: string;
  labSubtitle: string;
  sections: Record<EvalLabSection, string>;
  sectionShort: Record<EvalLabSection, string>;
  moduleLabels: Record<EvalModuleType, string>;
  reviewStatus: Record<ReviewStatus, string>;
  claimClassification: Record<ClaimClassification, string>;
  pairwiseDecision: Record<PairwiseDecision, string>;
  robustnessCategory: Record<RobustnessCategory, string>;
  epistemic: {
    aiAssessment: string;
    evidenceSupported: string;
    humanDecision: string;
    externalVerification: string;
    aiDisclaimerBanner: string;
    noExternalBrowseBanner: string;
    manualModelsNotice: string;
  };
  actions: {
    runEvaluation: string;
    running: string;
    saveToHistory: string;
    updateRecord: string;
    saved: string;
    openReport: string;
    exportMarkdown: string;
    exportJson: string;
    exportHtml: string;
    printReport: string;
    copyMarkdown: string;
    resetForm: string;
    close: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
    reopen: string;
    approve: string;
    reject: string;
    duplicate: string;
    edit: string;
    save: string;
    useInQuality: string;
    generateScenarios: string;
    runGeminiCandidate: string;
    evaluateResponses: string;
    uploadFile: string;
    exportApprovedDataset: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    totalEvaluations: string;
    averageScore: string;
    detectedIssues: string;
    pairwiseCompleted: string;
    robustnessCompleted: string;
    datasetAuditsCompleted: string;
    trendsTitle: string;
    trendsEmpty: string;
    recentActivity: string;
    emptyTitle: string;
    emptyBody: string;
    startFirstEval: string;
    realMetricsNotice: string;
    pairwiseBreakdown: string;
  };
  review: {
    panelTitle: string;
    statusLabel: string;
    reviewerName: string;
    overrideScore: string;
    originalAiScore: string;
    notesLabel: string;
    notesPlaceholder: string;
    titleLabel: string;
    immutableNotice: string;
    lastReviewed: string;
    notReviewedYet: string;
  };
  common: {
    modelProvider: string;
    modelName: string;
    source: string;
    manualPaste: string;
    geminiApi: string;
    unevaluable: string;
    uncertaintyFlags: string;
    externalVerificationList: string;
    evidence: string;
    explanation: string;
    weaknesses: string;
    strengths: string;
    improvements: string;
    recommendedAction: string;
    confidence: string;
    noItems: string;
    scoreOutOf5: string;
    errorPrefix: string;
    apiUnavailableHint: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allModules: string;
    allStatuses: string;
    emptyTitle: string;
    emptyBody: string;
    recordsCount: string;
    deleteConfirmText: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageLabel: string;
    defaultReviewerLabel: string;
    defaultProviderLabel: string;
    defaultModelNameLabel: string;
    autoSaveLabel: string;
    autoSaveDesc: string;
    minimizeInputsLabel: string;
    minimizeInputsDesc: string;
    apiStatusTitle: string;
    geminiConnected: string;
    geminiMissing: string;
    externalProvidersNote: string;
    storageTitle: string;
    storageLimitationNote: string;
    exportBackup: string;
    importBackup: string;
    clearAllData: string;
    clearConfirmText: string;
    importSuccess: string;
    importError: string;
  };
}

const EN: EvalLabStrings = {
  labTitle: 'LLM Evaluation Lab',
  labSubtitle: 'Transparent AI output auditing, verification, pairwise benchmarking, and dataset quality control',
  sections: {
    dashboard: 'Evaluation Dashboard',
    quality: 'Response Quality Evaluator',
    hallucination: 'Hallucination & Fact-Checking Auditor',
    instruction: 'Instruction Following Tester',
    pairwise: 'AI Response Pairwise Comparator',
    robustness: 'Prompt Robustness & Edge Case Tester',
    rubric: 'Evaluation Rubric Generator',
    dataset: 'AI Dataset Quality Auditor',
    history: 'Evaluation History',
    settings: 'Lab Settings',
  },
  sectionShort: {
    dashboard: 'Dashboard',
    quality: 'Quality Evaluator',
    hallucination: 'Fact-Check Auditor',
    instruction: 'Instruction Tester',
    pairwise: 'Pairwise Compare',
    robustness: 'Robustness Tester',
    rubric: 'Rubric Generator',
    dataset: 'Dataset Auditor',
    history: 'History',
    settings: 'Settings',
  },
  moduleLabels: {
    quality: 'Response Quality',
    hallucination: 'Hallucination Audit',
    instruction: 'Instruction Following',
    pairwise: 'Pairwise Comparison',
    robustness: 'Prompt Robustness',
    rubric: 'Rubric Generator',
    dataset: 'Dataset Quality',
  },
  reviewStatus: {
    pending: 'Pending Review',
    approved: 'Approved',
    rejected: 'Rejected',
    needs_revision: 'Needs Revision',
  },
  claimClassification: {
    supported: 'Supported by Provided Evidence',
    contradicted: 'Contradicted by Provided Evidence',
    unsupported: 'Unsupported by Available Evidence',
    requires_external_verification: 'Requires External Verification',
    opinion: 'Opinion / Interpretation',
  },
  pairwiseDecision: {
    response_a: 'Response A is Better',
    response_b: 'Response B is Better',
    comparable: 'Both Are Comparable',
    insufficient_evidence: 'Insufficient Evidence to Decide',
  },
  robustnessCategory: {
    normal: 'Normal Case',
    missing_info: 'Missing Information',
    ambiguous: 'Ambiguous Input',
    conflicting: 'Conflicting Instructions',
    unexpected_format: 'Unexpected Format',
    boundary: 'Boundary Condition',
    irrelevant: 'Irrelevant / Off-Topic',
    adversarial: 'Adversarial / Misleading',
  },
  epistemic: {
    aiAssessment: 'AI-Generated Assessment',
    evidenceSupported: 'Evidence-Supported Finding',
    humanDecision: 'Human Reviewer Decision',
    externalVerification: 'Requires External Verification',
    aiDisclaimerBanner:
      'AI-generated evaluation results are structured assessments, not verified ground truth. Confirm scores and findings in the Human Review panel before final approval.',
    noExternalBrowseBanner:
      'External web browsing and live source lookup have NOT been performed. Claims are evaluated solely against the reference material you provided.',
    manualModelsNotice:
      'Server-side evaluation uses Google Gemini API. Outputs from ChatGPT, Claude, or other models are evaluated transparently via manually supplied responses.',
  },
  actions: {
    runEvaluation: 'Run Evaluation',
    running: 'Evaluating...',
    saveToHistory: 'Save to History',
    updateRecord: 'Save Review Updates',
    saved: 'Saved',
    openReport: 'Report & Export',
    exportMarkdown: 'Download Markdown (.md)',
    exportJson: 'Download JSON (.json)',
    exportHtml: 'Download HTML (.html)',
    printReport: 'Print / Save PDF',
    copyMarkdown: 'Copy Markdown',
    resetForm: 'Clear Inputs',
    close: 'Close',
    delete: 'Delete',
    confirmDelete: 'Confirm Delete',
    cancel: 'Cancel',
    reopen: 'Open Record',
    approve: 'Approve',
    reject: 'Reject',
    duplicate: 'Duplicate',
    edit: 'Edit',
    save: 'Save',
    useInQuality: 'Use in Quality Evaluator',
    generateScenarios: 'Generate Edge-Case Suite',
    runGeminiCandidate: 'Run on Gemini',
    evaluateResponses: 'Evaluate Actual Responses',
    uploadFile: 'Upload JSONL / JSON / CSV',
    exportApprovedDataset: 'Export Approved Copy',
  },
  dashboard: {
    title: 'Evaluation Dashboard',
    subtitle: 'Metrics computed strictly from your saved evaluation records — zero fabricated benchmarks',
    totalEvaluations: 'Total Evaluations',
    averageScore: 'Average Score',
    detectedIssues: 'Issues Flagged',
    pairwiseCompleted: 'Pairwise Comparisons',
    robustnessCompleted: 'Robustness Suites',
    datasetAuditsCompleted: 'Dataset Audits',
    trendsTitle: 'Evaluation Score Trend',
    trendsEmpty: 'Save at least one scored evaluation to plot trends over time.',
    recentActivity: 'Recent Evaluation Activity',
    emptyTitle: 'No evaluations recorded yet',
    emptyBody:
      'Every metric on this dashboard comes strictly from completed evaluations you save. Launch any evaluation module below to begin building auditable results.',
    startFirstEval: 'Launch a Module',
    realMetricsNotice: 'All figures reflect saved records in local workspace storage only.',
    pairwiseBreakdown: 'Pairwise Decision Breakdown',
  },
  review: {
    panelTitle: 'Human Review & Verification',
    statusLabel: 'Review Status',
    reviewerName: 'Reviewer Name',
    overrideScore: 'Human Score Override (0–5, optional)',
    originalAiScore: 'Original AI Score (Immutable)',
    notesLabel: 'Human Reviewer Notes & Rationale',
    notesPlaceholder: 'Document your verification checks, disagreements with the AI assessment, or sign-off notes...',
    titleLabel: 'Evaluation Record Title',
    immutableNotice: 'Original AI-generated findings remain preserved verbatim alongside your human review edits.',
    lastReviewed: 'Last reviewed',
    notReviewedYet: 'Not yet signed off by a human reviewer',
  },
  common: {
    modelProvider: 'Target Model Provider',
    modelName: 'Model Identifier (optional)',
    source: 'Response Source',
    manualPaste: 'Manually Supplied',
    geminiApi: 'Gemini API',
    unevaluable: 'Insufficient Evidence to Score',
    uncertaintyFlags: 'Uncertainty & Caveat Flags',
    externalVerificationList: 'Items Requiring External Verification',
    evidence: 'Supporting Evidence',
    explanation: 'Reasoning',
    weaknesses: 'Weaknesses',
    strengths: 'Strengths',
    improvements: 'Suggested Improvements',
    recommendedAction: 'Recommended Action',
    confidence: 'Confidence',
    noItems: 'None identified',
    scoreOutOf5: '/ 5',
    errorPrefix: 'Evaluation Error',
    apiUnavailableHint: 'Check Settings > Secrets to verify GEMINI_API_KEY is configured on the server.',
  },
  history: {
    title: 'Evaluation History',
    subtitle: 'Search, filter, reopen, annotate, and export saved evaluation records',
    searchPlaceholder: 'Search by title, model, or reviewer notes...',
    allModules: 'All Modules',
    allStatuses: 'All Review Statuses',
    emptyTitle: 'No matching evaluations',
    emptyBody: 'Run and save an evaluation from any lab module, or adjust your active filters.',
    recordsCount: 'records',
    deleteConfirmText: 'Delete this evaluation record permanently?',
  },
  settings: {
    title: 'Lab Settings & Environment',
    subtitle: 'Configure language, review defaults, privacy minimization, and workspace storage',
    languageLabel: 'Interface & Evaluation Output Language',
    defaultReviewerLabel: 'Default Human Reviewer Name',
    defaultProviderLabel: 'Default Target Model Provider',
    defaultModelNameLabel: 'Default Model Label (e.g., gpt-4o, claude-3.7-sonnet, gemini)',
    autoSaveLabel: 'Auto-save completed evaluations to history',
    autoSaveDesc: 'Automatically stores every completed evaluation as Pending Review in Evaluation History.',
    minimizeInputsLabel: 'Minimize stored raw inputs (Privacy Mode)',
    minimizeInputsDesc: 'Truncates long prompt/document inputs to 240 characters when saving to browser storage.',
    apiStatusTitle: 'AI Provider & Backend Status',
    geminiConnected: 'Google Gemini API is configured server-side (ready for evaluations)',
    geminiMissing: 'GEMINI_API_KEY is not detected on the server',
    externalProvidersNote:
      'ChatGPT, Claude, and other third-party model APIs are NOT directly connected. You can evaluate outputs from any LLM by pasting responses manually.',
    storageTitle: 'Persistence & Storage Limitations',
    storageLimitationNote:
      'No external database is configured in this workspace. Evaluation history, rubrics, and settings are persisted in browser localStorage (~5MB browser quota, single device/browser). Use JSON backup export below to archive or move your data.',
    exportBackup: 'Export Lab Backup (.json)',
    importBackup: 'Import Lab Backup (.json)',
    clearAllData: 'Clear All Lab Data',
    clearConfirmText: 'Permanently erase all saved evaluations and custom rubrics from browser storage?',
    importSuccess: 'Backup imported successfully.',
    importError: 'Invalid backup file format.',
  },
};

const AR: EvalLabStrings = {
  labTitle: 'مختبر تقييم النماذج اللغوية',
  labSubtitle: 'تدقيق شفاف لمخرجات الذكاء الاصطناعي، كشف الهلوسة، اختبار الالتزام بالتعليمات، ومراجعة جودة البيانات',
  sections: {
    dashboard: 'لوحة التقييم الرئيسية',
    quality: 'مُقيّم جودة الاستجابة',
    hallucination: 'مدقق الهلوسة والتحقق من الحقائق',
    instruction: 'مختبر الالتزام بالتعليمات',
    pairwise: 'المقارن الثنائي للاستجابات',
    robustness: 'مختبر متانة البرومبت والحالات الحدية',
    rubric: 'مولّد معايير التقييم (Rubrics)',
    dataset: 'مدقق جودة مجموعات البيانات',
    history: 'سجل التقييمات',
    settings: 'إعدادات المختبر',
  },
  sectionShort: {
    dashboard: 'لوحة التحكم',
    quality: 'جودة الاستجابة',
    hallucination: 'تدقيق الحقائق',
    instruction: 'الالتزام بالتعليمات',
    pairwise: 'المقارنة الثنائية',
    robustness: 'متانة البرومبت',
    rubric: 'معايير التقييم',
    dataset: 'جودة البيانات',
    history: 'السجل',
    settings: 'الإعدادات',
  },
  moduleLabels: {
    quality: 'جودة الاستجابة',
    hallucination: 'تدقيق الهلوسة',
    instruction: 'الالتزام بالتعليمات',
    pairwise: 'المقارنة الثنائية',
    robustness: 'متانة البرومبت',
    rubric: 'مولّد المعايير',
    dataset: 'جودة البيانات',
  },
  reviewStatus: {
    pending: 'بانتظار المراجعة',
    approved: 'معتمد',
    rejected: 'مرفوض',
    needs_revision: 'يحتاج تعديل',
  },
  claimClassification: {
    supported: 'مدعوم بالدليل المقدم',
    contradicted: 'متناقض مع الدليل المقدم',
    unsupported: 'غير مدعوم بالأدلة المتاحة',
    requires_external_verification: 'يتطلب تحققاً خارجياً',
    opinion: 'رأي أو تفسير',
  },
  pairwiseDecision: {
    response_a: 'الاستجابة (أ) أفضل',
    response_b: 'الاستجابة (ب) أفضل',
    comparable: 'الاستجابتان متقاربتان',
    insufficient_evidence: 'الأدلة غير كافية للحسم',
  },
  robustnessCategory: {
    normal: 'حالة اعتيادية',
    missing_info: 'معلومات ناقصة',
    ambiguous: 'مدخلات غامضة',
    conflicting: 'تعليمات متعارضة',
    unexpected_format: 'تنسيق غير متوقع',
    boundary: 'حالة حدّية',
    irrelevant: 'مدخل خارج السياق',
    adversarial: 'مدخل مضلل أو عدائي',
  },
  epistemic: {
    aiAssessment: 'تقييم مولّد بالذكاء الاصطناعي',
    evidenceSupported: 'نتيجة مدعومة بالدليل',
    humanDecision: 'قرار المراجع البشري',
    externalVerification: 'يتطلب تحققاً خارجياً',
    aiDisclaimerBanner:
      'نتائج التقييم الآلي هي تقديرات تحليلية وليست حقائق مؤكدة. يرجى مراجعة الدرجات والنتائج في قسم المراجعة البشرية قبل الاعتماد النهائي.',
    noExternalBrowseBanner:
      'لم يتم إجراء بحث خارجي على الويب أو تحقق من مصادر حية. يتم تقييم الادعاءات بناءً على المراجع المقدمة فقط.',
    manualModelsNotice:
      'يستخدم التقييم الآلي واجهة Google Gemini على الخادم. يتم تقييم مخرجات ChatGPT وClaude والنماذج الأخرى بشفافية عبر لصق المخرجات يدوياً.',
  },
  actions: {
    runEvaluation: 'تشغيل التقييم',
    running: 'جارٍ التقييم...',
    saveToHistory: 'حفظ في السجل',
    updateRecord: 'حفظ تعديلات المراجعة',
    saved: 'تم الحفظ',
    openReport: 'التقرير والتصدير',
    exportMarkdown: 'تنزيل Markdown (.md)',
    exportJson: 'تنزيل JSON (.json)',
    exportHtml: 'تنزيل HTML (.html)',
    printReport: 'طباعة / حفظ PDF',
    copyMarkdown: 'نسخ Markdown',
    resetForm: 'مسح المدخلات',
    close: 'إغلاق',
    delete: 'حذف',
    confirmDelete: 'تأكيد الحذف',
    cancel: 'إلغاء',
    reopen: 'فتح السجل',
    approve: 'اعتماد',
    reject: 'رفض',
    duplicate: 'نسخ',
    edit: 'تعديل',
    save: 'حفظ',
    useInQuality: 'استخدام في مُقيّم الجودة',
    generateScenarios: 'توليد سيناريوهات الاختبار',
    runGeminiCandidate: 'توليد عبر Gemini',
    evaluateResponses: 'تقييم الاستجابات الفعلية',
    uploadFile: 'رفع ملف JSONL / JSON / CSV',
    exportApprovedDataset: 'تصدير النسخة المعتمدة',
  },
  dashboard: {
    title: 'لوحة التقييم الرئيسية',
    subtitle: 'مؤشرات محسوبة بدقة من سجلاتك المحفوظة فقط — بدون أي بيانات وهمية',
    totalEvaluations: 'إجمالي التقييمات',
    averageScore: 'متوسط الدرجة',
    detectedIssues: 'الملاحظات المرصودة',
    pairwiseCompleted: 'المقارنات الثنائية',
    robustnessCompleted: 'اختبارات المتانة',
    datasetAuditsCompleted: 'تدقيقات البيانات',
    trendsTitle: 'اتجاه درجات التقييم بمرور الوقت',
    trendsEmpty: 'احفظ تقييماً واحداً على الأقل يحتوي على درجة لعرض الاتجاه الزمني.',
    recentActivity: 'أحدث نشاطات التقييم',
    emptyTitle: 'لا توجد تقييمات مسجلة بعد',
    emptyBody:
      'جميع الأرقام في هذه اللوحة تُحسب حصرياً من التقييمات المكتملة التي تقوم بحفظها. ابدأ بأي أداة أدناه لبناء سجل تقييم موثوق.',
    startFirstEval: 'ابدأ تقييماً جديداً',
    realMetricsNotice: 'تعكس جميع المؤشرات السجلات المحفوظة محلياً في المتصفح فقط.',
    pairwiseBreakdown: 'توزيع قرارات المقارنة الثنائية',
  },
  review: {
    panelTitle: 'المراجعة البشرية والاعتماد',
    statusLabel: 'حالة المراجعة',
    reviewerName: 'اسم المراجع',
    overrideScore: 'تعديل الدرجة بشرياً (0–5 اختياري)',
    originalAiScore: 'درجة الذكاء الاصطناعي الأصلية (محفوظة)',
    notesLabel: 'ملاحظات المراجع البشري ومبررات القرار',
    notesPlaceholder: 'وثّق خطوات التحقق، أي اختلاف مع تقييم الذكاء الاصطناعي، أو سبب الاعتماد...',
    titleLabel: 'عنوان سجل التقييم',
    immutableNotice: 'تبقى مخرجات التقييم الآلي الأصلية محفوظة كما هي إلى جانب تعديلات المراجع البشري.',
    lastReviewed: 'آخر مراجعة',
    notReviewedYet: 'لم يتم الاعتماد البشري بعد',
  },
  common: {
    modelProvider: 'مزود النموذج المُقيَّم',
    modelName: 'اسم النموذج (اختياري)',
    source: 'مصدر الاستجابة',
    manualPaste: 'مدخل يدوياً',
    geminiApi: 'واجهة Gemini',
    unevaluable: 'المعلومات غير كافية للتقييم',
    uncertaintyFlags: 'مؤشرات عدم اليقين والتنبيهات',
    externalVerificationList: 'عناصر تتطلب تحققاً خارجياً',
    evidence: 'الدليل المقتبس',
    explanation: 'التعليل',
    weaknesses: 'نقاط الضعف',
    strengths: 'نقاط القوة',
    improvements: 'التحسينات المقترحة',
    recommendedAction: 'الإجراء الموصى به',
    confidence: 'مستوى الثقة',
    noItems: 'لا يوجد',
    scoreOutOf5: '/ 5',
    errorPrefix: 'خطأ في التقييم',
    apiUnavailableHint: 'تأكد من ضبط GEMINI_API_KEY في إعدادات الخادم (Settings > Secrets).',
  },
  history: {
    title: 'سجل التقييمات',
    subtitle: 'ابحث وصفّ السجلات المحفوظة وأعد فتحها أو صدّر تقاريرها',
    searchPlaceholder: 'ابحث بالعنوان أو النموذج أو ملاحظات المراجع...',
    allModules: 'جميع الوحدات',
    allStatuses: 'جميع حالات المراجعة',
    emptyTitle: 'لا توجد تقييمات مطابقة',
    emptyBody: 'قم بتشغيل وحفظ تقييم من أي وحدة، أو قم بتعديل خيارات التصفية.',
    recordsCount: 'سجل',
    deleteConfirmText: 'هل تريد حذف سجل التقييم هذا نهائياً؟',
  },
  settings: {
    title: 'إعدادات المختبر والبيئة',
    subtitle: 'تخصيص اللغة، إعدادات المراجع الافتراضية، حماية البيانات، وإدارة التخزين',
    languageLabel: 'لغة الواجهة ومخرجات التقييم',
    defaultReviewerLabel: 'اسم المراجع البشري الافتراضي',
    defaultProviderLabel: 'مزود النموذج الافتراضي',
    defaultModelNameLabel: 'اسم النموذج الافتراضي (مثال: gpt-4o, claude-3.7-sonnet)',
    autoSaveLabel: 'الحفظ التلقائي للتقييمات المكتملة في السجل',
    autoSaveDesc: 'يحفظ كل تقييم مكتمل تلقائياً بحالة «بانتظار المراجعة» في سجل التقييمات.',
    minimizeInputsLabel: 'تقليص المدخلات المحفوظة (وضع الخصوصية)',
    minimizeInputsDesc: 'يقتصر تخزين النصوص الطويلة على 240 حرفاً عند الحفظ في تخزين المتصفح.',
    apiStatusTitle: 'حالة واجهة الذكاء الاصطناعي والخادم',
    geminiConnected: 'مفتاح Google Gemini API مضبوط على الخادم (جاهز للتقييم)',
    geminiMissing: 'لم يتم اكتشاف GEMINI_API_KEY على الخادم',
    externalProvidersNote:
      'واجهات ChatGPT وClaude غير مربوطة مباشرة. يمكنك تقييم مخرجات أي نموذج عبر لصق استجاباته يدوياً.',
    storageTitle: 'التخزين وقيود الاستمرارية',
    storageLimitationNote:
      'لا توجد قاعدة بيانات خارجية مربوطة حالياً في مساحة العمل. يتم حفظ السجلات والمعايير في تخزين المتصفح المحلي (localStorage بحد تقريبي 5 ميجابايت، وعلى هذا الجهاز/المتصفح فقط). استخدم خيار تصدير النسخة الاحتياطية لحفظ بياناتك أو نقلها.',
    exportBackup: 'تصدير نسخة احتياطية (.json)',
    importBackup: 'استيراد نسخة احتياطية (.json)',
    clearAllData: 'مسح جميع بيانات المختبر',
    clearConfirmText: 'هل تريد مسح جميع التقييمات والمعايير المحفوظة من تخزين المتصفح نهائياً؟',
    importSuccess: 'تم استيراد النسخة الاحتياطية بنجاح.',
    importError: 'ملف النسخة الاحتياطية غير صالح.',
  },
};

export function getEvalStrings(lang: EvalLanguage): EvalLabStrings {
  return lang === 'ar' ? AR : EN;
}
