import React, { useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";

type IdentityMode = "name" | "handle";

interface IdentityBlockProps {
  primary?: boolean;
}

const EASE_BLOCK: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SHUTTER_POSES = {
  handle: { enterOrigin: "left center", exitOrigin: "right center", settleX: -8 },
  name: { enterOrigin: "right center", exitOrigin: "left center", settleX: 8 },
};

function IdentityTitle({
  primary = true,
  children,
}: React.PropsWithChildren<IdentityBlockProps>) {
  const Heading = primary ? "h1" : "div";
  return (
    <Heading
      id={primary ? "page-main-heading" : undefined}
      tabIndex={primary ? -1 : undefined}
      className="bp-identity-heading"
    >
      {children}
    </Heading>
  );
}

export const IdentityBlock: React.FC<IdentityBlockProps> = (props) => {
  const reducedMotion = useReducedMotion() ?? false;
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const [displayed, setDisplayed] = useState<IdentityMode>("name");
  const targetRef = useRef<IdentityMode>("name");
  const displayedRef = useRef<IdentityMode>("name");
  const runIdRef = useRef(0);
  const lastPointerTypeRef = useRef<string>("mouse");

  const runTransition = async (nextTarget: IdentityMode) => {
    if (nextTarget === targetRef.current) return;
    targetRef.current = nextTarget;
    const runId = ++runIdRef.current;

    if (reducedMotion || !scope.current) {
      displayedRef.current = nextTarget;
      setDisplayed(nextTarget);
      return;
    }

    const lead = '[data-shutter="lead"]';
    const trail = '[data-shutter="trail"]';
    const textEl = '[data-identity-text="true"]';

    if (nextTarget === displayedRef.current) {
      await Promise.all([
        animate(lead, { scaleX: 0 }, { duration: 0.14, ease: EASE_SETTLE }),
        animate(trail, { scaleX: 0 }, { duration: 0.14, ease: EASE_SETTLE }),
        animate(textEl, { x: 0 }, { duration: 0.14, ease: EASE_SETTLE }),
      ]);
      return;
    }

    const { enterOrigin, exitOrigin, settleX } = SHUTTER_POSES[nextTarget];

    await Promise.all([
      animate(lead, { transformOrigin: enterOrigin }, { duration: 0 }),
      animate(trail, { transformOrigin: enterOrigin }, { duration: 0 }),
    ]);

    if (runIdRef.current !== runId) return;

    await Promise.all([
      animate(lead, { scaleX: 1 }, { duration: 0.17, ease: EASE_BLOCK }),
      animate(
        trail,
        { scaleX: 1 },
        { duration: 0.16, delay: 0.025, ease: EASE_BLOCK },
      ),
    ]);

    if (runIdRef.current !== runId) return;

    displayedRef.current = nextTarget;
    setDisplayed(nextTarget);

    await Promise.all([
      animate(lead, { transformOrigin: exitOrigin }, { duration: 0 }),
      animate(trail, { transformOrigin: exitOrigin }, { duration: 0 }),
    ]);

    if (runIdRef.current !== runId) return;

    await Promise.all([
      animate(
        textEl,
        { x: [settleX, 0] },
        { duration: 0.22, ease: EASE_SETTLE },
      ),
      animate(lead, { scaleX: 0 }, { duration: 0.2, ease: EASE_BLOCK }),
      animate(trail, { scaleX: 0 }, { duration: 0.24, ease: EASE_BLOCK }),
    ]);
  };

  const handleClick = () => {
    if (lastPointerTypeRef.current !== "mouse") {
      const next: IdentityMode =
        targetRef.current === "name" ? "handle" : "name";
      void runTransition(next);
    }
  };

  return (
    <IdentityTitle {...props}>
      <button
        type="button"
        className="bp-identity-trigger"
        aria-label="Precious Iheanyi, hover to reveal handle sleeperunit"
        onPointerDown={(event) => {
          lastPointerTypeRef.current = event.pointerType;
        }}
        onMouseEnter={() => {
          lastPointerTypeRef.current = "mouse";
          void runTransition("handle");
        }}
        onMouseLeave={() => {
          void runTransition("name");
        }}
        onFocus={() => {
          void runTransition("handle");
        }}
        onBlur={() => {
          void runTransition("name");
        }}
        onClick={handleClick}
      >
        <span ref={scope} className="bp-identity-track">
          <span
            className="bp-identity-slot bp-identity-measure"
            aria-hidden="true"
          >
            Precious Iheanyi
          </span>

          <motion.span
            data-identity-text="true"
            className={`bp-identity-slot ${
              displayed === "handle" ? "is-handle" : "is-name"
            }`}
            transition={reducedMotion ? { duration: 0.12 } : undefined}
          >
            {displayed === "name" ? (
              "Precious Iheanyi"
            ) : (
              <span className="bp-identity-handle-inner">
                <span>sleeperunit</span>
                <motion.span
                  className="bp-identity-cursor"
                  aria-hidden="true"
                  animate={
                    reducedMotion ? undefined : { opacity: [1, 0.25, 1] }
                  }
                  transition={
                    reducedMotion
                      ? undefined
                      : { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                  }
                />
              </span>
            )}
          </motion.span>

          <span
            data-shutter="trail"
            className="bp-shutter bp-shutter-trail"
            style={{ transform: "scaleX(0)" }}
            aria-hidden="true"
          />
          <span
            data-shutter="lead"
            className="bp-shutter bp-shutter-lead"
            style={{ transform: "scaleX(0)" }}
            aria-hidden="true"
          />
        </span>
      </button>
    </IdentityTitle>
  );
};
