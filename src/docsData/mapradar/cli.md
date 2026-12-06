# Mapradar CLI Reference

The Mapradar CLI provides a fast, Unix-friendly interface for executing geospatial queries, calculating distances, and scoring locations directly from your terminal.

## Global Options
All commands support the following global options:
- `-a, --api-key <API_KEY>`: Explicitly provide the API key. Usually, it is better to set the `MAPRADAR_API_KEY` environment variable.

---

## Commands

### `geocode`
Resolves a human-readable address into exact coordinates.

**Usage:**
```bash
mapradar geocode <ADDRESS>
```
**Arguments:**
- `<ADDRESS>`: The address string to geocode (e.g., "1600 Amphitheatre Parkway").

### `reverse`
Resolves exact coordinates into a human-readable address.

**Usage:**
```bash
mapradar reverse <LATITUDE> <LONGITUDE>
```
**Arguments:**
- `<LATITUDE>`: Decimal latitude.
- `<LONGITUDE>`: Decimal longitude.

### `nearby`
Discovers specific amenities or POIs around a central location.

**Usage:**
```bash
mapradar nearby [OPTIONS]
```
**Options:**
- `-a, --address <ADDRESS>`: Base address to search around. Mutually exclusive with lat/lng.
- `--lat <LATITUDE>`: Base latitude.
- `--lng <LONGITUDE>`: Base longitude.
- `-r, --radius <RADIUS>`: Search radius in meters. Default: `1000`.
- `-t, --type <TYPE>`: Type of amenity (e.g., `bank`, `hospital`, `school`). Default: `"bank"`.
- `-m, --max-results <MAX_RESULTS>`: Max results to return. Default: `10`.
- `-f, --format <FORMAT>`: Output format (`json`, `geojson`, `csv`, `kml`). Default: `"json"`.
- `-o, --output <OUTPUT>`: Output file path. If omitted, prints to STDOUT.

### `distance`
Calculates the travel distance and time between two points.

**Usage:**
```bash
mapradar distance [OPTIONS]
```
**Options:**
- `--origin-addr <ORIGIN_ADDR>`: Origin address string.
- `--origin-lat <ORIGIN_LAT>`, `--origin-lng <ORIGIN_LNG>`: Origin coordinates.
- `--dest-addr <DEST_ADDR>`: Destination address string.
- `--dest-lat <DEST_LAT>`, `--dest-lng <DEST_LNG>`: Destination coordinates.
- `--mode <MODE>`: Travel mode. Options: `drive`, `walk`, `bicycle`, `transit`. Note: Localized strings (like `okada`, `keke`, `danfo`) automatically map to `TWO_WHEELER` and `TRANSIT`. Default: `"drive"`.

### `within-radius`
Performs programmatic geofencing by filtering or sorting target points within a radius of a center.

**Usage:**
```bash
mapradar within-radius [OPTIONS]
```
**Options:**
- `-a, --address <ADDRESS>`: Center address.
- `--lat <LAT>`, `--lng <LNG>`: Center coordinates.
- `--target-address <TARGET_ADDRESS>`: Target address to check.
- `--target-lat <TARGET_LAT>`, `--target-lng <TARGET_LNG>`: Target coordinates to check.
- `-r, --radius <RADIUS>`: Radius in kilometers.

### `score`
Evaluates a location by generating a comprehensive score out of 100 based on nearby amenities, their density, and their user ratings.

**Usage:**
```bash
mapradar score [OPTIONS]
```
**Options:**
- `-a, --address <ADDRESS>`: Address to score.
- `--lat <LAT>`, `--lng <LNG>`: Coordinates to score.
- `-r, --radius <RADIUS>`: Radius in kilometers. Default: `2.0`.
- `-f, --format <FORMAT>`: Output format (`json`, `geojson`, `csv`, `kml`). Default: `"json"`.
- `-o, --output <OUTPUT>`: Output file path.

---

## Output Formats
The CLI heavily supports data science workflows via the `--format` and `--output` flags. 

*   **`json`**: Standard, pretty-printed JSON stdout.
*   **`geojson`**: Emits an RFC 7946 compliant `FeatureCollection` of `Point` features. Excellent for direct import into QGIS or Mapbox.
*   **`csv`**: Comma-separated values. Strings are quote-escaped. 
*   **`kml`**: Keyhole Markup Language (`<kml>`) document compatible with Google Earth.
