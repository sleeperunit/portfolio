import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { PORTFOLIO } from "../../data";
import { BlueprintPlate, SheetKeywayStrip } from "./BlueprintPlate";
import { ExperienceHoverList } from "./ExperienceHoverList";
import { HonorsHoverList } from "./HonorsHoverList";
import { ProjectHoverList } from "./ProjectHoverList";
import { StackHoverList } from "./StackHoverList";
import { PaperMotion } from "./PaperMotion";
import {
  SECTIONS,
  type FoldDirection,
  type PlateSelection,
  type SectionId,
} from "./types";

type FoldPhase = "idle" | "opening" | "closing";

const isSameSelection = (current: PlateSelection | null, next: PlateSelection | null): boolean =>
  current?.id === next?.id && current?.kind === next?.kind;

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const readMotionPreference = () => motionPreference.matches;
function observeMotion(notify: () => void): () => void {
  motionPreference.addEventListener("change", notify);
  return () => motionPreference.removeEventListener("change", notify);
}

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
  const reducedMotion = useSyncExternalStore(observeMotion, readMotionPreference);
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

  const frontPlateRef = useRef<HTMLDivElement>(null);
  const underPlateRef = useRef<HTMLDivElement>(null);
  const keyboardOrigin = useRef<HTMLButtonElement | null>(null);
  const closingTargetRef = useRef<PlateSelection | null>(null);
  const onSpiralPulseRef = useRef(onSpiralPulse);
  const scrollLockUntilRef = useRef(0);

  useEffect(() => {
    onSpiralPulseRef.current = onSpiralPulse;
  }, [onSpiralPulse]);

  const finishFold = useCallback(() => {
    if (foldPhase === "closing") {
      setFrontSelection(closingTargetRef.current);
      closingTargetRef.current = null;
    }
    setUnderSelection(null);
    setFoldPhase("idle");
  }, [foldPhase]);

  useLayoutEffect(() => {
    if (foldPhase !== "idle" && reducedMotion) {
      finishFold();
      return;
    }
    if (foldPhase !== "idle") {
      onSpiralPulseRef.current?.(foldPhase === "opening" ? "attach" : "detach");
    }
    onActiveScrollElChange?.(frontSelection ? frontPlateRef.current : scrollRef.current);
  }, [foldPhase, foldNonce, frontSelection, onActiveScrollElChange, scrollRef, reducedMotion, finishFold]);

  const handleSelectPlate = useCallback(
    (next: PlateSelection | null, direction: FoldDirection = "forward") => {
      const activeSelection = foldPhase === "closing" ? closingTargetRef.current : frontSelection;
      if (isSameSelection(activeSelection, next)) return;
      if (reducedMotion) {
        closingTargetRef.current = null;
        setUnderSelection(null);
        setFrontSelection(next);
        setFoldPhase("idle");
        return;
      }

      setFoldNonce(cycle => cycle + 1);
      if (!next || direction === "backward") {
        closingTargetRef.current = next;
        setUnderSelection(next);
        setFoldPhase("closing");
        return;
      }
      closingTargetRef.current = null;
      setUnderSelection(activeSelection);
      setFrontSelection(next);
      setFoldPhase("opening");
    },
    [frontSelection, foldPhase, reducedMotion]
  );

  useLayoutEffect(() => {
    const index = scrollRef.current;
    if (index) index.inert = Boolean(frontSelection);
    if (underPlateRef.current) underPlateRef.current.inert = true;
    const front = frontPlateRef.current;
    if (front) front.inert = foldPhase === "closing";
  }, [frontSelection, underSelection, foldPhase, scrollRef]);

  const openProject = (id: string) => {
    // The card's View button unmounts on selection. Its project row survives the fold.
    const trigger = document.activeElement;
    keyboardOrigin.current = trigger?.matches(":focus-visible")
      ? trigger.closest(".bp-stack-row-wrap")?.querySelector<HTMLButtonElement>(".bp-stack-row") ?? null
      : null;
    handleSelectPlate({ kind: "project", id }, "forward");
  };

  useLayoutEffect(() => {
    const origin = keyboardOrigin.current;
    if (!origin) return;
    if (frontSelection) {
      const close = frontPlateRef.current?.querySelector<HTMLButtonElement>(".bp-plate-header button");
      close?.focus({ preventScroll: true });
      return;
    }
    keyboardOrigin.current = null;
    if (document.activeElement === document.body) origin.focus({ preventScroll: true });
  }, [frontSelection]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const canEscape =
        Boolean(frontSelection) &&
        !(foldPhase === "closing" && closingTargetRef.current === null);
      if (event.key === "Escape" && canEscape) {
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
    <div className="bp-workspace">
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
              onOpenProject={openProject}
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

      {underSelection && (
          <BlueprintPlate
            key={`${underSelection.kind}-${underSelection.id}`}
            plateRef={underPlateRef}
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
          selection={frontSelection}
          onSelectPlate={handleSelectPlate}
          onClose={() => handleSelectPlate(null)}
        />
      )}
      {frontSelection && !reducedMotion && (
        <PaperMotion
          plateRef={frontPlateRef}
          phase={foldPhase}
          cycle={foldNonce}
          onTear={() => handleSelectPlate(null)}
          onFinish={finishFold}
          onRelease={() => onActiveScrollElChange?.(underPlateRef.current ?? scrollRef.current)}
        />
      )}
    </div>
  );
};
