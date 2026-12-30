import React, { useMemo, useState } from 'react';
import {
  Link2,
  GitBranch,
  Database,
  Wrench,
  MessageSquare,
  Sparkles,
  Play,
  Loader2,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
import { generateAIContent } from '../utils/api';
import { CodeOutputWorkbench, GeneratedCodeFile } from './CodeOutputWorkbench';

interface LangChainStudioProps {
  onCopy: (text: string, title: string) => void;
}

type LangChainTab = 'lcel-chain' | 'state-machine' | 'rag-pipeline' | 'tool-agent' | 'memory-chat';
type RuntimeLang = 'python' | 'typescript';

interface ModelSpec {
  id: string;
  label: string;
  envVar: string;
  pyPkg: string;
  pyImport: string;
  pyInit: string;
  tsPkg: string;
  tsImport: string;
  tsInit: string;
}

const MODELS: ModelSpec[] = [
  {
    id: 'gemini-helium',
    label: 'Gemini Helium (Fast · Recommended)',
    envVar: 'GEMINI_API_KEY',
    pyPkg: 'langchain-google-genai>=2.1.0',
    pyImport: 'from langchain_google_genai import ChatGoogleGenerativeAI',
    pyInit: 'ChatGoogleGenerativeAI(model="gemini-helium", google_api_key=os.environ["GEMINI_API_KEY"], temperature=0.2)',
    tsPkg: '@langchain/google-genai',
    tsImport: 'import { ChatGoogleGenerativeAI } from "@langchain/google-genai";',
    tsInit: 'new ChatGoogleGenerativeAI({ model: "gemini-helium", apiKey: process.env.GEMINI_API_KEY, temperature: 0.2 })',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon (Deep Reasoning)',
    envVar: 'GEMINI_API_KEY',
    pyPkg: 'langchain-google-genai>=2.1.0',
    pyImport: 'from langchain_google_genai import ChatGoogleGenerativeAI',
    pyInit: 'ChatGoogleGenerativeAI(model="gemini-4-neon", google_api_key=os.environ["GEMINI_API_KEY"], temperature=0.1)',
    tsPkg: '@langchain/google-genai',
    tsImport: 'import { ChatGoogleGenerativeAI } from "@langchain/google-genai";',
    tsInit: 'new ChatGoogleGenerativeAI({ model: "gemini-4-neon", apiKey: process.env.GEMINI_API_KEY, temperature: 0.1 })',
  },
  {
    id: 'claude-3-7-sonnet-latest',
    label: 'Claude 3.7 Sonnet',
    envVar: 'ANTHROPIC_API_KEY',
    pyPkg: 'langchain-anthropic>=0.3.0',
    pyImport: 'from langchain_anthropic import ChatAnthropic',
    pyInit: 'ChatAnthropic(model="claude-3-7-sonnet-latest", temperature=0.2)',
    tsPkg: '@langchain/anthropic',
    tsImport: 'import { ChatAnthropic } from "@langchain/anthropic";',
    tsInit: 'new ChatAnthropic({ model: "claude-3-7-sonnet-latest", temperature: 0.2 })',
  },
  {
    id: 'gpt-4.1',
    label: 'OpenAI GPT-4.1',
    envVar: 'OPENAI_API_KEY',
    pyPkg: 'langchain-openai>=0.3.0',
    pyImport: 'from langchain_openai import ChatOpenAI',
    pyInit: 'ChatOpenAI(model="gpt-4.1", temperature=0.2)',
    tsPkg: '@langchain/openai',
    tsImport: 'import { ChatOpenAI } from "@langchain/openai";',
    tsInit: 'new ChatOpenAI({ model: "gpt-4.1", temperature: 0.2 })',
  },
];

export const LangChainStudio: React.FC<LangChainStudioProps> = ({ onCopy }) => {
  const [activeTab, setActiveTab] = useState<LangChainTab>('lcel-chain');
  const [runtimeLang, setRuntimeLang] = useState<RuntimeLang>('python');
  const [selectedModelId, setSelectedModelId] = useState<string>('gemini-helium');

  // LCEL Chain State
  const [lcelSystem, setLcelSystem] = useState(
    'You are a Principal Financial Risk Analyst. Return concise, audit-ready insights with concrete numerical rationale.'
  );
  const [lcelUser, setLcelUser] = useState('Analyze this quarterly report for margin risks: {input_text}');
  const [lcelParser, setLcelParser] = useState<'pydantic' | 'json' | 'str'>('pydantic');
  const [lcelStreaming, setLcelStreaming] = useState(true);
  const [lcelRetries, setLcelRetries] = useState(3);

  // LangGraph State Machine State
  const [smNodes, setSmNodes] = useState('research_node, fact_check_node, draft_node, review_node');
  const [smRouting, setSmRouting] = useState('score < 0.85 -> research_node else END');
  const [smPersistence, setSmPersistence] = useState<'memory' | 'sqlite'>('sqlite');

  // RAG Pipeline State
  const [ragSource, setRagSource] = useState<'pdf' | 'web' | 'markdown'>('pdf');
  const [ragChunkSize, setRagChunkSize] = useState('1000');
  const [ragOverlap, setRagOverlap] = useState('200');
  const [ragVectorstore, setRagVectorstore] = useState<'qdrant' | 'chroma' | 'pgvector'>('qdrant');
  const [ragRerank, setRagRerank] = useState(true);

  // Tool Agent (LangGraph create_react_agent) State
  const [taTools, setTaTools] = useState('fetch_market_metrics, query_sql_warehouse, trigger_slack_alert');
  const [taHitl, setTaHitl] = useState(true);
  const [taSystemPrompt, setTaSystemPrompt] = useState(
    'You are an Autonomous Operations Agent. Always verify data with tools before recommending actions.'
  );

  // Memory Chat State
  const [mcMemory, setMcMemory] = useState<'sliding-window' | 'summary' | 'vector'>('sliding-window');
  const [mcBackend, setMcBackend] = useState<'sqlite' | 'redis' | 'postgres'>('sqlite');
  const [mcWindowSize, setMcWindowSize] = useState('12');

  // Simulator State
  const [simInput, setSimInput] = useState(
    'Q3 SaaS revenue grew 18% YoY to $42M, while net dollar retention dipped from 118% to 109% and CAC payback extended to 21 months.'
  );
  const [simOutput, setSimOutput] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const modelSpec = useMemo(
    () => MODELS.find((m) => m.id === selectedModelId) || MODELS[0],
    [selectedModelId]
  );

  const parsedNodes = useMemo(
    () =>
      smNodes
        .split(',')
        .map((n) => n.trim().replace(/[^a-zA-Z0-9_]/g, '_'))
        .filter(Boolean),
    [smNodes]
  );

  const parsedTools = useMemo(
    () =>
      taTools
        .split(',')
        .map((t) => t.trim().replace(/[^a-zA-Z0-9_]/g, '_'))
        .filter(Boolean),
    [taTools]
  );

  const bundle = useMemo<{ files: GeneratedCodeFile[]; installCmd: string }>(() => {
    const isPy = runtimeLang === 'python';
    const envLines = [
      '# Copy to .env and populate real secrets (never commit .env)',
      `${modelSpec.envVar}=your_${modelSpec.envVar.toLowerCase()}_here`,
      'LANGCHAIN_TRACING_V2=true',
      'LANGCHAIN_API_KEY=your_langsmith_key_here',
      'LANGCHAIN_PROJECT=promptos-production',
    ];
    if (activeTab === 'rag-pipeline' && ragVectorstore === 'qdrant') {
      envLines.push('QDRANT_URL=http://localhost:6333');
    }
    if (activeTab === 'rag-pipeline' && ragVectorstore === 'pgvector') {
      envLines.push('DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/vectors');
    }
    if (activeTab === 'memory-chat' && mcBackend === 'redis') {
      envLines.push('REDIS_URL=redis://localhost:6379/0');
    }
    if (activeTab === 'memory-chat' && mcBackend === 'postgres') {
      envLines.push('DATABASE_URL=postgresql://postgres:postgres@localhost:5432/chat_memory');
    }

    const envFile: GeneratedCodeFile = {
      id: 'env',
      filename: '.env.example',
      language: 'bash',
      content: envLines.join('\n'),
      description: 'Environment template (zero hardcoded keys)',
    };

    const dockerfile: GeneratedCodeFile = {
      id: 'docker',
      filename: 'Dockerfile',
      language: 'dockerfile',
      content: isPy
        ? `FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "main.py"]`
        : `FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
CMD ["npx", "tsx", "index.ts"]`,
      description: 'Production container image',
    };

    if (!isPy) {
      // TypeScript (@langchain/langgraph / @langchain/core)
      const tsDeps = [
        '@langchain/core',
        modelSpec.tsPkg,
        '@langchain/langgraph',
        'zod',
        'dotenv',
      ];
      let mainTs = '';

      if (activeTab === 'lcel-chain') {
        const schemaBlock =
          lcelParser === 'pydantic'
            ? `const AnalysisSchema = z.object({
  summary: z.string().describe("Executive 2-sentence summary"),
  keyRisks: z.array(z.string()).describe("Concrete quantified risks"),
  confidenceScore: z.number().min(0).max(1),
  nextAction: z.string(),
});`
            : '';
        const runnableLine =
          lcelParser === 'pydantic'
            ? `const structuredLlm = llm.withStructuredOutput(AnalysisSchema).withRetry({ stopAfterAttempt: ${lcelRetries} });\nconst chain = prompt.pipe(structuredLlm);`
            : lcelParser === 'json'
            ? `const chain = prompt.pipe(llm.withRetry({ stopAfterAttempt: ${lcelRetries} })).pipe(new JsonOutputParser());`
            : `const chain = prompt.pipe(llm.withRetry({ stopAfterAttempt: ${lcelRetries} })).pipe(new StringOutputParser());`;

        mainTs = `import "dotenv/config";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser, JsonOutputParser } from "@langchain/core/output_parsers";
import { z } from "zod";
${modelSpec.tsImport}

if (!process.env.${modelSpec.envVar}) {
  throw new Error("Missing ${modelSpec.envVar} in environment.");
}

${schemaBlock}

export function buildPipeline() {
  const llm = ${modelSpec.tsInit};
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", ${JSON.stringify(lcelSystem)}],
    ["human", ${JSON.stringify(lcelUser)}],
  ]);

  ${runnableLine}
  return chain;
}

export async function runPipeline(inputText: string) {
  const chain = buildPipeline();
  ${
    lcelStreaming && lcelParser === 'str'
      ? `const stream = await chain.stream({ input_text: inputText });
  let full = "";
  for await (const chunk of stream) {
    process.stdout.write(chunk);
    full += chunk;
  }
  return full;`
      : `return await chain.invoke({ input_text: inputText });`
  }
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  runPipeline("Sample quarterly filing with 18% YoY revenue growth.")
    .then((res) => console.log(JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error("Pipeline error:", err);
      process.exit(1);
    });
}`;
      } else if (activeTab === 'state-machine') {
        const nodes = parsedNodes.length > 0 ? parsedNodes : ['research_node', 'draft_node', 'review_node'];
        const firstNode = nodes[0];
        const lastNode = nodes[nodes.length - 1];
        mainTs = `import "dotenv/config";
import { Annotation, StateGraph, START, END, MemorySaver } from "@langchain/langgraph";
${modelSpec.tsImport}

if (!process.env.${modelSpec.envVar}) {
  throw new Error("Missing ${modelSpec.envVar} in environment.");
}

const GraphState = Annotation.Root({
  task: Annotation<string>(),
  artifacts: Annotation<string[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  score: Annotation<number>({
    reducer: (_prev, next) => next,
    default: () => 0,
  }),
  iterations: Annotation<number>({
    reducer: (prev, next) => prev + next,
    default: () => 0,
  }),
});

const llm = ${modelSpec.tsInit};

${nodes
  .map(
    (node, i) => `async function ${node}(state: typeof GraphState.State) {
  const res = await llm.invoke(
    \`Stage ${i + 1} (${node}) for task: \${state.task}. Prior context: \${state.artifacts.join(" | ")}\`
  );
  return {
    artifacts: [\`[${node}] \${String(res.content)}\`],
    iterations: 1,
    score: ${i === nodes.length - 1 ? 'state.iterations >= 2 ? 0.92 : 0.78' : 'state.score'},
  };
}`
  )
  .join('\n\n')}

// Conditional router: ${smRouting}
function routeAfterReview(state: typeof GraphState.State) {
  if (state.score < 0.85 && state.iterations < 4) {
    return "${firstNode}";
  }
  return END;
}

export function buildWorkflow() {
  const workflow = new StateGraph(GraphState)
${nodes.map((n) => `    .addNode("${n}", ${n})`).join('\n')}
    .addEdge(START, "${firstNode}")
${nodes
  .slice(0, -1)
  .map((n, idx) => `    .addEdge("${n}", "${nodes[idx + 1]}")`)
  .join('\n')}
    .addConditionalEdges("${lastNode}", routeAfterReview, ["${firstNode}", END]);

  return workflow.compile({ checkpointer: new MemorySaver() });
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const app = buildWorkflow();
  app
    .invoke(
      { task: "Produce an enterprise go-to-market analysis" },
      { configurable: { thread_id: "session-001" } }
    )
    .then((out) => console.log("Final state:", JSON.stringify(out, null, 2)));
}`;
      } else if (activeTab === 'tool-agent') {
        const tools = parsedTools.length > 0 ? parsedTools : ['fetch_metrics', 'send_alert'];
        mainTs = `import "dotenv/config";
import { tool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { MemorySaver } from "@langchain/langgraph";
import { z } from "zod";
${modelSpec.tsImport}

if (!process.env.${modelSpec.envVar}) {
  throw new Error("Missing ${modelSpec.envVar} in environment.");
}

${tools
  .map(
    (toolName) => `const ${toolName} = tool(
  async ({ query }) => {
    // Replace with real API / database integration
    return JSON.stringify({ tool: "${toolName}", query, status: "ok", timestamp: new Date().toISOString() });
  },
  {
    name: "${toolName}",
    description: "Executes ${toolName.replace(/_/g, ' ')} with structured validation.",
    schema: z.object({ query: z.string().min(2).describe("Target parameter or query") }),
  }
);`
  )
  .join('\n\n')}

export function createProductionAgent() {
  const llm = ${modelSpec.tsInit};
  return createReactAgent({
    llm,
    tools: [${tools.join(', ')}],
    checkpointSaver: new MemorySaver(),
    prompt: ${JSON.stringify(taSystemPrompt)},${
          taHitl ? '\n    interruptBefore: ["tools"], // Human-in-the-Loop approval gate before tool execution' : ''
        }
  });
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const agent = createProductionAgent();
  const config = { configurable: { thread_id: "ops-run-42" } };
  agent
    .invoke({ messages: [{ role: "user", content: "Inspect current metrics and flag anomalies." }] }, config)
    .then((result) => console.log(result.messages.at(-1)?.content));
}`;
      } else {
        // RAG or Memory Chat in TypeScript
        mainTs = `import "dotenv/config";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { RunnableWithMessageHistory } from "@langchain/core/runnables";
import { InMemoryChatMessageHistory } from "@langchain/core/chat_history";
${modelSpec.tsImport}

if (!process.env.${modelSpec.envVar}) {
  throw new Error("Missing ${modelSpec.envVar} in environment.");
}

const sessionStore = new Map<string, InMemoryChatMessageHistory>();

function getSessionHistory(sessionId: string) {
  if (!sessionStore.has(sessionId)) {
    sessionStore.set(sessionId, new InMemoryChatMessageHistory());
  }
  return sessionStore.get(sessionId)!;
}

export function buildConversationalPipeline() {
  const llm = ${modelSpec.tsInit};
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a precision AI assistant (${activeTab === 'rag-pipeline' ? `RAG source=${ragSource}, vectorstore=${ragVectorstore}, chunk=${ragChunkSize}` : `memory=${mcMemory}, backend=${mcBackend}, window=${mcWindowSize}`}). Cite sources verbatim."],
    new MessagesPlaceholder("history"),
    ["human", "{input}"],
  ]);

  return new RunnableWithMessageHistory({
    runnable: prompt.pipe(llm),
    getMessageHistory: getSessionHistory,
    inputMessagesKey: "input",
    historyMessagesKey: "history",
  });
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const chain = buildConversationalPipeline();
  chain
    .invoke({ input: "Summarize our deployment checklist." }, { configurable: { sessionId: "user-101" } })
    .then((res) => console.log(res.content));
}`;
      }

      const tsTest = `import { describe, it, expect } from "vitest";
import fs from "node:fs";

describe("LangChain TypeScript Pipeline Contract", () => {
  it("loads secrets from environment instead of hardcoded keys", () => {
    const src = fs.readFileSync("./index.ts", "utf-8");
    expect(src).toContain("process.env.${modelSpec.envVar}");
    expect(src).not.toContain("your-gemini-api-key");
  });

  it("exports runnable builder entrypoint", async () => {
    process.env.${modelSpec.envVar} = "test-placeholder-key";
    const mod = await import("./index.ts");
    expect(Object.keys(mod).length).toBeGreaterThan(0);
  });
});`;

      const packageJson = JSON.stringify(
        {
          name: `promptos-${activeTab}`,
          version: '1.0.0',
          type: 'module',
          scripts: {
            start: 'tsx index.ts',
            test: 'vitest run',
          },
          dependencies: Object.fromEntries(tsDeps.map((d) => [d, 'latest'])),
          devDependencies: {
            tsx: 'latest',
            typescript: 'latest',
            vitest: 'latest',
          },
        },
        null,
        2
      );

      return {
        installCmd: `npm install ${tsDeps.join(' ')} && npm install -D tsx vitest`,
        files: [
          {
            id: 'main',
            filename: 'index.ts',
            language: 'typescript',
            content: mainTs,
            description: 'Modern LangChain / LangGraph ESM module',
          },
          {
            id: 'tests',
            filename: 'index.test.ts',
            language: 'typescript',
            content: tsTest,
            description: 'Vitest contract tests',
          },
          {
            id: 'deps',
            filename: 'package.json',
            language: 'json',
            content: packageJson,
            description: 'Node.js dependencies',
          },
          envFile,
          dockerfile,
        ],
      };
    }

    // Python 3.12 Modern LangChain / LangGraph v1+
    const pyDeps = [
      'python-dotenv>=1.0.1',
      'pydantic>=2.9.0',
      'langchain-core>=0.3.30',
      modelSpec.pyPkg,
    ];
    let mainPy = '';

    if (activeTab === 'lcel-chain') {
      const parserImport =
        lcelParser === 'pydantic'
          ? 'from pydantic import BaseModel, Field'
          : lcelParser === 'json'
          ? 'from langchain_core.output_parsers import JsonOutputParser'
          : 'from langchain_core.output_parsers import StrOutputParser';

      const schemaDef =
        lcelParser === 'pydantic'
          ? `class AnalysisResult(BaseModel):
    summary: str = Field(description="Executive 2-sentence synthesis")
    key_risks: list[str] = Field(description="Top quantified risk drivers")
    confidence_score: float = Field(ge=0.0, le=1.0)
    recommended_action: str = Field(description="Immediate prioritized next step")
`
          : '';

      const chainDef =
        lcelParser === 'pydantic'
          ? `structured_llm = llm.with_structured_output(AnalysisResult).with_retry(stop_after_attempt=${lcelRetries})
    return prompt | structured_llm`
          : lcelParser === 'json'
          ? `return prompt | llm.with_retry(stop_after_attempt=${lcelRetries}) | JsonOutputParser()`
          : `return prompt | llm.with_retry(stop_after_attempt=${lcelRetries}) | StrOutputParser()`;

      mainPy = `"""Production LCEL Pipeline — Generated by PromptOS MegaKit."""
import logging
import os
from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
${parserImport}
${modelSpec.pyImport}

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

${schemaDef}
def build_chain():
    if not os.environ.get("${modelSpec.envVar}"):
        raise EnvironmentError("Missing ${modelSpec.envVar}. Copy .env.example to .env.")

    llm = ${modelSpec.pyInit}
    prompt = ChatPromptTemplate.from_messages([
        ("system", ${JSON.stringify(lcelSystem)}),
        ("human", ${JSON.stringify(lcelUser)}),
    ])
    ${chainDef}


def run_pipeline(input_text: str):
    chain = build_chain()
    logger.info("Invoking LCEL pipeline (model=%s, parser=%s)", "${modelSpec.id}", "${lcelParser}")
    ${
      lcelStreaming && lcelParser === 'str'
        ? `chunks = []
    for chunk in chain.stream({"input_text": input_text}):
        print(chunk, end="", flush=True)
        chunks.append(chunk)
    print()
    return "".join(chunks)`
        : `result = chain.invoke({"input_text": input_text})
    return result.model_dump() if hasattr(result, "model_dump") else result`
    }


if __name__ == "__main__":
    output = run_pipeline("Q3 SaaS revenue grew 18% YoY to $42M; NDR slipped to 109%.")
    print(output)
`;
    } else if (activeTab === 'state-machine') {
      pyDeps.push('langgraph>=0.3.0');
      if (smPersistence === 'sqlite') pyDeps.push('langgraph-checkpoint-sqlite>=2.0.0');
      const nodes = parsedNodes.length > 0 ? parsedNodes : ['research_node', 'fact_check_node', 'draft_node', 'review_node'];
      const firstNode = nodes[0];
      const lastNode = nodes[nodes.length - 1];

      mainPy = `"""Production LangGraph Stateful Workflow — PromptOS MegaKit."""
import operator
import os
from typing import Annotated, Literal, TypedDict
from dotenv import load_dotenv
from langgraph.graph import END, START, StateGraph
${
  smPersistence === 'sqlite'
    ? 'from langgraph.checkpoint.sqlite import SqliteSaver'
    : 'from langgraph.checkpoint.memory import MemorySaver'
}
${modelSpec.pyImport}

load_dotenv()


class WorkflowState(TypedDict):
    task: str
    artifacts: Annotated[list[str], operator.add]
    quality_score: float
    iterations: int


def get_llm():
    if not os.environ.get("${modelSpec.envVar}"):
        raise EnvironmentError("Missing ${modelSpec.envVar}.")
    return ${modelSpec.pyInit}


${nodes
  .map(
    (node, idx) => `def ${node}(state: WorkflowState) -> dict:
    llm = get_llm()
    prompt = f"Stage ${idx + 1} (${node}) for task: {state['task']}\\nContext: {state.get('artifacts', [])}"
    response = llm.invoke(prompt)
    return {
        "artifacts": [f"[${node}] {response.content}"],
        "iterations": state.get("iterations", 0) + 1,
        "quality_score": ${idx === nodes.length - 1 ? '0.92 if state.get("iterations", 0) >= 2 else 0.78' : 'state.get("quality_score", 0.0)'},
    }`
  )
  .join('\n\n\n')}


# Conditional Routing Rule: ${smRouting}
def route_next(state: WorkflowState) -> Literal["${firstNode}", "__end__"]:
    if state.get("quality_score", 0.0) < 0.85 and state.get("iterations", 0) < 4:
        return "${firstNode}"
    return END


def build_graph(checkpointer=None):
    builder = StateGraph(WorkflowState)
${nodes.map((n) => `    builder.add_node("${n}", ${n})`).join('\n')}
    builder.add_edge(START, "${firstNode}")
${nodes
  .slice(0, -1)
  .map((n, idx) => `    builder.add_edge("${n}", "${nodes[idx + 1]}")`)
  .join('\n')}
    builder.add_conditional_edges("${lastNode}", route_next)
    return builder.compile(checkpointer=checkpointer)


if __name__ == "__main__":
    ${
      smPersistence === 'sqlite'
        ? `with SqliteSaver.from_conn_string("checkpoints.sqlite") as checkpointer:
        app = build_graph(checkpointer=checkpointer)
        result = app.invoke(
            {"task": "Audit enterprise security architecture", "artifacts": [], "quality_score": 0.0, "iterations": 0},
            config={"configurable": {"thread_id": "thread-prod-001"}},
        )
        print(result)`
        : `app = build_graph(checkpointer=MemorySaver())
    result = app.invoke(
        {"task": "Audit enterprise security architecture", "artifacts": [], "quality_score": 0.0, "iterations": 0},
        config={"configurable": {"thread_id": "thread-prod-001"}},
    )
    print(result)`
    }
`;
    } else if (activeTab === 'rag-pipeline') {
      pyDeps.push('langchain-community>=0.3.0', 'langchain-text-splitters>=0.3.0');
      if (ragVectorstore === 'qdrant') pyDeps.push('langchain-qdrant>=0.2.0', 'qdrant-client>=1.12.0');
      if (ragVectorstore === 'chroma') pyDeps.push('langchain-chroma>=0.2.0');
      if (ragVectorstore === 'pgvector') pyDeps.push('langchain-postgres>=0.0.12', 'psycopg[binary]>=3.2.0');
      if (ragSource === 'pdf') pyDeps.push('pypdf>=5.0.0');

      const loaderSnippet =
        ragSource === 'pdf'
          ? `from langchain_community.document_loaders import PyPDFLoader\n    docs = PyPDFLoader(source_uri).load()`
          : ragSource === 'web'
          ? `from langchain_community.document_loaders import WebBaseLoader\n    docs = WebBaseLoader([source_uri]).load()`
          : `from langchain_community.document_loaders import TextLoader\n    docs = TextLoader(source_uri, encoding="utf-8").load()`;

      const vsSnippet =
        ragVectorstore === 'qdrant'
          ? `from langchain_qdrant import QdrantVectorStore
    vectorstore = QdrantVectorStore.from_documents(
        splits, embeddings, url=os.environ.get("QDRANT_URL", ":memory:"), collection_name="promptos_kb"
    )`
          : ragVectorstore === 'chroma'
          ? `from langchain_chroma import Chroma
    vectorstore = Chroma.from_documents(splits, embeddings, persist_directory="./chroma_db")`
          : `from langchain_postgres import PGVector
    vectorstore = PGVector.from_documents(
        splits, embeddings, connection=os.environ["DATABASE_URL"], collection_name="promptos_kb"
    )`;

      mainPy = `"""Production Hybrid RAG Pipeline with Citations — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate
${modelSpec.pyImport}

load_dotenv()


class CitedAnswer(BaseModel):
    answer: str = Field(description="Grounded answer using only provided chunks")
    citations: list[str] = Field(description="Source IDs or page numbers supporting the answer")
    grounded: bool = Field(description="False if the context lacks sufficient evidence")


def build_retriever(source_uri: str):
    ${loaderSnippet}
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=${Number(ragChunkSize) || 1000},
        chunk_overlap=${Number(ragOverlap) || 200},
        add_start_index=True,
    )
    splits = splitter.split_documents(docs)
    embeddings = GoogleGenerativeAIEmbeddings(model="models/text-embedding-004")
    ${vsSnippet}
    return vectorstore.as_retriever(search_type="mmr", search_kwargs={"k": ${ragRerank ? 8 : 5}, "fetch_k": 20})


def query_rag(source_uri: str, question: str) -> CitedAnswer:
    if not os.environ.get("${modelSpec.envVar}"):
        raise EnvironmentError("Missing ${modelSpec.envVar}.")

    retriever = build_retriever(source_uri)
    retrieved = retriever.invoke(question)
    ${
      ragRerank
        ? `# Lightweight reciprocal-rank / lexical overlap rerank before generation
    q_terms = set(question.lower().split())
    retrieved = sorted(
        retrieved,
        key=lambda d: len(q_terms.intersection(d.page_content.lower().split())),
        reverse=True,
    )[:4]`
        : ''
    }
    context_block = "\\n\\n".join(
        f"[Source {i + 1} | {doc.metadata.get('source', 'kb')}]\\n{doc.page_content}"
        for i, doc in enumerate(retrieved)
    )

    llm = ${modelSpec.pyInit}.with_structured_output(CitedAnswer)
    prompt = ChatPromptTemplate.from_messages([
        ("system", "Answer strictly from the numbered context chunks. Cite [Source N] for every claim."),
        ("human", "Context:\\n{context}\\n\\nQuestion: {question}"),
    ])
    return (prompt | llm).invoke({"context": context_block, "question": question})


if __name__ == "__main__":
    print(query_rag("${ragSource === 'web' ? 'https://docs.example.com/architecture' : ragSource === 'pdf' ? './handbook.pdf' : './knowledge.md'}", "What is our SLA recovery objective?"))
`;
    } else if (activeTab === 'tool-agent') {
      pyDeps.push('langgraph>=0.3.0');
      const tools = parsedTools.length > 0 ? parsedTools : ['fetch_market_metrics', 'query_sql_warehouse'];

      mainPy = `"""Production LangGraph ReAct Tool Agent (Modern v1+) — PromptOS MegaKit."""
import json
import os
from datetime import datetime, timezone
from dotenv import load_dotenv
from langchain_core.tools import tool
from langgraph.checkpoint.memory import MemorySaver
from langgraph.prebuilt import create_react_agent
${modelSpec.pyImport}

load_dotenv()


${tools
  .map(
    (toolName) => `@tool
def ${toolName}(query: str) -> str:
    """Execute ${toolName.replace(/_/g, ' ')} with strict input validation."""
    if not query.strip():
        return json.dumps({"error": "Empty query parameter"})
    return json.dumps({
        "tool": "${toolName}",
        "query": query,
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })`
  )
  .join('\n\n\n')}


def build_agent():
    if not os.environ.get("${modelSpec.envVar}"):
        raise EnvironmentError("Missing ${modelSpec.envVar}.")

    llm = ${modelSpec.pyInit}
    tools = [${tools.join(', ')}]
    return create_react_agent(
        model=llm,
        tools=tools,
        prompt=${JSON.stringify(taSystemPrompt)},
        checkpointer=MemorySaver(),${
          taHitl ? '\n        interrupt_before=["tools"],  # Human-in-the-Loop approval before tool calls' : ''
        }
    )


if __name__ == "__main__":
    agent = build_agent()
    config = {"configurable": {"thread_id": "agent-run-001"}}
    state = agent.invoke(
        {"messages": [("user", "Inspect latest metrics and flag any anomalies.")]},
        config=config,
    )
    ${
      taHitl
        ? `snapshot = agent.get_state(config)
    if snapshot.next:
        print("Paused before tool execution (HITL Gate):", snapshot.next)
        # To approve and resume: agent.invoke(None, config=config)`
        : `print(state["messages"][-1].content)`
    }
`;
    } else {
      // memory-chat
      if (mcBackend === 'redis') pyDeps.push('langchain-redis>=0.1.2');
      if (mcBackend === 'postgres') pyDeps.push('langchain-postgres>=0.0.12', 'psycopg[binary]>=3.2.0');
      pyDeps.push('langchain-community>=0.3.0');

      const historyFactory =
        mcBackend === 'redis'
          ? `from langchain_redis import RedisChatMessageHistory\n    return RedisChatMessageHistory(session_id=session_id, redis_url=os.environ["REDIS_URL"])`
          : mcBackend === 'postgres'
          ? `from langchain_postgres import PostgresChatMessageHistory\n    import psycopg\n    conn = psycopg.connect(os.environ["DATABASE_URL"])\n    return PostgresChatMessageHistory("chat_history", session_id, sync_connection=conn)`
          : `from langchain_community.chat_message_histories import SQLChatMessageHistory\n    return SQLChatMessageHistory(session_id=session_id, connection="sqlite:///chat_memory.db")`;

      mainPy = `"""Stateful Multi-Turn Memory Chat (${mcMemory} + ${mcBackend}) — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from langchain_core.messages import trim_messages
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables import RunnablePassthrough
from langchain_core.runnables.history import RunnableWithMessageHistory
${modelSpec.pyImport}

load_dotenv()


def get_session_history(session_id: str):
    ${historyFactory}


def build_chat_service():
    if not os.environ.get("${modelSpec.envVar}"):
        raise EnvironmentError("Missing ${modelSpec.envVar}.")

    llm = ${modelSpec.pyInit}
    trimmer = trim_messages(
        max_tokens=${Math.max(400, (Number(mcWindowSize) || 12) * 180)},
        strategy="last",
        token_counter=len,
        include_system=True,
        allow_partial=False,
    )
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You maintain accurate long-term context using ${mcMemory} memory backed by ${mcBackend}."),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{input}"),
    ])
    core_chain = (
        RunnablePassthrough.assign(history=lambda x: trimmer.invoke(x["history"]))
        | prompt
        | llm
    )
    return RunnableWithMessageHistory(
        core_chain,
        get_session_history,
        input_messages_key="input",
        history_messages_key="history",
    )


if __name__ == "__main__":
    chat = build_chat_service()
    resp = chat.invoke(
        {"input": "Remember my primary launch region is MENA and pricing is $47."},
        config={"configurable": {"session_id": "customer-session-01"}},
    )
    print(resp.content)
`;
    }

    const pyTest = `"""Offline unit tests for generated LangChain / LangGraph module."""
import os
import pytest


def test_env_var_required(monkeypatch):
    monkeypatch.delenv("${modelSpec.envVar}", raising=False)
    import main

    with pytest.raises(EnvironmentError):
        ${
          activeTab === 'lcel-chain'
            ? 'main.build_chain()'
            : activeTab === 'state-machine'
            ? 'main.get_llm()'
            : activeTab === 'rag-pipeline'
            ? 'main.query_rag("sample.md", "test")'
            : activeTab === 'tool-agent'
            ? 'main.build_agent()'
            : 'main.build_chat_service()'
        }


def test_no_hardcoded_secrets():
    with open("main.py", "r", encoding="utf-8") as fh:
        content = fh.read()
    assert "your-gemini-api-key" not in content
    assert "${modelSpec.envVar}" in content
`;

    return {
      installCmd: `pip install ${pyDeps.map((p) => `"${p}"`).join(' ')}`,
      files: [
        {
          id: 'main',
          filename: 'main.py',
          language: 'python',
          content: mainPy,
          description: 'Python 3.12 production module',
        },
        {
          id: 'tests',
          filename: 'test_main.py',
          language: 'python',
          content: pyTest,
          description: 'Pytest unit tests',
        },
        {
          id: 'deps',
          filename: 'requirements.txt',
          language: 'text',
          content: pyDeps.join('\n') + '\npytest>=8.3.0',
          description: 'Pinned Python dependencies',
        },
        envFile,
        dockerfile,
      ],
    };
  }, [
    runtimeLang,
    activeTab,
    modelSpec,
    lcelSystem,
    lcelUser,
    lcelParser,
    lcelStreaming,
    lcelRetries,
    parsedNodes,
    smRouting,
    smPersistence,
    ragSource,
    ragChunkSize,
    ragOverlap,
    ragVectorstore,
    ragRerank,
    parsedTools,
    taHitl,
    taSystemPrompt,
    mcMemory,
    mcBackend,
    mcWindowSize,
  ]);

  const handleRunSimulator = async () => {
    if (!simInput.trim()) return;
    setIsSimulating(true);
    setSimOutput(null);

    const prompt = `Simulate executing this LangChain ${activeTab} pipeline (${modelSpec.id}, parser=${lcelParser}):
System Instruction: ${lcelSystem}
Input Payload: ${simInput}

Return the realistic structured output matching the configured parser (${lcelParser}) with concise execution latency/token metrics.`;

    const res = await generateAIContent({
      prompt,
      systemInstruction: 'You are a deterministic LangChain runtime simulator. Output clean, realistic pipeline results.',
    });
    setSimOutput(res.text);
    setIsSimulating(false);
  };

  const tabs: { id: LangChainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'lcel-chain', label: 'LCEL Chain', icon: <Link2 className="w-3.5 h-3.5" /> },
    { id: 'state-machine', label: 'LangGraph State Machine', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'rag-pipeline', label: 'Hybrid RAG Pipeline', icon: <Database className="w-3.5 h-3.5" /> },
    { id: 'tool-agent', label: 'LangGraph Tool Agent', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'memory-chat', label: 'Memory Chat', icon: <MessageSquare className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            LangChain & LangGraph v1+ Code Architect
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            LangChain & LangGraph Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Generate production Python and TypeScript pipelines with Pydantic/Zod structured outputs, LangGraph checkpointers, unit tests, and live AI refactoring.
          </p>
        </div>

        {/* Language & Model Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5">
            {(['python', 'typescript'] as RuntimeLang[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setRuntimeLang(lang)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  runtimeLang === lang
                    ? 'bg-slate-900 dark:bg-orange-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'python' ? 'Python 3.12' : 'TypeScript ESM'}
              </button>
            ))}
          </div>

          <select
            value={selectedModelId}
            onChange={(e) => setSelectedModelId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-orange-500"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mode Tabs */}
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
        {/* Left Config Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Architecture Parameters</span>
            </h2>

            {activeTab === 'lcel-chain' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    System Instruction
                  </label>
                  <textarea
                    rows={3}
                    value={lcelSystem}
                    onChange={(e) => setLcelSystem(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    User Prompt Template
                  </label>
                  <input
                    type="text"
                    value={lcelUser}
                    onChange={(e) => setLcelUser(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Output Contract
                    </label>
                    <select
                      value={lcelParser}
                      onChange={(e) => setLcelParser(e.target.value as any)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="pydantic">Pydantic / Zod Schema</option>
                      <option value="json">JSON Parser</option>
                      <option value="str">String Stream</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Retry Attempts
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={lcelRetries}
                      onChange={(e) => setLcelRetries(Number(e.target.value) || 3)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={lcelStreaming}
                    onChange={(e) => setLcelStreaming(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>Enable token streaming (when String output is selected)</span>
                </label>
              </div>
            )}

            {activeTab === 'state-machine' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Graph Nodes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={smNodes}
                    onChange={(e) => setSmNodes(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Conditional Edge Policy
                  </label>
                  <input
                    type="text"
                    value={smRouting}
                    onChange={(e) => setSmRouting(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Checkpointer Persistence
                  </label>
                  <select
                    value={smPersistence}
                    onChange={(e) => setSmPersistence(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="sqlite">SQLite Checkpointer (Durable)</option>
                    <option value="memory">In-Memory Checkpointer (Fast Dev)</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'rag-pipeline' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Document Loader
                    </label>
                    <select
                      value={ragSource}
                      onChange={(e) => setRagSource(e.target.value as any)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="pdf">PDF (PyPDFLoader)</option>
                      <option value="web">Web URL (WebBaseLoader)</option>
                      <option value="markdown">Markdown / Text</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Vector Store
                    </label>
                    <select
                      value={ragVectorstore}
                      onChange={(e) => setRagVectorstore(e.target.value as any)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="qdrant">Qdrant (Production)</option>
                      <option value="chroma">Chroma (Local)</option>
                      <option value="pgvector">PostgreSQL pgvector</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Chunk Size
                    </label>
                    <input
                      type="number"
                      value={ragChunkSize}
                      onChange={(e) => setRagChunkSize(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Chunk Overlap
                    </label>
                    <input
                      type="number"
                      value={ragOverlap}
                      onChange={(e) => setRagOverlap(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ragRerank}
                    onChange={(e) => setRagRerank(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>Enable MMR retrieval + lexical reranking with inline citations</span>
                </label>
              </div>
            )}

            {activeTab === 'tool-agent' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Agent System Policy
                  </label>
                  <textarea
                    rows={3}
                    value={taSystemPrompt}
                    onChange={(e) => setTaSystemPrompt(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Tool Functions (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={taTools}
                    onChange={(e) => setTaTools(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taHitl}
                    onChange={(e) => setTaHitl(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>Human-in-the-Loop gate (interrupt_before=["tools"])</span>
                </label>
              </div>
            )}

            {activeTab === 'memory-chat' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Memory Strategy
                  </label>
                  <select
                    value={mcMemory}
                    onChange={(e) => setMcMemory(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="sliding-window">Token-Bounded Sliding Window</option>
                    <option value="summary">Rolling Conversation Summary</option>
                    <option value="vector">Long-Term Semantic Vector Memory</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Persistence Store
                    </label>
                    <select
                      value={mcBackend}
                      onChange={(e) => setMcBackend(e.target.value as any)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="sqlite">SQLite</option>
                      <option value="redis">Redis</option>
                      <option value="postgres">PostgreSQL</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Max Turns
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={50}
                      value={mcWindowSize}
                      onChange={(e) => setMcWindowSize(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Live Chain Simulator */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-orange-500" />
              <span>Pipeline Dry-Run Simulator</span>
            </h3>
            <textarea
              rows={3}
              value={simInput}
              onChange={(e) => setSimInput(e.target.value)}
              placeholder="Paste sample input payload..."
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
            />
            <button
              type="button"
              onClick={handleRunSimulator}
              disabled={isSimulating}
              className="w-full py-2 rounded-lg bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-500 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing Pipeline...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Simulate Execution</span>
                </>
              )}
            </button>

            {simOutput && (
              <div className="rounded-lg bg-[#0d1117] border border-slate-800 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-emerald-400 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Simulated Output
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy(simOutput, 'Simulated LangChain Output')}
                    className="text-slate-400 hover:text-white"
                  >
                    Copy
                  </button>
                </div>
                <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {simOutput}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Right Code Output Workbench */}
        <div className="lg:col-span-8">
          <CodeOutputWorkbench
            title={`LangChain ${tabs.find((t) => t.id === activeTab)?.label || 'Pipeline'}`}
            framework={`LangChain / LangGraph (${runtimeLang === 'python' ? 'Python 3.12' : 'TypeScript ESM'})`}
            files={bundle.files}
            installCommand={bundle.installCmd}
            onCopy={onCopy}
            defaultConvertTarget={
              runtimeLang === 'python' ? 'TypeScript (@langchain/langgraph ESM)' : 'Python 3.12 (LangGraph)'
            }
            resetKey={`${activeTab}-${runtimeLang}-${selectedModelId}`}
          />
        </div>
      </div>
    </div>
  );
};
