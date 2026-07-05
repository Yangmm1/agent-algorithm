import type { CSSProperties } from "react";

type SyntaxStyle = Record<string, CSSProperties>;

/** 去掉 Prism 主题自带的代码块/行背景，仅保留语法着色 */
export function withoutCodeBackground(style: SyntaxStyle): SyntaxStyle {
  const next: SyntaxStyle = {};

  for (const [key, value] of Object.entries(style)) {
    next[key] = {
      ...value,
      background: "transparent",
      backgroundColor: "transparent",
    };
  }

  const preKey = 'pre[class*="language-"]';
  const codeKey = 'code[class*="language-"]';

  next[preKey] = {
    ...(next[preKey] ?? {}),
    background: "transparent",
    backgroundColor: "transparent",
    margin: 0,
  };

  next[codeKey] = {
    ...(next[codeKey] ?? {}),
    background: "transparent",
    backgroundColor: "transparent",
  };

  return next;
}
