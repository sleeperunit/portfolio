export interface ProjectFeature {
  title: string;
  desc: string;
}

export interface ProjectInstallStep {
  title: string;
  code: string;
  language?: string;
}

export interface ProjectUsageExample {
  title: string;
  code: string;
  language?: string;
}

export interface Project {
  id: string;
  name: string;
  type: "library" | "app";
  desc: string;
  tech: string;
  tags: string[];
  url?: string;
  github: string;
  crates?: string;
  pypi?: string;
  docsPath?: string;
  features: ProjectFeature[];
  installation?: {
    python?: string;
    rust?: string;
    cli?: string;
    steps?: ProjectInstallStep[];
  };
  usage?: ProjectUsageExample[];
}

export interface ExperienceCohort {
  title: string;
  period: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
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
  name: "Precious I.",
  handle: "sleeperunit",
  formerHandle: "iamprecieee",
  domain: "sleeperunit.cv",
  role: "Backend Developer & Systems Architect",
  heroHeadline:
    "Building resilient distributed systems, real-time infrastructure, and high-throughput APIs in Rust and Python.",
  contact: {
    email: "preciousiheanyi.dev@gmail.com",
    github: "https://github.com/sleeperunit",
    x: "https://x.com/sleeperunit_",
  },
  skills: [
    {
      num: "01",
      title: "Languages",
      items: ["Rust", "Python", "SQL"],
    },
    {
      num: "02",
      title: "Frameworks and Protocols",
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
    },
    {
      num: "03",
      title: "Databases and Storage",
      items: ["PostgreSQL", "SQLx", "Redis", "MySQL", "MongoDB", "SQLite"],
    },
  ],
  experience: [
    {
      id: "redacted",
      company: "[REDACTED]",
      role: "Backend Developer",
      period: "May 2025 - Present",
      location: "Remote",
      type: "Contract",
      summary:
        "Architecting production backend services, concurrency-safe APIs, and distributed storage workflows under confidentiality agreement.",
    },
    {
      id: "zerepy",
      company: "ZerePy (Blorm Network)",
      role: "Open Source Contributor",
      period: "Dec 2024 - Present",
      location: "Remote",
      type: "Open Source",
      summary:
        "Open-source Python framework designed to deploy autonomous AI agents on X, powered by multiple LLMs and modular backend architecture.",
      repoUrl: "https://github.com/blorm-network/ZerePy",
    },
    {
      id: "hng",
      company: "HNG Tech",
      role: "Backend Engr.",
      period: "Apr 2026 - Jun 2026",
      location: "Remote",
      type: "Internship",
      summary:
        "Multi-cohort backend engineering track focused on high-throughput services, API contracts, and deadline-driven shipping across four cohorts.",
      cohorts: [
        { title: "Backend Engr.", period: "Apr 2026 - Jun 2026" },
        { title: "Backend Dev.", period: "Sep 2025 - Nov 2025" },
        { title: "Backend Dev.", period: "Jan 2025 - Mar 2025" },
        { title: "Backend Dev.", period: "Sep 2023 - Nov 2023" },
      ],
    },
    {
      id: "outbound",
      company: "Outbound.im",
      role: "Backend Developer",
      period: "Feb 2025 - Oct 2025",
      location: "Remote",
      type: "Part-time",
      summary:
        "Built and maintained Python backend services, async task queues, and delivery pipelines.",
    },
    {
      id: "reispar",
      company: "Reispar Technologies",
      role: "Backend Developer",
      period: "Nov 2023 - Feb 2024",
      location: "Remote",
      type: "Contract",
      summary:
        "Delivered relational database schemas, REST APIs, and backend service integrations.",
    },
  ] as ExperienceItem[],
  honors: [
    {
      id: "raiku-ideathon",
      title: "Raiku Ideathon",
      award: "1st Place Winner",
      track: "Colosseum x Solana",
      project: "Raiku Slot Auction Simulator",
      year: "2025",
      summary:
        "Architected and built the winning Raiku Slot Auction Simulator in Rust, mapping out Raiku's deterministic blockspace marketplace. Explicitly demonstrates how Ahead-of-Time (AOT) and Just-in-Time (JIT) slot auctions process transaction execution on the Raiku Network protocol. Featured in the Superteam Nigeria Ecosystem Chronicle.",
      tags: [
        "Rust",
        "Deterministic Blockspace",
        "AOT & JIT Auctions",
        "Colosseum",
        "Superteam Nigeria",
      ],
      announcementUrl: "https://x.com/raikucom/status/1992939877722144817",
      chronicleUrl:
        "https://www.linkedin.com/pulse/from-1-100-2025-superteamng-ecosystem-chronicle-ifunanya-oduche-9nt0e",
      aliasNote:
        "Awarded and credited under former handle iamprecieee (now sleeperunit).",
    },
  ] as HonorItem[],
  projects: [
    {
      id: "pixel-archives",
      name: "pixel-archives",
      type: "app",
      desc: "Collaborative pixel art platform with NFT minting on Solana. Real-time WebSocket updates, bid-to-own mechanics, and Metaplex-compatible metadata.",
      tech: "Rust, Solana, Axum, SeaORM, PostgreSQL, Redis, WebSockets, Anchor",
      tags: ["Rust", "Solana", "Axum", "SeaORM"],
      url: "https://pixel-archives.art",
      github: "https://github.com/pixel-archives-org",
      docsPath: "/docs/pixel-archives/overview",
      features: [
        {
          title: "Real-time Canvas",
          desc: "Collaborative drawing with WebSocket updates.",
        },
        {
          title: "Bid-to-Own",
          desc: "Auction system for published canvas pixels with on-chain escrow.",
        },
        {
          title: "Solana Minting",
          desc: "Mint completed canvases as Metaplex NFTs directly from the browser.",
        },
      ],
    },
    {
      id: "klave",
      name: "klave",
      type: "app",
      desc: "Agentic wallet infrastructure for Solana. Multi-agent support with per-agent keypairs, policy-enforced spending limits, gasless transactions via Kora, and Orca Whirlpools DeFi integration.",
      tech: "Rust, Python, Solana, Anchor, Axum, SQLite, Kora, Orca Whirlpools",
      tags: ["Rust", "Python", "Solana", "Anchor"],
      url: "https://klave.live",
      github: "https://github.com/sleeperunit/klave",
      docsPath: "/docs/klave/overview",
      features: [
        {
          title: "Policy Engine",
          desc: "Per-agent spend limits, program allowlists, token restrictions, and withdrawal destination controls.",
        },
        {
          title: "Gasless Transactions",
          desc: "All on-chain operations routed through Kora relayer. No SOL needed on the agent wallet for fees.",
        },
        {
          title: "Orca DeFi",
          desc: "Agents can swap tokens on Orca Whirlpools with policy-enforced slippage and volume limits.",
        },
      ],
      installation: {
        steps: [
          {
            title: "Clone and Install CLI",
            code: `git clone https://github.com/sleeperunit/klave.git && cd klave\ncargo install --path ./klave-cli`,
            language: "bash",
          },
          {
            title: "Initialize and Start",
            code: `klave init\nklave start --with-kora --dashboard`,
            language: "bash",
          },
        ],
      },
      usage: [
        {
          title: "Python SDK",
          code: `from klave import KlaveClient, AgentPolicyInput

async with KlaveClient("http://localhost:3000", api_key="your-key") as client:
    agent = await client.create_agent("my-trader", AgentPolicyInput(
        allowed_programs=["11111111111111111111111111111111"],
        max_lamports_per_tx=500_000_000,
        token_allowlist=["So11111111111111111111111111111111111111112"],
        slippage_bps=100,
    ))

    balance = await client.get_balance(agent.id)
    print(f"SOL: {balance.sol_lamports / 1e9}")`,
          language: "python",
        },
      ],
    },
    {
      id: "envcipher",
      name: "envcipher",
      type: "library",
      desc: "Encrypt .env files using AES-256-GCM with keys stored in OS keychain. Includes CLI and Python bindings (PyO3).",
      tech: "Rust, Python, AES-GCM, PyO3, OS Keychain",
      tags: ["Rust", "Python", "AES-GCM", "PyO3"],
      crates: "https://crates.io/crates/envcipher",
      pypi: "https://pypi.org/project/envcipher/",
      github: "https://github.com/sleeperunit/envcipher",
      docsPath: "/docs/envcipher/overview",
      features: [
        {
          title: "AES-256-GCM",
          desc: "Industry-standard encryption with 96-bit random nonces for maximum security.",
        },
        {
          title: "OS Keychain",
          desc: "Keys are stored securely in your system credential manager (Mac, Windows, Linux).",
        },
        {
          title: "Local Dev First",
          desc: "Designed for developers to prevent accidental secret commits while maintaining ease of use.",
        },
      ],
      installation: {
        python: "pip install envcipher",
        rust: "cargo install envcipher",
      },
      usage: [
        {
          title: "CLI Workflow",
          language: "bash",
          code: `# Initialize
envcipher init

# Lock .env
envcipher lock

# Run safely
envcipher run -- python main.py`,
        },
        {
          title: "Python Library",
          language: "python",
          code: `import envcipher
import os

envcipher.load()
print(os.getenv("SECRET"))`,
        },
      ],
    },
    {
      id: "mapradar",
      name: "mapradar",
      type: "library",
      desc: "Location intelligence library. Geocode addresses, find nearby amenities, calculate travel distances, and get transit routes.",
      tech: "Rust, Google Maps API, Python (PyO3), JSON-RPC 2.0, Moka",
      tags: ["Rust", "Python (PyO3)", "Google Maps API", "JSON-RPC 2.0"],
      crates: "https://crates.io/crates/mapradar",
      pypi: "https://pypi.org/project/mapradar/",
      github: "https://github.com/sleeperunit/mapradar",
      docsPath: "/docs/mapradar/overview",
      features: [
        { title: "Geocoding", desc: "Address to coordinates and vice versa." },
        {
          title: "Nearby Search",
          desc: "Find banks, hospitals, schools, and transit points within radius.",
        },
        {
          title: "Travel Distance",
          desc: "Routing distance supporting drive, okada, auto, ojek, danfo, and angkot modes with Haversine fallback.",
        },
        {
          title: "Parallel Fetching",
          desc: "Search multiple service types concurrently.",
        },
        {
          title: "Location Scoring",
          desc: "Evaluate and score locations based on nearby amenities and custom parameters.",
        },
        {
          title: "Geofencing",
          desc: "Check if coordinates fall within a specific radius of a target address.",
        },
        {
          title: "Data Export",
          desc: "Export location intelligence data cleanly into GeoJSON or CSV formats.",
        },
        {
          title: "Auto Caching",
          desc: "In-memory caching via Moka to minimize Google Maps API costs.",
        },
      ],
      installation: {
        python: "uv add mapradar",
        rust: 'mapradar = "0.6"',
        cli: "cargo install mapradar",
      },
      usage: [
        {
          title: "Python (Async)",
          language: "python",
          code: `import asyncio
from mapradar import MapradarClient, SearchQuery, ServiceType, TravelParameters

async def main():
    client = MapradarClient("YOUR_API_KEY")

    # Calculate travel distance
    params = TravelParameters(
        origin_address="Shibuya, Tokyo",
        destination_address="Shinjuku, Tokyo"
    )
    distance = await client.calculate_travel_distance(params)
    print(f"Distance: {distance:.2f} km")

    # Find banks and hospitals near address
    query = SearchQuery.from_address("Shibuya, Tokyo")
    intel = await client.fetch_intelligence(
        query,
        service_types=[ServiceType.Bank, ServiceType.Hospital],
        radius_km=3.0
    )
    print(f"Address: {intel.location.address}")

asyncio.run(main())`,
        },
        {
          title: "Rust",
          language: "rust",
          code: `use mapradar::client::MapradarClient;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = MapradarClient::new("YOUR_API_KEY".to_string());
    let location = client.geocode_async("Times Square, NYC").await?;
    println!("{}, {} ({})", location.latitude, location.longitude, location.country);
    Ok(())
}`,
        },
      ],
    },
    {
      id: "raiku-simulator",
      name: "raiku-simulator",
      type: "app",
      desc: "Rust-based deterministic blockspace marketplace simulator mapping out Ahead-of-Time (AOT) and Just-in-Time (JIT) slot auction execution on the Raiku Network protocol. Won 1st place in the Raiku Ideathon (Colosseum x Solana).",
      tech: "Rust, Axum, Blockspace Auctions, AOT / JIT Simulator, Docker",
      tags: ["Rust", "Axum", "Blockspace Auctions", "AOT / JIT Simulator"],
      url: "https://raiku-simulator.vercel.app",
      github: "https://github.com/sleeperunit/raiku-simulator",
      docsPath: "/docs/raiku-simulator/overview",
      features: [
        {
          title: "AOT vs JIT Auctions",
          desc: "Simulates English-style Ahead-of-Time future slot auctions (35+ slots ahead) alongside sealed-bid Just-in-Time slot auctions.",
        },
        {
          title: "Deterministic Engine",
          desc: "Manages a 100-slot rolling blockspace grid (48M CU per slot) with Arc<RwLock> state, SSE updates, and automatic loser refunds.",
        },
        {
          title: "Ideathon Winning Tool",
          desc: "Recognized as 1st place in the Colosseum x Solana Raiku Ideathon track with OpenAPI 3.0 Swagger UI documentation.",
        },
      ],
      installation: {
        steps: [
          {
            title: "Run Rust Backend",
            language: "bash",
            code: `git clone https://github.com/sleeperunit/raiku-simulator.git
cd raiku-simulator
cargo run`,
          },
          {
            title: "Start React Interface",
            language: "bash",
            code: `cd raiku-frontend
npm install
npm start`,
          },
        ],
      },
      usage: [
        {
          title: "Health Check and Swagger UI",
          language: "bash",
          code: `# Verify backend health (http://localhost:8080/swagger-ui for OpenAPI docs)
curl http://localhost:8080/health`,
        },
      ],
    },
    {
      id: "gitpulse",
      name: "gitpulse",
      type: "app",
      desc: "A2A-compatible Rust agent for discovering trending GitHub repositories through natural language queries, LLM parameter extraction, and 6-hour response caching.",
      tech: "Rust, Axum, A2A Protocol, Docker",
      tags: ["Rust", "Axum", "A2A Protocol", "Docker"],
      github: "https://github.com/sleeperunit/gitpulse",
      features: [
        {
          title: "NLP Queries",
          desc: 'Translates natural language prompts such as "What\'s trending in Rust?" into structured GitHub search filters.',
        },
        {
          title: "A2A Protocol",
          desc: "Compliant with Agent-to-Agent communication standards and proactive webhook digests.",
        },
        {
          title: "Smart Caching",
          desc: "Two-stage LLM and GitHub API caching (6-hour TTL) with configurable rate limiting.",
        },
      ],
      installation: {
        steps: [
          {
            title: "Build and Run with Cargo",
            language: "bash",
            code: `git clone https://github.com/sleeperunit/gitpulse.git
cd gitpulse
cargo build --release
cargo run --release`,
          },
          {
            title: "Run with Docker",
            language: "bash",
            code: `docker build -t gitpulse .
docker run -p 8000:8000 --env-file .env gitpulse`,
          },
        ],
      },
      usage: [
        {
          title: "Health Check",
          language: "bash",
          code: `curl http://localhost:8000/health`,
        },
      ],
    },
  ] as Project[],
};
