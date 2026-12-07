import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ExperienceItem } from "../../data";
import { GitHubIcon } from "../Icons";
import { EASE_CARD, useHoverCardList } from "./useHoverCardList";

interface ExperienceHoverListProps {
  items: ExperienceItem[];
}

const CARD_TILTS = [1.6, -1.4, 1.5, -1.3, 1.4];

export const ExperienceHoverList: React.FC<ExperienceHoverListProps> = ({
  items,
}) => {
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
      {items.map((item, idx) => {
        const isActive = activeId === item.id;
        const tilt = reducedMotion ? 0 : CARD_TILTS[idx % CARD_TILTS.length];
        const pos =
          idx === 0
            ? "top"
            : idx >= items.length - 2
              ? "bottom"
              : "mid";

        return (
          <div
            key={item.id}
            className={`bp-stack-row-wrap${isActive ? " is-active" : ""}`}
            {...getWrapProps(item.id)}
          >
            <button {...getButtonProps(item.id, isActive)}>
              <span className="bp-stack-row-fill" aria-hidden="true" />
              <div className="bp-leader-top">
                <span className="bp-leader-title">
                  {item.redacted ? (
                    <span className="bp-redact-mark" aria-label={item.company}>
                      <span className="bp-redact-bar is-long" aria-hidden="true" />
                      <span className="bp-redact-bar is-short" aria-hidden="true" />
                    </span>
                  ) : (
                    item.company
                  )}
                </span>
              </div>
            </button>

            <AnimatePresence>
              {isActive && (
                <motion.div
                  key={`${item.id}-card`}
                  className={`bp-stack-card-frame is-experience is-interactive is-pos-${pos}`}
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
                      aria-label={`${item.company} experience`}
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
                      <div className="bp-exp-card-head">
                        <span className="bp-exp-card-role">{item.role}</span>
                        <span className="bp-exp-card-period">{item.period}</span>
                      </div>

                      <div className="bp-exp-card-meta">
                        {item.type} &middot; {item.location}
                      </div>

                      {item.cohorts && item.cohorts.length > 0 && (
                        <ul className="bp-exp-card-cohorts">
                          {item.cohorts.map((cohort) => (
                            <li key={cohort.period} className="bp-exp-cohort-row">
                              <span className="bp-exp-cohort-role">
                                {cohort.title}
                              </span>
                              <span className="bp-exp-cohort-period">
                                {cohort.period}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {item.repoUrl && (
                        <div className="bp-proj-card-actions">
                          <a
                            href={item.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bp-proj-icon-link is-compact"
                            aria-label={`${item.company} GitHub repository`}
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
                              <GitHubIcon size={20} />
                            </span>
                            <span
                              className="bp-icon-tooltip is-right"
                              aria-hidden="true"
                            >
                              GitHub
                            </span>
                          </a>
                        </div>
                      )}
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
