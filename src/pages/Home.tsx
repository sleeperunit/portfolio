import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO, type Project } from "../data";
import { DOCS_CONFIG } from "../docsData";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { Button } from "../components/Button";
import { Reveal } from "../components/Reveal";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
} from "../components/Icons";

type FilterKey = "all" | "rust" | "python" | "solana" | "app" | "library";

const FILTER_DEFS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "ALL" },
  { key: "rust", label: "RUST" },
  { key: "python", label: "PYTHON" },
  { key: "solana", label: "SOLANA" },
  { key: "app", label: "APPS" },
  { key: "library", label: "LIBRARIES" },
];

function matchesFilter(project: Project, key: FilterKey): boolean {
  if (key === "all") return true;
  if (key === "app") return project.type === "app";
  if (key === "library") return project.type === "library";
  const hay = project.tech.toLowerCase();
  if (key === "rust") return hay.includes("rust");
  if (key === "python") return hay.includes("python");
  if (key === "solana") return hay.includes("solana");
  return true;
}

export const Home: React.FC = () => {
  const viewNavigate = useViewNavigate();
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [expandedExp, setExpandedExp] = useState<string>("zerepy");
  const [emailCopied, setEmailCopied] = useState(false);

  const filterCounts = useMemo(() => {
    const counts: Record<FilterKey, number> = {
      all: PORTFOLIO.projects.length,
      rust: 0,
      python: 0,
      solana: 0,
      app: 0,
      library: 0,
    };
    for (const def of FILTER_DEFS) {
      counts[def.key] = PORTFOLIO.projects.filter((p) =>
        matchesFilter(p, def.key),
      ).length;
    }
    return counts;
  }, []);

  const visibleProjects = useMemo(
    () => PORTFOLIO.projects.filter((p) => matchesFilter(p, filter)),
    [filter],
  );

  const totalDocsGuides = useMemo(
    () =>
      Object.values(DOCS_CONFIG).reduce(
        (acc, cfg) => acc + cfg.pages.length,
        0,
      ),
    [],
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.contact.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PORTFOLIO.contact.email}`;
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-eyebrow-row">
            <span className="hero-eyebrow-accent">{PORTFOLIO.role}</span>
            <span>{PORTFOLIO.domain.toUpperCase()}</span>
          </div>

          <h1 id="page-main-heading" tabIndex={-1} className="hero-title">
            {PORTFOLIO.name}
          </h1>

          <div className="hero-handle-row">
            <span className="hero-handle">@{PORTFOLIO.handle}</span>
            <span className="hero-alias">
              (formerly {PORTFOLIO.formerHandle})
            </span>
          </div>

          <p className="hero-thesis">
            Building <em>resilient distributed systems</em>, real-time
            infrastructure, and high-throughput APIs in Rust and Python.
          </p>

          <div className="hero-actions">
            <Button
              variant="primary"
              onClick={() => viewNavigate("/#projects")}
            >
              Explore Projects <ArrowRightIcon size={14} />
            </Button>
            <Button variant="secondary" onClick={() => viewNavigate("/docs")}>
              Read Docs ({totalDocsGuides} Guides)
            </Button>
            <Button variant="secondary" onClick={handleCopyEmail}>
              {emailCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>{emailCopied ? "Email Copied" : "Copy Email"}</span>
            </Button>
          </div>

          <div className="hero-ledger" aria-label="Engineering summary">
            <div className="hero-ledger-cell">
              <div className="hero-ledger-label">Primary Stack</div>
              <div className="hero-ledger-value">Rust (Axum) / Python</div>
            </div>
            <div className="hero-ledger-cell">
              <div className="hero-ledger-label">Published Packages</div>
              <div className="hero-ledger-value">
                mapradar (0.6.1) / envcipher (0.1.4)
              </div>
            </div>
            <div className="hero-ledger-cell">
              <div className="hero-ledger-label">Recognition</div>
              <div className="hero-ledger-value">
                Raiku Ideathon 1st Place
              </div>
            </div>
            <div className="hero-ledger-cell">
              <div className="hero-ledger-label">Archive Alias</div>
              <div className="hero-ledger-value">
                {PORTFOLIO.handle} (formerly {PORTFOLIO.formerHandle})
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Ledger */}
      <section id="projects" className="section-block">
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <div className="section-kicker">01 / Index</div>
                <h2 className="section-heading">Selected Work</h2>
              </div>
              <p className="section-sub">
                Production applications, developer libraries, and protocol
                simulators shipped across Rust, Python, and Solana.
              </p>
            </div>
          </Reveal>

          <div
            className="filter-bar"
            role="tablist"
            aria-label="Filter projects by technology or category"
          >
            {FILTER_DEFS.map((def) => {
              const active = filter === def.key;
              return (
                <button
                  key={def.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-pill ${active ? "is-active" : ""}`}
                  onClick={() => setFilter(def.key)}
                >
                  {active &&
                    (reducedMotion ? (
                      <span className="filter-pill-bg" aria-hidden="true" />
                    ) : (
                      <motion.span
                        layoutId="project-filter-pill"
                        className="filter-pill-bg"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 36,
                        }}
                        aria-hidden="true"
                      />
                    ))}
                  <span>
                    {def.label} ({filterCounts[def.key]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="project-ledger">
            {visibleProjects.map((project, idx) => (
              <a
                key={project.id}
                href={`/projects/${project.id}`}
                className="project-row"
                onClick={(e) => {
                  e.preventDefault();
                  const titleNode = e.currentTarget.querySelector(
                    ".project-row-name",
                  ) as HTMLElement | null;
                  viewNavigate(`/projects/${project.id}`, {
                    transitionEl: titleNode,
                    transitionName: `project-title-${project.id}`,
                  });
                }}
              >
                <div className="project-index">
                  {String(idx + 1).padStart(2, "0")}.
                </div>

                <div>
                  <span className="project-row-name">{project.name}</span>
                  <div>
                    <span className="project-row-kind">
                      [{project.type.toUpperCase()}]
                      {project.docsPath ? " / DOCS AVAILABLE" : ""}
                    </span>
                  </div>
                </div>

                <div className="project-row-desc-col">
                  <p className="project-row-desc">{project.desc}</p>
                  <div className="project-tag-list">
                    {project.tags.map((tag) => (
                      <span className="tag-chip" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="project-row-cta">
                    <span>Inspect</span>
                    <ArrowUpRightIcon size={13} />
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div className="docs-callout">
            <div>
              <div className="section-kicker">
                DEVELOPER DOCUMENTATION ({totalDocsGuides} GUIDES)
              </div>
              <h3 className="docs-callout-title">
                Architecture notes, CLI references, and SDK guides across five
                projects.
              </h3>
            </div>
            <Button variant="primary" onClick={() => viewNavigate("/docs")}>
              Open Documentation <ArrowRightIcon size={14} />
            </Button>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="section-block">
        <div className="container">
          <div className="rule-reveal" aria-hidden="true" />
          <Reveal>
            <div className="section-header" style={{ marginTop: "2.5rem" }}>
              <div>
                <div className="section-kicker">02 / Stack</div>
                <h2 className="section-heading">Skills and Ecosystem</h2>
              </div>
              <p className="section-sub">
                Systems programming, async web services, transactional storage,
                and on-chain execution environments.
              </p>
            </div>
          </Reveal>

          <div className="skills-grid">
            {PORTFOLIO.skills.map((group) => (
              <Reveal key={group.num}>
                <div className="skill-panel">
                  <div className="skill-panel-head">
                    <h3 className="skill-panel-title">{group.title}</h3>
                    <span className="skill-panel-num">{group.num}.</span>
                  </div>
                  <div className="skill-pills">
                    {group.items.map((item) => (
                      <span className="skill-pill" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="section-block">
        <div className="container">
          <div className="rule-reveal" aria-hidden="true" />
          <Reveal>
            <div className="section-header" style={{ marginTop: "2.5rem" }}>
              <div>
                <div className="section-kicker">03 / Timeline</div>
                <h2 className="section-heading">Experience</h2>
              </div>
              <p className="section-sub">
                Select any entry to expand role scope, cohort history, and
                external references.
              </p>
            </div>
          </Reveal>

          <div className="exp-list">
            {PORTFOLIO.experience.map((exp, idx) => {
              const isOpen = expandedExp === exp.id;
              return (
                <div className="exp-item" key={exp.id}>
                  <button
                    type="button"
                    className="exp-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedExp(isOpen ? "" : exp.id)}
                  >
                    <span className="project-index">
                      {String(idx + 1).padStart(2, "0")}.
                    </span>
                    <span className="exp-company">{exp.company}</span>
                    <span className="exp-role">{exp.role}</span>
                    <span className="exp-period">{exp.period}</span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <span className="exp-type-badge">{exp.type}</span>
                      <ChevronDownIcon
                        className={`exp-chevron ${isOpen ? "is-open" : ""}`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={
                          reducedMotion ? false : { opacity: 0, height: 0 }
                        }
                        animate={{ opacity: 1, height: "auto" }}
                        exit={
                          reducedMotion ? undefined : { opacity: 0, height: 0 }
                        }
                        transition={{ duration: 0.24, ease: [0.19, 1, 0.22, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <div className="exp-body">
                          <div className="exp-detail-card">
                            <div
                              className="hero-ledger-label"
                              style={{ marginBottom: "0.6rem" }}
                            >
                              {exp.location} / {exp.type} / {exp.period}
                            </div>
                            <p className="exp-desc">{exp.summary}</p>

                            {exp.cohorts && (
                              <div>
                                <div className="hero-ledger-label">
                                  Cohorts and Track Record
                                </div>
                                <div className="exp-cohorts">
                                  {exp.cohorts.map((cohort) => (
                                    <div
                                      className="exp-cohort-row"
                                      key={cohort.period}
                                    >
                                      <span>{cohort.title}</span>
                                      <span style={{ color: "var(--ink-muted)" }}>
                                        {cohort.period}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {exp.repoUrl && (
                              <a
                                href={exp.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button variant="secondary" size="sm">
                                  GitHub Repo <ArrowUpRightIcon size={13} />
                                </Button>
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Honors */}
      <section id="honors" className="section-block">
        <div className="container">
          <div className="rule-reveal" aria-hidden="true" />
          <Reveal>
            <div className="section-header" style={{ marginTop: "2.5rem" }}>
              <div>
                <div className="section-kicker">04 / Distinction</div>
                <h2 className="section-heading">Honors</h2>
              </div>
            </div>
          </Reveal>

          {PORTFOLIO.honors.map((honor) => (
            <Reveal key={honor.id}>
              <article className="honor-frame">
                <div className="honor-head">
                  <h3 className="honor-title">{honor.title}</h3>
                  <span className="honor-badge">{honor.award}</span>
                </div>

                <div className="honor-meta-grid">
                  <div className="honor-meta-cell">
                    <div className="honor-meta-label">Track</div>
                    <div className="honor-meta-val">{honor.track}</div>
                  </div>
                  <div className="honor-meta-cell">
                    <div className="honor-meta-label">Project</div>
                    <div className="honor-meta-val">{honor.project}</div>
                  </div>
                  <div className="honor-meta-cell">
                    <div className="honor-meta-label">Year</div>
                    <div className="honor-meta-val">{honor.year}</div>
                  </div>
                </div>

                <p className="honor-desc">{honor.summary}</p>

                <div className="honor-alias-note">{honor.aliasNote}</div>

                <div className="honor-actions">
                  <div className="project-tag-list" style={{ marginTop: 0 }}>
                    {honor.tags.map((tag) => (
                      <span className="tag-chip" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                    <a
                      href={honor.announcementUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="primary" size="sm">
                        Announcement (X) <ArrowUpRightIcon size={13} />
                      </Button>
                    </a>
                    <a
                      href={honor.chronicleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="secondary" size="sm">
                        Superteam Chronicle <ArrowUpRightIcon size={13} />
                      </Button>
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
};
