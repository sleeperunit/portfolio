import { createPull, TEAR_DISTANCE, type Pull } from "./keywayDockMotion.ts";

export const PROJECT_INDEX_PATH = "/#projects";

export interface SheetRoute {
  pathname: string;
  hash: string;
  position: number | null;
}

export interface GuideTurn {
  opening: boolean;
  grip: Pull;
}

export function isGuidePath(path: string): boolean {
  return /^\/docs(?:[/?#]|$)/i.test(path);
}

function returnsToWork(from: string, to: string): boolean {
  return to === PROJECT_INDEX_PATH && /^\/projects\/[^/]+\/?$/i.test(from);
}

export function usesPaperMotion(from: string, to: string): boolean {
  return isGuidePath(from) || isGuidePath(to) || returnsToWork(from, to);
}

export function routeTurn(from: SheetRoute, to: SheetRoute): GuideTurn | null {
  if (returnsToWork(from.pathname, to.pathname + to.hash)) {
    return { opening: false, grip: createPull() };
  }
  return guideTurn(from.position, to.position);
}

// Null is the notebook underneath the guide stack. Use reading order, not browser history order.
export function guideTurn(from: number | null, to: number | null): GuideTurn | null {
  if (from === to) return null;
  const opening = to !== null && (from === null || from < to);
  const grip = createPull();
  if (from !== null && to !== null) grip.corner = "bottom";
  if (opening) grip.distance = TEAR_DISTANCE;
  return { opening, grip };
}
