import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { usesPaperMotion } from "../components/blueprint/guideMotion";

interface DocumentWithViewTransition {
  startViewTransition?: (update: () => void) => {
    finished: Promise<void>;
  };
}


function focusDestination() {
  const target = document.getElementById(window.location.hash.slice(1) || "page-main-heading");
  if (!target) return;
  if (target.matches("section:not([tabindex])")) target.tabIndex = -1;
  // The router owns scrolling; focus must not rewind a fragment jump after the transition.
  target.focus({ preventScroll: true });
}

export function useViewNavigate() {
  const navigate = useNavigate();

  return useCallback(
    (to: string) => {
      const doc = document as DocumentWithViewTransition;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;


      // The sheet transition needs a live binding and canvas, not a crossfade of root snapshots.
      const paperRoute = usesPaperMotion(window.location.pathname, to);
      if (paperRoute || !doc.startViewTransition || reducedMotion) {
        navigate(to);
        requestAnimationFrame(focusDestination);
        return;
      }

      const transition = doc.startViewTransition(() => {
        flushSync(() => navigate(to));
      });
      transition.finished.finally(focusDestination);
    },
    [navigate],
  );
}
