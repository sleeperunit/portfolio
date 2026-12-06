import React, { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { DOCS_CONFIG } from "../docsData";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { Button } from "../components/Button";
import { CodeBlock } from "../components/CodeBlock";
import { ArrowLeftIcon, ArrowRightIcon } from "../components/Icons";

const PROJECT_KEYS = Object.keys(DOCS_CONFIG);

export const Docs: React.FC = () => {
  const { projectId, pageId } = useParams();
  const viewNavigate = useViewNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth > 980,
  );

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 980) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const validProjectId =
    projectId && DOCS_CONFIG[projectId] ? projectId : PROJECT_KEYS[0];
  const projectConfig = DOCS_CONFIG[validProjectId];
  const validPageId =
    pageId && projectConfig.pages.some((p) => p.id === pageId)
      ? pageId
      : projectConfig.pages[0].id;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (window.innerWidth <= 980) {
      setSidebarOpen(false);
    }
  }, [validProjectId, validPageId]);

  if (projectId !== validProjectId || pageId !== validPageId) {
    return (
      <Navigate to={`/docs/${validProjectId}/${validPageId}`} replace />
    );
  }

  const currentPage =
    projectConfig.pages.find((p) => p.id === validPageId) ??
    projectConfig.pages[0];

  const allPages = PROJECT_KEYS.flatMap((pKey) =>
    DOCS_CONFIG[pKey].pages.map((p) => ({
      projectId: pKey,
      projectName: DOCS_CONFIG[pKey].name,
      pageId: p.id,
      title: p.title,
    })),
  );

  const flatIndex = allPages.findIndex(
    (entry) =>
      entry.projectId === validProjectId && entry.pageId === validPageId,
  );
  const prevPage = flatIndex > 0 ? allPages[flatIndex - 1] : null;
  const nextPage =
    flatIndex >= 0 && flatIndex < allPages.length - 1
      ? allPages[flatIndex + 1]
      : null;

  return (
    <div
      className={`docs-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}
    >
      <aside
        className={`docs-sidebar ${sidebarOpen ? "" : "is-hidden"}`}
        aria-label="Documentation index"
      >
        <div className="docs-sidebar-head">Documentation / {allPages.length} Guides</div>
        {PROJECT_KEYS.map((pKey, idx) => {
          const cfg = DOCS_CONFIG[pKey];
          return (
            <div className="docs-group" key={pKey}>
              <div className="docs-group-title">
                {String(idx + 1).padStart(2, "0")}. {cfg.name}
              </div>
              <div className="docs-group-links">
                {cfg.pages.map((page) => {
                  const active =
                    pKey === validProjectId && page.id === validPageId;
                  return (
                    <Link
                      key={page.id}
                      to={`/docs/${pKey}/${page.id}`}
                      className={`docs-nav-item ${active ? "is-active" : ""}`}
                    >
                      {page.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </aside>

      <div className="docs-content">
        <div className="docs-toolbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              {sidebarOpen ? "Hide Index" : "Show Index"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => viewNavigate(`/projects/${validProjectId}`)}
            >
              Project Sheet
            </Button>
          </div>
          <div className="docs-breadcrumb">
            {projectConfig.name} / {currentPage.title}
          </div>
        </div>

        <div id="page-main-heading" tabIndex={-1} />

        <article className="docs-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table({ children }) {
                return (
                  <div className="docs-table-wrap">
                    <table>{children}</table>
                  </div>
                );
              },
              pre({ children }) {
                return <>{children}</>;
              },
              code({ className, children, ...rest }) {
                const match = /language-([\w-]+)/.exec(className || "");
                const content = String(children).replace(/\n$/, "");
                const isBlock = Boolean(match) || content.includes("\n");
                if (isBlock) {
                  return (
                    <CodeBlock
                      language={match ? match[1] : "text"}
                      code={content}
                    />
                  );
                }
                return (
                  <code className="inline-code" {...rest}>
                    {children}
                  </code>
                );
              },
              a({ href, children }) {
                if (href && href.startsWith("/")) {
                  return (
                    <Link
                      to={href}
                      onClick={(e) => {
                        e.preventDefault();
                        viewNavigate(href);
                      }}
                    >
                      {children}
                    </Link>
                  );
                }
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                );
              },
            }}
          >
            {currentPage.content}
          </ReactMarkdown>
        </article>

        <div className="docs-pager">
          <div>
            {prevPage && (
              <Button
                variant="secondary"
                onClick={() =>
                  viewNavigate(
                    `/docs/${prevPage.projectId}/${prevPage.pageId}`,
                  )
                }
              >
                <ArrowLeftIcon />
                <span>
                  {prevPage.projectName}: {prevPage.title}
                </span>
              </Button>
            )}
          </div>
          <div>
            {nextPage && (
              <Button
                variant="primary"
                onClick={() =>
                  viewNavigate(
                    `/docs/${nextPage.projectId}/${nextPage.pageId}`,
                  )
                }
              >
                <span>
                  {nextPage.projectName}: {nextPage.title}
                </span>
                <ArrowRightIcon />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
