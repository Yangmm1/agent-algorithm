import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchAlgorithm, runAlgorithm } from "../api/client";
import { CodePanel } from "../components/code/CodePanel";
import { ExplanationCard } from "../components/explain/ExplanationCard";
import { AgentInputPanel } from "../components/input/AgentInputPanel";
import {
  ArrayInputPanel,
  parseArrayText,
} from "../components/input/ArrayInputPanel";
import { PlaybackBar } from "../components/playback/PlaybackBar";
import { AgentFlowVisualizer } from "../components/visualizers/AgentFlowVisualizer";
import { ArrayVisualizer } from "../components/visualizers/ArrayVisualizer";
import { usePlaybackStore } from "../stores/playbackStore";
import type { AlgorithmMeta } from "../types";

function isAgentAlgorithm(algorithm: AlgorithmMeta): boolean {
  return algorithm.visualizer === "agent_flow" || algorithm.category === "agent";
}

export function LearnPage() {
  const { id = "" } = useParams();
  const [algorithm, setAlgorithm] = useState<AlgorithmMeta | null>(null);
  const [arrayText, setArrayText] = useState("5,2,8,1,9");
  const [targetText, setTargetText] = useState("5");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    steps,
    summary,
    currentStep,
    isPlaying,
    speed,
    setRunResult,
    reset,
    stepForward,
  } = usePlaybackStore();

  useEffect(() => {
    reset();
    fetchAlgorithm(id)
      .then((meta) => {
        setAlgorithm(meta);
        const arr = meta.default_input.array;
        if (Array.isArray(arr)) {
          setArrayText(arr.join(","));
        }
        if (typeof meta.default_input.target === "number") {
          setTargetText(String(meta.default_input.target));
        }
      })
      .catch((err: Error) =>
        setError(`${err.message}。请确认后端已在 8000 端口运行。`),
      );
  }, [id, reset]);

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;

    const timer = window.setInterval(() => {
      stepForward();
    }, 800 / speed);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, steps.length, stepForward]);

  useEffect(() => {
    if (currentStep >= steps.length - 1 && steps.length > 0) {
      usePlaybackStore.setState({ isPlaying: false });
    }
  }, [currentStep, steps.length]);

  const handleRun = async () => {
    if (!algorithm) return;

    try {
      setError(null);
      setLoading(true);

      let input: Record<string, unknown>;

      if (isAgentAlgorithm(algorithm)) {
        input = { scenario: "default" };
      } else {
        const array = parseArrayText(arrayText);
        input = { array };

        if (algorithm.id === "binary_search") {
          const target = Number(targetText);
          if (!Number.isInteger(target)) {
            throw new Error("目标值必须是整数");
          }
          input.target = target;
        }
      }

      const result = await runAlgorithm(algorithm.id, input);
      setRunResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "运行失败");
    } finally {
      setLoading(false);
    }
  };

  if (!algorithm) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        {error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700">
            <p className="font-medium">加载失败</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        ) : (
          <p className="text-slate-600">正在加载算法...</p>
        )}
      </div>
    );
  }

  const currentStepData = steps[currentStep] ?? null;
  const agentMode = isAgentAlgorithm(algorithm);

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/" className="text-sm text-indigo-600 hover:underline">
            ← 返回列表
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{algorithm.name}</h1>
          <p className="text-sm text-slate-600">
            {algorithm.chapter} · {algorithm.time_complexity} · {algorithm.space_complexity}
          </p>
          {algorithm.tags.length > 0 && (
            <p className="mt-1 text-xs text-slate-500">{algorithm.tags.join(" · ")}</p>
          )}
        </div>
      </div>

      {agentMode ? (
        <AgentInputPanel
          onRun={handleRun}
          loading={loading}
          error={error}
          description={`${algorithm.name}：交互式概念演示，展示算法核心流程与组件关系。`}
        />
      ) : (
        <ArrayInputPanel
          arrayText={arrayText}
          targetText={targetText}
          showTarget={algorithm.id === "binary_search"}
          onArrayChange={setArrayText}
          onTargetChange={setTargetText}
          onRun={handleRun}
          onPreset={(array, target) => {
            setArrayText(array.join(","));
            if (target !== undefined) setTargetText(String(target));
          }}
          loading={loading}
          error={error}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {agentMode ? (
          <AgentFlowVisualizer step={currentStepData} />
        ) : (
          <ArrayVisualizer step={currentStepData} />
        )}
        <div className="space-y-4">
          <ExplanationCard step={currentStepData} summary={summary} />
          <CodePanel algorithm={algorithm} step={currentStepData} />
        </div>
      </div>

      <PlaybackBar />
    </div>
  );
}
