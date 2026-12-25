# Performance Tuning

Handling thousands of concurrent pixel updates across WebSockets while interfacing with a blockchain requires aggressive optimization at the protocol, database, and rendering layers.

## Protocol Optimizations

### 6-Bit Color Packing
Storing a 32x32 RGB array on-chain would require 3,072 bytes (32 * 32 * 3), which is expensive in rent-exemption fees and exceeds transaction size limits.
Pixel Archives utilizes a fixed 64-color palette. This allows colors to be represented in 6 bits. 

The backend and the Solana program pack **4 pixels into 3 bytes** (4 * 6 = 24 bits). 
The entire canvas state is reduced to exactly **768 bytes**.

This packed binary array is encoded in Base64 before being sent over the wire, thus reducing payload sizes.

### WebSocket Engine
The WebSocket server implements:
- **Heartbeats**: Ping every 20s, Pong timeout at 10s to prune dead connections.
- **Auto-Reconnect**: Clients use exponential backoff starting at 2 seconds.
- **Delta Updates**: Instead of broadcasting the whole canvas state, the server broadcasts tiny `Pixel` events (`{ x, y, color, owner_id, price }`).

## Backend Caching

The Axum server utilizes two tiers of caching to prevent PostgreSQL bottlenecks and RPC rate-limits.

### Redis (Distributed Cache)
- **Canvas Metadata**: Cached with a 5-minute medium TTL (`300s`) and 2-minute short TTL (`120s`) depending on mutation volatility.
- **Rate Limits and Pixel Locks**: Backed by atomic Redis keys so Cloud Run instances enforce consistent rate limits and concurrent cell locks.

### Moka (In-Memory Cache)
- Caches hot canvas metadata (`15s` to `30s` TTL) and pixel grids (`5s` to `10s` TTL) directly in memory ahead of Redis.
- Absorbs repeated read bursts at nanosecond latency without adding a network hop to Redis or PostgreSQL.

## Database Tuning

To maintain data integrity during concurrent pixel updates, the backend executes single, transactional `upsert_pixel` operations via SeaORM. Each update checks the existing state within a database transaction before committing the new `color`, `price_lamports`, and `owner_id`. This guarantees strict consistency without resorting to complex bulk synchronization sweeps.

## Frontend Rendering
React's virtual DOM is slow for real-time canvas rendering. 
The frontend implements an HTML5 `<canvas>` wrapper (`CanvasView.tsx`). 

- **Canvas API**: It leverages the raw HTML5 `CanvasRenderingContext2D` API instead of mapping the grid to thousands of individual React DOM nodes, bypassing React's reconciliation overhead for drawing.
- **Optimistic UI**: When a user paints a pixel in "Draft" mode, the canvas updates instantly locally before the backend confirms it, providing a zero-latency feel.
- **Selector Hooks**: Zustand is used with strict selector functions (`useStore(state => state.specificProperty)`) to ensure React components do not re-render unnecessarily when unrelated pixel data arrives over the socket.
