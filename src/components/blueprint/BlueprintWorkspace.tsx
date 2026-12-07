import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "framer-motion";
import { PORTFOLIO } from "../../data";
import { BlueprintPlate, SheetKeywayStrip } from "./BlueprintPlate";
import { ExperienceHoverList } from "./ExperienceHoverList";
import { HonorsHoverList } from "./HonorsHoverList";
import { ProjectHoverList } from "./ProjectHoverList";
import { StackHoverList } from "./StackHoverList";
import {
  CLOSE_FALL_MS,
  OPEN_DOCK_MS,
  computeKeywayAttachFrame,
  computeKeywayFallFrame,
} from "./keywayDockMotion";
import {
  SECTIONS,
  type FoldDirection,
  type PlateSelection,
  type SectionId,
} from "./types";

type FoldPhase = "idle" | "opening" | "closing";

const isSameSelection = (
  a: PlateSelection | null,
  b: PlateSelection | null
): boolean => Boolean(a && b && a.kind === b.kind && a.id === b.id);

const getSelectionOrderIndex = (sel: PlateSelection): number =>
  PORTFOLIO.projects.findIndex((item) => item.id === sel.id);

interface BlueprintWorkspaceProps {
  onSectionInView: (section: SectionId) => void;
  scrollRef: React.RefObject<HTMLDivElement>;
  jumpRequest?: { section: SectionId; nonce: number } | null;
  onSpiralPulse?: (kind: "attach" | "detach") => void;
  onActiveScrollElChange?: (el: HTMLElement | null) => void;
}

export const BlueprintWorkspace: React.FC<BlueprintWorkspaceProps> = ({
  onSectionInView,
  scrollRef,
  jumpRequest = null,
  onSpiralPulse,
  onActiveScrollElChange,
}) => {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    stack: null,
    projects: null,
    experience: null,
    honors: null,
  });

  const [frontSelection, setFrontSelection] = useState<PlateSelection | null>(
    null
  );
  const [underSelection, setUnderSelection] = useState<PlateSelection | null>(
    null
  );
  const [foldPhase, setFoldPhase] = useState<FoldPhase>("idle");
  const [foldNonce, setFoldNonce] = useState(0);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const frontPlateRef = useRef<HTMLDivElement>(null);
  const underPlateRef = useRef<HTMLDivElement>(null);
  const tearEdgeRef = useRef<SVGSVGElement>(null);
  const crumpleRef = useRef<SVGSVGElement>(null);
  const rafRef = useRef<number | null>(null);
  const closingTargetRef = useRef<PlateSelection | null>(null);
  const onSpiralPulseRef = useRef(onSpiralPulse);
  const scrollLockUntilRef = useRef(0);

  useEffect(() => {
    onSpiralPulseRef.current = onSpiralPulse;
  }, [onSpiralPulse]);

  useEffect(() => {
    if (!onActiveScrollElChange) return;
    if (foldPhase === "closing") {
      onActiveScrollElChange(
        underSelection ? underPlateRef.current : scrollRef.current
      );
      return;
    }
    onActiveScrollElChange(frontSelection ? frontPlateRef.current : scrollRef.current);
  }, [
    foldPhase,
    frontSelection,
    underSelection,
    onActiveScrollElChange,
    scrollRef,
  ]);

  const handleSelectPlate = useCallback(
    (next: PlateSelection | null, explicitDirection?: FoldDirection) => {
      const activeSelection =
        foldPhase === "closing" ? closingTargetRef.current : frontSelection;

      if (next === null) {
        if (
          !frontSelection ||
          (foldPhase === "closing" && closingTargetRef.current === null)
        ) {
          return;
        }
        if (reducedMotion) {
          closingTargetRef.current = null;
          setUnderSelection(null);
          setFrontSelection(null);
          setFoldPhase("idle");
          return;
        }
        closingTargetRef.current = null;
        setUnderSelection(null);
        setFoldPhase("closing");
        setFoldNonce((n) => n + 1);
        return;
      }

      if (isSameSelection(activeSelection, next) && foldPhase === "idle") {
        return;
      }

      if (reducedMotion) {
        closingTargetRef.current = null;
        setUnderSelection(null);
        setFrontSelection(next);
        setFoldPhase("idle");
        return;
      }

      let direction: FoldDirection = explicitDirection ?? "forward";
      if (!explicitDirection && activeSelection && activeSelection.kind === next.kind) {
        direction =
          getSelectionOrderIndex(next) < getSelectionOrderIndex(activeSelection)
            ? "backward"
            : "forward";
      }

      if (direction === "backward" && frontSelection) {
        closingTargetRef.current = next;
        setUnderSelection(next);
        setFoldPhase("closing");
        setFoldNonce((n) => n + 1);
        return;
      }

      closingTargetRef.current = null;
      setUnderSelection(activeSelection);
      setFrontSelection(next);
      setFoldPhase("opening");
      setFoldNonce((n) => n + 1);
    },
    [frontSelection, foldPhase, reducedMotion]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const canEscape =
        Boolean(frontSelection) &&
        !(foldPhase === "closing" && closingTargetRef.current === null);
      if (e.key === "Escape" && canEscape) {
        handleSelectPlate(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [frontSelection, foldPhase, handleSelectPlate]);

  const frontSelectionRef = useRef<PlateSelection | null>(frontSelection);
  const closePlateRef = useRef<() => void>(() => {});

  useEffect(() => {
    frontSelectionRef.current = frontSelection;
    closePlateRef.current = () => handleSelectPlate(null);
  }, [frontSelection, handleSelectPlate]);

  useEffect(() => {
    if (!jumpRequest) return;

    if (frontSelectionRef.current) {
      closePlateRef.current();
    }

    const targetEl = sectionRefs.current[jumpRequest.section];
    if (!targetEl) return;

    const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
    const container = scrollRef.current;

    if (container && container.scrollHeight > container.clientHeight + 2) {
      const targetTop = Math.max(
        0,
        targetEl.getBoundingClientRect().top -
          container.getBoundingClientRect().top +
          container.scrollTop -
          36
      );
      container.scrollTo({ top: targetTop, behavior });
      return;
    }

    scrollLockUntilRef.current = performance.now() + 650;
    const navEl = document.querySelector(".bp-mobile-nav");
    const offset = (navEl ? navEl.getBoundingClientRect().height : 72) + 12;
    const targetY = Math.max(
      0,
      window.scrollY + targetEl.getBoundingClientRect().top - offset
    );
    window.scrollTo({ top: targetY, behavior });
  }, [jumpRequest, scrollRef, reducedMotion]);

  useLayoutEffect(() => {
    const plate = frontPlateRef.current;
    const underEl = underPlateRef.current ?? scrollRef.current;
    const tearEl = tearEdgeRef.current;
    const crumpleEl = crumpleRef.current;

    const clearStyles = () => {
      if (plate) {
        plate.style.transform = "";
        plate.style.transformOrigin = "";
        plate.style.boxShadow = "";
        plate.style.borderLeftColor = "";
        plate.style.zIndex = "";
        plate.style.willChange = "";
      }
      if (tearEl) {
        tearEl.style.opacity = "";
        tearEl.style.clipPath = "";
      }
      if (crumpleEl) {
        crumpleEl.style.opacity = "";
      }
      if (underEl) {
        underEl.style.transform = "";
        underEl.style.transformOrigin = "";
        underEl.style.willChange = "";
      }
    };

    if (foldPhase === "idle" || !frontSelection) {
      clearStyles();
      return;
    }

    if (!plate) return;

    const isOpening = foldPhase === "opening";
    const duration = isOpening ? OPEN_DOCK_MS : CLOSE_FALL_MS;
    onSpiralPulseRef.current?.(isOpening ? "attach" : "detach");

    if (!isOpening) {
      const rect = plate.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent("bp-page-tear", {
          detail: {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            durationMs: CLOSE_FALL_MS,
          },
        }),
      );
    }

    const applyFrame = (p: number) => {
      const wsRect = workspaceRef.current?.getBoundingClientRect() ?? null;
      const stageWidth = wsRect?.width ?? window.innerWidth;
      const stageHeight = wsRect?.height ?? window.innerHeight;
      const frame = isOpening
        ? computeKeywayAttachFrame(p, stageWidth)
        : computeKeywayFallFrame(p, stageHeight);

      plate.style.willChange = "transform";
      plate.style.transformOrigin = "14px 20%";
      plate.style.zIndex = !isOpening && p > 0.14 ? "30" : "";
      plate.style.transform =
        `translate3d(${frame.x.toFixed(2)}px, ${frame.y.toFixed(2)}px, 0) ` +
        `rotateX(${frame.rotateXDeg.toFixed(2)}deg) rotateY(${frame.rotateYDeg.toFixed(2)}deg) ` +
        `rotate(${frame.rotateDeg.toFixed(3)}deg) skewY(${frame.skewYDeg.toFixed(2)}deg) ` +
        `scale(${frame.scaleX.toFixed(4)}, ${frame.scaleY.toFixed(4)})`;
      plate.style.boxShadow =
        frame.shadowAlpha > 0.004
          ? `-14px 18px 38px rgba(14, 14, 13, ${frame.shadowAlpha.toFixed(3)})`
          : "";

      if (!isOpening) {
        plate.style.borderLeftColor = p > 0.04 ? "transparent" : "";
      } else {
        plate.style.borderLeftColor =
          frame.borderAlpha > 0.02
            ? `rgba(217, 78, 31, ${(0.88 * frame.borderAlpha).toFixed(3)})`
            : "";
      }

      if (tearEl) {
        if (frame.tearProgress > 0.005) {
          tearEl.style.opacity = "1";
          const bottomClip = Math.max(0, (1 - frame.tearProgress) * 100);
          tearEl.style.clipPath = `inset(0 0 ${bottomClip.toFixed(1)}% 0)`;
        } else {
          tearEl.style.opacity = "0";
          tearEl.style.clipPath = "";
        }
      }

      if (crumpleEl) {
        crumpleEl.style.opacity = frame.crumpleOpacity.toFixed(3);
      }

      if (underEl) {
        underEl.style.willChange = "transform";
        underEl.style.transformOrigin = "left center";
        underEl.style.transform = `scale(${frame.underScale.toFixed(4)})`;
      }
    };

    applyFrame(0);

    let startTime: number | null = null;
    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }
      const p = Math.min(1, (now - startTime) / duration);
      applyFrame(p);

      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      rafRef.current = null;
      clearStyles();

      if (isOpening) {
        setUnderSelection(null);
        setFoldPhase("idle");
      } else {
        const dest = closingTargetRef.current;
        closingTargetRef.current = null;
        setFrontSelection(dest);
        setUnderSelection(null);
        setFoldPhase("idle");
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      clearStyles();
    };
  }, [foldPhase, frontSelection, foldNonce, scrollRef]);

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;

    const { scrollTop, clientHeight, scrollHeight } = container;
    if (scrollTop + clientHeight >= scrollHeight - 24) {
      onSectionInView("honors");
      return;
    }

    const probe = scrollTop + clientHeight * 0.3;
    let nextActive: SectionId = SECTIONS[0].id;
    for (const sec of SECTIONS) {
      const el = sectionRefs.current[sec.id];
      if (el && el.offsetTop <= probe) {
        nextActive = sec.id;
      }
    }
    onSectionInView(nextActive);
  };

  useEffect(() => {
    const onWindowScroll = () => {
      if (performance.now() < scrollLockUntilRef.current) {
        return;
      }

      const container = scrollRef.current;
      if (container && container.scrollHeight > container.clientHeight + 2) {
        return;
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24
      ) {
        onSectionInView("honors");
        return;
      }

      let nextActive: SectionId = SECTIONS[0].id;
      for (const sec of SECTIONS) {
        const el = sectionRefs.current[sec.id];
        if (el && el.getBoundingClientRect().top <= 120) {
          nextActive = sec.id;
        }
      }
      onSectionInView(nextActive);
    };

    window.addEventListener("scroll", onWindowScroll, { passive: true });
    return () => window.removeEventListener("scroll", onWindowScroll);
  }, [onSectionInView, scrollRef]);

  return (
    <div className="bp-workspace" ref={workspaceRef}>
      <div
        id="bp-workspace-scroll"
        ref={scrollRef}
        className="bp-index-scroll"
        onScroll={handleScroll}
      >
        <div className="bp-index-sheet">
          <SheetKeywayStrip />
          <div className="bp-index-inner">
          {/* Stack */}
          <section
            id="stack"
            aria-labelledby="stack-heading"
            ref={(el) => {
              sectionRefs.current.stack = el;
            }}
            className="bp-section"
          >
            <div className="bp-section-head">
              <h2 id="stack-heading" className="bp-kicker">
                Stack
              </h2>
            </div>
            <StackHoverList groups={PORTFOLIO.skills} />
          </section>

          {/* Projects */}
          <section
            id="projects"
            aria-labelledby="projects-heading"
            ref={(el) => {
              sectionRefs.current.projects = el;
            }}
            className="bp-section"
          >
            <div className="bp-section-head">
              <h2 id="projects-heading" className="bp-kicker">
                Projects
              </h2>
            </div>
            <ProjectHoverList
              projects={PORTFOLIO.projects}
              onOpenProject={(id) =>
                handleSelectPlate({ kind: "project", id }, "forward")
              }
            />
          </section>

          {/* Experience */}
          <section
            id="experience"
            aria-labelledby="experience-heading"
            ref={(el) => {
              sectionRefs.current.experience = el;
            }}
            className="bp-section"
          >
            <div className="bp-section-head">
              <h2 id="experience-heading" className="bp-kicker">
                Experience
              </h2>
            </div>
            <ExperienceHoverList items={PORTFOLIO.experience} />
          </section>

          {/* Honors */}
          {PORTFOLIO.honors.length > 0 && (
            <section
              id="honors"
              aria-labelledby="honors-heading"
              ref={(el) => {
                sectionRefs.current.honors = el;
              }}
              className="bp-section bp-section-last"
            >
              <div className="bp-section-head">
                <h2 id="honors-heading" className="bp-kicker">
                  Honours
                </h2>
              </div>
              <HonorsHoverList items={PORTFOLIO.honors} />
            </section>
          )}
          </div>
        </div>
      </div>

      {underSelection &&
        !isSameSelection(underSelection, frontSelection) && (
          <BlueprintPlate
            key={`${underSelection.kind}-${underSelection.id}`}
            plateRef={underPlateRef}
            keywayPhase={0}
            selection={underSelection}
            onSelectPlate={handleSelectPlate}
            onClose={() => handleSelectPlate(null)}
            isUnderlay
          />
        )}

      {frontSelection && (
        <BlueprintPlate
          key={`${frontSelection.kind}-${frontSelection.id}`}
          plateRef={frontPlateRef}
          tearEdgeRef={tearEdgeRef}
          crumpleRef={crumpleRef}
          keywayPhase={0}
          selection={frontSelection}
          onSelectPlate={handleSelectPlate}
          onClose={() => handleSelectPlate(null)}
        />
      )}
    </div>
  );
};
