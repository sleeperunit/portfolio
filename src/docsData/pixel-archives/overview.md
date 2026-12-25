# Pixel Archives Overview

Pixel Archives is a high-performance, real-time collaborative canvas built on the Solana blockchain. 

Inspired by Reddit's *r/place*, Pixel Archives allows users to paint, bid on, and claim individual pixels on a shared canvas. However, unlike traditional web2 implementations, the entire canvas state, bidding logic, and final image rendering are settled deterministically on-chain. When a canvas is completed, it is minted directly as an SPL Token and Metaplex NFT, with the final image permanently stored.

## The Tri-Layer Model

Pixel Archives is a complex system composed of three tightly integrated layers:

1. **The Solana Program (Smart Contract)**
   Written in Rust using the Anchor framework, this layer is the ultimate source of truth. It manages Program Derived Addresses (PDAs) for the `CanvasMetadata` and individual `PixelAccount`s. It enforces ownership rules, handles the raw Lamport transfers for bidding and refunds, and executes the final NFT minting process.

2. **The Backend Engine**
   A Rust-based Axum server utilizing SeaORM (PostgreSQL), Redis, and Moka, deployed on Google Cloud Run with live `/health/live` and `/health/ready` probes. It acts as an indexing layer, a high-throughput WebSocket relay, and a rate-limiter, exposing JSON-RPC 2.0 endpoints while caching blockchain state to prevent RPC node exhaustion.

3. **The React Frontend**
   A Vite-powered React 19 SPA hosted on Vercel using Zustand for state management and the Solana Web3.js Wallet Adapter. It features a responsive HTML5 Canvas integration synchronized with real-time WebSocket state, providing optimistic UI updates for a zero-latency drawing feel.

---

This documentation focuses on the public-facing architecture, protocols, and performance constraints. Proprietary business logic regarding internal algorithms and secret management is intentionally omitted.
