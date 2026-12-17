import React, { useEffect, useRef, useState } from "react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import rust from "react-syntax-highlighter/dist/esm/languages/prism/rust";
import toml from "react-syntax-highlighter/dist/esm/languages/prism/toml";

// Keep the full Prism language catalog out of the notebook bundle.
for (const [language, grammar] of Object.entries({ bash, python, rust, toml })) {
  SyntaxHighlighter.registerLanguage(language, grammar);
}

interface BlueprintCodeBlockProps {
  label: string;
  code: string;
  language?: string;
}

const NOTEBOOK_CODE_STYLE: { [key: string]: React.CSSProperties } = {
  'code[class*="language-"]': {
    color: "#0E0E0D",
    fontFamily: "var(--font-mono)",
    fontSize: "0.82rem",
    lineHeight: "1.6",
    background: "none",
  },
  'pre[class*="language-"]': {
    color: "#0E0E0D",
    fontFamily: "var(--font-mono)",
    fontSize: "0.82rem",
    lineHeight: "1.6",
    margin: 0,
    padding: "14px 16px",
    overflow: "auto",
    background: "transparent",
  },
  comment: { color: "#57534E", fontStyle: "italic" },
  prolog: { color: "#57534E" },
  punctuation: { color: "#57534E" },
  property: { color: "#8C2F0D", fontWeight: 600 },
  tag: { color: "#8C2F0D" },
  boolean: { color: "#D94E1F", fontWeight: 700 },
  number: { color: "#D94E1F" },
  constant: { color: "#D94E1F" },
  string: { color: "#3D4F2F" },
  char: { color: "#3D4F2F" },
  selector: { color: "#D94E1F" },
  keyword: { color: "#D94E1F", fontWeight: 700 },
  operator: { color: "#57534E" },
  function: { color: "#0E0E0D", fontWeight: 700 },
  "class-name": { color: "#8C2F0D", fontWeight: 700 },
  builtin: { color: "#8C2F0D" },
  variable: { color: "#0E0E0D" },
};

export const BlueprintCodeBlock: React.FC<BlueprintCodeBlockProps> = ({
  label,
  code,
  language = "bash",
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="bp-code-block">
      <div className="bp-code-head">
        <span className="bp-code-label">{label}</span>
        <button
          type="button"
          className={`bp-code-copy-btn${copied ? " is-copied" : ""}`}
          onClick={handleCopy}
          aria-label={`Copy ${label} code`}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="bp-code-body">
        <SyntaxHighlighter
          language={language}
          style={NOTEBOOK_CODE_STYLE}
          customStyle={{ margin: 0, background: "transparent" }}
          PreTag="pre"
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};
