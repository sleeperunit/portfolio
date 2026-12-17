# Wayfare Overview

Wayfare is an offline-first transport discovery and fare-mapping platform for Nigeria's informal transit networks: danfo buses, minibuses, keke, shared taxis, and interstate shuttles.

There is no official timetable or fare board for most of these routes. Prices shift with fuel costs, traffic, rain, and time of day, and newcomers routinely overpay. Wayfare replaces guesswork with data contributed by the commuters who ride these routes every day, and keeps working when mobile connectivity does not.

## The Tri-Layer Model

Wayfare is composed of three layers that each work independently of the others:

1. **City Packs (Declarative Data)**
   Versioned JSON files describing canonical stops (`landmarks`), road-aligned `seed_corridors`, fare ranges, and vehicle modes. Packs cover all 36 states and the FCT, are validated against a JSON Schema, and are bundled into the client so route discovery needs no network. They are also the open data product: every pack is exported as GeoJSON and GTFS-Frequency.

2. **The Backend Engine**
   A Python 3.13 FastAPI service served by Granian, persisting to PostgreSQL with PostGIS through async SQLAlchemy and GeoAlchemy2. It aggregates fares, merges community-traced corridors, targets micro-surveys, and relays Web Push notifications. Domain logic is kept pure and separate from the transport and persistence layers.

3. **The React PWA**
   A React 19 and TypeScript app built with Vite and Workbox. A Web Worker runs the offline router, MapLibre GL renders street maps, and an IndexedDB outbox queues contributions made without a signal and replays them when connectivity returns.

## Design Principles

- **No accounts.** Participation is anonymous. Identity is a device-held cryptographic key, never an email or phone number.
- **Offline first.** The core job, finding a route from A to B and the fare to expect, works with no connection at all.
- **Statistically honest.** Crowdsourced numbers are noisy and sometimes malicious. Every summary is outlier-filtered, recency-weighted, and reports its own confidence.
- **Privacy by construction.** GPS tracks are trimmed on the server so the start and end of a rider's journey, usually their home, are never stored.

---

This documentation covers the public architecture, algorithms, and configuration. Deployment secrets and operational credentials are intentionally omitted.
