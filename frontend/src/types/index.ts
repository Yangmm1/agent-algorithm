export type StepAction =
  | "init"
  | "highlight"
  | "compare"
  | "swap"
  | "set"
  | "visit"
  | "push"
  | "pop"
  | "pointer"
  | "note"
  | "done";

export interface StepEvent {
  step: number;
  action: StepAction;
  indices: number[];
  values: (number | string | null)[];
  pointers: Record<string, number>;
  array: number[] | null;
  tree: Record<string, unknown> | null;
  meta: Record<string, unknown>;
  explanation: string;
}

export interface AlgorithmReference {
  type: "paper" | "textbook" | "documentation" | "tutorial";
  title: string;
  authors?: string | null;
  year?: number | null;
  url: string;
  doi?: string | null;
  locator?: string | null;
  role: "primary" | "secondary";
}

export interface AlgorithmMeta {
  id: string;
  name: string;
  name_en?: string | null;
  category: string;
  chapter: string;
  difficulty: number;
  time_complexity: string;
  space_complexity: string;
  stable: boolean | null;
  visualizer: string;
  tags: string[];
  prerequisites: string[];
  default_input: Record<string, unknown>;
  code_python: string;
  code_line_map: Record<string, number>;
  content_level?: "introductory" | "standard";
  disclaimer?: string | null;
  last_reviewed?: string | null;
  references?: AlgorithmReference[];
}

export interface RunResponse {
  algorithm_id: string;
  input: Record<string, unknown>;
  steps: StepEvent[];
  summary: Record<string, unknown>;
}
