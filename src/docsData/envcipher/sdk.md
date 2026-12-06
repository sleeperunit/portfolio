# Python SDK

Envcipher includes native Python bindings via PyO3, compiled via Maturin. This allows Python applications (Django, FastAPI, scripts) to directly load encrypted `.env` files into their environment without relying on the CLI's `run` wrapper.

## Installation

```bash
pip install envcipher
```

## Usage

Replace `python-dotenv` with `envcipher`.

```python
import os
import envcipher

# Automatically discovers the nearest .env file, deciphers it using the OS 
# keychain key, and injects the variables into os.environ.
envcipher.load()

# You can now safely access your secrets
db_pass = os.environ.get("DATABASE_PASSWORD")
```

### Explicit Paths
If your encrypted environment file is located in a non-standard directory, you can provide an explicit path:

```python
envcipher.load("/var/www/my-app/.env.production")
```

## How it works under the hood
1. The Rust extension (`src/lib.rs`) defines `def load(path: Optional[str] = None) -> None`.
2. It calls the exact same `env::parser` functions used by the CLI.
3. It retrieves the decryption key from the OS Keychain natively using the `keyring` crate.
4. It parses the decrypted string, handling quotes and `#` comments perfectly.
5. It iterates through the variables and directly modifies Python's `os.environ` dictionary.
6. The secret bytes are zeroed out of memory via the `zeroize` crate immediately after injection.
