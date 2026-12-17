# System Architecture

Wayfare has to answer a route query instantly and offline, while still ingesting noisy, crowdsourced contributions that improve those answers over time. The architecture separates the read path (local, immediate) from the write path (queued, verified, aggregated).

## Backend Layers

The API follows a strict three-layer layout, with dependencies pointing inward:

- **`transport/`**: FastAPI routers, Pydantic v2 contracts, request signature verification, rate limiting, and error mapping.
- **`domain/`**: Pure Python with no I/O. Routing graph, fare analysis, map matching, corridor deduplication, privacy trimming, and survey targeting. Every module is unit tested and property tested with Hypothesis.
- **`infrastructure/`**: PostGIS repositories, the OSRM road router, RFC 8291/8292 Web Push, pack loading and compilation, and lifespan-managed background workers.

## Offline Route Discovery

The routing graph is built from a City Pack's stops and corridors. Nodes are stop zones. Edges are either **transit** legs along a corridor or **walk transfers** between stops within 450 m of each other.

Itineraries are found with Dijkstra's algorithm. Edge cost combines estimated minutes with a distance term, applies a `5` point penalty per walking transfer, and discounts community-traced corridors (`0.55x`) because they reflect how people really travel. A priced direct transit leg between the origin and destination is always preferred when one exists, and the result is collapsed into a single readable direct itinerary. The same algorithm exists twice on purpose: in Python on the server and in TypeScript inside `routing.worker.ts`, so the client never needs the server to plan a trip.

Free-form origins and destinations are supported by snapping a dropped pin to the nearest stop and stitching a road-snapped walking leg to it.

## The Contribution Flow

Contributing is a write path built to survive bad networks and bad actors.

1. **Capture**: The rider submits origin, destination, fare, vehicle mode, conditions, and optionally a GPS trace or GPX file.
2. **Queue**: The mutation is signed on the device and written to an IndexedDB outbox with an `Idempotency-Key`. If the device is offline it simply waits.
3. **Replay**: When connectivity returns, the outbox drains in order. A retried request carries the same idempotency key, so a flaky connection can never double-count a fare.
4. **Verify**: The server checks the ECDSA signature, timestamp freshness, and rate limit before touching any data.
5. **Process**: Traces are privacy-trimmed, map-matched onto candidate corridors, and deduplicated against existing community routes.
6. **Aggregate**: Fare observations are re-summarised with outlier rejection and recency weighting.

## Community Corridors

A traced ride becomes a candidate corridor. Each trace is snapped to roads, converted into a set of H3 resolution-8 cells, and compared with existing corridors using Jaccard similarity (threshold `0.72`) and a heading check (max `65°` delta) so opposite directions of the same road stay distinct.

A matched trace adds a vote to the existing corridor. A corridor is promoted to **verified** once `3` distinct devices have independently confirmed it, which keeps a single user from rewriting the map.

## Background Workers

Two async workers run inside the FastAPI lifespan:

- **Push outbox worker**: Claims due notifications from a transactional outbox, delivers them over Web Push, schedules retries with backoff, and clears expired subscriptions.
- **Survey scheduler**: Periodically finds corridors whose fare data has gone stale and enqueues targeted micro-surveys for nearby riders.

## Data Model

PostgreSQL with PostGIS stores geometry natively. Core tables cover anonymous devices (public key, trust score, push subscription, preferences), trips and fare observations, community routes and stops, survey dispatches, live questions with replies, and the push outbox. Schema changes are versioned with Alembic migrations.

## Open Data Exports

Every City Pack is published in three forms: cached JSON bundles for the client, ODbL-licensed GeoJSON, and a GTFS-Frequency zip archive, since informal transit runs on headways rather than timetables.
