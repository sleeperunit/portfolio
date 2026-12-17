import type { PropsWithChildren, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_CARD, type HoverCardListControls } from "./useHoverCardList";

interface HoverCardRowProps {
  controls: HoverCardListControls;
  id: string;
  title: ReactNode;
  label: string;
  frameClass: string;
  cardClass?: string;
  tilt: number;
}

export function HoverCardRow({
  controls, id, title, label, frameClass, cardClass = "", tilt, children,
}: PropsWithChildren<HoverCardRowProps>) {
  const active = controls.activeId === id;
  return (
    <div className={`bp-stack-row-wrap${active ? " is-active" : ""}`} {...controls.getWrapProps(id)}>
      <button {...controls.getButtonProps(id, active)}>
        <span className="bp-stack-row-fill" aria-hidden="true" />
        <div className="bp-leader-top">
          <span className="bp-leader-title">{title}</span>
        </div>
      </button>
      <AnimatePresence>
        {active && (
          <motion.div key={id} className={`bp-stack-card-frame ${frameClass}`} {...frameMotion(controls)}>
            <div className="bp-stack-card-pad">
              <motion.div
                className={`bp-stack-card ${cardClass}`.trim()}
                role="region"
                aria-label={label}
                {...cardMotion(controls, tilt)}
              >
                {children}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function frameMotion({ isCompact, reducedMotion, smoothX, smoothY }: HoverCardListControls) {
  if (!isCompact) return reducedMotion ? {} : { style: { x: smoothX, y: smoothY } };
  const collapsed = { height: 0, opacity: 0 };
  return {
    initial: collapsed,
    animate: { height: "auto", opacity: 1 },
    exit: collapsed,
    transition: { duration: reducedMotion ? 0.01 : 0.26, ease: EASE_CARD },
  };
}

function cardMotion({ isCompact, reducedMotion }: HoverCardListControls, tilt: number) {
  if (isCompact) return { initial: false as const };
  return {
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96, rotate: 0 },
    animate: reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, rotate: tilt },
    exit: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97, rotate: 0 },
    transition: { duration: reducedMotion ? 0.12 : 0.24, ease: EASE_CARD },
  };
}
