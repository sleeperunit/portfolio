import React, { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { PORTFOLIO } from "../data";
import { findGuide, GUIDES, PROJECTS, type Guide } from "../docsData";
import { SITE_URL, useDocumentMeta } from "../hooks/useDocumentMeta";
import { BlueprintPageShell } from "../components/blueprint/BlueprintPageShell";
import { ChevronLeftIcon, ChevronRightIcon, GridIndexIcon, RadarGlyph } from "../components/Icons";
import { GuideArticle } from "./GuideArticle";

function useGuideMeta({ projectId, project, page, path }: Guide) {
  useDocumentMeta({
    title: `${page.title} | ${project.name} Docs | sleeperunit`,
    description: `Technical documentation for ${project.name}: ${page.title}. Written by Precious Iheanyi (sleeperunit).`,
    path,
    type: "article",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: `${project.name} - ${page.title}`,
        url: `${SITE_URL}${path}`,
        author: {
          "@type": "Person",
          name: "Precious Iheanyi",
          alternateName: "sleeperunit",
          url: `${SITE_URL}/`,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: project.name,
            item: `${SITE_URL}/projects/${projectId}`,
          },
          { "@type": "ListItem", position: 3, name: page.title, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  });
}

function GuideIndex({ current }: { current: Guide }) {
  const [expanded, setExpanded] = useState<string | null>(current.projectId);
  const externalDocsProjects = PORTFOLIO.projects.filter(
    (project) => Boolean(project.docsUrl) && !project.docsPath,
  );
  return (
    <nav className="bp-docs-index" aria-label="Documentation index">
      {externalDocsProjects.map((project) => (
        <div key={project.id}>
          <a
            href={project.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bp-spine-toc-btn"
          >
            <span className="bp-spine-bullet" aria-hidden="true" />
            {formatExternalGuideLabel(project.name)}
            <span className="bp-docs-external" aria-hidden="true">EXT</span>
          </a>
        </div>
      ))}
      {PROJECTS.map(([projectId, project]) => {
        const open = expanded === projectId;
        const active = current.projectId === projectId;
        const groupId = `guides-${projectId}`;
        return (
          <div key={projectId}>
            <button
              type="button"
              className={`bp-spine-toc-btn${active ? " is-active" : ""}`}
              aria-expanded={open}
              aria-controls={groupId}
              onClick={() => setExpanded(open ? null : projectId)}
            >
              <span className="bp-spine-bullet" aria-hidden="true" />
              {project.name}
              <span className="bp-docs-sign" aria-hidden="true">{open ? "−" : "+"}</span>
            </button>
            <ul className="bp-docs-links" id={groupId} hidden={!open}>
              {project.pages.map(page => (
                <li key={page.id}>
                  <Link
                    to={`/docs/${projectId}/${page.id}`}
                    aria-current={current.page === page ? "page" : undefined}
                  >
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}


function GuideHeader({ current }: { current: Guide }) {
  const { project, projectId, number } = current;
  const projectPath = `/projects/${projectId}`;
  return (
    <header className="bp-plate-header bp-docs-header">
      <div className="bp-plate-header-left">
        <span className="bp-kicker">Docs</span>
        <span className="bp-docs-project">{project.name}</span>
      </div>
      <div className="bp-docs-controls">
        <span className="bp-docs-count" aria-label={`Guide ${number} of ${project.pages.length}`}>
          {String(number).padStart(2, "0")} / {String(project.pages.length).padStart(2, "0")}
        </span>
        <Link to={projectPath} className="bp-proj-icon-link is-compact" aria-label={`Open ${project.name} project sheet`}>
          <RadarGlyph><GridIndexIcon size={19} /></RadarGlyph>
          <span className="bp-icon-tooltip is-left" aria-hidden="true">Project sheet</span>
        </Link>
      </div>
    </header>
  );
}

interface PagerLinkProps {
  guide?: Guide;
  direction: "Previous" | "Next";
}

function PagerLink({ guide, direction }: PagerLinkProps) {
  if (!guide) return null;
  const next = direction === "Next";
  return (
    <Link
      to={guide.path}
      className={`bp-docs-pager-item${next ? " is-next" : ""}`}
      aria-label={`${direction}: ${guide.project.name}, ${guide.page.title}`}
      rel={next ? "next" : "prev"}
    >
      <span className="bp-proj-icon-link" aria-hidden="true">
        <RadarGlyph>{next ? <ChevronRightIcon /> : <ChevronLeftIcon />}</RadarGlyph>
      </span>
      <span className="bp-docs-pager-text">
        <span className="bp-kicker">{direction} / {guide.project.name}</span>
        <span className="bp-docs-pager-title">{guide.page.title}</span>
      </span>
    </Link>
  );
}

function formatExternalGuideLabel(rawName: string): string {
  if (!rawName) return rawName;
  return rawName.charAt(0).toUpperCase() + rawName.slice(1);
}

function guideScrollTop() {
  const identity = document.querySelector(".is-docs .bp-spine-top");
  if (!identity) return 0;
  // Preserve the visible part of the masthead, not the previous article's reading offset.
  return window.scrollY + Math.min(0, identity.getBoundingClientRect().bottom);
}

export const Docs: React.FC = () => {
  const { projectId, pageId } = useParams();
  const { hash } = useLocation();
  const current = findGuide(projectId, pageId);
  const position = GUIDES.indexOf(current);
  const previousGuide = useRef<Guide | null>(null);
  useGuideMeta(current);

  useLayoutEffect(() => {
    // History must not scroll the mobile canvas out of view during a sheet exchange.
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = restoration; };
  }, []);

  useLayoutEffect(() => {
    const previous = previousGuide.current;
    previousGuide.current = current;
    if (hash && current === previous) return;
    window.scrollTo({ top: previous ? guideScrollTop() : 0, behavior: "instant" });
    if (!hash && previous !== null) {
      document.getElementById("page-main-heading")?.focus({ preventScroll: true });
    }
  }, [current, hash]);

  const redirect = projectId !== current.projectId || pageId !== current.page.id;

  return (
    <BlueprintPageShell activeNav="docs" wide guideIndex={<GuideIndex current={current} />}>
      {redirect && <Navigate to={`${current.path}${hash}`} replace />}
      <div className="bp-plate-inner bp-docs-sheet">
        <GuideHeader current={current} />
        <GuideArticle key={current.path} content={current.page.content}>
          <nav className="bp-docs-pager" aria-label="Documentation pages">
            <PagerLink guide={GUIDES[position - 1]} direction="Previous" />
            <PagerLink guide={GUIDES[position + 1]} direction="Next" />
          </nav>
        </GuideArticle>
      </div>
    </BlueprintPageShell>
  );
};
