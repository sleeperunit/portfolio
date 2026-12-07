import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SkillGroup } from "../../data";
import { TechIcon } from "./TechIcon";
import { EASE_CARD, useHoverCardList } from "./useHoverCardList";

interface StackHoverListProps {
  groups: SkillGroup[];
}

const CARD_TILTS = [1.6, -1.4, 1.5];
const CARD_POSITIONS = ["top", "mid", "bottom"] as const;

export const StackHoverList: React.FC<StackHoverListProps> = ({ groups }) => {
  const {
    listRef,
    activeId,
    isCompact,
    reducedMotion,
    smoothX,
    smoothY,
    getWrapProps,
    getButtonProps,
  } = useHoverCardList();

  return (
    <div ref={listRef} className="bp-stack-list">
      {groups.map((group, idx) => {
        const isActive = activeId === group.id;
        const tilt = reducedMotion ? 0 : CARD_TILTS[idx % CARD_TILTS.length];
        const pos = CARD_POSITIONS[idx % CARD_POSITIONS.length];
        const isTwoCol = group.items.length > 4;

        return (
          <div
            key={group.id}
            className={`bp-stack-row-wrap${isActive ? " is-active" : ""}`}
            {...getWrapProps(group.id)}
          >
            <button {...getButtonProps(group.id, isActive)}>
              <span className="bp-stack-row-fill" aria-hidden="true" />
              <div className="bp-leader-top">
                <span className="bp-leader-title">{group.title}</span>
              </div>
            </button>

            <AnimatePresence>
              {isActive && (
                <motion.div
                  key={`${group.id}-card`}
                  className={`bp-stack-card-frame is-pos-${pos} ${
                    isTwoCol ? "is-wide" : "is-compact"
                  }`}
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
                      aria-label={`${group.title} technologies`}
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
                      <ul
                        className={`bp-stack-card-grid ${
                          isTwoCol ? "is-two-col" : "is-one-col"
                        }`}
                      >
                        {group.items.map((tech) => (
                          <li key={tech} className="bp-stack-card-item">
                            <span
                              className="bp-stack-card-icon"
                              aria-hidden="true"
                            >
                              <TechIcon name={tech} size={16} />
                            </span>
                            <span className="bp-stack-card-name">{tech}</span>
                          </li>
                        ))}
                      </ul>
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
