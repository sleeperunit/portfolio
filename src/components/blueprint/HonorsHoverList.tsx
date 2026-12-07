import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { HonorItem } from "../../data";
import { ArticleIcon, XIcon } from "../Icons";
import { EASE_CARD, useHoverCardList } from "./useHoverCardList";

interface HonorsHoverListProps {
  items: HonorItem[];
}

const CARD_TILTS = [1.4, -1.3, 1.5];

export const HonorsHoverList: React.FC<HonorsHoverListProps> = ({ items }) => {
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
      {items.map((honor, idx) => {
        const isActive = activeId === honor.id;
        const tilt = reducedMotion ? 0 : CARD_TILTS[idx % CARD_TILTS.length];

        return (
          <div
            key={honor.id}
            className={`bp-stack-row-wrap${isActive ? " is-active" : ""}`}
            {...getWrapProps(honor.id)}
          >
            <button {...getButtonProps(honor.id, isActive)}>
              <span className="bp-stack-row-fill" aria-hidden="true" />
              <div className="bp-leader-top">
                <span className="bp-leader-title">{honor.title}</span>
              </div>
            </button>

            <AnimatePresence>
              {isActive && (
                <motion.div
                  key={`${honor.id}-card`}
                  className="bp-stack-card-frame is-honor is-interactive is-pos-bottom"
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
                      className="bp-stack-card bp-honor-card-inner"
                      role="region"
                      aria-label={honor.title}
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
                      <div className="bp-honor-head">
                        <h3 className="bp-honor-title">{honor.title}</h3>
                        <span className="bp-honor-award">{honor.award}</span>
                      </div>

                      <dl className="bp-honor-meta-grid">
                        <div className="bp-honor-meta-item">
                          <dt className="bp-honor-meta-label">Track</dt>
                          <dd className="bp-honor-meta-value">{honor.track}</dd>
                        </div>
                        <div className="bp-honor-meta-item">
                          <dt className="bp-honor-meta-label">Project</dt>
                          <dd className="bp-honor-meta-value">{honor.project}</dd>
                        </div>
                        <div className="bp-honor-meta-item">
                          <dt className="bp-honor-meta-label">Year</dt>
                          <dd className="bp-honor-meta-value is-accent">
                            {honor.year}
                          </dd>
                        </div>
                      </dl>

                      <p className="bp-honor-summary">{honor.summary}</p>

                      <div className="bp-honor-tags-group">
                        <div className="bp-honor-tags-label">
                          Technologies &amp; Focus
                        </div>
                        <ul className="bp-honor-tags" aria-label="Technologies & Focus">
                          {honor.tags.map((tag) => (
                            <li key={tag} className="bp-honor-tag">
                              {tag}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bp-honor-actions">
                        <a
                          href={honor.announcementUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bp-proj-icon-link is-compact"
                          aria-label="Announcement (X)"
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
                            <XIcon size={17} />
                          </span>
                          <span className="bp-icon-tooltip" aria-hidden="true">
                            Announcement (X)
                          </span>
                        </a>
                        <a
                          href={honor.chronicleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bp-proj-icon-link is-compact"
                          aria-label="Superteam Chronicle"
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
                            <ArticleIcon size={18} />
                          </span>
                          <span className="bp-icon-tooltip" aria-hidden="true">
                            Superteam Chronicle
                          </span>
                        </a>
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
