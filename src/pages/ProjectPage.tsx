import React from "react";
import { useParams } from "react-router-dom";
import { PORTFOLIO } from "../data";
import { SITE_URL, useDocumentMeta } from "../hooks/useDocumentMeta";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { Button } from "../components/Button";
import { CodeBlock } from "../components/CodeBlock";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  GridIndexIcon,
} from "../components/Icons";
import { ProjectIconLinks } from "../components/blueprint/ProjectIconLinks";
import { Reveal } from "../components/Reveal";

export const ProjectPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const viewNavigate = useViewNavigate();

  const projectIndex = PORTFOLIO.projects.findIndex((p) => p.id === id);
  const project = projectIndex >= 0 ? PORTFOLIO.projects[projectIndex] : null;

  useDocumentMeta(
    project
      ? {
          title: `${project.name} | Precious Iheanyi (sleeperunit)`,
          description: project.desc,
          path: `/projects/${project.id}`,
          type: "article",
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": project.github ? "SoftwareSourceCode" : "SoftwareApplication",
              name: project.name,
              description: project.desc,
              url: `${SITE_URL}/projects/${project.id}`,
              ...(project.github ? { codeRepository: project.github } : {}),
              ...(project.url ? { sameAs: project.url } : {}),
              programmingLanguage: project.tags,
              author: {
                "@type": "Person",
                name: PORTFOLIO.name,
                alternateName: PORTFOLIO.handle,
                url: `${SITE_URL}/`,
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: `${SITE_URL}/`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: project.name,
                  item: `${SITE_URL}/projects/${project.id}`,
                },
              ],
            },
          ],
        }
      : {
          title: "Project Not Found | Precious Iheanyi (sleeperunit)",
          description: "The requested project entry could not be found.",
          path: id ? `/projects/${id}` : "/projects",
          robots: "noindex, nofollow",
        },
  );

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
          Back to Portfolio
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
  const rustIsCargoCli =
    project.installation?.rust?.trim().startsWith("cargo ") ?? false;

  return (
    <div>
      <section className="detail-hero">
        <div className="container">
          <div style={{ marginBottom: "1.5rem" }}>
            <button
              type="button"
              className="bp-proj-icon-link is-compact"
              aria-label="Back to Selected Work"
              onClick={() => viewNavigate("/#projects")}
            >
              <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
              <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
              <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
              <span className="bp-social-glyph">
                <GridIndexIcon size={19} />
              </span>
              <span className="bp-icon-tooltip is-right" aria-hidden="true">
                Back to Work
              </span>
            </button>
          </div>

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
          {project.detail && (
            <p className="detail-summary" style={{ marginTop: "12px" }}>
              {project.detail}
            </p>
          )}

          <div className="detail-cta-row">
            <ProjectIconLinks project={project} />
          </div>
        </div>
      </section>

      <section className="detail-section">
        <div className="container">
          <div className="detail-section-title">
            Core Features and Capabilities
          </div>
          <div className="features-grid">
            {project.features.map((feat, idx) => (
              <Reveal key={feat.title} delay={idx * 0.04}>
                <div className="feature-card">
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
            <div className="detail-section-title">Installation and Setup</div>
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
                  title="Rust / Cargo"
                  language={rustIsCargoCli ? "bash" : "toml"}
                  code={project.installation.rust}
                />
              )}
              {project.installation.cli && (
                <CodeBlock
                  title="CLI"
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
            <div className="detail-section-title">Usage and Examples</div>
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

      {project.recognition && (
        <section className="detail-section">
          <div className="container">
            <div className="detail-section-title">Recognition</div>
            <p className="detail-summary">{project.recognition}</p>
          </div>
        </section>
      )}

      <div className="container">
        <div className="project-pager">
          <div>
            {prevProject && (
              <a
                href={`/projects/${prevProject.id}`}
                className="bp-proj-icon-link"
                aria-label={`Previous: ${prevProject.name}`}
                onClick={(e) => {
                  e.preventDefault();
                  viewNavigate(`/projects/${prevProject.id}`);
                }}
              >
                <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
                <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
                <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
                <span className="bp-social-glyph">
                  <ChevronLeftIcon size={20} />
                </span>
                <span className="bp-icon-tooltip is-right" aria-hidden="true">
                  {`Previous: ${prevProject.name}`}
                </span>
              </a>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            {nextProject && (
              <a
                href={`/projects/${nextProject.id}`}
                className="bp-proj-icon-link"
                aria-label={`Next: ${nextProject.name}`}
                onClick={(e) => {
                  e.preventDefault();
                  viewNavigate(`/projects/${nextProject.id}`);
                }}
              >
                <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
                <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
                <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
                <span className="bp-social-glyph">
                  <ChevronRightIcon size={20} />
                </span>
                <span className="bp-icon-tooltip is-left" aria-hidden="true">
                  {`Next: ${nextProject.name}`}
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
