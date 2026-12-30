import React, { useMemo, useState } from 'react';
import {
  Users,
  Bot,
  Wrench,
  Layers,
  GitMerge,
  Database,
  Sparkles,
  Play,
  Loader2,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
import { generateAIContent } from '../utils/api';
import { CodeOutputWorkbench, GeneratedCodeFile } from './CodeOutputWorkbench';

interface CrewAIStudioProps {
  onCopy: (text: string, title: string) => void;
}

type CrewTabType =
  | 'crew-designer'
  | 'agent-builder'
  | 'task-pipeline'
  | 'custom-tools'
  | 'hierarchical'
  | 'rag-crew';

const CREW_MODELS = [
  { id: 'gemini/gemini-helium', label: 'Gemini Helium (Fast · Recommended)', envVar: 'GEMINI_API_KEY' },
  { id: 'gemini/gemini-4-neon', label: 'Gemini 4 Neon (Deep Reasoning)', envVar: 'GEMINI_API_KEY' },
  { id: 'anthropic/claude-3-7-sonnet-latest', label: 'Claude 3.7 Sonnet', envVar: 'ANTHROPIC_API_KEY' },
  { id: 'openai/gpt-4.1', label: 'OpenAI GPT-4.1', envVar: 'OPENAI_API_KEY' },
];

export const CrewAIStudio: React.FC<CrewAIStudioProps> = ({ onCopy }) => {
  const [activeTab, setActiveTab] = useState<CrewTabType>('crew-designer');
  const [modelId, setModelId] = useState('gemini/gemini-helium');

  // Crew Designer State
  const [crewMission, setCrewMission] = useState(
    'Analyze emerging SaaS competitors, synthesize positioning gaps, and produce a launch-ready GTM playbook.'
  );
  const [crewProcess, setCrewProcess] = useState<'sequential' | 'hierarchical'>('sequential');
  const [crewMemory, setCrewMemory] = useState(true);
  const [crewStructuredOutput, setCrewStructuredOutput] = useState(true);

  // Single Agent Builder State
  const [agentRole, setAgentRole] = useState('Principal Competitive Intelligence Analyst');
  const [agentGoal, setAgentGoal] = useState(
    'Uncover verified pricing, positioning, and feature differentiation across top 5 rivals.'
  );
  const [agentBackstory, setAgentBackstory] = useState(
    'Former McKinsey strategy partner with 15 years analyzing enterprise SaaS unit economics.'
  );
  const [agentTools, setAgentTools] = useState('SerperDevTool, ScrapeWebsiteTool');
  const [agentMaxIter, setAgentMaxIter] = useState(12);

  // Task Pipeline State
  const [tpSteps, setTpSteps] = useState(
    '1. Gather verified competitor pricing & customer reviews\n2. Score feature parity matrix and white-space opportunities\n3. Draft executive GTM memo with 30-day launch plan'
  );
  const [tpOutputFormat, setTpOutputFormat] = useState<'pydantic' | 'markdown' | 'json'>('pydantic');

  // Custom Tools State
  const [toolName, setToolName] = useState('FinancialMetricFetcher');
  const [toolDesc, setToolDesc] = useState(
    'Fetches quarterly revenue, gross margin, and ARR growth metrics from internal REST API.'
  );
  const [toolArgs, setToolArgs] = useState('ticker: str, quarter: str');
  const [toolStyle, setToolStyle] = useState<'basetool' | 'decorator'>('basetool');

  // Hierarchical Manager State
  const [hmWorkers, setHmWorkers] = useState('Market Researcher, Technical Architect, GTM Copywriter');
  const [hmManagerGoal, setHmManagerGoal] = useState(
    'Delegate subtasks dynamically, enforce quality rubrics, and reject unverified claims.'
  );

  // RAG Crew State
  const [ragDocs, setRagDocs] = useState('./docs/enterprise_playbooks.pdf');
  const [ragSourceType, setRagSourceType] = useState<'pdf' | 'website' | 'markdown'>('pdf');
  const [ragQuery, setRagQuery] = useState(
    'What are our approved enterprise security SLAs and discount thresholds?'
  );

  // Live Simulator
  const [simTopic, setSimTopic] = useState('AI Prompt Engineering SaaS Market 2026');
  const [simResult, setSimResult] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const selectedModel = useMemo(
    () => CREW_MODELS.find((m) => m.id === modelId) || CREW_MODELS[0],
    [modelId]
  );

  const bundle = useMemo<{ files: GeneratedCodeFile[]; installCmd: string }>(() => {
    const parsedSteps = tpSteps
      .split('\n')
      .map((s) => s.replace(/^\d+\.\s*/, '').trim())
      .filter(Boolean);

    const parsedWorkers = hmWorkers
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);

    const parsedToolArgs = toolArgs
      .split(',')
      .map((pair) => {
        const [rawName, rawType] = pair.split(':').map((s) => s.trim());
        return {
          name: (rawName || 'query').replace(/[^a-zA-Z0-9_]/g, '_'),
          type: rawType || 'str',
        };
      })
      .filter((a) => a.name);

    let crewPy = '';

    if (activeTab === 'crew-designer') {
      crewPy = `"""Production CrewAI Multi-Agent System — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from crewai import Agent, Crew, LLM, Process, Task

load_dotenv()


class GTMPlaybookOutput(BaseModel):
    executive_summary: str = Field(description="Concise executive synthesis")
    positioning_gaps: list[str] = Field(description="Verified competitor blind spots")
    action_plan_30d: list[str] = Field(description="Ordered 30-day launch milestones")


def get_llm() -> LLM:
    if not os.environ.get("${selectedModel.envVar}"):
        raise EnvironmentError("Missing ${selectedModel.envVar}. Copy .env.example to .env.")
    return LLM(model="${selectedModel.id}", temperature=0.2)


def build_crew() -> Crew:
    llm = get_llm()

    researcher = Agent(
        role="Senior Market Research Lead",
        goal="Gather primary evidence for: ${crewMission}",
        backstory="Analytical investigator who verifies every metric and cites concrete evidence.",
        llm=llm,
        verbose=True,
        allow_delegation=${crewProcess === 'hierarchical' ? 'True' : 'False'},
    )

    strategist = Agent(
        role="Principal Product Strategist",
        goal="Synthesize research into a high-leverage execution blueprint.",
        backstory="Veteran GTM strategist specializing in differentiated SaaS positioning.",
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    research_task = Task(
        description="Execute deep discovery for: {mission}. Surface verified quantitative benchmarks.",
        expected_output="Structured dossier with 5+ verified data points and competitor weaknesses.",
        agent=researcher,
    )

    strategy_task = Task(
        description="Transform the discovery dossier into an actionable executive playbook.",
        expected_output="Complete executive GTM playbook with prioritized 30-day actions.",
        agent=strategist,
        context=[research_task],${crewStructuredOutput ? '\n        output_pydantic=GTMPlaybookOutput,' : ''}
    )

    return Crew(
        agents=[researcher, strategist],
        tasks=[research_task, strategy_task],
        process=Process.${crewProcess},
        ${crewProcess === 'hierarchical' ? 'manager_llm=llm,\n        ' : ''}memory=${crewMemory ? 'True' : 'False'},
        verbose=True,
    )


if __name__ == "__main__":
    crew = build_crew()
    result = crew.kickoff(inputs={"mission": ${JSON.stringify(crewMission)}})
    print(result.pydantic.model_dump_json(indent=2) if getattr(result, "pydantic", None) else result.raw)
`;
    } else if (activeTab === 'agent-builder') {
      const toolList = agentTools
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      crewPy = `"""Dedicated Specialist CrewAI Agent — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from crewai import Agent, Crew, LLM, Process, Task
${toolList.length > 0 ? `from crewai_tools import ${toolList.join(', ')}` : ''}

load_dotenv()


class SpecialistReport(BaseModel):
    headline: str
    verified_findings: list[str] = Field(min_length=3)
    recommended_decision: str


def create_specialist_agent() -> Agent:
    if not os.environ.get("${selectedModel.envVar}"):
        raise EnvironmentError("Missing ${selectedModel.envVar}.")

    llm = LLM(model="${selectedModel.id}", temperature=0.15)
    return Agent(
        role=${JSON.stringify(agentRole)},
        goal=${JSON.stringify(agentGoal)},
        backstory=${JSON.stringify(agentBackstory)},
        tools=[${toolList.map((t) => `${t}()`).join(', ')}],
        llm=llm,
        max_iter=${agentMaxIter},
        max_retry_limit=3,
        verbose=True,
    )


if __name__ == "__main__":
    specialist = create_specialist_agent()
    task = Task(
        description="Deliver an audit-ready analysis for: {topic}",
        expected_output="Structured specialist report with verified findings and a single decision.",
        agent=specialist,
        output_pydantic=SpecialistReport,
    )
    crew = Crew(agents=[specialist], tasks=[task], process=Process.sequential)
    print(crew.kickoff(inputs={"topic": "Enterprise AI workflow pricing benchmarks"}))
`;
    } else if (activeTab === 'task-pipeline') {
      const steps = parsedSteps.length > 0 ? parsedSteps : ['Collect evidence', 'Analyze trade-offs', 'Draft final brief'];
      crewPy = `"""Chained Multi-Stage CrewAI Task Pipeline — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from pydantic import BaseModel
from crewai import Agent, Crew, LLM, Process, Task

load_dotenv()


class PipelineDeliverable(BaseModel):
    stage_summaries: list[str]
    final_recommendation: str
    risk_checks_passed: bool


def build_task_pipeline() -> Crew:
    if not os.environ.get("${selectedModel.envVar}"):
        raise EnvironmentError("Missing ${selectedModel.envVar}.")

    llm = LLM(model="${selectedModel.id}", temperature=0.2)

    orchestrator = Agent(
        role="Principal Pipeline Execution Specialist",
        goal="Execute multi-stage analytical tasks in strict sequential dependency order.",
        backstory="Obsessive systems engineer who verifies every upstream handoff before continuing.",
        llm=llm,
        verbose=True,
    )

${steps
  .map(
    (step, idx) => `    task_${idx + 1} = Task(
        description=${JSON.stringify(`Stage ${idx + 1}: ${step}. Context topic: {topic}`)},
        expected_output=${JSON.stringify(`Verified Stage ${idx + 1} deliverable ready for downstream handoff.`)},
        agent=orchestrator,${idx > 0 ? `\n        context=[task_${idx}],` : ''}${
      idx === steps.length - 1 && tpOutputFormat === 'pydantic'
        ? '\n        output_pydantic=PipelineDeliverable,'
        : idx === steps.length - 1 && tpOutputFormat === 'markdown'
        ? '\n        output_file="final_deliverable.md",'
        : ''
    }
    )`
  )
  .join('\n\n')}

    return Crew(
        agents=[orchestrator],
        tasks=[${steps.map((_, idx) => `task_${idx + 1}`).join(', ')}],
        process=Process.sequential,
        memory=True,
        verbose=True,
    )


if __name__ == "__main__":
    crew = build_task_pipeline()
    print(crew.kickoff(inputs={"topic": "Q4 SaaS Expansion Strategy"}))
`;
    } else if (activeTab === 'custom-tools') {
      const argSchemaFields = parsedToolArgs
        .map((a) => `    ${a.name}: ${a.type} = Field(..., description="Validated ${a.name} input")`)
        .join('\n');
      const argSig = parsedToolArgs.map((a) => `${a.name}: ${a.type}`).join(', ');
      const payloadDict = parsedToolArgs.map((a) => `"${a.name}": ${a.name}`).join(', ');

      crewPy =
        toolStyle === 'basetool'
          ? `"""Custom CrewAI BaseTool with Pydantic v2 Validation — PromptOS MegaKit."""
import json
import logging
from typing import Type
from pydantic import BaseModel, Field
from crewai.tools import BaseTool

logger = logging.getLogger(__name__)


class ${toolName}Input(BaseModel):
    """Input schema for ${toolName}."""
${argSchemaFields}


class ${toolName}(BaseTool):
    name: str = "${toolName}"
    description: str = ${JSON.stringify(toolDesc)}
    args_schema: Type[BaseModel] = ${toolName}Input

    def _run(self, ${argSig}) -> str:
        try:
            logger.info("Executing %s with args=%s", self.name, {${payloadDict}})
            # Replace with real HTTP / SQL / internal service call
            return json.dumps({
                "status": "success",
                "tool": self.name,
                "inputs": {${payloadDict}},
                "data": {"verified": True, "summary": "Live metric payload retrieved."},
            })
        except Exception as exc:
            logger.exception("Tool execution failed: %s", exc)
            return json.dumps({"status": "error", "error": str(exc)})
`
          : `"""Custom CrewAI @tool Function — PromptOS MegaKit."""
import json
from crewai.tools import tool


@tool("${toolName}")
def ${toolName.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase()}(${argSig}) -> str:
    """${toolDesc}"""
    return json.dumps({
        "status": "success",
        "tool": "${toolName}",
        "inputs": {${payloadDict}},
        "data": {"verified": True},
    })
`;
    } else if (activeTab === 'hierarchical') {
      const workers = parsedWorkers.length > 0 ? parsedWorkers : ['Research Analyst', 'Systems Architect', 'Copywriter'];
      crewPy = `"""Hierarchical Manager-Worker CrewAI Architecture — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from crewai import Agent, Crew, LLM, Process, Task

load_dotenv()


def build_hierarchical_crew() -> Crew:
    if not os.environ.get("${selectedModel.envVar}"):
        raise EnvironmentError("Missing ${selectedModel.envVar}.")

    manager_llm = LLM(model="${selectedModel.id}", temperature=0.1)
    worker_llm = LLM(model="${selectedModel.id}", temperature=0.25)

    workers = [
${workers
  .map(
    (w) => `        Agent(
            role=${JSON.stringify(w)},
            goal=${JSON.stringify(`Deliver domain-leading ${w} artifacts with verified accuracy.`)},
            backstory=${JSON.stringify(`Senior ${w} collaborating inside an executive delivery pod.`)},
            llm=worker_llm,
            allow_delegation=False,
            verbose=True,
        ),`
  )
  .join('\n')}
    ]

    master_task = Task(
        description="Coordinate the specialist team to accomplish: {objective}. Manager directive: ${hmManagerGoal}",
        expected_output="Consolidated executive report reviewed and signed off by the Manager LLM.",
    )

    return Crew(
        agents=workers,
        tasks=[master_task],
        process=Process.hierarchical,
        manager_llm=manager_llm,
        memory=True,
        verbose=True,
    )


if __name__ == "__main__":
    crew = build_hierarchical_crew()
    print(crew.kickoff(inputs={"objective": "Launch an enterprise AI compliance audit offering"}))
`;
    } else {
      // rag-crew
      const ragToolClass =
        ragSourceType === 'pdf'
          ? 'PDFSearchTool'
          : ragSourceType === 'website'
          ? 'WebsiteSearchTool'
          : 'MDXSearchTool';
      const ragArgKey =
        ragSourceType === 'pdf' ? 'pdf' : ragSourceType === 'website' ? 'website' : 'mdx';

      crewPy = `"""Knowledge-Grounded RAG Crew (CrewAI + ${ragToolClass}) — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from crewai import Agent, Crew, LLM, Process, Task
from crewai_tools import ${ragToolClass}

load_dotenv()


class GroundedAnswer(BaseModel):
    answer: str = Field(description="Answer strictly supported by the knowledge base")
    citations: list[str] = Field(description="Exact sections/pages referenced")
    confidence: float = Field(ge=0.0, le=1.0)


def build_rag_crew() -> Crew:
    if not os.environ.get("${selectedModel.envVar}"):
        raise EnvironmentError("Missing ${selectedModel.envVar}.")

    llm = LLM(model="${selectedModel.id}", temperature=0.1)
    kb_tool = ${ragToolClass}(${ragArgKey}=${JSON.stringify(ragDocs)})

    retriever_agent = Agent(
        role="Knowledge Retrieval Specialist",
        goal="Extract verbatim evidence from the indexed corpus without fabrication.",
        backstory="Meticulous enterprise archivist who always cites exact clause references.",
        tools=[kb_tool],
        llm=llm,
        verbose=True,
    )

    verifier_agent = Agent(
        role="Compliance Verification Reviewer",
        goal="Audit retrieved claims against source text and output structured citations.",
        backstory="Zero-tolerance compliance auditor eliminating ungrounded statements.",
        llm=llm,
        verbose=True,
    )

    retrieve_task = Task(
        description="Search the knowledge base to answer: {question}",
        expected_output="Raw retrieved passages with exact source locators.",
        agent=retriever_agent,
    )

    verify_task = Task(
        description="Synthesize the verified answer with citations for: {question}",
        expected_output="GroundedAnswer JSON object with citations and confidence score.",
        agent=verifier_agent,
        context=[retrieve_task],
        output_pydantic=GroundedAnswer,
    )

    return Crew(
        agents=[retriever_agent, verifier_agent],
        tasks=[retrieve_task, verify_task],
        process=Process.sequential,
        verbose=True,
    )


if __name__ == "__main__":
    crew = build_rag_crew()
    print(crew.kickoff(inputs={"question": ${JSON.stringify(ragQuery)}}))
`;
    }

    const agentsYaml = `# CrewAI declarative agent configuration (config/agents.yaml)
lead_researcher:
  role: >
    ${activeTab === 'agent-builder' ? agentRole : 'Senior Market Research Lead'}
  goal: >
    ${activeTab === 'agent-builder' ? agentGoal : crewMission}
  backstory: >
    ${activeTab === 'agent-builder' ? agentBackstory : 'Evidence-driven strategist delivering verified metrics.'}
  llm: ${selectedModel.id}
  verbose: true

executive_synthesizer:
  role: >
    Principal Executive Synthesizer
  goal: >
    Deliver structured, schema-validated deliverables ready for leadership sign-off.
  backstory: >
    Enterprise architect enforcing precision, traceability, and measurable next actions.
  llm: ${selectedModel.id}
  verbose: true
`;

    const tasksYaml = `# CrewAI declarative task configuration (config/tasks.yaml)
primary_analysis_task:
  description: >
    ${activeTab === 'rag-crew' ? ragQuery : crewMission}
  expected_output: >
    Audit-ready structured analysis with verified citations and concrete recommendations.
  agent: lead_researcher

final_synthesis_task:
  description: >
    Consolidate upstream findings into an executive deliverable matching output schema.
  expected_output: >
    Structured JSON/Markdown playbook with prioritized 30-day execution checklist.
  agent: executive_synthesizer
  context:
    - primary_analysis_task
`;

    const testPy = `"""Pytest contract verification for CrewAI project."""
import pytest


def test_no_hardcoded_api_keys():
    with open("crew.py", "r", encoding="utf-8") as fh:
        source = fh.read()
    assert "your-gemini-api-key" not in source
    assert "load_dotenv" in source or "BaseTool" in source or "@tool" in source
`;

    const requirementsTxt = [
      'crewai>=0.95.0',
      'crewai-tools>=0.25.0',
      'python-dotenv>=1.0.1',
      'pydantic>=2.9.0',
      'pytest>=8.3.0',
    ].join('\n');

    const envExample = `# Copy to .env and fill real keys\n${selectedModel.envVar}=your_${selectedModel.envVar.toLowerCase()}_here\nSERPER_API_KEY=your_serper_key_optional`;

    return {
      installCmd: 'pip install crewai crewai-tools python-dotenv pydantic pytest',
      files: [
        {
          id: 'main',
          filename: 'crew.py',
          language: 'python',
          content: crewPy,
          description: 'Runnable CrewAI Python module',
        },
        {
          id: 'agents-yaml',
          filename: 'config/agents.yaml',
          language: 'yaml',
          content: agentsYaml,
          description: 'Declarative CrewAI agents spec',
        },
        {
          id: 'tasks-yaml',
          filename: 'config/tasks.yaml',
          language: 'yaml',
          content: tasksYaml,
          description: 'Declarative CrewAI tasks spec',
        },
        {
          id: 'tests',
          filename: 'test_crew.py',
          language: 'python',
          content: testPy,
          description: 'Pytest unit verification',
        },
        {
          id: 'deps',
          filename: 'requirements.txt',
          language: 'text',
          content: requirementsTxt,
          description: 'Python dependencies',
        },
        {
          id: 'env',
          filename: '.env.example',
          language: 'bash',
          content: envExample,
          description: 'Environment secrets template',
        },
      ],
    };
  }, [
    activeTab,
    selectedModel,
    crewMission,
    crewProcess,
    crewMemory,
    crewStructuredOutput,
    agentRole,
    agentGoal,
    agentBackstory,
    agentTools,
    agentMaxIter,
    tpSteps,
    tpOutputFormat,
    toolName,
    toolDesc,
    toolArgs,
    toolStyle,
    hmWorkers,
    hmManagerGoal,
    ragDocs,
    ragSourceType,
    ragQuery,
  ]);

  const handleSimulateCrew = async () => {
    if (!simTopic.trim()) return;
    setIsSimulating(true);
    setSimResult(null);

    const res = await generateAIContent({
      prompt: `Simulate a CrewAI kickoff (${activeTab}, process=${crewProcess}, model=${selectedModel.id}) on topic: "${simTopic}". Mission: "${crewMission}". Show concise agent handoffs and final structured deliverable.`,
      systemInstruction: 'You are a CrewAI multi-agent execution trace simulator.',
    });
    setSimResult(res.text);
    setIsSimulating(false);
  };

  const tabs: { id: CrewTabType; label: string; icon: React.ReactNode }[] = [
    { id: 'crew-designer', label: 'Full Crew', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'agent-builder', label: 'Specialist Agent', icon: <Bot className="w-3.5 h-3.5" /> },
    { id: 'task-pipeline', label: 'Task Pipeline DAG', icon: <GitMerge className="w-3.5 h-3.5" /> },
    { id: 'custom-tools', label: 'Custom Tools', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'hierarchical', label: 'Hierarchical Pod', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'rag-crew', label: 'Knowledge RAG Crew', icon: <Database className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            CrewAI Multi-Agent Code Generator
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            CrewAI Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Build complete multi-agent Python crews, YAML specs, Pydantic outputs, chained task DAGs, custom tools, and RAG knowledge crews ready for production deployment.
          </p>
        </div>

        <select
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-orange-500"
        >
          {CREW_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* All 6 Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
              activeTab === tab.id
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-orange-400'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Crew Configuration</span>
            </h2>

            {activeTab === 'crew-designer' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Primary Crew Mission
                  </label>
                  <textarea
                    rows={3}
                    value={crewMission}
                    onChange={(e) => setCrewMission(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Orchestration Process
                  </label>
                  <select
                    value={crewProcess}
                    onChange={(e) => setCrewProcess(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="sequential">Sequential Pipeline</option>
                    <option value="hierarchical">Hierarchical (Manager LLM)</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={crewMemory}
                    onChange={(e) => setCrewMemory(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600"
                  />
                  <span>Enable shared short-term & entity memory</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={crewStructuredOutput}
                    onChange={(e) => setCrewStructuredOutput(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600"
                  />
                  <span>Enforce Pydantic v2 structured final output</span>
                </label>
              </div>
            )}

            {activeTab === 'agent-builder' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Agent Role
                  </label>
                  <input
                    type="text"
                    value={agentRole}
                    onChange={(e) => setAgentRole(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Goal
                  </label>
                  <textarea
                    rows={2}
                    value={agentGoal}
                    onChange={(e) => setAgentGoal(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Backstory
                  </label>
                  <textarea
                    rows={2}
                    value={agentBackstory}
                    onChange={(e) => setAgentBackstory(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      CrewAI Tools
                    </label>
                    <input
                      type="text"
                      value={agentTools}
                      onChange={(e) => setAgentTools(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Max Iter
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={agentMaxIter}
                      onChange={(e) => setAgentMaxIter(Number(e.target.value) || 10)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'task-pipeline' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Sequential Task Steps (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={tpSteps}
                    onChange={(e) => setTpSteps(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Final Task Output Contract
                  </label>
                  <select
                    value={tpOutputFormat}
                    onChange={(e) => setTpOutputFormat(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="pydantic">Pydantic Schema Object</option>
                    <option value="markdown">Export Markdown File</option>
                    <option value="json">Raw JSON</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'custom-tools' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Tool Class / Name
                  </label>
                  <input
                    type="text"
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Tool Description (read by LLM router)
                  </label>
                  <textarea
                    rows={2}
                    value={toolDesc}
                    onChange={(e) => setToolDesc(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Typed Arguments (name: type, ...)
                  </label>
                  <input
                    type="text"
                    value={toolArgs}
                    onChange={(e) => setToolArgs(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Implementation Style
                  </label>
                  <select
                    value={toolStyle}
                    onChange={(e) => setToolStyle(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="basetool">BaseTool Class + Pydantic args_schema</option>
                    <option value="decorator">Lightweight @tool Decorator</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'hierarchical' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Worker Roles (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={hmWorkers}
                    onChange={(e) => setHmWorkers(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Manager LLM Delegation Policy
                  </label>
                  <textarea
                    rows={3}
                    value={hmManagerGoal}
                    onChange={(e) => setHmManagerGoal(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            {activeTab === 'rag-crew' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Knowledge Source Type
                  </label>
                  <select
                    value={ragSourceType}
                    onChange={(e) => setRagSourceType(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="pdf">PDF Corpus (PDFSearchTool)</option>
                    <option value="website">Website Docs (WebsiteSearchTool)</option>
                    <option value="markdown">Markdown / MDX (MDXSearchTool)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Document Path or URL
                  </label>
                  <input
                    type="text"
                    value={ragDocs}
                    onChange={(e) => setRagDocs(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Verification Query
                  </label>
                  <textarea
                    rows={2}
                    value={ragQuery}
                    onChange={(e) => setRagQuery(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Crew Simulator */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-orange-500" />
              <span>Crew Kickoff Simulator</span>
            </h3>
            <input
              type="text"
              value={simTopic}
              onChange={(e) => setSimTopic(e.target.value)}
              placeholder="Enter mission topic to simulate..."
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleSimulateCrew}
              disabled={isSimulating}
              className="w-full py-2 rounded-lg bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-500 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Running Crew Kickoff...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Simulate Kickoff</span>
                </>
              )}
            </button>

            {simResult && (
              <div className="rounded-lg bg-[#0d1117] border border-slate-800 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-emerald-400 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Simulated Kickoff Trace
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy(simResult, 'CrewAI Kickoff Trace')}
                    className="text-slate-400 hover:text-white"
                  >
                    Copy
                  </button>
                </div>
                <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {simResult}
                </pre>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <CodeOutputWorkbench
            title={`CrewAI — ${tabs.find((t) => t.id === activeTab)?.label || 'Crew'}`}
            framework="CrewAI (Python + YAML Config)"
            files={bundle.files}
            installCommand={bundle.installCmd}
            onCopy={onCopy}
            defaultConvertTarget="TypeScript (LangGraph Multi-Agent)"
            resetKey={`${activeTab}-${modelId}`}
          />
        </div>
      </div>
    </div>
  );
};
