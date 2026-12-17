export type PaperCorner = "top" | "bottom";

export interface SheetBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SurfacePoint {
  x: number;
  y: number;
  z: number;
}

export interface PaperSurface extends SheetBounds {
  phase: "opening" | "lifting" | "falling";
  corner: PaperCorner;
  progress: number;
  project(localX: number, localY: number): SurfacePoint;
}

// The walker samples the current physical sheet, never a second animation clock.
let activeSurface: PaperSurface | null = null;

export function getPaperSurface(): PaperSurface | null {
  return activeSurface;
}

export function publishPaper(surface: PaperSurface): void {
  activeSurface = surface;
}

export function retirePaper(surface: PaperSurface): void {
  if (activeSurface === surface) activeSurface = null;
}
