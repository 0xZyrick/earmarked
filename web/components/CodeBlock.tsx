import React from "react";
import CopyButton from "./CopyButton";

type Props = { title?: string; code: string; glow?: boolean };

const TOKEN_RE =
  /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|await|async|function|return|import|from|export|new|type|interface|if|else|for|of|in)\b|\b(\d[\d_]*)\b/g;

export default function CodeBlock({ title, code, glow }: Props) {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) nodes.push(code.slice(last, idx));
    const [full, com, str, kw, num] = m;
    const cls = com
      ? "tok-com"
      : str
        ? "tok-str"
        : kw
          ? "tok-kw"
          : num
            ? "tok-num"
            : "";
    nodes.push(
      <span key={key++} className={cls}>
        {full}
      </span>,
    );
    last = idx + full.length;
  }
  if (last < code.length) nodes.push(code.slice(last));

  return (
    <div className={`codeblock ${glow ? "glow" : ""}`}>
      <div className="codeblock-head">
        <div className="code-dots">
          <i />
          <i />
          <i />
        </div>
        <span className="code-title">{title ?? "typescript"}</span>
        <span className="code-head-right">
          <CopyButton value={code} />
        </span>
      </div>
      <pre>{nodes}</pre>
    </div>
  );
}
