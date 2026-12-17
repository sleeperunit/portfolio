import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";
import { BlueprintCodeBlock } from "../components/blueprint/BlueprintCodeBlock";

// Compact layouts use the actual column headings, including project-specific terminology.
function labelTableCells(table: HTMLTableElement | null) {
  if (!table) return;
  const columns = Array.from(table.querySelectorAll("thead th"), header => header.textContent);
  table.querySelectorAll<HTMLTableCellElement>("tbody td").forEach(cell => {
    cell.dataset.column = columns[cell.cellIndex] ?? "";
  });
}

const MARKDOWN: Components = {
  h1({ children }) {
    return <h1 className="bp-proj-title" id="page-main-heading" tabIndex={-1}>{children}</h1>;
  },
  h2({ children }) {
    return <h2 tabIndex={-1}>{children}</h2>;
  },
  table({ children }) {
    return (
      <div className="bp-prose-table-wrap" role="region" aria-label="Reference table" tabIndex={0}>
        <table ref={labelTableCells}>{children}</table>
      </div>
    );
  },
  pre({ children }) {
    if (!React.isValidElement<{ className?: string; children?: React.ReactNode }>(children)) {
      return <pre>{children}</pre>;
    }
    const language = /language-([\w-]+)/.exec(children.props.className ?? "")?.[1] ?? "text";
    const code = String(children.props.children).replace(/\n$/, "");
    return <BlueprintCodeBlock label={language} language={language} code={code} />;
  },
  code({ children }) {
    return <code className="bp-inline-code">{children}</code>;
  },
  p({ children }) {
    const warning = "[!WARNING]\n";
    const [first, ...rest] = React.Children.toArray(children);
    if (typeof first !== "string" || !first.startsWith(warning)) return <p>{children}</p>;
    return <p><strong className="bp-kicker">Warning</strong>{first.slice(warning.length)}{rest}</p>;
  },
  a({ href, children }) {
    if (href?.startsWith("/") || href?.startsWith("#")) return <Link to={href}>{children}</Link>;
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
  },
};

// Read rendered headings rather than parsing Markdown again (including code spans and fenced examples).
function indexHeadings(article: HTMLElement): HTMLHeadingElement[] {
  const headings = Array.from(article.querySelectorAll("h2"));
  const occurrences = new Map<string, number>();
  for (const heading of headings) {
    const slug = (heading.textContent ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    const count = (occurrences.get(slug) ?? 0) + 1;
    occurrences.set(slug, count);
    heading.id = count === 1 ? slug : `${slug}-${count}`;
  }
  return headings;
}

function useReadingPosition(headings: HTMLHeadingElement[]) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const scrollport = headings[0]?.closest(".bp-index-scroll");
    if (!scrollport) return;
    const update = () => {
      const reader = scrollport.scrollHeight > scrollport.clientHeight ? scrollport : document.documentElement;
      const atEnd = reader.scrollHeight - reader.scrollTop - reader.clientHeight <= 1;
      const readingLine = reader.clientHeight / 4;
      let section = headings[0];
      for (const heading of headings) {
        if (!atEnd && heading.getBoundingClientRect().top > readingLine) break;
        section = heading;
      }
      setCurrent(section.id);
    };
    update();
    scrollport.addEventListener("scroll", update, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scrollport.removeEventListener("scroll", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);
  return current;
}

function GuideOutline({ headings }: { headings: HTMLHeadingElement[] }) {
  const current = useReadingPosition(headings);
  const [open, setOpen] = useState(false);
  const listId = React.useId();
  if (!headings.length) return null;
  return (
    <nav className="bp-docs-outline" aria-label="On this page">
      <span className="bp-kicker">On this page</span>
      <button
        className="bp-kicker"
        type="button"
        aria-controls={listId}
        aria-expanded={open}
        onClick={() => setOpen(visible => !visible)}
      >
        On this page <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <ul id={listId} className={open ? "is-open" : undefined}>
        {headings.map(heading => (
          <li key={heading.id}>
            <Link
              to={`#${heading.id}`}
              aria-current={current === heading.id ? "location" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                setOpen(false);
                heading.focus({ preventScroll: true });
                // Re-selecting the current fragment does not trigger the router's hash effect.
                if (window.location.hash === event.currentTarget.hash) {
                  requestAnimationFrame(() => heading.scrollIntoView());
                }
              }}
            >
              {heading.textContent}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface GuideArticleProps {
  content: string;
  children: React.ReactNode;
}

export function GuideArticle({ content, children }: GuideArticleProps) {
  const article = useRef<HTMLElement>(null);
  const markdown = React.useMemo(() => (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN}>{content}</ReactMarkdown>
  ), [content]);
  const [headings, setHeadings] = useState<HTMLHeadingElement[]>([]);
  useLayoutEffect(() => {
    if (article.current) setHeadings(indexHeadings(article.current));
  }, [content]);

  return (
    <div className="bp-docs-layout">
      <GuideOutline headings={headings} />
      <div className="bp-docs-main">
        <article className="bp-prose" ref={article} aria-labelledby="page-main-heading">
          {markdown}
        </article>
        {children}
      </div>
    </div>
  );
}
