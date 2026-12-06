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

// Klave
import klaveOverview from "./klave/overview.md?raw";
import klaveDeepDive from "./klave/deep-dive.md?raw";
import klaveHeartbeat from "./klave/heartbeat.md?raw";
import klaveIntegration from "./klave/integration.md?raw";
import klaveRegister from "./klave/register.md?raw";

// Pixel Archives
import pixelOverview from "./pixel-archives/overview.md?raw";
import pixelArchitecture from "./pixel-archives/architecture.md?raw";
import pixelPerformance from "./pixel-archives/performance.md?raw";
import pixelSecurity from "./pixel-archives/security.md?raw";

// Raiku Simulator
import raikuOverview from "./raiku-simulator/overview.md?raw";
import raikuAuctionMechanics from "./raiku-simulator/auction-mechanics.md?raw";
import raikuApiAndSetup from "./raiku-simulator/api-and-setup.md?raw";

export type DocPage = {
  id: string;
  title: string;
  content: string;
};

export type ProjectDocsConfig = {
  name: string;
  pages: DocPage[];
};

export const DOCS_CONFIG: Record<string, ProjectDocsConfig> = {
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
  klave: {
    name: "Klave",
    pages: [
      { id: "overview", title: "Overview", content: klaveOverview },
      { id: "deep-dive", title: "Deep Dive", content: klaveDeepDive },
      { id: "heartbeat", title: "Heartbeat Specs", content: klaveHeartbeat },
      {
        id: "integration",
        title: "Integration Guide",
        content: klaveIntegration,
      },
      { id: "register", title: "Node Registration", content: klaveRegister },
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
};
