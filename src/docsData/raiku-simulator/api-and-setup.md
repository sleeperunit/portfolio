# API and Setup Guide

## Local Setup

### 1. Run the Rust Backend

```bash
git clone https://github.com/sleeperunit/raiku-simulator.git
cd raiku-simulator
cargo test
cargo run
```

The Axum server listens on `http://localhost:8080`, with interactive OpenAPI docs served at `http://localhost:8080/swagger-ui`.

### 2. Run the React Frontend

```bash
cd raiku-frontend
npm install
npm start
```

The simulator UI runs at `http://localhost:3000`.

## Environment Configuration

```env
SERVER_HOST=0.0.0.0
SERVER_PORT=8080
CORS_ORIGINS=http://localhost:3000
SLOT_DURATION_MS=400
BASE_FEE_SOL=0.001
ADVANCE_SLOT_INTERVAL_MS=400
AOT_DURATION_SEC=35
```

## REST API Reference

| Group | Method and Path | Description |
| :--- | :--- | :--- |
| Health | `GET /health` | Service health check |
| Session | `POST /sessions` | Create or validate `raiku_session` cookie |
| Marketplace | `GET /marketplace/status` | Current slot, active auction counts, and config |
| Marketplace | `GET /marketplace/slots` | Next 50 slots with states, times, and base fees |
| Marketplace | `GET /marketplace/slots/{slot_number}` | Detailed slot state and compute unit budget |
| Auctions | `GET /auctions/jit` | Active Just-in-Time auctions |
| Auctions | `GET /auctions/aot` | Active Ahead-of-Time auctions |
| Bids | `POST /transactions/jit` | Submit a JIT sealed bid (`bid_amount`, `compute_units`, `data`) |
| Bids | `POST /transactions/aot` | Submit an AOT bid (`slot_number`, `bid_amount`, `compute_units`, `data`) |
| History | `GET /transactions?page=1&limit=20` | Paginated transaction history |
| Stats | `GET /game/player_stats` | Session XP, level, and achievement stats |
| Stats | `GET /game/leaderboard` | Global simulation leaderboard |
