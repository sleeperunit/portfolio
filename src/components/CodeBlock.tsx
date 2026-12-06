import React, { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { useTheme } from "../context/ThemeContext";
import { CheckIcon, CopyIcon } from "./Icons";

interface CodeBlockProps {
  title?: string;
  code: string;
  language?: string;
}

const PAPER_CODE_STYLE: { [key: string]: React.CSSProperties } = {
  'code[class*="language-"]': {
    color: "#111110",
    fontFamily: "var(--font-mono)",
    fontSize: "0.84rem",
    lineHeight: "1.6",
    background: "none",
  },
  'pre[class*="language-"]': {
    color: "#111110",
    fontFamily: "var(--font-mono)",
    fontSize: "0.84rem",
    lineHeight: "1.6",
    margin: 0,
    padding: "1rem 1.15rem",
    overflow: "auto",
    background: "#FAF7F1",
  },
  comment: { color: "#6E685F", fontStyle: "italic" },
  prolog: { color: "#6E685F" },
  punctuation: { color: "#47433D" },
  property: { color: "#8C2F0D", fontWeight: 500 },
  tag: { color: "#8C2F0D" },
  boolean: { color: "#C84B1C", fontWeight: 600 },
  number: { color: "#C84B1C" },
  constant: { color: "#C84B1C" },
  string: { color: "#3D4F2F" },
  char: { color: "#3D4F2F" },
  selector: { color: "#C84B1C" },
  keyword: { color: "#C84B1C", fontWeight: 600 },
  operator: { color: "#47433D" },
  function: { color: "#111110", fontWeight: 600 },
  "class-name": { color: "#8C2F0D", fontWeight: 600 },
  builtin: { color: "#8C2F0D" },
  variable: { color: "#111110" },
};

const INK_CODE_STYLE: { [key: string]: React.CSSProperties } = {
  'code[class*="language-"]': {
    color: "#F4EFE6",
    fontFamily: "var(--font-mono)",
    fontSize: "0.84rem",
    lineHeight: "1.6",
    background: "none",
  },
  'pre[class*="language-"]': {
    color: "#F4EFE6",
    fontFamily: "var(--font-mono)",
    fontSize: "0.84rem",
    lineHeight: "1.6",
    margin: 0,
    padding: "1rem 1.15rem",
    overflow: "auto",
    background: "#191816",
  },
  comment: { color: "#8E867B", fontStyle: "italic" },
  prolog: { color: "#8E867B" },
  punctuation: { color: "#B8B0A4" },
  property: { color: "#F28B5E", fontWeight: 500 },
  tag: { color: "#F28B5E" },
  boolean: { color: "#E05A2B", fontWeight: 600 },
  number: { color: "#E05A2B" },
  constant: { color: "#E05A2B" },
  string: { color: "#C8C1A8" },
  char: { color: "#C8C1A8" },
  selector: { color: "#E05A2B" },
  keyword: { color: "#E05A2B", fontWeight: 600 },
  operator: { color: "#B8B0A4" },
  function: { color: "#F4EFE6", fontWeight: 600 },
  "class-name": { color: "#F28B5E", fontWeight: 600 },
  builtin: { color: "#F28B5E" },
  variable: { color: "#F4EFE6" },
};

export const CodeBlock: React.FC<CodeBlockProps> = ({
  title,
  code,
  language = "bash",
}) => {
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="code-frame">
      <div className="code-frame-bar">
        <span className="code-frame-title">
          {title ? title : language.toUpperCase()}
        </span>
        <button
          type="button"
          className="code-copy-btn"
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
        >
          {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={theme === "ink" ? INK_CODE_STYLE : PAPER_CODE_STYLE}
        wrapLongLines={false}
      >
        {code.trimEnd()}
      </SyntaxHighlighter>
    </div>
  );
};
