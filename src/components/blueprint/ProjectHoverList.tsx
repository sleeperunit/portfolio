import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "../../data";
import { EyeIcon } from "../Icons";
import { EASE_CARD, useHoverCardList } from "./useHoverCardList";

interface ProjectHoverListProps {
  projects: Project[];
  onOpenProject: (projectId: string) => void;
}

const CARD_TILTS = [1.6, -1.4, 1.5, -1.3];
const CARD_POSITIONS = ["top", "mid", "bottom"] as const;

export const ProjectHoverList: React.FC<ProjectHoverListProps> = ({
  projects,
  onOpenProject,
}) => {
  const {
    listRef,
    activeId,
    isCompact,
    reducedMotion,
    smoothX,
    smoothY,
    clearAll,
    getWrapProps,
    getButtonProps,
  } = useHoverCardList();

  const closeAndOpen = (projectId: string) => {
    clearAll();
    onOpenProject(projectId);
  };

  return (
    <div ref={listRef} className="bp-stack-list">
      {projects.map((project, idx) => {
        const isActive = activeId === project.id;
        const tilt = reducedMotion ? 0 : CARD_TILTS[idx % CARD_TILTS.length];
        const pos =
          idx === projects.length - 1
            ? "bottom"
            : CARD_POSITIONS[idx % CARD_POSITIONS.length];

        return (
          <div
            key={project.id}
            className={`bp-stack-row-wrap${isActive ? " is-active" : ""}`}
            {...getWrapProps(project.id)}
          >
            <button {...getButtonProps(project.id, isActive)}>
              <span className="bp-stack-row-fill" aria-hidden="true" />
              <div className="bp-leader-top">
                <span className="bp-leader-title">{project.name}</span>
              </div>
            </button>

            <AnimatePresence>
              {isActive && (
                <motion.div
                  key={`${project.id}-card`}
                  className={`bp-stack-card-frame is-project is-interactive is-pos-${pos}`}
                  style={
                    isCompact || reducedMotion
                      ? undefined
                      : { x: smoothX, y: smoothY }
                  }
                  initial={
                    isCompact ? { height: 0, opacity: 0 } : undefined
                  }
                  animate={
                    isCompact ? { height: "auto", opacity: 1 } : undefined
                  }
                  exit={isCompact ? { height: 0, opacity: 0 } : undefined}
                  transition={
                    isCompact
                      ? { duration: reducedMotion ? 0.01 : 0.26, ease: EASE_CARD }
                      : undefined
                  }
                >
                  <div className="bp-stack-card-pad">
                    <motion.div
                      className="bp-stack-card"
                      role="region"
                      aria-label={`${project.name} summary`}
                      initial={
                        isCompact
                          ? false
                          : reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 10, scale: 0.96, rotate: 0 }
                      }
                      animate={
                        isCompact
                          ? undefined
                          : reducedMotion
                            ? { opacity: 1 }
                            : { opacity: 1, y: 0, scale: 1, rotate: tilt }
                      }
                      exit={
                        isCompact
                          ? undefined
                          : reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 6, scale: 0.97, rotate: 0 }
                      }
                      transition={
                        isCompact
                          ? undefined
                          : {
                              duration: reducedMotion ? 0.12 : 0.24,
                              ease: EASE_CARD,
                            }
                      }
                    >
                      <p className="bp-proj-card-desc">{project.desc}</p>
                      <div className="bp-proj-card-actions">
                        <button
                          type="button"
                          className="bp-proj-icon-link is-compact"
                          aria-label={`View ${project.name}`}
                          onClick={() => closeAndOpen(project.id)}
                        >
                          <span
                            className="bp-radar-ring bp-radar-1"
                            aria-hidden="true"
                          />
                          <span
                            className="bp-radar-ring bp-radar-2"
                            aria-hidden="true"
                          />
                          <span
                            className="bp-radar-ring bp-radar-3"
                            aria-hidden="true"
                          />
                          <span className="bp-social-glyph">
                            <EyeIcon size={20} />
                          </span>
                          <span
                            className="bp-icon-tooltip is-right"
                            aria-hidden="true"
                          >
                            View Project
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
