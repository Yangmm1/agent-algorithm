import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { runAlgorithm, fetchAlgorithm, fetchAlgorithms } from "../api/client";
import { EditableCodePanel } from "../components/code/EditableCodePanel";
import { CodePanel } from "../components/code/CodePanel";
import { ExplanationCard } from "../components/explain/ExplanationCard";
import {
  ArrayInputPanel,
  parseArrayText,
} from "../components/input/ArrayInputPanel";
import { KnowledgeSidebar } from "../components/layout/KnowledgeSidebar";
import { ModeToggle, type PageMode } from "../components/mode/ModeToggle";
import { CheckInPanel } from "../components/progress/CheckInPanel";
import { ReferencesPanel } from "../components/references/ReferencesPanel";
import { VisualizationPanel } from "../components/visualizers/VisualizationPanel";
import { AgentFlowVisualizer } from "../components/visualizers/AgentFlowVisualizer";
import { ArrayVisualizer } from "../components/visualizers/ArrayVisualizer";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { ThemeToggle } from "../components/theme/ThemeToggle";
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
      <div className="flex min-h-screen bg-white dark:bg-black">
        <KnowledgeSidebar activeAlgorithmId={id} />
        <div className="flex min-w-0 flex-1 items-center justify-center px-4 py-10">
          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
              <p className="font-medium">加载失败</p>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          ) : (
            <p className="text-slate-600 dark:text-zinc-400">正在加载算法...</p>
          )}
        </div>
      </div>
    );
  }

  const currentStepData = steps[currentStep] ?? null;
  const isPractice = pageMode === "practice";
  const reachedEnd = steps.length > 0 && currentStep >= steps.length - 1;

  const modeHint = isPractice
    ? agentMode
      ? "练习：播放条逐步查看"
      : "练习：拖拽柱状图或改代码自动运行"
    : agentMode
      ? (algorithm.name_en ?? algorithm.name)
      : needsTarget
        ? "教学：改数组/代码自动执行（数组需升序）"
        : "教学：改数组/代码自动执行";

  return (
    <div className="flex min-h-screen bg-white dark:bg-black">
      <KnowledgeSidebar activeAlgorithmId={algorithm.id} />

      <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-black">
        <div className="flex h-screen flex-col overflow-hidden">
          <header className="shrink-0 border-b border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center gap-2 px-4 py-2">
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-base font-bold text-slate-900 dark:text-zinc-100">
                  {algorithm.name}
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {algorithm.chapter} · {algorithm.time_complexity} · {algorithm.space_complexity}
                  <span className="mx-1.5 text-slate-300 dark:text-zinc-600">|</span>
                  <span className="text-slate-400 dark:text-zinc-500">{modeHint}</span>
                </p>
              </div>
              <ThemeToggle />
              <ModeToggle mode={pageMode} onChange={setPageMode} />
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-4 py-2">
            {/* 主工作区：代码（左）与可视化（右）平齐 */}
            <section className="grid min-h-0 flex-[5] grid-cols-1 gap-2 overflow-hidden md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
              <div className="h-full min-h-0 overflow-hidden">
                {agentMode ? (
                  <CodePanel algorithm={algorithm} step={currentStepData} compact />
                ) : (
                  <EditableCodePanel
                    algorithm={algorithm}
                    step={currentStepData}
                    code={codeDraft}
                    onChange={setCodeDraft}
                    parseError={parseError}
                    mode={isPractice ? "practice" : "teach"}
                    compact
                  />
                )}
              </div>
              <div className="h-full min-h-0 overflow-hidden">
                <VisualizationPanel
                  compact
                  topLeftOverlay={
                    !isPractice && !agentMode ? (
                      <ArrayInputPanel
                        arrayText={arrayText}
                        targetText={targetText}
                        showTarget={needsTarget}
                        sortedRequired={needsTarget}
                        showRunButton={false}
                        compact
                        embedded
                        onArrayChange={handleArrayTextChange}
                        onTargetChange={handleTargetTextChange}
                        onPreset={handlePreset}
                        loading={loading}
                        error={error}
                      />
                    ) : undefined
                  }
                >
                  {agentMode ? (
                    <AgentFlowVisualizer
                      step={currentStepData}
                      loading={loading}
                      compact
                      embedded
                    />
                  ) : isPractice ? (
                    <ArrayVisualizer
                      step={currentStepData}
                      liveArray={liveArray}
                      loading={loading}
                      draggable
                      compact
                      embedded
                      onArrayChange={handleDragArrayChange}
                    />
                  ) : (
                    <ArrayVisualizer step={currentStepData} compact embedded />
                  )}
                </VisualizationPanel>
              </div>
            </section>

            <section className="min-h-0 flex-[2] overflow-hidden">
              <ExplanationCard step={currentStepData} summary={summary} compact />
            </section>

            {error && (isPractice || agentMode) && (
              <section className="shrink-0 border-t border-slate-200 pt-2 dark:border-zinc-800">
                <p className="text-xs text-rose-500 dark:text-rose-400">{error}</p>
              </section>
            )}
          </div>
        </div>

        <div className="shrink-0 space-y-4 px-4 py-4">
          <ReferencesPanel
            references={algorithm.references ?? []}
            disclaimer={algorithm.disclaimer}
            lastReviewed={algorithm.last_reviewed}
          />

          <CheckInPanel
            algorithmId={algorithm.id}
            algorithmName={algorithm.name}
            chapter={algorithm.chapter}
            mode={pageMode}
            chapterAlgorithmIds={
              chapterAlgorithmIds.length > 0 ? chapterAlgorithmIds : [algorithm.id]
            }
            totalAlgorithms={allAlgorithmIds.length > 0 ? allAlgorithmIds.length : 1}
            canCheckIn={reachedEnd}
          />
        </div>
      </div>
    </div>
  );
}
