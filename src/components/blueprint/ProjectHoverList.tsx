import type { Project } from "../../data";
import { EyeIcon, RadarGlyph } from "../Icons";
import { HoverCardRow } from "./HoverCardRow";
import { useHoverCardList } from "./useHoverCardList";

interface ProjectHoverListProps {
  projects: Project[];
  onOpenProject: (projectId: string) => void;
}

const CARD_TILTS = [1.6, -1.4, 1.5, -1.3];
const CARD_POSITIONS = ["top", "mid", "bottom"] as const;

export function ProjectHoverList({ projects, onOpenProject }: ProjectHoverListProps) {
  const controls = useHoverCardList();
  const openProject = (projectId: string) => {
    controls.clearAll();
    onOpenProject(projectId);
  };

  return (
    <div ref={controls.listRef} className="bp-stack-list">
      {projects.map((project, index) => {
        const position = index === projects.length - 1 ? "bottom" : CARD_POSITIONS[index % CARD_POSITIONS.length];
        return (
          <HoverCardRow
            key={project.id}
            controls={controls}
            id={project.id}
            title={project.name}
            label={`${project.name} summary`}
            frameClass={`is-project is-interactive is-pos-${position}`}
            tilt={CARD_TILTS[index % CARD_TILTS.length]}
          >
            <p className="bp-proj-card-desc">{project.desc}</p>
            <div className="bp-proj-card-actions">
              <button
                type="button"
                className="bp-proj-icon-link is-compact"
                aria-label={`View ${project.name}`}
                onClick={() => openProject(project.id)}
              >
                <RadarGlyph><EyeIcon size={20} /></RadarGlyph>
                <span className="bp-icon-tooltip is-right" aria-hidden="true">View Project</span>
              </button>
            </div>
          </HoverCardRow>
        );
      })}
    </div>
  );
}
