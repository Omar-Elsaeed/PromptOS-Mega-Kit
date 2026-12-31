import React from 'react';
import { Shield, Sparkles } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: any) => void;
  language?: 'en' | 'ar';
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, language = 'en' }) => {
  const isAr = language === 'ar';

  return (
    <footer className="border-t border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#141211] py-10 px-4 sm:px-6 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#E85D26] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-zinc-50">
                Prompt<span className="text-[#E85D26] dark:text-orange-400">OS</span>
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              {isAr
                ? 'مكتبة مطالبات احترافية، استوديوهات بناء الوكلاء، ومختبر تقييم نماذج ذكاء اصطناعي قائم على الأدلة للفرق الهندسية والمنتجات.'
                : 'Structured AI prompt library, agent code studios, and evidence-based LLM Evaluation Lab for engineers, product teams, and AI operators.'}
            </p>
          </div>

          {/* Core Workflows */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              {isAr ? 'سير العمل الأساسي' : 'Workflows'}
            </h4>
            <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'مكتبة المطالبات (150 ألف)' : 'Prompt Library (150K)'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('builder')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'معالج البناء الذكي' : 'Smart Builder Wizard'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('fable5')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'منهجية Fable 5' : 'Fable 5 Anatomy'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('eval-lab')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 font-semibold text-zinc-900 dark:text-zinc-200 transition-colors cursor-pointer"
                >
                  {isAr ? 'مختبر تقييم النماذج' : 'LLM Evaluation Lab'}
                </button>
              </li>
            </ul>
          </div>

          {/* Agentic Studios */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              {isAr ? 'استوديوهات الهندسة' : 'Engineering Studios'}
            </h4>
            <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('bedrock')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  Amazon Bedrock Agents
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('langchain')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  LangChain &amp; LangGraph
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('crewai')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  CrewAI Studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('agents')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'مخططات الوكلاء' : 'Agent Blueprints'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('automation')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'أتمتة n8n وMake' : 'n8n & Make Automations'}
                </button>
              </li>
            </ul>
          </div>

          {/* Ecosystem */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              {isAr ? 'الموارد والمنظومة' : 'Resources'}
            </h4>
            <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('knowledge')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'بوابة المعرفة' : 'Knowledge Portal'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'مجتمع المبتكرين' : 'Community Hub'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('store')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'متجر المطالبات' : 'Prompt Store'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('growth')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'محرك النمو (3 مسارات)' : '3-Path Growth Engine'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('carousel')}
                  className="hover:text-[#E85D26] dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {isAr ? 'استوديو الكاروسيل' : 'Viral Carousel Studio'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="tabular-nums">
            {isAr
              ? '© 2026 PromptOS · 150,000 قالب · 300 قطاع · 20 قسماً'
              : '© 2026 PromptOS · 150,000 Templates · 300 Verticals · 20 Sections'}
          </div>
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
            <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{isAr ? 'عزل مفاتيح API على الخادم' : 'Server-Side API Key Isolation'}</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
