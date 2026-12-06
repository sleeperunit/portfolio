# Mapradar Installation and Configuration

Mapradar is designed to be highly portable. It can be built as a standalone CLI executable, included as a Rust crate in your backend service, or installed as a Python package.

## Prerequisites

Regardless of how you install Mapradar, you will need a valid Google Maps API Key with the following APIs enabled:
- Geocoding API
- Places API
- Distance Matrix API

## 1. Rust CLI and Crate Installation

If you are using Mapradar as a command-line tool or embedding it within a Rust application, ensure you have the Rust toolchain installed (version 1.70+ recommended).

### Building the CLI from Source
1. Clone the repository:
```bash
git clone https://github.com/sleeperunit/mapradar.git
cd mapradar
```
2. Build the release binary:
```bash
cargo build --release --no-default-features
```
3. Move the executable to your path:
```bash
cp target/release/mapradar /usr/local/bin/
```

### Adding as a Rust Dependency
Add Mapradar to your `Cargo.toml`. Since it relies on `tokio` for async operations, ensure that is included as well:
```toml
[dependencies]
mapradar = "0.6"
tokio = { version = "1", features = ["full"] }
```

## 2. Python Package Installation

Mapradar exposes native Python bindings via PyO3, packaged using Maturin.

### Installation via uv or pip
```bash
uv add mapradar
# or
pip install mapradar
```

### Building the Python Module Locally
Mapradar uses `uv` and `maturin` for Python dependency management and building.

1. Set up a virtual environment:
```bash
uv venv
source .venv/bin/activate
```
2. Build and install the bindings:
```bash
maturin develop --release
```

## Configuration

Mapradar is configured entirely via environment variables. The primary variable required is the API key.

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MAPRADAR_API_KEY` | The Google Maps API Key used to authenticate requests. | Yes |

### Using `.env` Files
Mapradar utilizes the `dotenvy` crate. It will automatically detect and load variables from a `.env` file located in your current working directory.

Example `.env` file:
```env
MAPRADAR_API_KEY=AIzaSyB-Your_API_Key_Here_123456789
```

> [!WARNING]
> Never commit your `.env` file to version control. Ensure it is included in your `.gitignore` to prevent leaking your Google Maps API key.
