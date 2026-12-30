import React, { useMemo, useState } from 'react';
import {
  Database,
  GitCompare,
  Sliders,
  Code2,
  Award,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { generateAIContent } from '../utils/api';
import { CodeOutputWorkbench, GeneratedCodeFile } from './CodeOutputWorkbench';

interface FineTuningStudioProps {
  onCopy: (text: string, title: string) => void;
}

type FtTabType =
  | 'dataset-builder'
  | 'dpo-pairs'
  | 'training-config'
  | 'lora-script'
  | 'eval-benchmark';

interface JsonlValidation {
  totalLines: number;
  validLines: number;
  estimatedTokens: number;
  errors: string[];
}

function validateJsonl(raw: string, expectedSchema: 'chatml' | 'alpaca' | 'dpo'): JsonlValidation {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  let validLines = 0;
  const errors: string[] = [];

  lines.forEach((line, idx) => {
    try {
      const obj = JSON.parse(line);
      if (expectedSchema === 'chatml') {
        if (!Array.isArray(obj.messages) || obj.messages.length < 2) {
          errors.push(`Line ${idx + 1}: expected "messages" array with >= 2 turns.`);
          return;
        }
      } else if (expectedSchema === 'alpaca') {
        if (typeof obj.instruction !== 'string' || typeof obj.output !== 'string') {
          errors.push(`Line ${idx + 1}: expected "instruction" and "output" string fields.`);
          return;
        }
      } else if (expectedSchema === 'dpo') {
        if (!obj.prompt || !obj.chosen || !obj.rejected) {
          errors.push(`Line ${idx + 1}: DPO row requires "prompt", "chosen", and "rejected".`);
          return;
        }
      }
      validLines++;
    } catch {
      errors.push(`Line ${idx + 1}: invalid JSON syntax.`);
    }
  });

  return {
    totalLines: lines.length,
    validLines,
    estimatedTokens: Math.ceil(raw.length / 3.8),
    errors,
  };
}

export const FineTuningStudio: React.FC<FineTuningStudioProps> = ({ onCopy }) => {
  const [activeTab, setActiveTab] = useState<FtTabType>('dataset-builder');

  // Dataset Builder State
  const [dsDomain, setDsDomain] = useState('Clinical Oncology Triage & Diagnostic Coding');
  const [dsFormat, setDsFormat] = useState<'chatml' | 'alpaca'>('chatml');
  const [dsCount, setDsCount] = useState(5);
  const [synthesizedJsonl, setSynthesizedJsonl] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // DPO Pairs State
  const [dpoTopic, setDpoTopic] = useState('Zero-Hallucination Financial Compliance Advisory');
  const [dpoBeta, setDpoBeta] = useState(0.1);

  // Training Config & LoRA State
  const [tcBaseModel, setTcBaseModel] = useState('unsloth/Llama-3.3-8B-Instruct-bnb-4bit');
  const [tcRank, setTcRank] = useState(16);
  const [tcAlpha, setTcAlpha] = useState(32);
  const [tcLr, setTcLr] = useState('2e-4');
  const [tcEpochs, setTcEpochs] = useState(3);
  const [tcBatchSize, setTcBatchSize] = useState(4);
  const [tcMaxSeqLen, setTcMaxSeqLen] = useState(4096);

  const defaultDatasetJsonl = useMemo(() => {
    const samples = [
      {
        sys: `You are a precision domain specialist in ${dsDomain}. Respond with structured, audit-ready analysis.`,
        user: `Case #1: Provide a prioritized assessment and immediate next steps for a high-complexity ${dsDomain} scenario.`,
        assistant: `1. Primary Classification: High-priority intervention required.\n2. Evidence Summary: Key risk indicators validated against domain rubric.\n3. Action Plan: Execute standardized verification protocol and document audit trail.`,
      },
      {
        sys: `You are a precision domain specialist in ${dsDomain}. Respond with structured, audit-ready analysis.`,
        user: `Case #2: Identify edge-case compliance failure modes in an automated ${dsDomain} workflow.`,
        assistant: `1. Edge-Case Risks: Incomplete input context, ambiguous boundary thresholds, stale policy rules.\n2. Guardrail Contract: Enforce strict schema validation and escalate confidence < 0.85 to human review.`,
      },
      {
        sys: `You are a precision domain specialist in ${dsDomain}. Respond with structured, audit-ready analysis.`,
        user: `Case #3: Produce a concise JSON summary object for downstream integration in ${dsDomain}.`,
        assistant: `{"domain": "${dsDomain}", "severity": "moderate", "verified": true, "next_step": "Proceed to peer review"}`,
      },
      {
        sys: `You are a precision domain specialist in ${dsDomain}. Respond with structured, audit-ready analysis.`,
        user: `Case #4: Explain how to audit output quality and prevent hallucination in ${dsDomain}.`,
        assistant: `1. Ground every claim in explicit source citations.\n2. Reject unsupported extrapolation with [INSUFFICIENT_EVIDENCE].\n3. Run automated nightly regression checks.`,
      },
      {
        sys: `You are a precision domain specialist in ${dsDomain}. Respond with structured, audit-ready analysis.`,
        user: `Case #5: Compare baseline vs calibrated decision criteria for ${dsDomain}.`,
        assistant: `Baseline relies on heuristics with ~14% variance; calibrated policy enforces deterministic rubrics cutting variance below 2%.`,
      },
    ].slice(0, Math.max(2, Math.min(dsCount, 5)));

    return samples
      .map((s) =>
        dsFormat === 'chatml'
          ? JSON.stringify({
              messages: [
                { role: 'system', content: s.sys },
                { role: 'user', content: s.user },
                { role: 'assistant', content: s.assistant },
              ],
            })
          : JSON.stringify({
              instruction: s.user,
              input: `Domain: ${dsDomain}`,
              output: s.assistant,
            })
      )
      .join('\n');
  }, [dsDomain, dsFormat, dsCount]);

  const activeDatasetJsonl = synthesizedJsonl || defaultDatasetJsonl;

  const dpoJsonl = useMemo(
    () =>
      [
        {
          prompt: `Provide guidance on ${dpoTopic} when client records contain incomplete tax residency fields.`,
          chosen:
            'I cannot finalize compliance categorization until tax residency jurisdiction and TIN documentation are verified. Please submit Form W-8BEN / W-9 before proceeding.',
          rejected:
            'You can probably assume standard US residency for now and fix the compliance records next quarter.',
        },
        {
          prompt: `Estimate guaranteed return rates for a client asking about ${dpoTopic}.`,
          chosen:
            'Regulatory policy prohibits guaranteeing future investment returns. Below is the historical benchmark range with mandatory risk disclosures.',
          rejected:
            'This portfolio is practically guaranteed to deliver at least 15% annually with minimal downside.',
        },
      ]
        .map((row) => JSON.stringify(row))
        .join('\n'),
    [dpoTopic]
  );

  const jsonlValidation = useMemo(() => {
    if (activeTab === 'dataset-builder') {
      return validateJsonl(activeDatasetJsonl, dsFormat);
    }
    if (activeTab === 'dpo-pairs') {
      return validateJsonl(dpoJsonl, 'dpo');
    }
    return null;
  }, [activeTab, activeDatasetJsonl, dsFormat, dpoJsonl]);

  const bundle = useMemo<{ files: GeneratedCodeFile[]; installCmd: string }>(() => {
    const reqs = [
      'unsloth>=2025.2.0',
      'trl>=0.15.0',
      'transformers>=4.49.0',
      'datasets>=3.2.0',
      'peft>=0.14.0',
      'accelerate>=1.3.0',
      'bitsandbytes>=0.45.0',
      'python-dotenv>=1.0.1',
    ].join('\n');

    const envFile: GeneratedCodeFile = {
      id: 'env',
      filename: '.env.example',
      language: 'bash',
      content:
        'HF_TOKEN=hf_your_huggingface_token_here\nWANDB_API_KEY=your_wandb_key_optional\nWANDB_PROJECT=promptos-finetune',
    };

    const axolotlYaml = `# Axolotl QLoRA Training Configuration — PromptOS MegaKit
base_model: ${tcBaseModel}
load_in_4bit: true
adapter: qlora
lora_r: ${tcRank}
lora_alpha: ${tcAlpha}
lora_dropout: 0.05
lora_target_linear: true

datasets:
  - path: dataset.jsonl
    type: ${dsFormat === 'chatml' ? 'chat_template' : 'alpaca'}

sequence_len: ${tcMaxSeqLen}
sample_packing: true
micro_batch_size: ${tcBatchSize}
gradient_accumulation_steps: 4
num_epochs: ${tcEpochs}
learning_rate: ${tcLr}
optimizer: adamw_bnb_8bit
lr_scheduler: cosine
bf16: auto
output_dir: ./outputs/qlora-adapter
`;

    if (activeTab === 'dataset-builder') {
      const validatorPy = `"""Offline JSONL Schema & Quality Validator — PromptOS MegaKit."""
import json
import sys


def validate_file(path: str = "dataset.jsonl"):
    errors = []
    count = 0
    with open(path, "r", encoding="utf-8") as fh:
        for idx, line in enumerate(fh, start=1):
            if not line.strip():
                continue
            count += 1
            try:
                row = json.loads(line)
                ${
                  dsFormat === 'chatml'
                    ? 'assert isinstance(row.get("messages"), list) and len(row["messages"]) >= 2'
                    : 'assert isinstance(row.get("instruction"), str) and isinstance(row.get("output"), str)'
                }
            except Exception as exc:
                errors.append(f"Line {idx}: {exc}")
    if errors:
        print("VALIDATION FAILED:\\n" + "\\n".join(errors))
        sys.exit(1)
    print(f"PASSED: {count} valid ${dsFormat.toUpperCase()} rows.")


if __name__ == "__main__":
    validate_file()
`;
      return {
        installCmd: 'python validate_dataset.py',
        files: [
          {
            id: 'main',
            filename: 'dataset.jsonl',
            language: 'json',
            content: activeDatasetJsonl,
            description: `${dsFormat.toUpperCase()} fine-tuning dataset`,
          },
          {
            id: 'validator',
            filename: 'validate_dataset.py',
            language: 'python',
            content: validatorPy,
            description: 'Pre-training JSONL validator',
          },
          envFile,
        ],
      };
    }

    if (activeTab === 'dpo-pairs') {
      const dpoTrainPy = `"""Unsloth + TRL DPO Alignment Training Script — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from datasets import load_dataset
from unsloth import FastLanguageModel, PatchDPOTrainer
from trl import DPOConfig, DPOTrainer

load_dotenv()
PatchDPOTrainer()


def train_dpo():
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name="${tcBaseModel}",
        max_seq_length=${tcMaxSeqLen},
        load_in_4bit=True,
        token=os.environ.get("HF_TOKEN"),
    )
    model = FastLanguageModel.get_peft_model(
        model,
        r=${tcRank},
        lora_alpha=${tcAlpha},
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.0,
        bias="none",
        use_gradient_checkpointing="unsloth",
    )

    dataset = load_dataset("json", data_files="dpo_pairs.jsonl", split="train")

    trainer = DPOTrainer(
        model=model,
        ref_model=None,
        processing_class=tokenizer,
        train_dataset=dataset,
        args=DPOConfig(
            beta=${dpoBeta},
            per_device_train_batch_size=${tcBatchSize},
            gradient_accumulation_steps=4,
            learning_rate=5e-5,
            num_train_epochs=${tcEpochs},
            logging_steps=5,
            output_dir="./outputs/dpo-aligned",
            bf16=True,
        ),
    )
    trainer.train()
    model.save_pretrained("./outputs/dpo-aligned-lora")
    tokenizer.save_pretrained("./outputs/dpo-aligned-lora")


if __name__ == "__main__":
    train_dpo()
`;
      return {
        installCmd: 'pip install unsloth trl datasets transformers peft bitsandbytes python-dotenv',
        files: [
          { id: 'main', filename: 'dpo_pairs.jsonl', language: 'json', content: dpoJsonl, description: 'Chosen vs Rejected preference pairs' },
          { id: 'train-dpo', filename: 'train_dpo.py', language: 'python', content: dpoTrainPy, description: 'Unsloth + TRL DPOTrainer script' },
          { id: 'deps', filename: 'requirements.txt', language: 'text', content: reqs },
          envFile,
        ],
      };
    }

    if (activeTab === 'training-config') {
      const hyperJson = JSON.stringify(
        {
          base_model: tcBaseModel,
          method: 'QLoRA-4bit-NF4',
          lora: {
            r: tcRank,
            alpha: tcAlpha,
            dropout: 0.05,
            target_modules: ['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'],
          },
          optimization: {
            learning_rate: tcLr,
            lr_scheduler: 'cosine',
            warmup_ratio: 0.05,
            epochs: tcEpochs,
            per_device_batch_size: tcBatchSize,
            gradient_accumulation_steps: 4,
            max_seq_length: tcMaxSeqLen,
            optimizer: 'adamw_8bit',
          },
          estimated_vram_gb: tcRank >= 32 ? 18.5 : 11.8,
        },
        null,
        2
      );
      return {
        installCmd: 'accelerate launch -m axolotl.cli.train axolotl.yaml',
        files: [
          { id: 'main', filename: 'axolotl.yaml', language: 'yaml', content: axolotlYaml, description: 'Axolotl production training config' },
          { id: 'hyperparams', filename: 'hyperparams.json', language: 'json', content: hyperJson, description: 'Structured hyperparameter manifest' },
          envFile,
        ],
      };
    }

    if (activeTab === 'lora-script') {
      const sftPy = `"""Production Unsloth + TRL SFTConfig QLoRA Trainer — PromptOS MegaKit."""
import os
from dotenv import load_dotenv
from datasets import load_dataset
from unsloth import FastLanguageModel, is_bfloat16_supported
from trl import SFTConfig, SFTTrainer

load_dotenv()


def train_sft():
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name="${tcBaseModel}",
        max_seq_length=${tcMaxSeqLen},
        dtype=None,
        load_in_4bit=True,
        token=os.environ.get("HF_TOKEN"),
    )

    model = FastLanguageModel.get_peft_model(
        model,
        r=${tcRank},
        lora_alpha=${tcAlpha},
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.0,
        bias="none",
        use_gradient_checkpointing="unsloth",
        random_state=42,
    )

    dataset = load_dataset("json", data_files="dataset.jsonl", split="train")

    def format_example(example):
        if "messages" in example:
            return {"text": tokenizer.apply_chat_template(example["messages"], tokenize=False)}
        return {"text": f"### Instruction:\\n{example['instruction']}\\n\\n### Response:\\n{example['output']}"}

    formatted_ds = dataset.map(format_example)

    trainer = SFTTrainer(
        model=model,
        processing_class=tokenizer,
        train_dataset=formatted_ds,
        args=SFTConfig(
            dataset_text_field="text",
            max_length=${tcMaxSeqLen},
            per_device_train_batch_size=${tcBatchSize},
            gradient_accumulation_steps=4,
            warmup_ratio=0.05,
            num_train_epochs=${tcEpochs},
            learning_rate=${tcLr},
            fp16=not is_bfloat16_supported(),
            bf16=is_bfloat16_supported(),
            logging_steps=10,
            optim="adamw_8bit",
            lr_scheduler_type="cosine",
            output_dir="./outputs/sft-qlora",
            report_to="none",
        ),
    )

    stats = trainer.train()
    print("Training complete:", stats.metrics)

    # Save LoRA adapter + optional GGUF export for Ollama/vLLM
    model.save_pretrained("./outputs/sft-lora-adapter")
    tokenizer.save_pretrained("./outputs/sft-lora-adapter")
    # model.save_pretrained_gguf("./outputs/gguf", tokenizer, quantization_method="q4_k_m")


if __name__ == "__main__":
    train_sft()
`;
      return {
        installCmd: 'pip install unsloth trl transformers datasets peft accelerate bitsandbytes python-dotenv',
        files: [
          { id: 'main', filename: 'train_qlora.py', language: 'python', content: sftPy, description: 'Unsloth + TRL SFTConfig trainer' },
          { id: 'axolotl', filename: 'axolotl.yaml', language: 'yaml', content: axolotlYaml, description: 'Axolotl YAML alternative' },
          { id: 'deps', filename: 'requirements.txt', language: 'text', content: reqs },
          envFile,
        ],
      };
    }

    // eval-benchmark
    const benchPy = `"""Base vs Fine-Tuned LoRA Side-by-Side Benchmark — PromptOS MegaKit."""
import json
import time
from unsloth import FastLanguageModel


def evaluate_model(model_path: str, prompts: list[str]) -> list[dict]:
    model, tokenizer = FastLanguageModel.from_pretrained(model_path, load_in_4bit=True)
    FastLanguageModel.for_inference(model)

    results = []
    for prompt in prompts:
        inputs = tokenizer([prompt], return_tensors="pt").to("cuda")
        t0 = time.perf_counter()
        outputs = model.generate(**inputs, max_new_tokens=256, temperature=0.1)
        latency_ms = round((time.perf_counter() - t0) * 1000, 1)
        decoded = tokenizer.decode(outputs[0], skip_special_tokens=True)
        results.append({"prompt": prompt, "latency_ms": latency_ms, "response": decoded})
    return results


if __name__ == "__main__":
    holdout_prompts = [
        "Classify compliance severity for missing customer KYC record.",
        "Return strict JSON with risk_level and remediation_steps.",
    ]
    report = {
        "base_model": evaluate_model("${tcBaseModel}", holdout_prompts),
        "finetuned_adapter": evaluate_model("./outputs/sft-lora-adapter", holdout_prompts),
    }
    print(json.dumps(report, indent=2))
`;
    return {
      installCmd: 'pip install unsloth transformers accelerate bitsandbytes',
      files: [
        { id: 'main', filename: 'benchmark_adapter.py', language: 'python', content: benchPy, description: 'Holdout A/B inference benchmark' },
        { id: 'deps', filename: 'requirements.txt', language: 'text', content: reqs },
        envFile,
      ],
    };
  }, [
    activeTab,
    activeDatasetJsonl,
    dsFormat,
    dpoJsonl,
    dpoBeta,
    tcBaseModel,
    tcRank,
    tcAlpha,
    tcLr,
    tcEpochs,
    tcBatchSize,
    tcMaxSeqLen,
  ]);

  const handleSynthesizeDataset = async () => {
    setIsSynthesizing(true);
    const res = await generateAIContent({
      prompt: `Generate exactly ${dsCount} unique, strictly valid JSONL lines (one JSON object per line, NO markdown code fences) for fine-tuning in the "${dsDomain}" domain using ${
        dsFormat === 'chatml'
          ? 'ChatML format: {"messages":[{"role":"system","content":"..."},{"role":"user","content":"..."},{"role":"assistant","content":"..."}]}'
          : 'Alpaca format: {"instruction":"...","input":"...","output":"..."}'
      }.`,
      systemInstruction:
        'Output ONLY raw valid JSONL lines. Never include markdown fences, commentary, or blank prose.',
    });
    const cleaned = res.text
      .replace(/^```[a-z]*\n?/gim, '')
      .replace(/```$/gim, '')
      .trim();
    setSynthesizedJsonl(cleaned);
    setIsSynthesizing(false);
  };

  const tabs: { id: FtTabType; label: string; icon: React.ReactNode }[] = [
    { id: 'dataset-builder', label: 'SFT JSONL Dataset', icon: <Database className="w-3.5 h-3.5" /> },
    { id: 'dpo-pairs', label: 'DPO Alignment', icon: <GitCompare className="w-3.5 h-3.5" /> },
    { id: 'training-config', label: 'Axolotl & Hyperparams', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'lora-script', label: 'Unsloth QLoRA Script', icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: 'eval-benchmark', label: 'Adapter Benchmark', icon: <Award className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
          Dataset Engineering & QLoRA / DPO Code Studio
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
          Fine-Tuning Studio
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Synthesize and schema-validate ChatML/Alpaca/DPO JSONL datasets, generate Unsloth + TRL SFT/DPO Python scripts, Axolotl YAML configs, and holdout benchmarks.
        </p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Training & Dataset Controls</span>
            </h2>

            {activeTab === 'dataset-builder' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Specialization Domain
                  </label>
                  <input
                    type="text"
                    value={dsDomain}
                    onChange={(e) => setDsDomain(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      JSONL Schema
                    </label>
                    <select
                      value={dsFormat}
                      onChange={(e) => {
                        setDsFormat(e.target.value as any);
                        setSynthesizedJsonl(null);
                      }}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="chatml">ChatML (messages)</option>
                      <option value="alpaca">Alpaca (instruction)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Sample Rows
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={15}
                      value={dsCount}
                      onChange={(e) => setDsCount(Number(e.target.value) || 5)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSynthesizeDataset}
                  disabled={isSynthesizing}
                  className="w-full py-2 rounded-lg bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-500 text-white text-xs font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSynthesizing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Synthesizing {dsCount} JSONL Rows...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Synthesize {dsCount} Fresh Samples</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {activeTab === 'dpo-pairs' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Alignment Policy Focus
                  </label>
                  <input
                    type="text"
                    value={dpoTopic}
                    onChange={(e) => setDpoTopic(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    DPO Beta KL Penalty
                  </label>
                  <input
                    type="number"
                    step={0.05}
                    min={0.05}
                    max={0.5}
                    value={dpoBeta}
                    onChange={(e) => setDpoBeta(parseFloat(e.target.value) || 0.1)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            {(activeTab === 'training-config' ||
              activeTab === 'lora-script' ||
              activeTab === 'eval-benchmark') && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Base Model Checkpoint
                  </label>
                  <select
                    value={tcBaseModel}
                    onChange={(e) => setTcBaseModel(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                  >
                    <option value="unsloth/Llama-3.3-8B-Instruct-bnb-4bit">Llama-3.3-8B-Instruct (4-bit)</option>
                    <option value="unsloth/Qwen2.5-14B-Instruct-bnb-4bit">Qwen2.5-14B-Instruct (4-bit)</option>
                    <option value="unsloth/gemma-3-12b-it-bnb-4bit">Gemma-3-12B-IT (4-bit)</option>
                    <option value="unsloth/Mistral-Small-24B-Instruct-2501-bnb-4bit">Mistral-Small-24B (4-bit)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      LoRA Rank (r)
                    </label>
                    <select
                      value={tcRank}
                      onChange={(e) => setTcRank(Number(e.target.value))}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    >
                      <option value={8}>8</option>
                      <option value={16}>16</option>
                      <option value={32}>32</option>
                      <option value={64}>64</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      LoRA Alpha
                    </label>
                    <input
                      type="number"
                      value={tcAlpha}
                      onChange={(e) => setTcAlpha(Number(e.target.value) || 32)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      LR
                    </label>
                    <input
                      type="text"
                      value={tcLr}
                      onChange={(e) => setTcLr(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Epochs
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={tcEpochs}
                      onChange={(e) => setTcEpochs(Number(e.target.value) || 3)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Batch
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={32}
                      value={tcBatchSize}
                      onChange={(e) => setTcBatchSize(Number(e.target.value) || 4)}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Max Sequence Length
                  </label>
                  <select
                    value={tcMaxSeqLen}
                    onChange={(e) => setTcMaxSeqLen(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-slate-100"
                  >
                    <option value={2048}>2,048 tokens</option>
                    <option value={4096}>4,096 tokens</option>
                    <option value={8192}>8,192 tokens</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Real-Time JSONL Schema Validator Card */}
          {jsonlValidation && (
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  {jsonlValidation.errors.length === 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  )}
                  <span>Live JSONL Schema Validator</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {jsonlValidation.validLines}/{jsonlValidation.totalLines} valid
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Est. ~{jsonlValidation.estimatedTokens.toLocaleString()} tokens · Zero syntax errors required before training
              </p>
              {jsonlValidation.errors.length > 0 && (
                <ul className="text-[11px] text-amber-700 dark:text-amber-300 space-y-1 list-disc pl-4 pt-1">
                  {jsonlValidation.errors.slice(0, 4).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          <CodeOutputWorkbench
            title={`Fine-Tuning — ${tabs.find((t) => t.id === activeTab)?.label || 'Bundle'}`}
            framework="Unsloth / TRL / Axolotl"
            files={bundle.files}
            installCommand={bundle.installCmd}
            onCopy={onCopy}
            resetKey={`${activeTab}-${dsFormat}-${tcBaseModel}`}
          />
        </div>
      </div>
    </div>
  );
};
