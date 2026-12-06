import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";

interface DocumentWithViewTransition {
  startViewTransition?: (update: () => void) => {
    finished: Promise<void>;
  };
}

export interface ViewNavigateOptions {
  transitionEl?: HTMLElement | null;
  transitionName?: string;
}

export function useViewNavigate() {
  const navigate = useNavigate();

  return useCallback(
    (to: string, options?: ViewNavigateOptions) => {
      const doc = document as DocumentWithViewTransition;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const sourceEl = options?.transitionEl ?? null;
      const transitionName = options?.transitionName;

      if (!doc.startViewTransition || reducedMotion) {
        navigate(to);
        requestAnimationFrame(() => {
          document.getElementById("page-main-heading")?.focus();
        });
        return;
      }

      if (sourceEl && transitionName) {
        sourceEl.style.viewTransitionName = transitionName;
      }

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          navigate(to);
        });
      });

      transition.finished.finally(() => {
        if (sourceEl) {
          sourceEl.style.viewTransitionName = "";
        }
        document.getElementById("page-main-heading")?.focus();
      });
    },
    [navigate],
  );
}
