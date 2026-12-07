export type SectionId = "stack" | "projects" | "experience" | "honors";

export type FoldDirection = "forward" | "backward";

export type PlateSelection = { kind: "project"; id: string };

export interface SectionSpec {
  id: SectionId;
  label: string;
}

export const SECTIONS: ReadonlyArray<SectionSpec> = [
  { id: "stack", label: "Stack" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "honors", label: "Honours" },
];
