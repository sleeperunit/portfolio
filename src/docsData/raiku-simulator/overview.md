# Raiku Slot Auction Simulator

A Rust-based simulator demonstrating Raiku's deterministic execution model through interactive Just-in-Time (JIT) and Ahead-of-Time (AOT) slot auctions. Built for the Raiku Ideathon (Colosseum x Solana), where it placed 1st.

## System Overview

High-activity Solana workloads frequently suffer from non-deterministic transaction inclusion and high revert rates during congestion spikes. The simulator models Raiku's deterministic blockspace marketplace so developers can test how scheduled AOT reservations and immediate JIT bids interact across rolling slots.

## Architecture

- **Backend (Rust + Axum)**: Manages concurrent slot progression (`AppState` protected via `Arc<RwLock<T>>`), auction resolution, session cookies, IP rate limiting, and OpenAPI 3.0 documentation (`/swagger-ui`).
- **Real-Time Telemetry**: Broadcasts marketplace transitions, bid outcomes, and slot updates over Server-Sent Events (SSE) using a bounded `tokio::sync::broadcast` channel.
- **Frontend (`raiku-frontend`)**: React single-page interface displaying the rolling 100-slot marketplace grid, JIT/AOT auction controls, paginated transaction history, player progression, and leaderboards.

## Lock Acquisition Order

To avoid deadlocks across async tasks, services acquire locks strictly in order and release between manager boundaries:

1. `marketplace`
2. `auctions`
3. `transactions`
4. `game`

Next: Read [Auction Mechanics](/docs/raiku-simulator/auction-mechanics) to see how AOT and JIT bidding resolve.
