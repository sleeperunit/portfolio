# Mapradar Developer Guide

Mapradar is a high-performance geospatial intelligence engine written in Rust with robust Python bindings. It provides a comprehensive suite of tools for geocoding, reverse geocoding, nearby amenity searching, travel distance calculations, and location scoring. 

Whether you are building a real estate platform that needs to score neighborhoods, an urban planning simulation, or a simple logistics app, Mapradar provides the deterministic, low-latency infrastructure required to power your geospatial features.

## Architecture and Data Flow

At its core, Mapradar operates as a client wrapper over the Google Maps API, optimized with concurrent async requests, sophisticated in-memory caching, and robust error handling.

1.  **Request Layer**: The system uses `reqwest` for HTTP communication, fully supporting `tokio`'s async runtime. 
2.  **Caching Layer**: Mapradar implements an LRU (Least Recently Used) cache backed by `moka`. This significantly reduces redundant network calls and minimizes Google Maps API billing. 
    *   **Geocode Cache**: Keys are based on the trimmed, lowercase address string.
    *   **Reverse Geocode Cache**: Keys are formatted as `{lat:.6},{lng:.6}`.
    *   **Nearby Search Cache**: Keys incorporate the exact location, service type, radius, and result limits (`{lat:.4},{lng:.4}:{service_type}:{radius_meters:.0}:{max_results}`).
3.  **Core Domain Logic**: Once data is retrieved, Mapradar's `scoring.rs` and `utils.rs` process the raw coordinates. The system uses the Haversine formula to calculate accurate distances along the Earth's surface (radius: 6371.0 km).
4.  **Presentation Layer**: Mapradar supports multiple egress formats depending on your integration needs:
    *   **Rust SDK**: Direct access to strongly typed structs (`LocationIntelligence`, `GeoLocation`, etc.).
    *   **Python Bindings**: PyO3 bindings expose the Rust async futures directly to Python's `asyncio` loop, providing C-level performance in a Pythonic API.
    *   **JSON-RPC 2.0**: Standardized JSON responses for web backends.
    *   **Export Formats**: Built-in support for emitting `GeoJSON`, `CSV`, and `KML` files for data science pipelines.

## Project Structure

Understanding the layout of the Mapradar repository will help you navigate the codebase or contribute.

- **`src/main.rs`**: The CLI entrypoint utilizing `clap` for subcommands and argument parsing.
- **`src/lib.rs`**: Library exports and the PyO3 module definition (`#[pymodule]`).
- **`src/models.rs`**: Definitions for core structs (`GeoLocation`, `NearbyService`, `TravelParameters`, `JsonRpcResponse`).
- **`src/cache.rs`**: Contains the `GeoCache` implementation managing the `moka` instances.
- **`src/error.rs`**: Defines the unified `GeoError` enum and its conversions.
- **`src/export.rs`**: Contains serializers for GeoJSON, CSV, and KML formats.
- **`src/scoring.rs`**: Implements the proprietary location scoring algorithm.
- **`src/utils.rs`**: Mathematical utilities (Haversine distance, geofencing).
- **`src/client/`**: 
  - `mod.rs`: Definition of the `MapradarClient`.
  - `core.rs`: Implementation of the actual Google Maps HTTP calls.
  - `bindings.rs`: PyO3-exposed methods bridging Rust and Python.

## Core Concepts

### Service Types
Mapradar standardizes point-of-interest searches into a strongly-typed `ServiceType` enum:
`BusStop`, `Market`, `School`, `Mall`, `Hospital`, `Bank`, `Restaurant`, `FuelStation`, `TrainStation`, `TaxiStand`, `Landmark`, `Pharmacy`.

### Location Scoring
Mapradar features a proprietary location scoring engine that calculates a 0-100 score for a given radius based on three factors:
*   **Distance Score (40%)**: Proximity of the nearest amenity of a given type.
*   **Density Score (30%)**: Number of amenities within the radius (capped at 5 for maximum score).
*   **Quality Score (30%)**: The average user rating of the amenities.
