interface ProjectFeature {
  title: string;
  desc: string;
}

interface ProjectExample {
  title: string;
  code: string;
  language?: string;
}

export interface Project {
  id: string;
  name: string;
  type: "library" | "app";
  lead: string;
  desc: string;
  detail?: string;
  recognition?: string;
  tech: string;
  tags: string[];
  command: string;
  url?: string;
  github?: string;
  isPrivateRepo?: boolean;
  crates?: string;
  pypi?: string;
  docsPath?: string;
  docsUrl?: string;
  features: ProjectFeature[];
  installation?: ProjectExample[];
  usage?: ProjectExample[];
}

export interface SkillGroup {
  id: string;
  num: string;
  title: string;
  shortLabel: string;
  summary: string;
  items: string[];
  usedIn: string[];
}

interface ExperienceCohort {
  title: string;
  period: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  redacted?: boolean;
  role: string;
  period: string;
  location: string;
  type: string;
  summary: string;
  repoUrl?: string;
  cohorts?: ExperienceCohort[];
}

export interface HonorItem {
  id: string;
  title: string;
  award: string;
  track: string;
  project: string;
  year: string;
  summary: string;
  tags: string[];
  announcementUrl: string;
  chronicleUrl: string;
  aliasNote: string;
}

export const PORTFOLIO = {
  name: "Precious Iheanyi",
  handle: "sleeperunit",
  formerHandle: "iamprecieee",
  domain: "sleeperunit.cv",
  role: "Backend Developer and Systems Architect",
  heroHeadline: "Backend Engineer",
  heroSubcopy:
    "I build resilient distributed systems, real-time infrastructure, and high-throughput APIs.",
  contact: {
    email: "preciousiheanyi.dev@gmail.com",
    github: "https://github.com/sleeperunit",
    x: "https://x.com/sleeperunit_",
  },
  skills: [
    {
      id: "languages",
      num: "01",
      title: "Languages",
      shortLabel: "Languages",
      summary:
        "Core languages for backend services, systems programming, smart contracts, and native extensions.",
      items: ["Rust", "Python", "SQL"],
      usedIn: ["benchbook", "wayfare", "subgrain", "pixel-archives", "raiku-simulator", "mapradar", "envcipher"],
    },
    {
      id: "frameworks",
      num: "02",
      title: "Frameworks and Tools",
      shortLabel: "Frameworks",
      summary:
        "Frameworks, runtimes, protocols, and infrastructure tools used to build APIs, real-time services, and distributed applications.",
      items: [
        "Axum",
        "FastAPI",
        "Django",
        "SeaORM",
        "Solana",
        "Anchor",
        "WebSockets",
        "Docker",
        "Celery",
        "Git",
      ],
      usedIn: ["benchbook", "wayfare", "subgrain", "pixel-archives", "raiku-simulator", "mapradar"],
    },
    {
      id: "storage",
      num: "03",
      title: "Data and Storage",
      shortLabel: "Storage",
      summary:
        "Relational databases, caching systems, and embedded storage used across transactional services and application infrastructure.",
      items: [
        "PostgreSQL",
        "SQLx",
        "Redis",
        "MySQL",
        "MongoDB",
        "SQLite",
        "Moka",
      ],
      usedIn: ["benchbook", "wayfare", "subgrain", "pixel-archives", "mapradar"],
    },
  ] as SkillGroup[],
  experience: [
    {
      id: "redacted",
      company: "Confidential Client",
      redacted: true,
      role: "Backend Developer",
      period: "May 2025 to Present",
      location: "Remote",
      type: "Contract",
      summary:
        "Production backend services, concurrent workers, and storage pipelines under confidentiality agreement.",
    },
    {
      id: "zerepy",
      company: "ZerePy (Blorm Network)",
      role: "Open Source Contributor",
      period: "Dec 2024 to Present",
      location: "Remote",
      type: "Open Source",
      summary:
        "Modular Python runtime for autonomous X agents backed by multi-LLM routing.",
      repoUrl: "https://github.com/blorm-network/ZerePy",
    },
    {
      id: "hng",
      company: "HNG Tech",
      role: "Backend Engineer",
      period: "2023 to 2026",
      location: "Remote",
      type: "Four Cohorts",
      summary:
        "Shipped REST APIs, task queues, and relational schemas across four timed cohorts (Apr 2026, Sep 2025, Jan 2025, Sep 2023).",
      cohorts: [
        { title: "Backend Engineer", period: "Apr 2026 to Jun 2026" },
        { title: "Backend Developer", period: "Sep 2025 to Nov 2025" },
        { title: "Backend Developer", period: "Jan 2025 to Mar 2025" },
        { title: "Backend Developer", period: "Sep 2023 to Nov 2023" },
      ],
    },
    {
      id: "outbound",
      company: "Outbound.im",
      role: "Backend Developer",
      period: "Feb 2025 to Oct 2025",
      location: "Remote",
      type: "Part-time",
      summary:
        "Python APIs, Celery task queues, and outbound delivery workers.",
    },
    {
      id: "reispar",
      company: "Reispar Technologies",
      role: "Backend Developer",
      period: "Nov 2023 to Feb 2024",
      location: "Remote",
      type: "Contract",
      summary:
        "Relational database schemas, REST endpoints, and external API integrations.",
    },
  ] as ExperienceItem[],
  honors: [
    {
      id: "raiku-ideathon",
      title: "Raiku Ideathon",
      award: "1st Place · Winner",
      track: "Colosseum × Solana",
      project: "Raiku Slot Auction Simulator",
      year: "2025",
      summary:
        "Designed and built the first-place Raiku Slot Auction Simulator in Rust, modelling Raiku's deterministic blockspace marketplace. The simulator demonstrates how Ahead-of-Time (AOT) and Just-in-Time (JIT) slot auctions handle transaction execution within the Raiku Network protocol. The project was also featured in the Superteam Nigeria Ecosystem Chronicle.",
      tags: [
        "Rust",
        "Deterministic Blockspace",
        "AOT & JIT Auctions",
        "Solana Ecosystem",
        "Colosseum",
        "Superteam Nigeria",
      ],
      announcementUrl: "https://x.com/raikucom/status/1992939877722144817",
      chronicleUrl:
        "https://www.linkedin.com/pulse/from-1-100-2025-superteamng-ecosystem-chronicle-ifunanya-oduche-9nt0e",
      aliasNote:
        "Published and awarded in 2025 under my earlier handle, iamprecieee.",
    },
  ] as HonorItem[],
  projects: [
    {
      id: "benchbook",
      name: "benchbook",
      type: "app",
      lead: "Encrypted, model-agnostic engineering control plane unifying canonical rules, a hybrid-search Knowledge Vault, Remote MCP, and scoped-branch coding runs.",
      desc: "A multi-tenant engineering control plane that keeps architecture standards, portable skills, technical references, and deterministic verification gates in one encrypted workspace. Editors, CLI workflows, and private Telegram bots connect over Remote MCP and OAuth 2.1 while autonomous runs commit strictly to scoped branches with diff review.",
      detail:
        "Built with Python 3.14, FastAPI, async SQLAlchemy, PostgreSQL with pgvector, Cloudflare R2, and a Next.js 16 console. Account secrets, provider tokens, and uploaded Knowledge Vault files are encrypted per tenant with AES-256-GCM, and six deterministic gates verify static hygiene, OpenAPI parity, and WCAG 2.2 accessibility.",
      tech: "Python, FastAPI, PostgreSQL, pgvector, Next.js, TypeScript, OAuth 2.1, MCP, AES-256-GCM, Docker",
      tags: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Next.js", "TypeScript", "OAuth 2.1", "MCP", "AES-256-GCM", "Docker"],
      command: "uv run harness serve --host 0.0.0.0 --port 8000",
      url: "https://benchbook.space",
      docsUrl: "https://benchbook.space/docs",
      isPrivateRepo: true,
      features: [
        {
          title: "Canonical Rules and Portable Skills",
          desc: "Serves AGENTS.md engineering invariants and 8 built-in agentskills.io packages alongside up to 25 account-owned custom Markdown or ZIP skills. Users switch between platform, custom, or combined modes across connected editors and autonomous runs.",
        },
        {
          title: "Encrypted Hybrid-Search Knowledge Vault",
          desc: "Ingests PDFs, EPUBs, Markdown guides, and public GitHub documentation into per-tenant AES-256-GCM envelope-encrypted storage on local disk or Cloudflare R2. Combines PostgreSQL full-text ranking with 1536-dimensional pgvector search via Reciprocal Rank Fusion and configurable BYO embedders.",
        },
        {
          title: "Remote MCP and OAuth 2.1 Control Plane",
          desc: "Implements a stateless JSON-RPC 2.0 Streamable HTTP MCP server with RFC 9728 and RFC 8414 discovery, dynamic client registration, and mandatory PKCE S256 consent. Exposes 10 scoped tools and 3 resources to Zed, Cursor, Antigravity, and Codex alongside personal BotFather Telegram bot control.",
        },
        {
          title: "Deterministic Gates and Sandboxed Runs",
          desc: "Runs six verification gates covering static AST complexity, frontend craft, live OpenAPI contract parity, Git conventions, native toolchains, and Playwright axe-core accessibility. Autonomous coding runs operate inside isolated sandboxes, saving encrypted diff checkpoints for explicit review before any GitHub push.",
        },
      ],
    },
    {
      id: "wayfare",
      name: "wayfare",
      type: "app",
      lead: "Offline-first transport discovery and crowdsourced fare mapping for Nigeria's informal transit networks.",
      desc: "An offline-first transport discovery and fare-mapping platform for danfo buses, minibuses, keke, shared taxis, and interstate transport. Commuters find A-to-B routes, compare real fares, and share local transport updates without creating an account.",
      detail:
        "Built around community-contributed data and bundled City Packs covering all 36 states and the FCT. A FastAPI and PostGIS backend handles fare aggregation and route updates, while a React PWA provides offline routing, map editing, and a floating control for sharing fares on the go.",
      tech: "Python, FastAPI, PostgreSQL, PostGIS, React, TypeScript, MapLibre GL, Docker",
      tags: ["Python", "FastAPI", "PostgreSQL", "PostGIS", "React", "TypeScript", "MapLibre GL", "Docker"],
      command: "docker compose up --build",
      url: "https://wayfare.pxxl.pro",
      github: "https://github.com/sleeperunit/wayfare",
      docsPath: "/docs/wayfare/overview",
      features: [
        {
          title: "No-Account Participation",
          desc: "Device-based ECDSA P-256 request signing, automatic identity recovery, and idempotent requests let anyone contribute securely without registering or sharing personal information.",
        },
        {
          title: "Offline-First Route Discovery",
          desc: "Bundled City Packs enable direct A-to-B route discovery without a connection, with OpenStreetMap place lookup and OSRM road snapping added when online.",
        },
        {
          title: "Community-Powered Fares",
          desc: "Riders record fares with transport mode, traffic conditions, boarding details, and optional privacy-trimmed GPS tracks. Outlier fares are filtered statistically, and nearby riders can be asked for current prices through location-targeted micro-surveys.",
        },
        {
          title: "Open Transit Data",
          desc: "Every City Pack exposes cached JSON, ODbL-licensed GeoJSON exports, and GTFS-Frequency archives for interoperability and further development.",
        },
      ],
    },
    {
      id: "subgrain",
      name: "subgrain",
      type: "app",
      lead: "Digital pass platform with deterministic geometric artwork, cryptographic authentication, and device-bound ownership.",
      desc: "A digital pass platform for private event invitations, limited-edition collectibles, and prize draws. Creates distinctive geometric artwork with deterministic mathematical processes, backed by cryptographic authenticity verification and device-bound ownership. No AI generation, crypto wallets, or gas fees.",
      detail:
        "Built with Python, FastAPI, NumPy, OpenCV, PostgreSQL, and Redis, with a Next.js 16 frontend. Each pass is issued as an original lossless PNG, with provenance protection and browser-based device verification.",
      tech: "Python, FastAPI, Next.js, TypeScript, PostgreSQL, Redis, WebAuthn, C2PA, OpenCV",
      tags: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Redis", "WebAuthn", "C2PA"],
      command: "uvicorn subgrain_drops.api.app:create_app --factory --port 8000",
      url: "https://subgrain.art",
      features: [
        {
          title: "Deterministic Procedural Artwork",
          desc: "12 mathematical rendering engines generate reproducible 1024 × 1280 artwork using NumPy and OpenCV. Designs are generated from controlled parameters and integer seeds, without generative AI.",
        },
        {
          title: "Cryptographic Pass Authentication",
          desc: "Each issued pass combines a server-keyed, 64-bit spread-spectrum DCT watermark, C2PA provenance signatures, and SHA-256 pixel verification to establish file authenticity.",
        },
        {
          title: "Device-Bound Ownership",
          desc: "WebAuthn platform credentials establish device-bound pass ownership using ECDSA P-256 keys. Verification distinguishes the original claimant's device from transferred copies and supports secure, single-use event check-in credentials.",
        },
      ],
    },
    {
      id: "pixel-archives",
      name: "pixel-archives",
      type: "app",
      lead: "Shared pixel canvas with live Solana escrow and NFT minting.",
      desc: "A collaborative pixel art platform built on Solana. Multiple users paint on a shared canvas in real time, compete for ownership through on-chain bidding, and mint completed boards as NFTs.",
      detail:
        "Built with a Rust and Axum backend (SeaORM, PostgreSQL, Redis, and Moka) deployed on Google Cloud Run and a Vite and React 19 frontend on Vercel, coordinated by an Anchor escrow program on Solana.",
      tech: "Rust, Solana, Anchor, Axum, PostgreSQL, Redis, WebSockets",
      tags: ["Rust", "Solana", "Anchor", "Axum", "PostgreSQL", "Redis", "WebSockets"],
      command: "cargo run --release --bin pixel_archives",
      url: "https://pixel-archives.vercel.app",
      github: "https://github.com/pixel-archives-org",
      docsPath: "/docs/pixel-archives/overview",
      features: [
        {
          title: "Real-time Collaborative Canvas",
          desc: "WebSocket-based updates synchronize concurrent painting sessions, with Redis-backed atomic cell locks to coordinate access to individual pixels.",
        },
        {
          title: "Bid-to-Own Escrow",
          desc: "Completed canvases can enter an auction, with bids and settlement handled through Anchor escrow programs on Solana.",
        },
        {
          title: "Metaplex NFT Minting",
          desc: "Completed boards can be minted as Metaplex-compatible NFTs directly from the browser, with on-chain metadata.",
        },
      ],
    },
    {
      id: "raiku-simulator",
      name: "raiku-simulator",
      type: "app",
      lead: "Blockspace auction engine for Ahead-of-Time and Just-in-Time Solana slots.",
      desc: "Rust-based deterministic blockspace marketplace simulator for modelling Ahead-of-Time (AOT) and Just-in-Time (JIT) slot auctions on the Raiku Network protocol. Won 1st place in the Raiku Ideathon, hosted by Colosseum and Solana.",
      tech: "Rust, Axum, SSE, OpenAPI 3.0, React, Docker",
      tags: ["Rust", "Axum", "SSE", "OpenAPI 3.0", "React", "Docker"],
      command: "cargo run --release",
      github: "https://github.com/sleeperunit/raiku-simulator",
      docsPath: "/docs/raiku-simulator/overview",
      features: [
        {
          title: "AOT vs JIT Auctions",
          desc: "Simulates future blockspace reservations against immediate slot-inclusion auctions, comparing their execution dynamics under configurable workloads.",
        },
        {
          title: "Raiku Protocol Engine",
          desc: "Models deterministic transaction ordering, slot allocation, and validator pipeline verification.",
        },
        {
          title: "Configurable Simulations",
          desc: "Supports hybrid auction modes, configurable slot counts, and adjustable AOT allocation ratios for repeatable experiments.",
        },
      ],
      installation: [
        { title: "Rust / Cargo", code: "cargo install --path ." },
      ],
      usage: [
        {
          title: "Run Simulation",
          language: "bash",
          code: `# Clone and run the Raiku slot auction simulator\ngit clone https://github.com/sleeperunit/raiku-simulator.git\ncd raiku-simulator\ncargo run --release -- --mode=hybrid --slots=64 --aot-ratio=0.7`,
        },
      ],
      recognition: "1st Place: Raiku Ideathon, Colosseum x Solana.",
    },
    {
      id: "mapradar",
      name: "mapradar",
      type: "library",
      lead: "Location intelligence library for geospatial search, routing, and proximity analysis in Python and Rust.",
      desc: "A location intelligence library for geospatial search, routing, and proximity analysis.",
      detail:
        "Mapradar brings geocoding, nearby-place discovery, travel distance calculations, and location scoring into a single developer-friendly toolkit. Available in Python and Rust, with support for multiple transport modes and structured geospatial exports.",
      tech: "Rust, PyO3, Google Maps API, JSON-RPC 2.0, Moka",
      tags: ["Rust", "PyO3", "Google Maps API", "JSON-RPC 2.0", "Moka"],
      command: "uv add mapradar",
      crates: "https://crates.io/crates/mapradar",
      pypi: "https://pypi.org/project/mapradar/",
      github: "https://github.com/sleeperunit/mapradar",
      docsPath: "/docs/mapradar/overview",
      features: [
        {
          title: "Geocoding",
          desc: "Convert addresses into geographic coordinates and reverse-geocode coordinates into readable addresses.",
        },
        {
          title: "Nearby Search",
          desc: "Discover nearby amenities and services, including banks, hospitals, schools, and other points of interest within a specified radius.",
        },
        {
          title: "Travel Distance",
          desc: "Calculate travel distances across supported transport modes, including driving, motorcycles, and public transport, with Haversine-based fallback calculations.",
        },
        {
          title: "Parallel Search",
          desc: "Query multiple amenity and service categories concurrently for faster location intelligence retrieval.",
        },
        {
          title: "Location Scoring",
          desc: "Evaluate locations using nearby amenities, proximity metrics, and configurable scoring parameters.",
        },
        {
          title: "Geofencing",
          desc: "Determine whether geographic coordinates fall within a defined radius of a target location.",
        },
        {
          title: "Data Export",
          desc: "Export location intelligence results into GeoJSON and CSV for further analysis and integration.",
        },
        {
          title: "Intelligent Caching",
          desc: "Cache API responses in memory using Moka to reduce redundant requests and Google Maps API usage.",
        },
      ],
      installation: [
        { title: "Python / uv", code: "uv add mapradar" },
        { title: "Rust / Cargo", language: "toml", code: '[dependencies]\nmapradar = "0.6"' },
        { title: "CLI", code: "cargo install mapradar" },
      ],
      usage: [
        {
          title: "Python (Async)",
          language: "python",
          code: `import asyncio\nfrom mapradar import MapradarClient, SearchQuery, ServiceType, TravelParameters\n\nasync def main():\n    client = MapradarClient("YOUR_API_KEY")\n\n    # Calculate travel distance\n    params = TravelParameters(\n        origin_address="Shibuya, Tokyo",\n        destination_address="Shinjuku, Tokyo",\n    )\n    distance = await client.calculate_travel_distance(params)\n    print(f"Distance: {distance:.2f} km")\n\n    # Find nearby banks and hospitals\n    query = SearchQuery.from_address("Shibuya, Tokyo")\n    intel = await client.fetch_intelligence(\n        query,\n        service_types=[ServiceType.Bank, ServiceType.Hospital],\n        radius_km=3.0,\n    )\n    print(f"Address: {intel.location.address}")\n\nasyncio.run(main())`,
        },
        {
          title: "Rust",
          language: "rust",
          code: `use mapradar::client::MapradarClient;\n\n#[tokio::main]\nasync fn main() -> Result<(), Box<dyn std::error::Error>> {\n    let client = MapradarClient::new("YOUR_API_KEY".to_string());\n    let location = client.geocode_async("Times Square, NYC").await?;\n    println!("{}, {} ({})", location.latitude, location.longitude, location.country);\n    Ok(())\n}`,
        },
      ],
    },
    {
      id: "envcipher",
      name: "envcipher",
      type: "library",
      lead: "A secure way to manage environment files backed by your OS keychain.",
      desc: "A secure way to manage environment files. Encrypt .env files with AES-256-GCM and keep encryption keys in your operating system's credential store. Available as a CLI and Python library, powered by Rust and PyO3.",
      tech: "Rust, PyO3, AES-256-GCM, OS Keychain",
      tags: ["Rust", "PyO3", "AES-256-GCM", "OS Keychain"],
      command: "pip install envcipher",
      crates: "https://crates.io/crates/envcipher",
      pypi: "https://pypi.org/project/envcipher/",
      github: "https://github.com/sleeperunit/envcipher",
      docsPath: "/docs/envcipher/overview",
      features: [
        {
          title: "AES-256-GCM Encryption",
          desc: "Authenticated encryption with randomly generated 96-bit nonces to protect sensitive configuration values.",
        },
        {
          title: "OS Keychain Integration",
          desc: "Encryption keys are stored in your operating system's credential manager, with support for macOS, Windows, and Linux.",
        },
        {
          title: "Developer-First Workflow",
          desc: "Encrypt environment files before committing code, then securely load secrets when running local applications.",
        },
      ],
      installation: [
        { title: "Python / uv", code: "pip install envcipher" },
        { title: "Rust / Cargo", code: "cargo install envcipher" },
      ],
      usage: [
        {
          title: "CLI Workflow",
          language: "bash",
          code: `# Initialize the project\nenvcipher init\n\n# Encrypt the .env file\nenvcipher lock\n\n# Run an application with decrypted variables\nenvcipher run -- python main.py`,
        },
        {
          title: "Python Library",
          language: "python",
          code: `import envcipher\nimport os\n\nenvcipher.load()\n\nprint(os.getenv("SECRET"))`,
        },
      ],
    },
  ] as Project[],
};
