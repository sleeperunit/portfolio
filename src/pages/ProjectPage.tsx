import React from "react";
import { useParams } from "react-router-dom";
import { PORTFOLIO } from "../data";
import { DOCS_CONFIG } from "../docsData";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { Button } from "../components/Button";
import { CodeBlock } from "../components/CodeBlock";
import { Reveal } from "../components/Reveal";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "../components/Icons";

export const ProjectPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const viewNavigate = useViewNavigate();

  const projectIndex = PORTFOLIO.projects.findIndex((p) => p.id === id);
  const project = projectIndex >= 0 ? PORTFOLIO.projects[projectIndex] : null;

  if (!project) {
    return (
      <div className="container notfound-wrap">
        <div className="notfound-code">PROJECT / NOT FOUND</div>
        <h1 id="page-main-heading" tabIndex={-1} className="notfound-title">
          Project archive entry does not exist.
        </h1>
        <p className="section-sub" style={{ marginBottom: "2rem" }}>
          Inspect the main portfolio ledger or browse all project documentation.
        </p>
        <Button variant="primary" onClick={() => viewNavigate("/")}>
          <ArrowLeftIcon /> Back to Portfolio
        </Button>
      </div>
    );
  }

  const prevProject =
    projectIndex > 0 ? PORTFOLIO.projects[projectIndex - 1] : null;
  const nextProject =
    projectIndex < PORTFOLIO.projects.length - 1
      ? PORTFOLIO.projects[projectIndex + 1]
      : null;

  const techList = project.tech.split(",").map((s) => s.trim());
  const docsConfig = DOCS_CONFIG[project.id];

  return (
    <div>
      <section className="detail-hero">
        <div className="container">
          <button
            type="button"
            className="back-link"
            onClick={() => viewNavigate("/#projects")}
          >
            <ArrowLeftIcon size={14} />
            <span>Back to Selected Work</span>
          </button>

          <div className="detail-meta-strip">
            <span className="detail-kind-badge">
              [{project.type.toUpperCase()}]
            </span>
            {techList.map((t) => (
              <span className="tag-chip" key={t}>
                {t}
              </span>
            ))}
          </div>

          <h1
            id="page-main-heading"
            tabIndex={-1}
            className="detail-title"
            style={{ viewTransitionName: `project-title-${project.id}` }}
          >
            {project.name}
          </h1>

          <p className="detail-summary">{project.desc}</p>

          <div className="detail-cta-row">
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener noreferrer">
                <Button variant="accent">
                  Live Demo <ArrowUpRightIcon size={14} />
                </Button>
              </a>
            )}
            <a href={project.github} target="_blank" rel="noopener noreferrer">
              <Button variant="primary">
                GitHub Repo <ArrowUpRightIcon size={14} />
              </Button>
            </a>
            {project.docsPath && (
              <Button
                variant="secondary"
                onClick={() => viewNavigate(project.docsPath!)}
              >
                View Docs <ArrowRightIcon size={14} />
              </Button>
            )}
            {project.crates && (
              <a
                href={project.crates}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="secondary">
                  Crates.io <ArrowUpRightIcon size={14} />
                </Button>
              </a>
            )}
            {project.pypi && (
              <a href={project.pypi} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary">
                  PyPI <ArrowUpRightIcon size={14} />
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="detail-section">
        <div className="container">
          <div className="detail-section-title">
            01. Core Features and Capabilities
          </div>
          <div className="features-grid">
            {project.features.map((feat, idx) => (
              <Reveal key={feat.title} delay={idx * 0.04}>
                <div className="feature-card">
                  <div className="feature-num">
                    {String(idx + 1).padStart(2, "0")}.
                  </div>
                  <h2 className="feature-title">{feat.title}</h2>
                  <p className="feature-desc">{feat.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {project.installation && (
        <section className="detail-section">
          <div className="container">
            <div className="detail-section-title">
              02. Installation and Setup
            </div>
            <div className="stack-list">
              {project.installation.python && (
                <CodeBlock
                  title="Python / uv"
                  language="bash"
                  code={project.installation.python}
                />
              )}
              {project.installation.rust && (
                <CodeBlock
                  title="Cargo.toml"
                  language="toml"
                  code={project.installation.rust}
                />
              )}
              {project.installation.cli && (
                <CodeBlock
                  title="CLI Install"
                  language="bash"
                  code={project.installation.cli}
                />
              )}
              {project.installation.steps?.map((step) => (
                <CodeBlock
                  key={step.title}
                  title={step.title}
                  language={step.language || "bash"}
                  code={step.code}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {project.usage && project.usage.length > 0 && (
        <section className="detail-section">
          <div className="container">
            <div className="detail-section-title">03. Usage and Examples</div>
            <div className="stack-list">
              {project.usage.map((ex) => (
                <CodeBlock
                  key={ex.title}
                  title={ex.title}
                  language={ex.language || "bash"}
                  code={ex.code}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {docsConfig && project.docsPath && (
        <section className="detail-section">
          <div className="container">
            <div className="docs-callout" style={{ marginTop: 0 }}>
              <div>
                <div className="section-kicker">
                  SYSTEM DOCUMENTATION ({docsConfig.pages.length} GUIDES)
                </div>
                <h2 className="docs-callout-title">
                  Explore {docsConfig.name} Architecture and Reference Guides
                </h2>
              </div>
              <Button
                variant="accent"
                onClick={() => viewNavigate(project.docsPath!)}
              >
                Read Full Docs <ArrowRightIcon size={14} />
              </Button>
            </div>
          </div>
        </section>
      )}

      <div className="container">
        <div className="project-pager">
          <div>
            {prevProject && (
              <a
                href={`/projects/${prevProject.id}`}
                className="pager-card"
                onClick={(e) => {
                  e.preventDefault();
                  viewNavigate(`/projects/${prevProject.id}`);
                }}
              >
                <span className="pager-label">Previous Project</span>
                <span className="pager-title">{prevProject.name}</span>
              </a>
            )}
          </div>
          <div>
            {nextProject && (
              <a
                href={`/projects/${nextProject.id}`}
                className="pager-card is-next"
                onClick={(e) => {
                  e.preventDefault();
                  viewNavigate(`/projects/${nextProject.id}`);
                }}
              >
                <span className="pager-label">Next Project</span>
                <span className="pager-title">{nextProject.name}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
