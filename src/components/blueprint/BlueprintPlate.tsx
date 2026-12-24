import React, { useId } from "react";
import { PORTFOLIO, type Project } from "../../data";
import {
  RadarGlyph,
  ChevronLeftIcon,
  ChevronRightIcon,
  FoldCloseIcon,
  GridIndexIcon,
} from "../Icons";
import { BlueprintCodeBlock } from "./BlueprintCodeBlock";
import { ProjectIconLinks } from "./ProjectIconLinks";
import { COIL_PITCH, HOLE_X } from "./notebookLight";
import type { FoldDirection, PlateSelection } from "./types";

interface BlueprintPlateProps {
  selection: PlateSelection;
  onSelectPlate: (next: PlateSelection | null, direction?: FoldDirection) => void;
  onClose: () => void;
  plateRef?: React.RefObject<HTMLDivElement>;

  isUnderlay?: boolean;
}

interface PlatePagerProps {
  ariaLabel: string;
  prevLabel: string;
  onPrev: () => void;
  nextLabel?: string;
  onNext?: () => void;
}

const FoldBackButton: React.FC<{ onClose: () => void; label?: string }> = ({
  onClose,
  label = "Fold back",
}) => (
  <button
    type="button"
    className="bp-proj-icon-link is-compact"
    aria-label={label}
    onClick={onClose}
  >
    <RadarGlyph><FoldCloseIcon size={19} /></RadarGlyph>
    <span className="bp-icon-tooltip is-left" aria-hidden="true">
      {label}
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
        <RadarGlyph>
          {isIndexPrev ? (
            <GridIndexIcon size={19} />
          ) : (
            <ChevronLeftIcon size={20} />
          )}
        </RadarGlyph>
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
          <RadarGlyph><ChevronRightIcon size={20} /></RadarGlyph>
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

function ProjectExamples({ title, examples }: { title: string; examples?: Project["usage"] }) {
  if (!examples?.length) return null;
  return (
    <section className="bp-proj-section">
      <div className="bp-kicker">{title}</div>
      <div className="bp-code-stack">
        {examples.map(example => (
          <BlueprintCodeBlock
            key={example.title}
            label={example.title}
            language={example.language}
            code={example.code}
          />
        ))}
      </div>
    </section>
  );
}

export const ProjectPlateBody: React.FC<{
  project: Project;
  onSelectPlate: (next: PlateSelection | null, direction?: FoldDirection) => void;
  onClose: () => void;
  backLabel?: string;
}> = ({ project, onSelectPlate, onClose, backLabel }) => {
  const position = PORTFOLIO.projects.indexOf(project);
  const prevProject = PORTFOLIO.projects[position - 1];
  const nextProject = PORTFOLIO.projects[position + 1];

  return (
    <div className="bp-plate-inner">
      <div className="bp-plate-header">
        <div className="bp-plate-header-left">
          <span className="bp-kicker">Project</span>
          {project.isPrivateRepo && (
            <span className="bp-plate-visibility">Private repository</span>
          )}
        </div>
        <FoldBackButton onClose={onClose} label={backLabel} />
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

        <ProjectExamples title="Installation & Setup" examples={project.installation} />
        <ProjectExamples title="Usage & Examples" examples={project.usage} />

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

export const SheetKeywayStrip: React.FC = () => {
  const patternId = `bp-keyway-${useId().replace(/:/g, "")}`;

  return (
    <svg className="bp-plate-keyways" width="22" height="100%" aria-hidden="true">
      <defs>
        <pattern
          id={patternId}
          width="22"
          height={COIL_PITCH}
          patternUnits="userSpaceOnUse"

        >
          <circle cx={HOLE_X} cy={COIL_PITCH / 2} r="4.8" fill="rgba(14, 14, 13, 0.14)" />
          <circle cx={HOLE_X} cy={COIL_PITCH / 2} r="3.9" fill="#0E0E0D" />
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

export const BlueprintPlate: React.FC<BlueprintPlateProps> = ({
  selection,
  onSelectPlate,
  onClose,
  plateRef,

  isUnderlay = false,
}) => {
  const project = PORTFOLIO.projects.find(candidate => candidate.id === selection.id);
  if (!project) return null;

  return (
    <div
      ref={plateRef}
      className={`bp-plate${isUnderlay ? " is-underlay" : ""}`}
      role="region"
      aria-label={`${project.name} blueprint dossier`}
    >
      <div className="bp-plate-sheet">
        <SheetKeywayStrip />
        <ProjectPlateBody project={project} onSelectPlate={onSelectPlate} onClose={onClose} />
      </div>
    </div>
  );
};
