import React, { useRef, useState } from "react";
import {
  LeftSpine,
  SectionNav,
  SocialLinks,
} from "../components/blueprint/LeftSpine";
import {
  SpiralBindingScrollbar,
  type SpiralPulse,
} from "../components/blueprint/SpiralBindingScrollbar";
import { BlueprintWorkspace } from "../components/blueprint/BlueprintWorkspace";
import { LadybugWalker } from "../components/blueprint/LadybugWalker";
import type { SectionId } from "../components/blueprint/types";
import { DEFAULT_SEO, useDocumentMeta } from "../hooks/useDocumentMeta";

export const Home: React.FC = () => {
  useDocumentMeta({
    title: DEFAULT_SEO.title,
    description: DEFAULT_SEO.description,
    path: "/",
  });
  const [activeSection, setActiveSection] = useState<SectionId>("stack");
  const [jumpRequest, setJumpRequest] = useState<{
    section: SectionId;
    nonce: number;
  } | null>(null);
  const [spiralPulse, setSpiralPulse] = useState<SpiralPulse | null>(null);
  const [activeScrollEl, setActiveScrollEl] = useState<HTMLElement | null>(null);
  const workspaceScrollRef = useRef<HTMLDivElement>(null);

  const handleNavigateSection = (section: SectionId) => {
    setActiveSection(section);
    setJumpRequest((prev) => ({
      section,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const handleSpiralPulse = (kind: "attach" | "detach") => {
    setSpiralPulse((prev) => ({
      kind,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  return (
    <main className="bp-shell">
      <LeftSpine
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
      />
      <SectionNav
        className="bp-mobile-nav"
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
      />
      <SpiralBindingScrollbar
        scrollRef={workspaceScrollRef}
        scrollTarget={activeScrollEl}
        pulse={spiralPulse}
      />
      <BlueprintWorkspace
        onSectionInView={setActiveSection}
        scrollRef={workspaceScrollRef}
        jumpRequest={jumpRequest}
        onSpiralPulse={handleSpiralPulse}
        onActiveScrollElChange={setActiveScrollEl}
      />
      <footer className="bp-mobile-footer" aria-label="Social links">
        <SocialLinks />
      </footer>
      <LadybugWalker scrollRef={workspaceScrollRef} />
    </main>
  );
};
