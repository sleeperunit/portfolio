# Mapradar Python SDK

Mapradar's Python SDK is not a typical REST wrapper; it is a direct binding to the underlying Rust asynchronous engine via PyO3. This means you get memory safety, threaded execution, and Moka-backed caching with native Python `asyncio` syntax.

## Initialization

Import the client and initialize it with your API key.

```python
import asyncio
from mapradar import MapradarClient, ServiceType, SearchQuery, TravelParameters

async def main():
    # The client automatically spawns the internal Tokio runtime
    client = MapradarClient("YOUR_API_KEY")
```

## Methods

All methods exposed to Python correspond 1:1 with the underlying Rust implementation.

### Geocoding
Convert addresses to `GeoLocation` objects.

```python
location = await client.geocode("1600 Amphitheatre Parkway")
print(f"Lat: {location.latitude}, Lng: {location.longitude}")

# Reverse
address = await client.reverse_geocode(37.422, -122.084)
```

### Searching Nearby
Find amenities using the strongly typed `ServiceType` enum.

```python
# Types: BusStop, Market, School, Mall, Hospital, Bank, Restaurant, etc.
services = await client.search_nearby(
    lat=37.422, 
    lng=-122.084, 
    service_type=ServiceType.Hospital, 
    radius_meters=5000.0, 
    max_results=10
)

for s in services:
    print(f"{s.name} - Rating: {s.rating} - Open: {s.open_now}")
```

### Travel Distance
Calculate point-to-point distances factoring in routing and transit modes.

```python
params = TravelParameters()
params.origin_address = "San Francisco, CA"
params.destination_address = "San Jose, CA"
params.travel_mode = "drive" # Supports: drive, walk, bicycle, transit

distance_meters = await client.calculate_travel_distance(params)
```

### Location Intelligence and Scoring
Bundle multiple queries into a unified profile and score.

```python
query = SearchQuery.Address("Lekki Phase 1, Lagos")
types = [ServiceType.Bank, ServiceType.Hospital, ServiceType.School]

# Fetch raw intelligence data
intel = await client.fetch_intelligence(
    query=query,
    service_types=types,
    radius_km=3.0,
    max_results_per_type=5
)
print(f"Total services found: {intel.total_services_found}")

# Fetch algorithmic score (0-100)
score = await client.score_location(query=query, radius_km=3.0)
print(f"Overall Score: {score.overall_score}")
for breakdown in score.breakdown:
    print(f"{breakdown.category}: {breakdown.score} (Nearest: {breakdown.nearest_distance_km}km)")
```

## JSON-RPC 2.0 Integration
If you are integrating Mapradar into an existing web service architecture, every SDK method has an `_rpc` variant that returns a compliant JSON-RPC 2.0 string.

```python
rpc_response = await client.score_location_rpc(query, 3.0)
# Returns: {"jsonrpc": "2.0", "result": { ... }, "id": "..."}
```

## Error Handling
Mapradar surfaces specific Rust errors as Python exceptions. 
- Configuration errors and missing results (`ConfigError`, `ZeroResults`) are raised as `ValueError`.
- Network and parse errors are raised as `RuntimeError`.

```python
try:
    await client.geocode("This is definitely not a real place 12345")
except ValueError as e:
    print("Address not found!")
```
