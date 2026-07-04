import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { runAlgorithm, fetchAlgorithm, fetchAlgorithms } from "../api/client";
import { EditableCodePanel } from "../components/code/EditableCodePanel";
import { CodePanel } from "../components/code/CodePanel";
import { ExplanationCard } from "../components/explain/ExplanationCard";
import {
  ArrayInputPanel,
  parseArrayText,
} from "../components/input/ArrayInputPanel";
import { ModeToggle, type PageMode } from "../components/mode/ModeToggle";
import { CheckInPanel } from "../components/progress/CheckInPanel";
import { ReferencesPanel } from "../components/references/ReferencesPanel";
import { PlaybackBar } from "../components/playback/PlaybackBar";
import { AgentFlowVisualizer } from "../components/visualizers/AgentFlowVisualizer";
import { ArrayVisualizer } from "../components/visualizers/ArrayVisualizer";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useLearningProgressStore } from "../stores/learningProgressStore";
import { usePlaybackStore } from "../stores/playbackStore";
import type { AlgorithmMeta } from "../types";
import {
  buildEditableCode,
  parseCodeInput,
  updateArrayInCode,
  updateTargetInCode,
  updateCodeHeader,
} from "../utils/parseCodeInput";

function isAgentAlgorithm(algorithm: AlgorithmMeta): boolean {
  return algorithm.visualizer === "agent_flow" || algorithm.category === "agent";
}

export function LearnPage() {
  const { id = "" } = useParams();
  const [algorithm, setAlgorithm] = useState<AlgorithmMeta | null>(null);
  const [pageMode, setPageMode] = useState<PageMode>("teach");
  const [arrayText, setArrayText] = useState("5,2,8,1,9");
  const [targetText, setTargetText] = useState("5");
  const [codeDraft, setCodeDraft] = useState("");
  const [liveArray, setLiveArray] = useState<number[] | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allAlgorithmIds, setAllAlgorithmIds] = useState<string[]>([]);
  const [chapterAlgorithmIds, setChapterAlgorithmIds] = useState<string[]>([]);
  const isCheckedIn = useLearningProgressStore((s) => s.isCheckedIn);

  const skipCodeRunRef = useRef(false);
  const skipArraySyncRef = useRef(false);
  const debouncedCode = useDebouncedValue(codeDraft, 600);
  const debouncedArrayText = useDebouncedValue(arrayText, 600);
  const debouncedTargetText = useDebouncedValue(targetText, 600);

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

  const needsTarget = algorithm?.id === "binary_search";
  const agentMode = algorithm ? isAgentAlgorithm(algorithm) : false;

  useEffect(() => {
    reset();
    setPageMode("teach");
    fetchAlgorithm(id)
      .then((meta) => {
        setAlgorithm(meta);
        const arr = meta.default_input.array;
        const defaultArray = Array.isArray(arr) ? (arr as number[]) : [5, 2, 8, 1, 9];
        const defaultTarget =
          typeof meta.default_input.target === "number"
            ? meta.default_input.target
            : 5;

        setArrayText(defaultArray.join(","));
        setTargetText(String(defaultTarget));
        setLiveArray(defaultArray);
        setCodeDraft(
          buildEditableCode(
            meta.code_python,
            defaultArray,
            defaultTarget,
            meta.id === "binary_search",
            "teach",
          ),
        );
      })
      .catch((err: Error) =>
        setError(`${err.message}。请确认后端已在 8000 端口运行。`),
      );
  }, [id, reset]);

  useEffect(() => {
    fetchAlgorithms()
      .then((list) => {
        setAllAlgorithmIds(list.map((item) => item.id));
        if (algorithm) {
          setChapterAlgorithmIds(
            list.filter((item) => item.chapter === algorithm.chapter).map((item) => item.id),
          );
        }
      })
      .catch(() => {
        // 打卡统计降级：仅用当前算法
      });
  }, [algorithm]);

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const timer = window.setInterval(() => stepForward(), 800 / speed);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, steps.length, stepForward]);

  useEffect(() => {
    if (currentStep >= steps.length - 1 && steps.length > 0) {
      usePlaybackStore.setState({ isPlaying: false });
    }
  }, [currentStep, steps.length]);

  const runWithInput = useCallback(
    async (
      input: Record<string, unknown>,
      options: Record<string, unknown> = {},
    ) => {
      if (!algorithm) return;
      setError(null);
      setLoading(true);
      try {
        const result = await runAlgorithm(algorithm.id, input, options);
        setRunResult(result);
        if (Array.isArray(input.array)) {
          setLiveArray(input.array as number[]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "运行失败");
      } finally {
        setLoading(false);
      }
    },
    [algorithm, setRunResult],
  );

  useEffect(() => {
    if (!algorithm || !agentMode) return;
    void runWithInput({ scenario: "default" });
  }, [algorithm?.id, agentMode, runWithInput]);

  const buildRunOptions = useCallback(
    (mode: PageMode, code: string): Record<string, unknown> => {
      if (mode === "teach" && algorithm && !agentMode) {
        return { user_code: code };
      }
      return {};
    },
    [algorithm, agentMode],
  );

  const handleArrayTextChange = useCallback(
    (value: string) => {
      setArrayText(value);
      try {
        const array = parseArrayText(value);
        skipArraySyncRef.current = false;
        setCodeDraft((prev) => {
          let next = updateArrayInCode(prev, array);
          if (needsTarget) {
            const target = Number(targetText);
            if (Number.isInteger(target)) {
              next = updateTargetInCode(next, target);
            }
          }
          return next;
        });
      } catch {
        // 输入未完整（如末尾逗号）时暂不同步代码
      }
    },
    [needsTarget, targetText],
  );

  const handleTargetTextChange = useCallback(
    (value: string) => {
      setTargetText(value);
      if (!needsTarget) return;
      try {
        const array = parseArrayText(arrayText);
        const target = Number(value);
        if (!Number.isInteger(target)) return;
        skipArraySyncRef.current = false;
        setCodeDraft((prev) => updateTargetInCode(updateArrayInCode(prev, array), target));
      } catch {
        // 等数组输入合法
      }
    },
    [needsTarget, arrayText],
  );

  const handlePreset = useCallback(
    (array: number[], target?: number) => {
      skipArraySyncRef.current = false;
      setArrayText(array.join(","));
      if (target !== undefined) setTargetText(String(target));
      setCodeDraft((prev) => {
        let next = updateArrayInCode(prev, array);
        if (target !== undefined && needsTarget) {
          next = updateTargetInCode(next, target);
        }
        return next;
      });
    },
    [needsTarget],
  );

  const handleDragArrayChange = useCallback(
    async (newArray: number[]) => {
      if (!algorithm || agentMode) return;
      skipCodeRunRef.current = true;
      setLiveArray(newArray);
      setArrayText(newArray.join(","));
      setCodeDraft((prev) => updateArrayInCode(prev, newArray));

      const input: Record<string, unknown> = { array: newArray };
      if (needsTarget) {
        input.target = Number(targetText);
      }
      await runWithInput(input);
    },
    [algorithm, agentMode, needsTarget, targetText, runWithInput],
  );

  useEffect(() => {
    if (!algorithm || agentMode) return;
    if (pageMode !== "practice" && pageMode !== "teach") return;
    if (skipCodeRunRef.current) {
      skipCodeRunRef.current = false;
      return;
    }

    try {
      const parsed = parseCodeInput(debouncedCode, !!needsTarget);
      setParseError(null);
      setLiveArray(parsed.array);
      skipArraySyncRef.current = true;
      setArrayText(parsed.array.join(","));
      if (parsed.target !== undefined) {
        setTargetText(String(parsed.target));
      }

      const input: Record<string, unknown> = { array: parsed.array };
      if (needsTarget && parsed.target !== undefined) {
        input.target = parsed.target;
      }
      void runWithInput(input, buildRunOptions(pageMode, debouncedCode));
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "代码解析失败");
    }
  }, [
    debouncedCode,
    pageMode,
    algorithm,
    agentMode,
    needsTarget,
    runWithInput,
    buildRunOptions,
  ]);

  useEffect(() => {
    if (!algorithm || agentMode) return;
    if (pageMode !== "practice" && pageMode !== "teach") return;
    try {
      const parsed = parseCodeInput(codeDraft, !!needsTarget);
      setParseError(null);
      setLiveArray(parsed.array);
      skipArraySyncRef.current = true;
      setArrayText(parsed.array.join(","));
      if (parsed.target !== undefined) {
        setTargetText(String(parsed.target));
      }
      const input: Record<string, unknown> = { array: parsed.array };
      if (needsTarget && parsed.target !== undefined) {
        input.target = parsed.target;
      }
      void runWithInput(input, buildRunOptions(pageMode, codeDraft));
    } catch {
      // 等 debounced 解析或用户修正代码
    }
  }, [pageMode]);

  useEffect(() => {
    if (!algorithm || agentMode || pageMode !== "teach") return;
    if (skipArraySyncRef.current) {
      skipArraySyncRef.current = false;
      return;
    }

    try {
      const array = parseArrayText(debouncedArrayText);
      setCodeDraft((prev) => {
        const current = parseCodeInput(prev, !!needsTarget).array;
        if (
          current.length === array.length &&
          current.every((v, i) => v === array[i])
        ) {
          return prev;
        }
        let next = updateArrayInCode(prev, array);
        if (needsTarget) {
          const target = Number(debouncedTargetText);
          if (!Number.isInteger(target)) return prev;
          next = updateTargetInCode(next, target);
        }
        return next;
      });
    } catch {
      // 等用户输入合法数组
    }
  }, [
    debouncedArrayText,
    debouncedTargetText,
    pageMode,
    algorithm,
    agentMode,
    needsTarget,
  ]);

  useEffect(() => {
    if (!algorithm || agentMode) return;
    setCodeDraft((prev) =>
      updateCodeHeader(
        prev,
        liveArray ?? parseArrayText(arrayText),
        Number(targetText),
        needsTarget,
        pageMode,
      ),
    );
  }, [pageMode]);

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
  const isPractice = pageMode === "practice";
  const reachedEnd = steps.length > 0 && currentStep >= steps.length - 1;
  const alreadyCheckedIn = isCheckedIn(algorithm.id);

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/" className="text-sm text-indigo-600 hover:underline">
            ← 返回列表
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{algorithm.name}</h1>
          {algorithm.name_en && (
            <p className="text-xs text-slate-500">{algorithm.name_en}</p>
          )}
          <p className="text-sm text-slate-600">
            {algorithm.chapter} · {algorithm.time_complexity} · {algorithm.space_complexity}
          </p>
        </div>
        <ModeToggle mode={pageMode} onChange={setPageMode} />
      </div>

      {isPractice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <strong>练习模式：</strong>
          {agentMode
            ? "概念演示自动加载，可用下方播放条逐步查看；参考代码为只读。"
            : "拖拽柱状图交换元素，或修改代码顶部的 arr = [...] ，系统会自动重新运行并更新可视化。"}
        </div>
      )}

      {!isPractice && agentMode && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          <strong>概念演示：</strong>
          进入页面自动加载 {algorithm.name} 的逐步讲解，使用下方播放条控制进度；右侧代码随步骤高亮。
        </div>
      )}

      {!isPractice && !agentMode && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          <strong>教学模式：</strong>
          {needsTarget
            ? "二分查找要求数组已升序排列。修改上方数组或下方 Python 代码后，系统会"
            : "修改上方数组或下方 Python 算法代码后，系统会"}
          <strong>自动执行你的实现</strong>（约 0.6s）并生成逐步可视化；代码行高亮来自实际运行轨迹。
        </div>
      )}

      {!isPractice && !agentMode && (
        <ArrayInputPanel
          arrayText={arrayText}
          targetText={targetText}
          showTarget={needsTarget}
          sortedRequired={needsTarget}
          showRunButton={false}
          onArrayChange={handleArrayTextChange}
          onTargetChange={handleTargetTextChange}
          onPreset={handlePreset}
          loading={loading}
          error={error}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
        <div className="flex min-h-0 flex-col gap-4">
          <div className="min-h-0 flex-1">
            {agentMode ? (
              <AgentFlowVisualizer step={currentStepData} loading={loading} />
            ) : isPractice ? (
              <ArrayVisualizer
                step={currentStepData}
                liveArray={liveArray}
                loading={loading}
                draggable
                onArrayChange={handleDragArrayChange}
              />
            ) : (
              <ArrayVisualizer step={currentStepData} />
            )}
          </div>

          {(steps.length > 0 || loading) && <PlaybackBar className="shrink-0" />}
        </div>

        <div className="flex min-h-0 flex-col gap-4">
          <ExplanationCard step={currentStepData} summary={summary} />
          <div className="min-h-0 flex-1">
            {agentMode ? (
              <CodePanel algorithm={algorithm} step={currentStepData} />
            ) : (
              <EditableCodePanel
                algorithm={algorithm}
                step={currentStepData}
                code={codeDraft}
                onChange={setCodeDraft}
                parseError={parseError}
                mode={isPractice ? "practice" : "teach"}
              />
            )}
          </div>
        </div>
      </div>

      <ReferencesPanel
        references={algorithm.references ?? []}
        disclaimer={algorithm.disclaimer}
        lastReviewed={algorithm.last_reviewed}
      />

      {(reachedEnd || alreadyCheckedIn) && (
        <CheckInPanel
          algorithmId={algorithm.id}
          algorithmName={algorithm.name}
          chapter={algorithm.chapter}
          mode={pageMode}
          chapterAlgorithmIds={
            chapterAlgorithmIds.length > 0 ? chapterAlgorithmIds : [algorithm.id]
          }
          totalAlgorithms={allAlgorithmIds.length > 0 ? allAlgorithmIds.length : 1}
          visible={reachedEnd || alreadyCheckedIn}
        />
      )}

      {error && (
        <p className="text-sm text-rose-600">{error}</p>
      )}
    </div>
  );
}
