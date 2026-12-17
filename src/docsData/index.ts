// Wayfare
import wayfareOverview from "./wayfare/overview.md?raw";
import wayfareArchitecture from "./wayfare/architecture.md?raw";
import wayfareFareIntelligence from "./wayfare/fare-intelligence.md?raw";
import wayfareSecurity from "./wayfare/security-and-privacy.md?raw";
import wayfareApiAndSetup from "./wayfare/api-and-setup.md?raw";

// Mapradar
import mapradarOverview from "./mapradar/overview.md?raw";
import mapradarInstall from "./mapradar/install.md?raw";
import mapradarCli from "./mapradar/cli.md?raw";
import mapradarSdk from "./mapradar/sdk.md?raw";

// Envcipher
import envcipherOverview from "./envcipher/overview.md?raw";
import envcipherUsage from "./envcipher/usage.md?raw";
import envcipherSdk from "./envcipher/sdk.md?raw";
import envcipherSecurity from "./envcipher/security.md?raw";

// Pixel Archives
import pixelOverview from "./pixel-archives/overview.md?raw";
import pixelArchitecture from "./pixel-archives/architecture.md?raw";
import pixelPerformance from "./pixel-archives/performance.md?raw";
import pixelSecurity from "./pixel-archives/security.md?raw";

// Raiku Simulator
import raikuOverview from "./raiku-simulator/overview.md?raw";
import raikuAuctionMechanics from "./raiku-simulator/auction-mechanics.md?raw";
import raikuApiAndSetup from "./raiku-simulator/api-and-setup.md?raw";

type DocPage = {
  id: string;
  title: string;
  content: string;
};

type ProjectDocsConfig = {
  name: string;
  pages: DocPage[];
};

const DOCS_CONFIG: Record<string, ProjectDocsConfig> = {
  wayfare: {
    name: "Wayfare",
    pages: [
      { id: "overview", title: "Overview", content: wayfareOverview },
      {
        id: "architecture",
        title: "System Architecture",
        content: wayfareArchitecture,
      },
      {
        id: "fare-intelligence",
        title: "Fare Intelligence",
        content: wayfareFareIntelligence,
      },
      {
        id: "security-and-privacy",
        title: "Security and Privacy",
        content: wayfareSecurity,
      },
      { id: "api-and-setup", title: "API and Setup", content: wayfareApiAndSetup },
    ],
  },
  "pixel-archives": {
    name: "Pixel Archives",
    pages: [
      { id: "overview", title: "Overview", content: pixelOverview },
      {
        id: "architecture",
        title: "System Architecture",
        content: pixelArchitecture,
      },
      {
        id: "performance",
        title: "Performance Tuning",
        content: pixelPerformance,
      },
      { id: "security", title: "Security Model", content: pixelSecurity },
    ],
  },
  "raiku-simulator": {
    name: "Raiku Simulator",
    pages: [
      { id: "overview", title: "Overview", content: raikuOverview },
      {
        id: "auction-mechanics",
        title: "Auction Mechanics",
        content: raikuAuctionMechanics,
      },
      { id: "api-and-setup", title: "API and Setup", content: raikuApiAndSetup },
    ],
  },
  mapradar: {
    name: "Mapradar",
    pages: [
      { id: "overview", title: "Overview", content: mapradarOverview },
      { id: "install", title: "Installation", content: mapradarInstall },
      { id: "cli", title: "CLI Reference", content: mapradarCli },
      { id: "sdk", title: "SDK Guide", content: mapradarSdk },
    ],
  },
  envcipher: {
    name: "Envcipher",
    pages: [
      { id: "overview", title: "Overview", content: envcipherOverview },
      { id: "usage", title: "Usage and CLI", content: envcipherUsage },
      { id: "sdk", title: "Python Library", content: envcipherSdk },
      {
        id: "security",
        title: "Security Architecture",
        content: envcipherSecurity,
      },
    ],
  },
};

export const PROJECTS = Object.entries(DOCS_CONFIG);
export const GUIDES = PROJECTS.flatMap(([projectId, project]) =>
  project.pages.map((page, index) => ({
    projectId,
    project,
    page,
    number: index + 1,
    path: `/docs/${projectId}/${page.id}`,
  })),
);

export type Guide = (typeof GUIDES)[number];

export function findGuide(projectId?: string, pageId?: string): Guide {
  const first = GUIDES.find(guide => guide.projectId === projectId) ?? GUIDES[0];
  return GUIDES.find(guide => guide.project === first.project && guide.page.id === pageId) ?? first;
}
