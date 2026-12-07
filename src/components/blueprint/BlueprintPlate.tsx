import React, { useId } from "react";
import { PORTFOLIO, type Project } from "../../data";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FoldCloseIcon,
  GridIndexIcon,
} from "../Icons";
import { BlueprintCodeBlock } from "./BlueprintCodeBlock";
import { ProjectIconLinks } from "./ProjectIconLinks";
import type { FoldDirection, PlateSelection } from "./types";

interface BlueprintPlateProps {
  selection: PlateSelection;
  onSelectPlate: (next: PlateSelection | null, direction?: FoldDirection) => void;
  onClose: () => void;
  plateRef?: React.RefObject<HTMLDivElement>;
  tearEdgeRef?: React.RefObject<SVGSVGElement>;
  crumpleRef?: React.RefObject<SVGSVGElement>;
  keywayPhase?: number;
  isUnderlay?: boolean;
}

interface PlatePagerProps {
  ariaLabel: string;
  prevLabel: string;
  onPrev: () => void;
  nextLabel?: string;
  onNext?: () => void;
}

const FoldBackButton: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <button
    type="button"
    className="bp-proj-icon-link is-compact"
    aria-label="Fold back"
    onClick={onClose}
  >
    <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
    <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
    <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
    <span className="bp-social-glyph">
      <FoldCloseIcon size={19} />
    </span>
    <span className="bp-icon-tooltip is-left" aria-hidden="true">
      Fold back
    </span>
  </button>
);

const PlatePager: React.FC<PlatePagerProps> = ({
  ariaLabel,
  prevLabel,
  onPrev,
  nextLabel,
  onNext,
}) => {
  const isIndexPrev = prevLabel === "Index";
  const prevText = isIndexPrev ? "Index" : `Previous: ${prevLabel}`;

  return (
    <nav className="bp-plate-nav" aria-label={ariaLabel}>
      <button
        type="button"
        className="bp-proj-icon-link"
        aria-label={isIndexPrev ? "Back to Index" : prevText}
        onClick={onPrev}
      >
        <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
        <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
        <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
        <span className="bp-social-glyph">
          {isIndexPrev ? (
            <GridIndexIcon size={19} />
          ) : (
            <ChevronLeftIcon size={20} />
          )}
        </span>
        <span className="bp-icon-tooltip is-right" aria-hidden="true">
          {prevText}
        </span>
      </button>

      {nextLabel && onNext ? (
        <button
          type="button"
          className="bp-proj-icon-link"
          aria-label={`Next: ${nextLabel}`}
          onClick={onNext}
        >
          <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
          <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
          <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
          <span className="bp-social-glyph">
            <ChevronRightIcon size={20} />
          </span>
          <span className="bp-icon-tooltip is-left" aria-hidden="true">
            {`Next: ${nextLabel}`}
          </span>
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
    </nav>
  );
};

const ProjectPlateBody: React.FC<{
  project: Project;
  onSelectPlate: (next: PlateSelection | null, direction?: FoldDirection) => void;
  onClose: () => void;
}> = ({ project, onSelectPlate, onClose }) => {
  const currentIdx = PORTFOLIO.projects.findIndex((p) => p.id === project.id);
  const prevProject =
    currentIdx > 0 ? PORTFOLIO.projects[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < PORTFOLIO.projects.length - 1
      ? PORTFOLIO.projects[currentIdx + 1]
      : null;

  const installation = project.installation;
  const rustIsCargoCli =
    installation?.rust?.trim().startsWith("cargo ") ?? false;
  const hasInstallation = Boolean(
    installation &&
      (installation.python ||
        installation.rust ||
        installation.cli ||
        (installation.steps && installation.steps.length > 0)),
  );
  const usageList = project.usage ?? [];

  return (
    <div className="bp-plate-inner">
      <div className="bp-plate-header">
        <div className="bp-plate-header-left">
          <span className="bp-kicker">Project</span>
        </div>
        <FoldBackButton onClose={onClose} />
      </div>

      <div className="bp-plate-body">
        <div className="bp-proj-hero">
          <h1 className="bp-proj-title">{project.name}</h1>
          <p className="bp-proj-desc">{project.desc}</p>
          {project.detail && (
            <p className="bp-proj-detail">{project.detail}</p>
          )}
          <ProjectIconLinks project={project} />
        </div>

        <section className="bp-proj-section">
          <div className="bp-kicker">Core Features &amp; Capabilities</div>
          <div
            className={`bp-proj-features-grid${
              project.features.length === 3 ? " is-three-col" : ""
            }`}
          >
            {project.features.map((feat) => (
              <div key={feat.title} className="bp-proj-feature-card">
                <h2 className="bp-proj-feature-title">{feat.title}</h2>
                <p className="bp-proj-feature-desc">{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {hasInstallation && installation && (
          <section className="bp-proj-section">
            <div className="bp-kicker">Installation &amp; Setup</div>
            <div className="bp-code-stack">
              {installation.python && (
                <BlueprintCodeBlock
                  label="Python / uv"
                  language="bash"
                  code={installation.python}
                />
              )}
              {installation.rust && (
                <BlueprintCodeBlock
                  label="Rust / Cargo"
                  language={rustIsCargoCli ? "bash" : "toml"}
                  code={installation.rust}
                />
              )}
              {installation.cli && (
                <BlueprintCodeBlock
                  label="CLI"
                  language="bash"
                  code={installation.cli}
                />
              )}
              {installation.steps?.map((step) => (
                <BlueprintCodeBlock
                  key={step.title}
                  label={step.title}
                  language={step.language ?? "bash"}
                  code={step.code}
                />
              ))}
            </div>
          </section>
        )}

        {usageList.length > 0 && (
          <section className="bp-proj-section">
            <div className="bp-kicker">Usage &amp; Examples</div>
            <div className="bp-code-stack">
              {usageList.map((ex) => (
                <BlueprintCodeBlock
                  key={ex.title}
                  label={ex.title}
                  language={ex.language ?? "bash"}
                  code={ex.code}
                />
              ))}
            </div>
          </section>
        )}

        {project.recognition && (
          <section className="bp-proj-section">
            <div className="bp-kicker">Recognition</div>
            <p className="bp-proj-recognition">{project.recognition}</p>
          </section>
        )}
      </div>

      <PlatePager
        ariaLabel="Project pages"
        prevLabel={prevProject ? prevProject.name : "Index"}
        onPrev={() =>
          prevProject
            ? onSelectPlate(
                { kind: "project", id: prevProject.id },
                "backward",
              )
            : onClose()
        }
        nextLabel={nextProject?.name}
        onNext={
          nextProject
            ? () =>
                onSelectPlate(
                  { kind: "project", id: nextProject.id },
                  "forward",
                )
            : undefined
        }
      />
    </div>
  );
};

const KEYWAY_PITCH = 28;

export const SheetKeywayStrip: React.FC<{ phaseOffset?: number }> = ({
  phaseOffset = 0,
}) => {
  const patternId = `bp-keyway-${useId().replace(/:/g, "")}`;
  const shift = phaseOffset ? `translate(0 ${-phaseOffset.toFixed(2)})` : undefined;

  return (
    <svg className="bp-plate-keyways" width="22" height="100%" aria-hidden="true">
      <defs>
        <pattern
          id={patternId}
          width="22"
          height={KEYWAY_PITCH}
          patternUnits="userSpaceOnUse"
          patternTransform={shift}
        >
          <circle cx="10.5" cy="14" r="4.8" fill="rgba(14, 14, 13, 0.14)" />
          <circle cx="10.5" cy="14" r="3.9" fill="#0E0E0D" />
        </pattern>
      </defs>
      <rect width="22" height="100%" fill={`url(#${patternId})`} />
      <line
        x1="21.5"
        y1="0"
        x2="21.5"
        y2="100%"
        stroke="rgba(14, 14, 13, 0.1)"
        strokeDasharray="3 4"
        strokeWidth="1"
      />
    </svg>
  );
};

const SheetTearEdge = React.forwardRef<
  SVGSVGElement,
  { phaseOffset?: number }
>(({ phaseOffset = 0 }, ref) => {
  const patternId = `bp-tear-${useId().replace(/:/g, "")}`;
  const shift = phaseOffset ? `translate(0 ${-phaseOffset.toFixed(2)})` : undefined;

  return (
    <svg
      ref={ref}
      className="bp-plate-tear-edge"
      width="24"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={patternId}
          width="24"
          height={KEYWAY_PITCH}
          patternUnits="userSpaceOnUse"
          patternTransform={shift}
        >
          <path
            d="M 0 0 L 14.2 2.4 L 6.5 6.8 L 15.8 11.0 L 4.2 14.0 L 16.2 17.6 L 7.0 21.8 L 13.5 25.4 L 0 28 Z"
            fill="rgba(14, 14, 13, 0.24)"
          />
          <path
            d="M 14.2 2.4 L 8.2 6.8 L 15.8 11.0 L 6.8 14.0 L 16.2 17.6 L 8.8 21.8 L 13.5 25.4 L 18.2 28 L 18.2 0 Z"
            fill="#EAE2D3"
          />
          <polyline
            points="14.2,2.4 8.2,6.8 15.8,11.0 6.8,14.0 16.2,17.6 8.8,21.8 13.5,25.4"
            fill="none"
            stroke="rgba(14, 14, 13, 0.42)"
            strokeWidth="1"
            strokeLinejoin="miter"
          />
        </pattern>
      </defs>
      <rect width="24" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
});
SheetTearEdge.displayName = "SheetTearEdge";

const SheetCrumpleOverlay = React.forwardRef<SVGSVGElement>((_, ref) => (
  <svg
    ref={ref}
    className="bp-plate-crumple"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <polygon points="0,0 56,0 24,38 0,28" fill="rgba(14, 14, 13, 0.045)" />
    <polygon points="56,0 100,0 100,32 42,46" fill="rgba(250, 247, 241, 0.36)" />
    <polygon points="24,38 100,32 68,72 14,66" fill="rgba(14, 14, 13, 0.065)" />
    <polygon points="0,28 24,38 14,66 0,74" fill="rgba(14, 14, 13, 0.03)" />
    <polygon points="14,66 68,72 100,100 0,100" fill="rgba(14, 14, 13, 0.05)" />
    <polyline
      points="56,0 24,38 14,66 68,72 100,100"
      fill="none"
      stroke="rgba(250, 247, 241, 0.72)"
      strokeWidth="0.6"
    />
    <polyline
      points="0,28 24,38 100,32"
      fill="none"
      stroke="rgba(14, 14, 13, 0.14)"
      strokeWidth="0.55"
    />
    <line
      x1="24"
      y1="38"
      x2="68"
      y2="72"
      stroke="rgba(14, 14, 13, 0.12)"
      strokeWidth="0.5"
    />
  </svg>
));
SheetCrumpleOverlay.displayName = "SheetCrumpleOverlay";

export const BlueprintPlate: React.FC<BlueprintPlateProps> = ({
  selection,
  onSelectPlate,
  onClose,
  plateRef,
  tearEdgeRef,
  crumpleRef,
  keywayPhase = 0,
  isUnderlay = false,
}) => {
  let content: React.ReactNode = null;
  let label = "Blueprint dossier";

  if (selection.kind === "project") {
    const project = PORTFOLIO.projects.find((p) => p.id === selection.id);
    if (project) {
      label = `${project.name} blueprint dossier`;
      content = (
        <ProjectPlateBody
          project={project}
          onSelectPlate={onSelectPlate}
          onClose={onClose}
        />
      );
    }
  }

  if (!content) return null;

  return (
    <div
      ref={plateRef}
      className={`bp-plate${isUnderlay ? " is-underlay" : ""}`}
      role="region"
      aria-label={label}
    >
      <div className="bp-plate-sheet">
        <SheetKeywayStrip phaseOffset={keywayPhase} />
        <SheetTearEdge ref={tearEdgeRef} phaseOffset={keywayPhase} />
        {content}
      </div>
      <SheetCrumpleOverlay ref={crumpleRef} />
    </div>
  );
};
